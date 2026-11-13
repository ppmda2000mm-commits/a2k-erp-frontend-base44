const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const ts = require("typescript");
const listeners = new Set();
const parent = { postMessage() {} };
Object.defineProperty(parent, "location", {
  get() {
    throw Error("cross origin");
  },
});
global.window = {
  parent,
  addEventListener: (_name, fn) => listeners.add(fn),
  removeEventListener: (_name, fn) => listeners.delete(fn),
  setTimeout,
  clearTimeout,
};
let state, cursor, effects, payload;
const stores = new Map();
const react = {
  useState(initial) {
    const index = cursor++;
    if (!(index in state)) state[index] = initial;
    const store = state;
    return [
      state[index],
      (next) => {
        store[index] = typeof next === "function" ? next(store[index]) : next;
      },
    ];
  },
  useEffect(fn, deps) {
    const index = cursor++;
    const previous = state[index];
    if (!previous || deps.some((value, i) => value !== previous.deps[i]))
      effects.push(() => {
        previous?.cleanup?.();
        state[index] = { deps, cleanup: fn() };
      });
  },
};
function render(key, fn, props) {
  state = stores.get(key) ?? [];
  stores.set(key, state);
  cursor = 0;
  effects = [];
  const tree = fn(props);
  for (const effect of effects) effect();
  return tree;
}
const mocks = {
  react,
  "lucide-react": new Proxy({}, { get: (_t, name) => String(name) }),
  "@/services/common/mvc-session": { mvcParentOrigin: () => "http://localhost:65518" },
  "@/components/ui/button": { Button: "button" },
  "@/components/ui/input": { Input: "input" },
  "@/components/ui/label": { Label: "label" },
  "@/components/ui/dialog": { DialogFooter: "footer", DialogHeader: "header", DialogTitle: "h2" },
  "@/features/common/page-modal/page-modal": { PageModal: "dialog", PageModalContent: "section" },
  "@/features/common/form-settings/components/form-settings-dialog": {
    FormSettingsDialog: "settings",
  },
};
const api = {
  useGetShortcutCountQuery: () => ({ data: { data: { count: 0 } } }),
  useAddShortcutMutation: () => [
    (request) => ({
      unwrap: async () => {
        payload = request;
        return { success: true };
      },
    }),
    { isLoading: false },
  ],
};
mocks["@/features/common/shortcut/shortcut-api"] = api;
mocks["../shortcut-api"] = api;
const cache = new Map();
function load(file) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file).exports;
  const module = { exports: {} };
  cache.set(file, module);
  const code = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  new Function("require", "module", "exports", code)(
    (name) => {
      if (mocks[name]) return mocks[name];
      if (name.startsWith(".")) {
        const resolved = path.resolve(path.dirname(file), name);
        return load(fs.existsSync(resolved + ".ts") ? resolved + ".ts" : resolved + ".tsx");
      }
      return require(name);
    },
    module,
    module.exports,
  );
  return module.exports;
}
const { AddShortcutDialog } = load(
  "src/features/common/shortcut/components/add-shortcut-dialog.tsx",
);
mocks["@/features/common/shortcut/components/add-shortcut-dialog"] = { AddShortcutDialog };
const { CustomerSalesListHeader } = load(
  "src/features/sales/sales-operation/customer-sales/list/components/customer-sales-list-header.tsx",
);
function nodes(tree) {
  if (!tree || typeof tree !== "object") return [];
  return [tree, ...[tree.props?.children].flat(Infinity).flatMap(nodes)];
}
function modal(header) {
  const props = nodes(header).find((node) => node.type === AddShortcutDialog).props;
  const session = AddShortcutDialog(props);
  return { props, tree: render("session", session.type, session.props) };
}
(async () => {
  let header = render("header", CustomerSalesListHeader);
  assert.equal(listeners.size, 1, "receiver mounted while modal closed");
  nodes(header)
    .find(
      (node) => node.type === "button" && String(node.props.children).includes("Add To ShortCut"),
    )
    .props.onClick();
  header = render("header", CustomerSalesListHeader);
  let opened = modal(header);
  assert.equal(opened.props.siteLink, "");
  let save = nodes(opened.tree).find(
    (node) => node.type === "button" && node.props.onClick && node.props.children?.includes("Save"),
  );
  assert.ok(save.props.disabled);
  await save.props.onClick();
  assert.equal(payload, undefined);
  const address = "http://localhost:65518/Sales/A21OPOrderNew/5870";
  const message = {
    source: parent,
    origin: "http://localhost:65518",
    data: { type: "A2000_DELIVERY_CONTEXT", context: { hostPageUrl: address } },
  };
  for (const receive of listeners) receive({ ...message, source: {} });
  header = render("header", CustomerSalesListHeader);
  assert.equal(modal(header).props.siteLink, "");
  for (const receive of listeners) receive({ ...message, origin: "http://untrusted.test" });
  header = render("header", CustomerSalesListHeader);
  assert.equal(modal(header).props.siteLink, "");
  for (const receive of listeners) receive(message);
  header = render("header", CustomerSalesListHeader);
  opened = modal(header);
  assert.equal(
    nodes(opened.tree).find((node) => node.props?.id === "shortcut-site-link").props.value,
    address,
  );
  save = nodes(opened.tree).find(
    (node) => node.type === "button" && node.props.onClick && node.props.children?.includes("Save"),
  );
  assert.equal(save.props.disabled, false);
  await save.props.onClick();
  assert.equal(payload.controller, "A21OPOrderNew");
  assert.equal(payload.screenId, 5870);
  const close = nodes(opened.tree).find(
    (node) => node.type === "button" && node.props.children?.includes("Exit"),
  );
  close.props.onClick();
  render("header", CustomerSalesListHeader);
  header = render("header", CustomerSalesListHeader);
  assert.equal(
    nodes(header).find((node) => node.type === AddShortcutDialog).props.siteLink,
    address,
    "retained across modal close",
  );
  console.log(
    "PASS: actual listing button/modal, mount-time listener, late trusted context updates open preview, missing destination disables/blocks Save, forged context rejected, actual modal mutation payload A21OPOrderNew/5870, retained on close.",
  );
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
