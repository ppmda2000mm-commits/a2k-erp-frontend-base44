const fs = require("node:fs");
const ts = require("typescript");
const assert = require("node:assert/strict");
const code = ts.transpileModule(fs.readFileSync("src/components/ui/dialog-drag.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const mod = { exports: {} };
new Function("module", "exports", code)(mod, mod.exports);
const { clampDialog, installDialogDrag } = mod.exports;
let pending = new Map(),
  nextFrame = 0;
global.requestAnimationFrame = (fn) => {
  pending.set(++nextFrame, fn);
  return nextFrame;
};
global.cancelAnimationFrame = (id) => pending.delete(id);
const flush = () => {
  const frames = [...pending.values()];
  pending.clear();
  frames.forEach((fn) => fn());
};
class Events {
  handlers = new Map();
  addEventListener(name, fn) {
    if (!this.handlers.has(name)) this.handlers.set(name, new Set());
    this.handlers.get(name).add(fn);
  }
  removeEventListener(name, fn) {
    this.handlers.get(name)?.delete(fn);
  }
  dispatchEvent(event) { this.emit(event.type, event); return true; }
  emit(name, event) {
    for (const fn of this.handlers.get(name) ?? []) fn(event);
  }
}
global.window = new Events();
window.visualViewport = new Events();
global.ResizeObserver = class {
  constructor(fn) {
    this.fn = fn;
  }
  observe() {}
  disconnect() {}
};
global.getComputedStyle = () => ({ transform: "none" });
class Element extends Events {
  constructor(owner, kind) {
    super();
    this.owner = owner;
    this.kind = kind;
  }
  closest(selector) {
    if (selector === "[data-draggable-dialog]") return this.owner;
    if (selector === "[data-dialog-drag-handle]") return this.kind === "handle" ? this : null;
    return this.kind === "interactive" ? this : null;
  }
  getBoundingClientRect() {
    return { height: 40 };
  }
}
global.Element = Element;
class Modal extends Element {
  constructor(left = 100, top = 100, width = 400, height = 300) {
    super(null, "body");
    this.owner = this;
    this.base = { left, top, width, height };
    this.style = { transform: "" };
    this.capture = new Set();
    this.title = new Element(this, "handle");
  }
  getBoundingClientRect() {
    const match = this.style.transform.match(/translate\(([-.\d]+)px, ([-.\d]+)px\)/);
    return {
      ...this.base,
      left: this.base.left + Number(match?.[1] ?? 0),
      top: this.base.top + Number(match?.[2] ?? 0),
    };
  }
  querySelector() {
    return this.title;
  }
  setAttribute() {}
  removeAttribute() {}
  setPointerCapture(id) {
    this.capture.add(id);
  }
  hasPointerCapture(id) {
    return this.capture.has(id);
  }
  releasePointerCapture(id) {
    this.capture.delete(id);
    this.emit("lostpointercapture", { pointerId: id });
  }
}
let bounds = { left: 0, top: 0, width: 800, height: 600 };
function event(target, x, y, id = 1) {
  return {
    target,
    clientX: x,
    clientY: y,
    pointerId: id,
    button: 0,
    isPrimary: true,
    preventDefault() {
      this.prevented = true;
    },
  };
}
function fixture(name) {
  const node = new Modal();
  let topmost = true;
  const controller = installDialogDrag(node, { topmost: () => topmost, bounds: () => bounds });
  flush();
  return { name, node, controller, setTop: (value) => (topmost = value) };
}
for (const name of ["Add To ShortCut", "Settings", "Customer Maintenance", "Product Maintenance"]) {
  const { node, controller } = fixture(name);
  for (const target of [node, new Element(node, "interactive")]) {
    node.emit("pointerdown", event(target, 100, 100));
    node.emit("pointermove", event(target, 200, 200));
    assert.equal(node.getBoundingClientRect().left, 100, name + " ignores body/controls");
  }
  node.emit("pointerdown", event(node.title, 100, 100));
  assert.ok(node.hasPointerCapture(1));
  node.emit("pointermove", event(node.title, 220, 180));
  assert.equal(node.getBoundingClientRect().left, 220);
  assert.equal(node.getBoundingClientRect().top, 180);
  node.emit("pointermove", event(node.title, 9999, 9999));
  assert.equal(node.getBoundingClientRect().left, 400);
  assert.equal(node.getBoundingClientRect().top, 300);
  node.emit("pointercancel", event(node.title, 0, 0));
  assert.equal(node.hasPointerCapture(1), false);
  bounds = { left: 20, top: 50, width: 500, height: 200 };
  window.emit("scroll", {});
  flush();
  assert.equal(node.getBoundingClientRect().left, 120);
  assert.equal(node.getBoundingClientRect().top, 210, "oversized dialog title remains visible");
  controller.dispose();
  assert.equal(node.style.transform, "", "offset resets on close");
  bounds = { left: 0, top: 0, width: 800, height: 600 };
  const reopened = installDialogDrag(node, { topmost: () => true, bounds: () => bounds });
  flush();
  assert.equal(node.getBoundingClientRect().left, 100);
  assert.equal(node.getBoundingClientRect().top, 100);
  reopened.dispose();
}
const parentModal = fixture("parent"),
  child = fixture("nested");
parentModal.setTop(false);
parentModal.node.emit("pointerdown", event(parentModal.node.title, 100, 100));
parentModal.node.emit("pointermove", event(parentModal.node.title, 200, 200));
assert.equal(parentModal.node.getBoundingClientRect().left, 100);
child.node.emit("pointerdown", event(child.node.title, 100, 100));
child.node.emit("pointermove", event(child.node.title, 200, 200));
assert.equal(child.node.getBoundingClientRect().left, 200);
assert.equal(parentModal.node.getBoundingClientRect().left, 100);
child.setTop(false);
child.node.emit("pointermove", event(child.node.title, 300, 300));
assert.equal(child.node.hasPointerCapture(1), false);
parentModal.controller.dispose();
child.controller.dispose();
assert.deepEqual(
  clampDialog(
    { left: -10, top: -200, width: 900, height: 900 },
    { left: 0, top: 100, width: 500, height: 300 },
    40,
  ),
  { x: 10, y: 300 },
);
console.log(
  "PASS: shortcut/settings/customer/product drag fixtures; title-only, interactive controls, pointer capture/cancel, fitted and oversized bounds, scroll bounds, reopen reset, topmost nested isolation.",
);
