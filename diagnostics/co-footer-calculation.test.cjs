const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const ts = require('typescript');
const root = path.resolve('src/features/sales/sales-operation/customer-sales/add');
const cache = new Map();
function load(file) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file).exports;
  const module = { exports: {} }; cache.set(file, module);
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  new Function('require', 'module', 'exports', code)((name) => name.startsWith('.')
    ? load(path.resolve(path.dirname(file), name + '.ts')) : require(name), module, module.exports);
  return module.exports;
}
const { calculateCoTotals, calculateCoFooterAmounts, coTotalsMissingInputs } = load(path.join(root, 'co-totals.ts'));
const { calculateOrderLineDraft, createOrderLineDraft } = load(path.join(root, 'order-line-draft.ts'));
const { RD } = load(path.join(root, 'co-footer.ts'));
const { CoSaveCoordinator } = load(path.join(root, 'co-save-coordinator.ts'));
const header = { company: 'mock', type: 'CO', customer: 'C', salesPerson: '', flags: { taxInclusive: false }, fields: {
  date: '2026-11-10', deliveryDate: '2026-11-12', currency: 'USD', exchangeRate: '1', gstFixed: '0', roundingDifference: '0',
} };
const settings = { roundingFormat: 2, countryCode: 'SG' };
const line = createOrderLineDraft(1, { date: '2026-11-10', deliveryDate: '2026-11-12' });
Object.assign(line, { product: 'MOCK', quantity: '3', price: '2' });
line.details.gstType = '';
// Exercise the actual rendering expressions for all four footer amounts.
const footerSource = fs.readFileSync(path.join(root, 'components/customer-sales-bottom-details.tsx'), 'utf8');
const expressions = [...footerSource.matchAll(/\{(salesOrder\.footerAmounts[^\n]+)\}/g)].map((match) => match[1]);
assert.equal(expressions.length, 2);
const render = (amounts) => [
  ...expressions.map((expression) => new Function('salesOrder', 'RD', 'return ' + expression)({ footerAmounts: amounts }, RD)),
  amounts.gstAmount?.toFixed(2) ?? '0', amounts.displayedBillAmount?.toFixed(2) ?? '0',
];
(async () => {
  const original = structuredClone(line);
  assert.equal(calculateOrderLineDraft(line, settings).value, 6);
  let amounts = calculateCoFooterAmounts(header, [line], settings);
  assert.deepEqual(amounts, { subtotal: 6, totalLessTax: 6, gstAmount: null, displayedBillAmount: null });
  assert.deepEqual(render(amounts), ['6.00', '6.00', '0', '0']);
  assert.equal(calculateCoTotals(header, [line], settings), null);
  assert.ok(coTotalsMissingInputs([line], settings, header).includes('lines.gstRate'));
  assert.deepEqual(line, original);

  // A confirmed 0% rate is complete input; it is not a missing rate.
  line.gstRate = 0;
  const zero = calculateCoTotals(header, [line], settings);
  assert.equal(zero.billAmount, 6); assert.equal(zero.totalLessTax, 6);
  assert.deepEqual(render(calculateCoFooterAmounts(header, [line], settings)), ['6.00', '6.00', '0.00', '6.00']);
  assert.ok(!coTotalsMissingInputs([line], settings, header).includes('lines.gstRate'));

  // Missing GST must not change sequential discounts or company rounding.
  Object.assign(line, { quantity: '3', price: '2.333333' });
  Object.assign(line.details, { discount1: '10', discount2: '5', discount3: '2' });
  delete line.gstRate;
  for (const roundingFormat of [2, 4]) {
    const rules = { ...settings, roundingFormat };
    const partial = calculateCoFooterAmounts(header, [line], rules);
    const full = calculateCoTotals(header, [{ ...line, gstRate: 0 }], rules);
    assert.equal(partial.subtotal, full.subtotal);
    assert.equal(partial.totalLessTax, full.totalLessTax);
    assert.equal(RD(partial.subtotal, 2).toFixed(2), calculateOrderLineDraft(line, rules).value.toFixed(2));
  }
  const inclusive = { ...header, flags: { taxInclusive: true } };
  assert.equal(calculateCoFooterAmounts(inclusive, [line], settings).totalLessTax, null);
  const taxed = { ...line, gstRate: 0.09 };
  const inclusiveTotals = calculateCoTotals(inclusive, [taxed], settings);
  assert.equal(inclusiveTotals.totalLessTax, RD(inclusiveTotals.subtotal, 2) - inclusiveTotals.gstAmount);
  assert.deepEqual(calculateCoFooterAmounts(inclusive, [taxed], settings), {
    subtotal: inclusiveTotals.subtotal, gstAmount: inclusiveTotals.gstAmount,
    totalLessTax: inclusiveTotals.totalLessTax, displayedBillAmount: inclusiveTotals.displayedBillAmount,
  });
  assert.deepEqual(render(calculateCoFooterAmounts(header, [], settings)), ['0', '0', '0', '0']);
  assert.equal(calculateCoFooterAmounts(header, [{ ...line, quantity: 'invalid' }], settings).subtotal, null);

  // Partial rendering never authorizes a save with missing GST calculation inputs.
  const snapshot = { header, lines: [line], modalDraft: null, unsupportedTabs: [], totals: calculateCoTotals(header, [line], settings) };
  const coordinator = new CoSaveCoordinator(snapshot, null, true);
  let writes = 0;
  assert.equal(await coordinator.save(snapshot, {
    progress() {}, preflight: async () => ({ errors: { 'line:1.gstType': 'Select an active sales GST type.' }, totals: null }),
    createHeader: async () => { writes++; }, createDetail: async () => { writes++; }, updateHeader: async () => { writes++; },
  }, true), false);
  assert.equal(writes, 0);
  assert.match(coordinator.errors['line:1.gstType'], /GST type/);
  console.log('PASS: missing GST 3 x 2 gives 6.00 subtotal/net; valid 0% bill 6.00; discounts/rounding; inclusive extraction; empty display 0; GST save validation. Mock data only.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
