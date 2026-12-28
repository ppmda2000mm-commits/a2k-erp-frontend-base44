const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
let current;
const runner = () => ({ cells: [], cursor: 0, effects: [] });
const react = {
  useState(initial) {
    const r = current, i = r.cursor++;
    if (!(i in r.cells)) r.cells[i] = initial;
    return [r.cells[i], value => { r.cells[i] = typeof value === "function" ? value(r.cells[i]) : value; }];
  },
  useEffect(fn, deps) {
    const r = current, i = r.cursor++, previous = r.cells[i];
    if (!previous || deps.some((value, j) => value !== previous.deps[j])) {
      previous?.cleanup?.(); r.cells[i] = { deps };
      r.effects.push(() => { r.cells[i].cleanup = fn(); });
    }
  },
};
react.useLayoutEffect = react.useEffect;
function render(fn, props, r) { current = r; r.cursor = 0; return fn(props); }
function flush(r) { r.effects.splice(0).forEach(fn => fn()); }
function dispose(r) { r.cells.forEach(cell => cell?.cleanup?.()); }
class Events {
  listeners = new Map();
  addEventListener(name, fn) { if (!this.listeners.has(name)) this.listeners.set(name, new Set()); this.listeners.get(name).add(fn); }
  removeEventListener(name, fn) { this.listeners.get(name)?.delete(fn); }
  emit(name, value) { this.listeners.get(name)?.forEach(fn => fn(value)); }
}
const requests = [], frames = new Map(); let nextFrame = 0;
const parent = { postMessage: data => requests.push(data) };
const window = new Events();
Object.assign(window, { parent, location: { origin: "https://react.example" }, innerWidth: 1200, innerHeight: 5000 });
window.visualViewport = Object.assign(new Events(), { offsetLeft: 0, offsetTop: 0, width: 1200, height: 5000 });
const document = { body: {} };
const raf = fn => { frames.set(++nextFrame, fn); return nextFrame; };
const caf = id => frames.delete(id);
const flushFrames = () => { const callbacks = [...frames.values()]; frames.clear(); callbacks.forEach(fn => fn()); };
const jsx = (type, props) => ({ type, props });
const mocks = {
  react,
  "react/jsx-runtime": { jsx, jsxs: jsx },
  "react-dom": { createPortal: (element, target) => ({ element, target }) },
  "lucide-react": { Save: "Save", RefreshCw: "RefreshCw" },
  "@/components/ui/button": { Button: "Button" },
  "@/components/ui/searchable-select": { SearchableSelect: "SearchableSelect" },
  "@/components/ui/select": Object.fromEntries(["Select", "SelectContent", "SelectItem", "SelectTrigger", "SelectValue"].map(name => [name, name])),
  "@/components/ui/dialog": Object.fromEntries(["Dialog", "DialogContent", "DialogTitle", "DialogDescription", "DialogFooter"].map(name => [name, name])),
  "./dialog-layer": { useDialogLayer: () => ({ zIndex: 400 }) },
  "./use-dismiss-on-dialog-drag": { useDismissOnDialogDrag() {} },
};
const cache = new Map();
function load(file) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file);
  const exports = {}; cache.set(file, exports);
  const source = fs.readFileSync(file, "utf8").replaceAll("import.meta.env", '({ VITE_MVC_ORIGIN: "https://mvc.example" })');
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  new Function("require", "exports", "window", "document", "ResizeObserver", "getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame", js)(
    name => {
      if (mocks[name]) return mocks[name];
      if (name.endsWith(".css")) return {};
      if (name.startsWith("@/")) return load("src/" + name.slice(2) + ".ts");
      throw new Error("Unexpected import: " + name);
    }, exports, window, document, class { observe() {} disconnect() {} },
    () => ({ getPropertyValue: () => "", fontFamily: "sans-serif" }), raf, caf,
  );
  return exports;
}
const { LoadQuotationDialog } = load("src/features/sales/sales-operation/customer-sales/add/components/load-quotation-dialog.tsx");
const { FloatingSelectMenu } = load("src/components/ui/floating-select-menu.tsx");
const props = { salesOrder: { quotation: { open: true, choices: [], close() {}, search() {}, select() {} }, editorAccess: { canWrite: true } } };
const modalRunner = runner();
const content = () => render(LoadQuotationDialog, props, modalRunner).props.children;
assert.equal(content().props.style.visibility, "hidden", "wait for MVC's visible iframe bounds");
flush(modalRunner);
assert.equal(requests[0].type, "A2000_MVC_VISIBLE_VIEWPORT_REQUEST");
const receive = (rect, overrides = {}) => window.emit("message", { origin: "https://mvc.example", source: parent, data: { type: "A2000_MVC_VISIBLE_VIEWPORT", rect }, ...overrides });
let geometry;
function positioned(bounds) {
  receive(bounds);
  const style = content().props.style;
  assert.equal(style.left, bounds.left + bounds.width / 2);
  assert.equal(style.top, bounds.top + bounds.height / 2);
  const width = Math.min(style.width, style.maxWidth), height = Math.min(220, style.maxHeight);
  geometry = { left: style.left - width / 2, top: style.top - height / 2, width, height };
  assert.ok(geometry.left >= bounds.left && geometry.top >= bounds.top);
  assert.ok(geometry.left + width <= bounds.left + bounds.width);
  assert.ok(geometry.top + height <= bounds.top + bounds.height);
  return style;
}
positioned({ left: 0, top: 0, width: 1200, height: 700 });
receive({ left: 0, top: 20000, width: 1200, height: 700 }, { origin: "https://other.example" });
assert.equal(content().props.style.top, 350, "foreign messages cannot reposition the dialog");
const anchor = { getBoundingClientRect: () => ({ left: geometry.left + 110, top: geometry.top + 55, bottom: geometry.top + 85, width: Math.max(40, geometry.width - 174) }) };
const popupRunner = runner();
const popupProps = { anchorRef: { current: anchor }, menuRef: { current: { scrollHeight: 240 } }, onDismiss() {}, children: "quotation options" };
render(FloatingSelectMenu, popupProps, popupRunner); flush(popupRunner);
for (const bounds of [
  { left: 0, top: 0, width: 1200, height: 700 },
  { left: 0, top: 1800, width: 1200, height: 700 },
  { left: 12, top: 2100, width: 360, height: 450 },
  { left: 0, top: 2300, width: 320, height: 180 },
]) {
  positioned(bounds); flushFrames();
  const popup = render(FloatingSelectMenu, popupProps, popupRunner);
  const style = popup.element.props.style;
  assert.equal(popup.target, document.body);
  assert.equal(style.position, "fixed");
  assert.equal(style.visibility, "visible");
  assert.ok(style.left >= bounds.left && style.top >= bounds.top);
  assert.ok(style.left + style.width <= bounds.left + bounds.width);
  assert.ok(style.top + style.maxHeight <= bounds.top + bounds.height);
  assert.equal(style.zIndex, 402);
}
receive({ left: 0, top: 0, width: 0, height: 0 });
assert.equal(content().props.style.visibility, "hidden");
dispose(popupRunner); dispose(modalRunner);
const form = fs.readFileSync("src/features/sales/sales-operation/customer-sales/add/components/customer-sales-main-form.tsx", "utf8");
assert.ok(form.includes("salesOrder.quotation.open && <LoadQuotationDialog"), "closing unmounts content and resets the shared drag controller");
window.parent = window;
const standalone = runner();
const fallback = render(LoadQuotationDialog, props, standalone).props.children.props.style;
assert.equal(fallback.top, "50%"); assert.equal(fallback.visibility, undefined);
console.log("PASS: actual Load CQ component and viewport hook at page top/middle, trusted messages, small/short bounds, first-open visibility, standalone fallback; actual open dropdown portal tracks parent viewport updates after modal layout. Simulated DOM geometry.");
