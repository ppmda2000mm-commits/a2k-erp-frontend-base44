import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { test } from 'node:test';
import path from 'node:path';

test('authenticated import renews before POST and never replays 401, 5xx or interrupted requests', async () => {
  for (const status of [401, 503, 'FETCH_ERROR']) {
    const calls = [];
    let baseQuery;
    const imports = {
      '@reduxjs/toolkit/query/react': {
        createApi: config => { baseQuery = config.baseQuery; return {}; },
        fetchBaseQuery: () => async () => { calls.push('post'); return { error: { status } }; },
      },
      '@/services/common/auth-token': {
        getAccessToken: async () => { calls.push('token'); return 'old'; },
        renewAccessToken: async () => { calls.push('renew'); return 'renewed'; },
        ApiTokenRequiredError: class extends Error {},
      },
      '@/services/common/mvc-session': {
        checkMvcSession: async () => {}, assertMvcSessionActive() {},
        MvcSessionExpiredError: class extends Error {},
      },
    };
    const source = readFileSync('src/services/common/base-api.ts', 'utf8').replaceAll('import.meta.env', '({})');
    vm.runInNewContext(ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText, { exports: {}, require: name => imports[name], Headers });
    const result = await baseQuery({ url: '/import', method: 'POST' }, { signal: { aborted: false } }, { renewBeforeSubmit: true, noReplay: true });
    assert.equal(result.error.status, status);
    assert.deepEqual(calls, ['token', 'renew', 'post']);
  }
});

const root = 'src/features/sales/sales-operation/customer-sales/add/';
function setup() {
  let cursor = 0, dirty = false;
  const slots = [], calls = [], notices = [], effects = [], timers = new Map();
  let timerId = 0;
  const id = { company: 'COMP', transactionType: 'CO', transactionNumber: 87 };
  const app = { id, pending: false, saveResult: true, failPost: false, failRead: false, failLookup: false, already: false, applied: [], gate: null, lookupGate: null };
  const options = {
    company: 'COMP', type: 'CO', date: '2026-11-13', permitted: true, busy: false,
    hasPendingLines: () => app.pending,
    currentIdentity: () => app.id,
    saveOrder: async () => { calls.push('save'); if (app.saveResult) app.id = id; return app.saveResult; },
    apply: order => app.applied.push(order),
  };
  const exports = {};
  const message = Object.fromEntries(['error', 'success', 'info'].map(type => [type, value => notices.push([type, value.content])]));
  const fetchOptions = args => ({ unwrap: async () => {
    calls.push(['lookup', args]);
    const wait = app.lookupGate;
    if (wait) await wait;
    if (app.failLookup) throw { data: { message: 'Lookup unavailable' } };
    return { success: true, data: [{ value: 123, transactionNumber: 123, quotationType: 'CQ', documentNumber: 'DOC-OTHER', text: args.keyword || 'Quote label' }] };
  } });
  const imports = {
    react: {
      useState(initial) { const i = cursor++; if (!(i in slots)) slots[i] = initial; return [slots[i], value => { const next = typeof value === 'function' ? value(slots[i]) : value; if (!Object.is(slots[i], next)) { slots[i] = next; dirty = true; } }]; },
      useRef(initial) { const i = cursor++; return slots[i] ??= { current: initial }; },
      useEffect(callback, deps) { const i = cursor++; const previous = slots[i]; if (!previous || deps.some((value, index) => !Object.is(value, previous.deps[index]))) { effects.push(() => { previous?.cleanup?.(); slots[i] = { deps, cleanup: callback() }; }); } },
    },
    '@/app/use-app-message': { useAppMessage: () => message },
    '../co-host-context': { requestCoHostContext: async () => ({ permissions: { edit: true, view: true } }) },
    '../co-save-coordinator': { coSaveFailure: error => ({ message: error.data?.message ?? error.message }) },
    '../customer-sales-add-api': {
      useLazyGetSalesOrderQuotationOptionsQuery: () => [fetchOptions],
      useLoadSalesOrderQuotationMutation: () => [args => ({ unwrap: async () => {
        calls.push(['post', args]);
        if (app.gate) await app.gate;
        if (app.failPost) throw { status: 400, data: { message: 'Server mapping rejected' } };
        return { success: true, message: app.already ? 'Already loaded' : 'Imported', data: { ...id, quotationType: 'CQ', quotationNumber: args.quotationNumber, alreadyLoaded: app.already } };
      } })],
      useLazyGetSavedSalesOrderQuery: () => [args => ({ unwrap: async () => {
        calls.push(['get', args]);
        if (app.failRead) throw new Error('Refresh failed');
        return { success: true, data: { header: id, lines: [{ serialNumber: 2 }] } };
      } })],
    },
  };
  vm.runInNewContext(ts.transpileModule(readFileSync(root + 'hooks/use-co-load-quotation.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, { exports, require: name => imports[name], window: {
    setTimeout(fn, delay) { const id = ++timerId; timers.set(id, { fn, delay }); return id; },
    clearTimeout(id) { timers.delete(id); },
  } });
  app.render = () => {
    let hook, attempts = 0;
    do { dirty = false; cursor = 0; hook = exports.useCoLoadQuotation(options); effects.splice(0).forEach(fn => fn()); if (++attempts > 10) throw new Error('Unstable effect'); } while (dirty);
    return hook;
  };
  app.settle = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); return app.render(); };
  app.flushTimers = async () => { const pending = [...timers.values()]; timers.clear(); pending.forEach(item => item.fn()); return app.settle(); };
  app.select = async (value = '123') => { if (!app.render().open) { app.render().show(); app.render(); await app.flushTimers(); } app.render().select(value); return app.render(); };
  app.timers = timers;
  return Object.assign(app, { calls, notices, options });
}

test('rejects invalid transaction numbers, denied access and unsaved lines without saving or posting', async () => {
  const app = setup();
  for (const value of ['', 'CQ001', '0', '-1', '1.5', '9007199254740992']) await (await app.select(value)).load();
  app.pending = true; await (await app.select()).load();
  app.pending = false; app.options.permitted = false; await (await app.select()).load();
  assert.equal(app.calls.filter(call => call[0] !== 'lookup').length, 0);
  assert.equal(app.applied.length, 0);
});

test('requires confirmed header save and reads its current receipt before importing', async () => {
  const app = setup(); app.saveResult = false;
  await (await app.select()).load();
  assert.equal(app.calls.filter(call => call[0] === 'post').length, 0);
  assert.ok(app.calls.includes('save'));
  app.saveResult = true; await (await app.select()).load();
  const post = app.calls.find(call => call[0] === 'post');
  assert.equal(post[1].transactionNumber, 87);
  assert.equal(post[1].company, 'COMP');
  assert.equal(app.applied.length, 1);
});

test('blocks duplicate clicks and replaces data only after GET; alreadyLoaded uses information', async () => {
  const app = setup(); app.already = true;
  let release; app.gate = new Promise(resolve => { release = resolve; });
  const hook = await app.select(); const first = hook.load();
  await hook.load(); release(); await first;
  assert.equal(app.calls.filter(call => call[0] === 'post').length, 1);
  assert.equal(app.applied.length, 1);
  assert.equal(app.notices.at(-1)[0], 'info');
});

test('server validation retains dialog and entries; failed refresh retries only GET', async () => {
  const app = setup(); app.failPost = true;
  await (await app.select()).load();
  assert.equal(app.render().open, true);
  assert.equal(app.render().number, 123);
  assert.equal(app.render().error, 'Server mapping rejected');
  app.failPost = false; app.failRead = true; await app.render().load();
  assert.equal(app.render().refreshPending, true);
  const posts = app.calls.filter(call => call[0] === 'post').length;
  app.render().close(); assert.equal(app.render().open, false); app.render().show(); app.render(); await app.flushTimers();
  app.failRead = false; await app.render().load();
  assert.equal(app.calls.filter(call => call[0] === 'post').length, posts);
  assert.equal(app.applied.length, 1);
});

test('endpoint uses CQ transaction number and opts out of replay through authenticated client', () => {
  const exports = {}; let endpoints;
  const api = { injectEndpoints: config => { const found = config.endpoints({ mutation: x => x, query: x => x }); endpoints ??= found; return {}; } };
  vm.runInNewContext(ts.transpileModule(readFileSync(root + 'customer-sales-add-api.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText, { exports, require: () => ({ api }) });
  const endpoint = endpoints.loadSalesOrderQuotation;
  const request = endpoint.query({ company: 'A B', transactionNumber: 87, quotationNumber: 123 });
  assert.equal(request.url, '/api/SalesOrders/A%20B/CO/87/LoadQuotation');
  assert.equal(JSON.stringify(request.body), '{"quotationType":"CQ","quotationNumber":123}');
  assert.equal(endpoint.extraOptions.noReplay, true);
  assert.equal(endpoint.extraOptions.renewBeforeSubmit, true);
  assert.equal(endpoint.invalidatesTags({ success: true, data: {} }, undefined, { company: 'COMP', transactionNumber: 87 }).length, 2);
  const lookup = endpoints.getSalesOrderQuotationOptions.query({ company: 'A B', transactionNumber: 87, keyword: 'Find quote' });
  assert.equal(lookup.url, '/api/SalesOrders/A%20B/CO/87/QuotationOptions');
  assert.equal(JSON.stringify(lookup.params), '{"keyword":"Find quote","limit":30}');
});

test('opening, remote search and closing only GET; search debounces and stale responses cannot replace the current list', async () => {
  const app = setup();
  app.render().show(); app.render(); await app.flushTimers();
  assert.equal(app.render().choices[0].text, 'Quote label');
  let release;
  app.lookupGate = new Promise(resolve => { release = resolve; });
  app.render().search('old'); app.render();
  assert.equal([...app.timers.values()][0].delay, 250);
  await app.flushTimers();
  app.render().search('new'); app.render();
  app.render().search('newest'); app.render();
  assert.equal(app.timers.size, 1);
  app.lookupGate = null; await app.flushTimers();
  assert.equal(app.render().choices.length, 1);
  assert.equal(app.render().choices[0].text, 'newest');
  release(); await app.settle();
  assert.equal(app.render().choices[0].text, 'newest');
  app.render().close(); app.render(); await app.flushTimers();
  assert.equal(app.calls.some(call => call === 'save' || call[0] === 'post'), false);
});

test('lookup errors use API messages; retry stays read-only; missing saved identity prevents lookup', async () => {
  const app = setup(); app.failLookup = true;
  app.render().show(); app.render(); await app.flushTimers();
  assert.equal(app.render().lookupError, 'Lookup unavailable');
  assert.equal(app.notices.at(-1)[1], 'Lookup unavailable');
  app.failLookup = false; app.render().retryLookup(); app.render(); await app.flushTimers();
  assert.equal(app.render().choices.length, 1);
  assert.equal(app.calls.every(call => call[0] === 'lookup'), true);
  const unsaved = setup(); unsaved.id = null;
  unsaved.render().show(); unsaved.render(); await unsaved.flushTimers();
  assert.equal(unsaved.calls.length, 0);
  assert.match(unsaved.render().lookupError, /Save the CO/);
});

test('quotation context saves only customer, currency, exchange rate and tax-inclusive settings while retaining unrelated drafts', () => {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(readFileSync(root + 'co-quotation-context.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText, { exports });
  const baseline = { company: 'COMP', type: 'CO', customer: 'OLD', salesPerson: 'SAVED', fields: { currency: 'USD', exchangeRate: '1', narration: 'saved', date: '2026-11-01' }, flags: { taxInclusive: false, notify: false } };
  const snapshot = { header: { ...baseline, customer: 'NEW', salesPerson: 'DRAFT', fields: { ...baseline.fields, currency: 'SGD', exchangeRate: '1.2', narration: 'unsaved', date: '2026-11-13' }, flags: { taxInclusive: true, notify: true } }, lines: [], modalDraft: null, unsupportedTabs: ['Draft tab'], shipping: { dirty: true }, additional: { dirty: true } };
  const original = structuredClone(snapshot);
  const scoped = exports.quotationContextSnapshot(snapshot, baseline);
  assert.equal(scoped.header.customer, 'NEW');
  assert.equal(scoped.header.fields.currency, 'SGD');
  assert.equal(scoped.header.fields.exchangeRate, '1.2');
  assert.equal(scoped.header.flags.taxInclusive, true);
  assert.equal(scoped.header.fields.narration, 'saved');
  assert.equal(scoped.header.fields.date, '2026-11-01');
  assert.equal(scoped.header.salesPerson, 'SAVED');
  assert.equal(scoped.header.flags.notify, false);
  assert.equal(scoped.shipping, undefined); assert.equal(scoped.additional, undefined);
  assert.deepEqual(snapshot, original);
  assert.equal(baseline.customer, 'OLD');
});

test('real save hook and coordinator confirm scoped header save without accepting unrelated header edits', async () => {
  const cache = new Map(), slots = [], calls = [];
  let cursor = 0;
  const id = { company: 'COMP', transactionType: 'CO', transactionNumber: 87, documentNumber: 'CO87' };
  const write = args => ({ unwrap: async () => { calls.push(args); return { success: true, data: id }; } });
  const noWrite = () => { throw new Error('Unexpected detail/shipping/additional write'); };
  const mocks = {
    react: {
      useState(initial) { const i = cursor++; if (!(i in slots)) slots[i] = typeof initial === 'function' ? initial() : initial; return [slots[i], next => { slots[i] = typeof next === 'function' ? next(slots[i]) : next; }]; },
      useRef(initial) { const i = cursor++; return slots[i] ??= { current: initial }; },
      useLayoutEffect(callback) { callback(); },
    },
    '../customer-sales-add-api': {
      useSaveCoHeaderMutation: () => [write], useCreateOrderItemMutation: () => [noWrite],
      useUpdateSalesOrderDetailMutation: () => [noWrite], useLazyGetSavedSalesOrderQuery: () => [noWrite],
      useSaveSalesOrderShippingMutation: () => [noWrite],
    },
    '../customer-sales-additional-api': { useSaveSalesOrderAdditionalDetailMutation: () => [noWrite] },
  };
  function compile(file) {
    file = path.resolve(file);
    if (cache.has(file)) return cache.get(file);
    const exports = {}; cache.set(file, exports);
    vm.runInNewContext(ts.transpileModule(readFileSync(file, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText, { exports, structuredClone, console, require: name => mocks[name] ?? compile(path.resolve(path.dirname(file), name + '.ts')) });
    return exports;
  }
  const { useCoSave } = compile(root + 'hooks/use-co-save.ts');
  const header = { company: 'COMP', type: 'CO', customer: 'OLD', salesPerson: '', fields: { date: '2026-11-01', currency: 'USD', exchangeRate: '1', deliveryDate: '', narration: 'saved' }, flags: { taxInclusive: false, notify: false } };
  const snapshot = { header, lines: [], modalDraft: null, unsupportedTabs: [], totals: { billAmount: 0, gstAmount: 0 } };
  const saved = { header: { ...id, indicativeWH: null, leadTime: null, contact: null, transactionNarration: null, billAmount: 0, gstAmount: 0 }, lines: [] };
  const render = () => { cursor = 0; return useCoSave(snapshot, saved, async () => ({ errors: {}, totals: snapshot.totals })); };
  render();
  snapshot.header = { ...header, customer: 'NEW', fields: { ...header.fields, currency: 'SGD', exchangeRate: '1.3', narration: 'keep unsaved' }, flags: { taxInclusive: true, notify: true } };
  assert.equal(await render().ensureQuotationContext(), true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].transactionNumber, 87);
  assert.equal(calls[0].body.customerCode, 'NEW');
  assert.equal(calls[0].body.currency, 'SGD');
  assert.equal(calls[0].body.gstInclusive, true);
  assert.equal(calls[0].body.narration, 'saved');
  assert.equal(calls[0].body.isEmailNotificationCustAddress, false);
  assert.equal(render().hasUnsavedChanges, true);
  assert.equal(snapshot.header.fields.narration, 'keep unsaved');
  assert.equal(await render().ensureQuotationContext(), true);
  assert.equal(calls.length, 1, 'unchanged import settings need no second header write');
});
