const fs = require("node:fs");
const assert = require("node:assert/strict");
const ts = require("typescript");
const source = fs.readFileSync(
  "src/features/sales/sales-operation/customer-sales/add/hooks/use-co-shortcut-destination.ts",
  "utf8",
);
const code = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
let listener,
  cleanup,
  current = null,
  sent;
const parent = {
  postMessage: (message, origin) => {
    sent = { message, origin };
  },
};
Object.defineProperty(parent, "location", {
  get() {
    throw Error("cross-origin");
  },
});
global.window = {
  parent,
  addEventListener: (_type, fn) => (listener = fn),
  removeEventListener: (_type, fn) => assert.equal(fn, listener),
};
const moduleObject = { exports: {} };
new Function("require", "module", "exports", code)(
  (name) =>
    name === "react"
      ? {
          useState: () => [
            current,
            (value) => {
              current = value;
            },
          ],
          useEffect: (effect) => {
            cleanup = effect();
          },
        }
      : { mvcParentOrigin: () => "http://localhost:65518" },
  moduleObject,
  moduleObject.exports,
);
const { coShortcutDestination: resolve, useCoShortcutDestination: useDestination } =
  moduleObject.exports;
const address = "http://localhost:65518/Sales/A21OPOrderNew/5870";
const destination = resolve(address, "http://localhost:65518");
assert.deepEqual(destination, { siteLink: address, controller: "A21OPOrderNew", screenId: 5870 });
const other = resolve(
  "https://erp.example.test:7443/app/Sales/A21OPOrderNew/9123",
  "https://erp.example.test:7443",
);
assert.equal(other.siteLink, "https://erp.example.test:7443/app/Sales/A21OPOrderNew/9123");
assert.equal(other.screenId, 9123);
assert.equal(resolve("http://localhost:5173/Sales/A21OPOrder/10", "http://localhost:65518"), null);
assert.equal(resolve("javascript:alert(1)", "http://localhost:65518"), null);
useDestination(true);
assert.equal(current, null);
assert.equal(sent.origin, "http://localhost:65518");
assert.equal(sent.message.type, "A2000_DELIVERY_CONTEXT_REQUEST");
const message = {
  origin: "http://localhost:65518",
  source: parent,
  data: { type: "A2000_DELIVERY_CONTEXT", context: { hostPageUrl: address } },
};
listener({ ...message, source: {} });
assert.equal(current, null);
listener({ ...message, origin: "https://untrusted.example" });
assert.equal(current, null);
listener({ ...message, data: { type: "A2000_DELIVERY_CONTEXT", context: {} } });
assert.equal(current, null);
listener(message);
assert.deepEqual(current, destination);
// Model the inspected MVC SQL join and menu URL builder using the saved fields.
const request = { controller: current.controller, screenId: current.screenId };
const menus = [
  { ControllersName: "A21OPOrder", ItemNumber: 10, Area: "Sales" },
  { ControllersName: "A21OPOrderNew", ItemNumber: 5870, Area: "Sales" },
];
const menu = menus.find(
  (row) => row.ControllersName === request.controller && row.ItemNumber === request.screenId,
);
assert.ok(menu);
assert.equal(
  "http://localhost:65518/" + menu.Area + "/" + menu.ControllersName + "/" + menu.ItemNumber,
  current.siteLink,
);
cleanup();
console.log(
  "PASS: preview matches supplied address, dynamic origin/menu, trusted cross-origin bridge, missing/forged URL rejection, saved identity resolves to same MVC menu destination (simulated).",
);
