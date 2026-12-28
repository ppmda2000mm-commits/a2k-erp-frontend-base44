const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const ts = require("typescript");
const root = path.resolve("src/features/sales/sales-operation/customer-sales/add");
function load(file, mocks = {}, cache = new Map()) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file).exports;
  const module = { exports: {} };
  cache.set(file, module);
  const code = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  new Function("require", "module", "exports", code)(
    (name) => {
      if (Object.hasOwn(mocks, name)) return mocks[name];
      if (name.startsWith("."))
        return load(path.resolve(path.dirname(file), name + ".ts"), mocks, cache);
      return require(name);
    },
    module,
    module.exports,
  );
  return module.exports;
}
let cells, cursor, query;
const mocks = {
  react: {
    useRef: (value) => {
      const i = cursor++;
      return (cells[i] ??= { current: value });
    },
    useState: (value) => {
      const i = cursor++;
      cells[i] ??= value;
      return [
        cells[i],
        (next) => {
          cells[i] = typeof next === "function" ? next(cells[i]) : next;
        },
      ];
    },
  },
  "../customer-sales-additional-api": { useGetSalesOrderAdditionalDetailQuery: () => query },
};
const { useCoAdditional } = load(path.join(root, "hooks/use-co-additional.ts"), mocks);
const id = { company: "nn", transactionType: "CO", transactionNumber: 2453 };
const render = () => {
  cursor = 0;
  return useCoAdditional(id);
};
const open = (saved) => {
  cells = [];
  query = { currentData: saved, isFetching: !saved, isError: false };
  return render();
};
let draft = open();
draft.change({ billingAddress1: "unsaved" });
query.isFetching = false;
query.currentData = {
  warrantyTerm: "W",
  warrantyTermDesc: "Saved custom description",
  sellingConditionDesc: "Saved selling",
  specInstruction: "saved instruction",
  billingAddress1: "stored",
};
draft = render();
assert.equal(draft.values.billingAddress1, "unsaved");
assert.equal(draft.values.warrantyTermDesc, "Saved custom description");
assert.ok(!Object.hasOwn(draft.snapshot.body, "specInstruction"));
assert.equal(Object.keys(draft.snapshot.body).length, 9);
query.currentData = {
  ...query.currentData,
  warrantyTermDesc: "refetched",
  billingAddress1: "refetched",
};
draft = render();
assert.equal(draft.values.warrantyTermDesc, "Saved custom description");
assert.equal(draft.values.billingAddress1, "unsaved");
draft.change({ specInstruction: "" });
draft = render();
assert.equal(draft.snapshot.body.specInstruction, "");
const saved = { ...draft.values };
draft.accept(draft.snapshot.body);
draft = render();
assert.equal(draft.snapshot.dirty, false);
draft = open(saved);
assert.equal(draft.values.specInstruction, "");
assert.equal(draft.values.billingAddress1, "unsaved");
const { CoSaveCoordinator } = load(path.join(root, "co-save-coordinator.ts"));
const header = {
  company: "nn",
  type: "CO",
  customer: "C",
  salesPerson: "",
  flags: {},
  fields: { date: "2026-11-09", currency: "USD", exchangeRate: "1" },
};
const snapshot = {
  header,
  lines: [],
  modalDraft: null,
  unsupportedTabs: [],
  additional: { body: saved, dirty: true },
};
(async () => {
  let creates = 0,
    puts = 0,
    fail = true;
  const adapters = {
    progress() {},
    createHeader: async () => {
      creates++;
      return { ...id, documentNumber: "CO2453" };
    },
    updateHeader: async () => {
      throw Error("unexpected header update");
    },
    createDetail: async () => {
      throw Error("unexpected line");
    },
    saveAdditional: async (identity, body) => {
      puts++;
      assert.equal(identity.transactionNumber, 2453);
      assert.equal(body.specInstruction, "");
      if (fail) throw { status: 500, data: { message: "PUT failed" } };
    },
  };
  const coordinator = new CoSaveCoordinator(snapshot, null, true);
  assert.equal(await coordinator.save(snapshot, adapters, true), false);
  assert.equal(coordinator.identity.transactionNumber, 2453);
  assert.equal(creates, 1);
  assert.ok(coordinator.errors.additional);
  assert.ok(coordinator.dirty(snapshot));
  fail = false;
  assert.equal(await coordinator.save(snapshot, adapters, true), true);
  assert.equal(creates, 1);
  assert.equal(puts, 2);
  assert.equal(await coordinator.save(snapshot, adapters, true), true);
  assert.equal(puts, 2);
  const existing = new CoSaveCoordinator(snapshot, { ...id, documentNumber: "CO2453" }, true, {
    billAmount: 0,
    gstAmount: 0,
  });
  assert.equal(
    await existing.save({ ...snapshot, additional: { body: saved, dirty: false } }, adapters, true),
    true,
  );
  assert.equal(puts, 2);
  assert.equal(await existing.save(snapshot, adapters, true), true);
  assert.equal(puts, 3);
  console.log(
    "PASS: hydration, late refetch protection, saved descriptions, nine fields, instruction omission/clear, reopen, dirty-only PUT, failed PUT retention, header-number retry reuse.",
  );
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
