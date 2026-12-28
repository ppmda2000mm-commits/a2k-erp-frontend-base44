const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const ts = require('typescript');
const { configureStore } = require('@reduxjs/toolkit');
const root = path.resolve('src/features/sales/sales-operation/customer-sales/add');
const cache = new Map();
const messages = [];
const mocks = {
  '@/services/common/auth-token': { getAccessToken: async () => 'mock-token', renewAccessToken: async () => 'mock-token', ApiTokenRequiredError: class extends Error {} },
  '@/services/common/mvc-session': { assertMvcSessionActive() {}, checkMvcSession: async () => {}, MvcSessionExpiredError: class extends Error {} },
  '@/app/use-app-message': { useAppMessage: () => ({ success: (value) => messages.push(value) }) },
};
function load(file) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file).exports;
  const module = { exports: {} }; cache.set(file, module);
  const source = fs.readFileSync(file, 'utf8').replaceAll('import.meta.env', '({ VITE_NEW_API_BASE_URL: "https://mock.invalid" })');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  new Function('require', 'module', 'exports', code)((name) => {
    if (Object.hasOwn(mocks, name)) return mocks[name];
    if (name.startsWith('@/')) return load(path.resolve('src', name.slice(2) + '.ts'));
    if (name.startsWith('.')) return load(path.resolve(path.dirname(file), name + '.ts'));
    return require(name);
  }, module, module.exports);
  return module.exports;
}
const requests = [];
let fail = false;
let waitForResponse = null;
// All network traffic is intercepted; there is no live API fallback.
global.fetch = async (request) => {
  requests.push({ url: request.url, method: request.method, body: await request.json(), authorization: request.headers.get('Authorization') });
  if (waitForResponse) await waitForResponse;
  return new Response(JSON.stringify({ success: !fail, data: !fail, message: fail ? 'Mock failure' : '' }), { status: fail ? 400 : 200, headers: { 'Content-Type': 'application/json' } });
};
const { customerSalesAddApi: api } = load(path.join(root, 'customer-sales-add-api.ts'));
const store = configureStore({ reducer: { [api.reducerPath]: api.reducer }, middleware: (get) => get().concat(api.middleware) });
mocks['../customer-sales-add-api'] = { useUpdateSalesOrderDeliveryDateMutation: () => [(args) => store.dispatch(api.endpoints.updateSalesOrderDeliveryDate.initiate(args))] };
const { useDeliveryDateUpdate } = load(path.join(root, 'hooks/use-delivery-date-update.ts'));
(async () => {
  let applied;
  const options = { savedOrder: { header: { company: 'nn', transactionType: 'CO', transactionNumber: 2453 } }, permitted: true, onUpdated: (date) => { applied = date; } };
  assert.equal((await useDeliveryDateUpdate({ ...options, permitted: false }).onUpdate('2026-11-12')).success, false);
  assert.equal((await useDeliveryDateUpdate({ ...options, savedOrder: undefined }).onUpdate('2026-11-12')).success, false);
  for (const date of ['', '2026-02-30', '2026-11-12T00:00:00Z']) assert.equal((await useDeliveryDateUpdate(options).onUpdate(date)).success, false);
  assert.equal(requests.length, 0);
  assert.equal((await useDeliveryDateUpdate(options).onUpdate('2026-11-12')).success, true);
  assert.deepEqual(requests[0], { url: 'https://mock.invalid/api/SalesOrderAdditional/UpdateDeliveryDate/CO/2453', method: 'PUT', body: { deliveryDate: '2026-11-12' }, authorization: 'Bearer mock-token' });
  assert.equal(applied, '2026-11-12'); assert.equal(messages.length, 1);
  await useDeliveryDateUpdate({ ...options, savedOrder: { header: { transactionType: 'SO', transactionNumber: 987 } } }).onUpdate('2027-01-02');
  assert.equal(requests[1].url, 'https://mock.invalid/api/SalesOrderAdditional/UpdateDeliveryDate/SO/987');
  applied = undefined; fail = true;
  const failure = await useDeliveryDateUpdate(options).onUpdate('2026-11-13');
  assert.equal(failure.success, false); assert.ok(failure.message); assert.equal(applied, undefined);
  // Execute the actual date-only state updater with unsaved local fields/lines.
  const source = fs.readFileSync(path.join(root, 'hooks/use-customer-sales-add.ts'), 'utf8');
  const callback = source.slice(source.indexOf('    acceptDeliveryDate: ') + '    acceptDeliveryDate: '.length, source.indexOf('    deliveryDateError: ')).trim().replace(/,$/, '');
  let fields = { deliveryDate: '2026-11-12', narration: 'unsaved' };
  let lines = [{ id: 1, serverSerialNumber: 1, quantity: '77', details: { deliveryDate: 'old', lineRemarks: 'unsaved' } }, { id: 2, details: { deliveryDate: 'draft' } }];
  let draft = { id: 1, serverSerialNumber: 1, details: { deliveryDate: 'old', lineRemarks: 'editing' } };
  const js = ts.transpileModule('const accept = ' + callback, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
  const acceptLocal = new Function('persistence', 'lines', 'lineDraft', 'inlineDraft', 'setLines', 'setLineDraft', 'setInlineDraft', js + '; return accept;');
  const submittedLines = structuredClone(lines), submittedDraft = structuredClone(draft);
  const apply = acceptLocal({ acceptDeliveryDate() {} }, submittedLines, submittedDraft, null, (fn) => { lines = fn(lines); }, (fn) => { draft = fn(draft); }, (fn) => { assert.equal(fn(null), null); });
  apply('2026-11-12');
  assert.deepEqual(fields, { deliveryDate: '2026-11-12', narration: 'unsaved' });
  assert.equal(lines[0].details.deliveryDate, '2026-11-12'); assert.equal(lines[0].quantity, '77'); assert.equal(lines[0].details.lineRemarks, 'unsaved'); assert.equal(lines[1].details.deliveryDate, 'draft'); assert.equal(draft.details.lineRemarks, 'editing'); assert.equal(draft.details.deliveryDate, '2026-11-12');
  // A response must not overwrite line dates edited after the request began.
  lines[0].details.deliveryDate = '2026-11-15';
  draft.details.deliveryDate = '2026-11-16';
  apply('2026-11-12');
  assert.equal(lines[0].details.deliveryDate, '2026-11-15');
  assert.equal(draft.details.deliveryDate, '2026-11-16');

  const { CoSaveCoordinator } = load(path.join(root, 'co-save-coordinator.ts'));
  const initial = {
    header: { company: 'nn', type: 'CO', customer: 'C', salesPerson: '', flags: {}, fields: {
      date: '2026-11-10', deliveryDate: '2026-11-10', currency: 'USD', exchangeRate: '1',
      gstFixed: '0', roundingDifference: '0', narration: '',
    } },
    lines: [{ id: 1, serverSerialNumber: 1, quantity: '1', details: { deliveryDate: '2026-11-10', lineRemarks: '' } }],
    modalDraft: null, unsupportedTabs: [],
  };
  const identity = { company: 'nn', transactionType: 'CO', transactionNumber: 2453, documentNumber: null };
  let headerWrites = 0;
  const adapters = { progress() {}, updateHeader: async () => { headerWrites++; return identity; }, createHeader: async () => { throw Error('unexpected header create'); }, createDetail: async () => { throw Error('unexpected detail create'); } };
  // Exercise the actual navigation blocker with the real coordinator save path.
  let navigationState, proceeded = 0, reset = 0, block;
  mocks.react = { useRef: (current) => ({ current }), useLayoutEffect: (fn) => fn(), useEffect: (fn) => fn() };
  mocks['react-router-dom'] = { useNavigate: () => () => {}, useLocation: () => ({}), useBlocker: (predicate) => {
    block = predicate({ currentLocation: { pathname: '/edit' }, nextLocation: { pathname: '/sales/customer-sales-order-new' } });
    return { state: block ? 'blocked' : 'unblocked', proceed: () => proceeded++, reset: () => reset++ };
  } };
  global.window = { addEventListener() {}, removeEventListener() {} }; window.parent = window;
  const { useCoNavigation } = load(path.join(root, 'hooks/use-co-navigation.ts'));
  async function listing(coordinator, snapshot) {
    const before = proceeded;
    useCoNavigation({ hasUnsavedChanges: coordinator.dirty(snapshot), saving: false, saveOrder: () => coordinator.save(snapshot, adapters), discardPending() {} });
    if (!block) proceeded++;
    await new Promise((resolve) => setImmediate(resolve));
    return proceeded > before;
  }
  const coordinator = new CoSaveCoordinator(initial, identity, false);
  let current = structuredClone(initial); current.header.fields.deliveryDate = '2026-11-12';
  const complete = acceptLocal({ acceptDeliveryDate: (date) => coordinator.acceptDeliveryDate(date) }, structuredClone(current.lines), null, null,
    (fn) => { current.lines = fn(current.lines); }, (fn) => fn(null), (fn) => fn(null));
  fail = false;
  assert.equal((await useDeliveryDateUpdate({ ...options, onUpdated: complete }).onUpdate('2026-11-12')).success, true);
  assert.equal(coordinator.savedHeader.fields.deliveryDate, '2026-11-12');
  assert.equal(coordinator.receiptLines[0].details.deliveryDate, '2026-11-12');
  assert.equal(coordinator.dirty(current), false);
  assert.equal(await listing(coordinator, current), true);
  assert.equal(await coordinator.save(current, adapters), true);
  assert.equal(headerWrites, 0); assert.deepEqual(coordinator.errors, {});

  current.header.fields.narration = 'unsaved';
  assert.equal(await listing(coordinator, current), false);
  assert.match(coordinator.errors.header, /Reload this order/);
  assert.equal(current.header.fields.narration, 'unsaved');
  // When the original header is complete, unrelated edits use the normal header PUT.
  const completeCoordinator = new CoSaveCoordinator(initial, identity, true, { billAmount: 0, gstAmount: 0 });
  completeCoordinator.acceptDeliveryDate('2026-11-12');
  assert.equal(await listing(completeCoordinator, current), true);
  assert.equal(headerWrites, 1);

  const failedCoordinator = new CoSaveCoordinator(initial, identity, false);
  const pending = structuredClone(initial); pending.header.fields.deliveryDate = '2026-11-13';
  fail = true;
  assert.equal((await useDeliveryDateUpdate({ ...options, onUpdated: (date) => failedCoordinator.acceptDeliveryDate(date) }).onUpdate('2026-11-13')).success, false);
  assert.equal(failedCoordinator.savedHeader.fields.deliveryDate, '2026-11-10');
  assert.equal(failedCoordinator.dirty(pending), true);
  assert.equal(await listing(failedCoordinator, pending), false);
  // A newer header date stays pending against the submitted, persisted date.
  current.header.fields.deliveryDate = '2026-11-18';
  coordinator.acceptDeliveryDate('2026-11-12');
  assert.equal(current.header.fields.deliveryDate, '2026-11-18');
  assert.equal(coordinator.dirty(current), true);
  assert.equal(coordinator.savedHeader.fields.narration, '');
  const racingCoordinator = new CoSaveCoordinator(initial, identity, false);
  const racing = structuredClone(initial); racing.header.fields.deliveryDate = '2026-11-12';
  const racingApply = acceptLocal({ acceptDeliveryDate: (date) => racingCoordinator.acceptDeliveryDate(date) }, structuredClone(racing.lines), null, null,
    (fn) => { racing.lines = fn(racing.lines); }, (fn) => fn(null), (fn) => fn(null));
  let release;
  waitForResponse = new Promise((resolve) => { release = resolve; }); fail = false;
  const inFlight = useDeliveryDateUpdate({ ...options, onUpdated: racingApply }).onUpdate('2026-11-12');
  racing.header.fields.deliveryDate = '2026-11-19';
  racing.header.fields.narration = 'typed while pending';
  racing.lines[0].details.deliveryDate = '2026-11-20';
  racing.lines[0].details.lineRemarks = 'typed while pending';
  release();
  assert.equal((await inFlight).success, true); waitForResponse = null;
  assert.equal(racing.header.fields.deliveryDate, '2026-11-19');
  assert.equal(racing.lines[0].details.deliveryDate, '2026-11-20');
  assert.equal(racing.lines[0].details.lineRemarks, 'typed while pending');
  assert.equal(racingCoordinator.savedHeader.fields.deliveryDate, '2026-11-12');
  assert.equal(racingCoordinator.savedHeader.fields.narration, '');
  assert.equal(racingCoordinator.receiptLines[0].details.deliveryDate, '2026-11-12');
  assert.equal(racingCoordinator.receiptLines[0].details.lineRemarks, '');
  assert.equal(racingCoordinator.dirty(racing), true);
  assert.equal(racingCoordinator.pendingLine(racing.lines[0]), true);
  store.dispatch(api.util.resetApiState());
  console.log('PASS: authenticated mocked PUT, dynamic identity/date, permission and date guards, failure handling, date-only baseline/state merge, Listing navigation, original-header guard, pending-response edits. No live requests.');
})().catch((error) => { console.error(error); process.exitCode = 1; });

