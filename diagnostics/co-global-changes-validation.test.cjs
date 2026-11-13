const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript');
const root=path.resolve('src/features/sales/sales-operation/customer-sales/add');
let cells=[],cursor=0,infos=[];
const mocks={
 react:{useState:(initial)=>{const i=cursor++;if(!(i in cells))cells[i]=initial;return [cells[i],next=>{cells[i]=typeof next==='function'?next(cells[i]):next;}];}},
 '@/app/use-app-message':{useAppMessage:()=>({info:(message)=>infos.push(message)})},
 '@/components/ui/button':{Button:'button'},
 'lucide-react':{Rocket:'icon',Settings:'icon',SlidersHorizontal:'icon'},
 '../hooks/use-co-shortcut-destination':{useCoShortcutDestination:()=>undefined},
 '@/features/common/shortcut/components/add-shortcut-dialog':{AddShortcutDialog:'shortcut-dialog'},
 '@/features/common/form-settings/components/form-settings-dialog':{FormSettingsDialog:'settings-dialog'},
 '@/features/common/shortcut/shortcut-api':{useGetShortcutCountQuery:()=>({data:{data:{count:0}}})},
 '../../product-maintenance/hooks/use-product-modal-viewport':{useProductModalViewport:()=>null},
 './customer-sales-global-changes-dialog':{CustomerSalesGlobalChangesDialog:'global-dialog'},
};
function load(file){const module={exports:{}};const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText;new Function('require','module','exports',code)(name=>Object.hasOwn(mocks,name)?mocks[name]:require(name),module,module.exports);return module.exports;}
const {CustomerSalesAddHeader}=load(path.join(root,'components/customer-sales-add-header.tsx'));
const {orderCalculationLines}=load(path.join(root,'order-calculation-lines.ts'));
function find(node,predicate){if(!node)return; if(Array.isArray(node)){for(const item of node){const found=find(item,predicate);if(found)return found;}return;}if(predicate(node))return node;return find(node.props?.children,predicate);}
function render(lines,pendingDeleteLineId){cursor=0;return CustomerSalesAddHeader({lines,pendingDeleteLineId});}
function click(lines,pendingDeleteLineId){const tree=render(lines,pendingDeleteLineId);const button=find(tree,node=>node.type==='button'&&Array.isArray(node.props.children)&&node.props.children.includes('Global Changes'));assert.ok(button);assert.ok(!button.props.disabled);button.props.onClick();return find(render(lines,pendingDeleteLineId),node=>node.type==='global-dialog').props.open;}
function reset(){cells=[];infos=[];}
const draft={id:1,product:'-0001',quantity:'3',price:'2',details:{gstType:'SR'}};
reset();assert.equal(click([]),false);assert.deepEqual(infos,['Please insert or create line detail first.']);
reset();let lines=[draft];assert.equal(click(lines),true);cells[0]=false;lines=lines.filter(line=>line.id!==draft.id);assert.equal(click(lines),false);assert.equal(infos.length,1);
reset();assert.equal(click([draft]),true);assert.deepEqual(infos,[]);
reset();assert.equal(click([{...draft,serverSerialNumber:3}]),true);assert.deepEqual(infos,[]);
reset();assert.equal(click([{...draft,product:'  '}]),false);
reset();assert.equal(click([draft],draft.id),false);
reset();assert.equal(click([draft,{...draft,id:2,serverSerialNumber:9}],draft.id),true);
reset();assert.equal(click(orderCalculationLines([],draft)),true);
reset();assert.equal(click(orderCalculationLines([draft],{...draft,product:''})),false);
console.log('PASS: actual Global Changes click handler; empty order and last-line removal inform without opening; draft/saved/inline lines open; placeholders and pending deletions excluded; button remains clickable.');
