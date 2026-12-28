const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const assert = require("node:assert/strict");
const root = path.resolve("src/features/sales/sales-operation/customer-sales/list");
const ui = (names) => Object.fromEntries(names.map((name) => [name, name]));
const mocks = {
  react: {
    useLayoutEffect() {},
    useRef: () => ({ current: null }),
    useState: () => [null, () => {}],
  },
  "lucide-react": ui([
    "ChevronLeft",
    "ChevronRight",
    "CircleAlert",
    "FileSearch",
    "Pencil",
    "Printer",
  ]),
  "react-router-dom": { Link: "Link" },
  "@/components/ui/button": { Button: "button" },
  "@/components/ui/select": ui([
    "Select",
    "SelectContent",
    "SelectItem",
    "SelectTrigger",
    "SelectValue",
  ]),
  "@/components/ui/table": ui([
    "Table",
    "TableBody",
    "TableCell",
    "TableHead",
    "TableHeader",
    "TableRow",
  ]),
  "@/components/ui/tooltip": ui(["Tooltip", "TooltipContent", "TooltipProvider", "TooltipTrigger"]),
  "@/services/common/auth-token": { allowTokenIssuance() {} },
};
const cache = new Map();
function load(file) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file).exports;
  const mod = { exports: {} };
  cache.set(file, mod);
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
        const p = path.resolve(path.dirname(file), name);
        return load(fs.existsSync(p + ".ts") ? p + ".ts" : p + ".tsx");
      }
      return require(name);
    },
    mod,
    mod.exports,
  );
  return mod.exports;
}
const layout = load(path.join(root, "hooks/use-initial-listing-widths.ts"));
for (const width of [990, 1024, 1100, 1280, 1440, 1600]) {
  const fitted = layout.initialListingWidths(width);
  assert.ok(Math.abs(fitted.reduce((sum, w) => sum + w, 0) - width) < 0.001);
  assert.ok(fitted[4] > fitted[2]);
  assert.ok(fitted[14] >= 3 * 28 + 2 * 2 + 12);
  fitted.forEach((w, index) => assert.ok(w >= layout.listingMinimumWidths[index]));
}
assert.ok(
  layout.initialListingWidths(700).reduce((sum, w) => sum + w, 0) > 700,
  "narrow containers keep scrollable minimums",
);
mocks["../hooks/use-initial-listing-widths"] = {
  ...layout,
  useInitialListingWidths: () => ({
    container: { current: null },
    widths: layout.initialListingWidths(1100),
  }),
};
function expand(tree) {
  if (!tree || typeof tree !== "object") return tree;
  if (Array.isArray(tree)) return tree.map(expand);
  if (typeof tree.type === "function") return expand(tree.type(tree.props));
  return { ...tree, props: { ...tree.props, children: expand(tree.props?.children) } };
}
function nodes(tree) {
  if (!tree || typeof tree !== "object") return [];
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  return [tree, ...nodes(tree.props?.children)];
}
const { CustomerSalesListResults } = load(
  path.join(root, "components/customer-sales-list-results.tsx"),
);
const { salesOrderStatuses } = load(path.join(root, "sales-order-status.ts"));
const render = (patch) =>
  expand(
    CustomerSalesListResults({
      salesOrders: [
        {
          trnType: "CO",
          trnNo: 2453,
          customerName: "Long customer name",
          refInvNo: "INV",
          ...patch,
        },
      ],
      pagination: { totalCount: 1, pageNumber: 1, pageSize: 25 },
      query: { pageNumber: 1, pageSize: 25, sortDirection: "desc" },
      company: "nn",
      onEdit() {},
      onPreviewReport() {},
      onPrint() {},
      setSort() {},
    }),
  );
for (const [patch, expected] of [
  [{ flagStatus: 1, ckFlagStatus: 0 }, ["red", "cyan"]],
  [{ flagStatus: 0, refInvNo: " INV ", ckFlagStatus: 1 }, ["green", "blue"]],
  [{ flagStatus: 0, refInvNo: "   ", ckFlagStatus: null }, ["red", null]],
  [{ flagStatus: null }, [null, null]],
  [{}, [null, null]],
]) {
  const all = nodes(render(patch)),
    body = all.find((node) => node.type === "TableBody"),
    cells = nodes(body).filter((node) => node.type === "TableCell");
  assert.equal(cells.length, 15);
  for (const [index, color] of [
    [12, expected[0]],
    [13, expected[1]],
  ]) {
    const ticks = nodes(cells[index]).filter((node) => node.props?.role === "img");
    assert.equal(ticks.length, color ? 1 : 0);
    if (color) {
      assert.equal(ticks[0].props.className, "legend-check legend-" + color);
      assert.equal(ticks[0].props["aria-label"], salesOrderStatuses[color]);
    }
  }
  const buttons = nodes(body).filter((node) => node.type === "button");
  assert.deepEqual(
    buttons.map((node) => node.props["aria-label"]),
    ["Edit CO 2453", "Preview Report CO 2453", "Print CO 2453"],
  );
  assert.ok(buttons.every((button) => !button.props.disabled));
  const table = all.find((node) => node.type === "Table");
  assert.equal(table.props.preserveColumnWidths, true);
  const headers = all.filter((node) => node.type === "TableHead");
  assert.equal(headers.length, 15);
  assert.ok(
    Math.abs(headers.reduce((sum, node) => sum + node.props.initialColumnWidth, 0) - 1100) < 0.001,
  );
}
console.log(
  "PASS: rendered CO 2453 flags 1/0 show red/cyan with legend labels; zero/null/missing flags; all 15 columns and 3 actions; initial widths fit 990�1600px containers; narrow scrolling and resize preservation configuration.",
);
