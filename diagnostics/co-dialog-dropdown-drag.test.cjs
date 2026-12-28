const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript');
let current;
const contexts=[];
const effects=[];
const react={
 useRef(v){const i=current.index++;return current.cells[i]??={current:v};},
 useState(v){const i=current.index++;const runner=current;if(!(i in runner.cells))runner.cells[i]=typeof v==='function'?v():v;return [runner.cells[i],next=>runner.cells[i]=typeof next==='function'?next(runner.cells[i]):next];},
 useLayoutEffect(fn,deps){const i=current.index++,runner=current;const previous=runner.cells[i];if(!previous||deps.some((d,j)=>d!==previous.deps[j])){previous?.cleanup?.();runner.cells[i]={deps};runner.pending.push(()=>runner.cells[i].cleanup=fn());}},
 useEffect(){},useMemo:fn=>fn(),useId:()=> 'options-id',useImperativeHandle(){},useCallback:fn=>fn,
 createContext:v=>{const context={_value:v,Provider:'provider'};contexts.push(context);return context;},useContext:c=>c._value,
};
function runner(){return {cells:[],index:0,pending:[]};}
function render(fn,props,r){current=r;r.index=0;return fn(props);}
function flush(r){for(const fn of r.pending.splice(0))fn();}
function dispose(r){for(const cell of r.cells)cell?.cleanup?.();}
class Events{handlers=new Map();addEventListener(n,f){if(!this.handlers.has(n))this.handlers.set(n,new Set());this.handlers.get(n).add(f);}removeEventListener(n,f){this.handlers.get(n)?.delete(f);}dispatchEvent(e){for(const f of this.handlers.get(e.type)??[])f(e);return true;}}
class Element extends Events{constructor(owner,kind){super();this.owner=owner;this.kind=kind;}closest(selector){if(selector==='[data-draggable-dialog]')return this.owner;if(selector==='[data-dialog-drag-handle]')return this.kind==='title'?this:null;return null;}getBoundingClientRect(){return {height:40};}}
global.Element=Element;global.window=new Events();window.innerWidth=1200;window.innerHeight=900;window.parent=window;global.document={body:{name:'body'}};
global.getComputedStyle=()=>({transform:'none',getPropertyValue:()=>'',fontFamily:'sans-serif'});global.ResizeObserver=class{observe(){}disconnect(){}};global.requestAnimationFrame=()=>1;global.cancelAnimationFrame=()=>{};
class Modal extends Element{constructor(){super(null,'modal');this.owner=this;this.style={transform:''};this.title=new Element(this,'title');this.capture=new Set();}getBoundingClientRect(){const m=this.style.transform.match(/translate\(([-.\d]+)px, ([-.\d]+)px\)/);return {left:100+Number(m?.[1]??0),top:100+Number(m?.[2]??0),width:600,height:650};}querySelector(){return this.title;}setPointerCapture(id){this.capture.add(id);}hasPointerCapture(id){return this.capture.has(id);}releasePointerCapture(id){this.capture.delete(id);}setAttribute(){}removeAttribute(){}}
const mocks={react,'react-dom':{createPortal:(element,target)=>({element,target})},'./dialog-layer':{useDialogLayer:()=>({zIndex:400})},'lucide-react':{Check:'check',ChevronDown:'down',ChevronUp:'up',X:'x'},'@/components/ui/utils':{cn:(...v)=>v.join(' ')},'@/components/ui/option-label':{formatOptionLabel:(v,t)=>t||v,matchesOption:()=>true},
 '../customer-price-api':{useGetCustomerPriceProductsQuery:()=>({currentData:{success:true,data:{pageNumber:1,hasNextPage:false,data:[{product:'-0001',productName:'Mock product',obsolete:false}]}}})},
 '../../product-maintenance/components/product-maintenance-modal':{ProductMaintenanceModal:'product-modal'},
 '@radix-ui/react-select':{Root:'select-root',Trigger:'select-trigger',Icon:'icon'},
};
const cache=new Map();function load(file){file=path.resolve(file);if(!fs.existsSync(file)&&fs.existsSync(file+"x"))file+="x";if(cache.has(file))return cache.get(file).exports;const module={exports:{}};cache.set(file,module);const source=fs.readFileSync(file,'utf8').replaceAll('import.meta.env','({})');const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText;new Function('require','module','exports',code)(name=>Object.hasOwn(mocks,name)?mocks[name]:name.startsWith('@/')?load(path.resolve('src',name.slice(2)+'.ts')):name.startsWith('.')?load(path.resolve(path.dirname(file),name+'.ts')):require(name),module,module.exports);return module.exports;}
const {installDialogDrag,dialogDragStartEvent}=load('src/components/ui/dialog-drag.ts');
const {FloatingSelectMenu}=load('src/components/ui/floating-select-menu.tsx');
function find(node,test){if(!node)return;if(Array.isArray(node)){for(const value of node){const match=find(value,test);if(match)return match;}return;}if(test(node))return node;return find(node.props?.children,test);}
const modal=new Modal(),otherModal=new Modal();let scrollTop=0;
const anchor={closest:()=>modal,getBoundingClientRect:()=>{const rect=modal.getBoundingClientRect();return {left:rect.left+40,top:rect.top+260-scrollTop,bottom:rect.top+292-scrollTop,width:220};}};
const input={...anchor,matches:()=>false,focus(){},scrollIntoView(){}};
let value='KEEP',open=true;
function popup(){const r=runner(),props={anchorRef:{current:anchor},menuRef:{current:{scrollHeight:180,firstElementChild:null}},onDismiss:()=>open=false,children:'options'};render(FloatingSelectMenu,props,r);flush(r);return {r,props,result:render(FloatingSelectMenu,props,r)};}
let p=popup();assert.equal(p.result.target,document.body);assert.equal(p.result.element.props.style.position,'fixed');assert.equal(p.result.element.props.style.zIndex,402);const initialLeft=p.result.element.props.style.left;
otherModal.dispatchEvent(new Event(dialogDragStartEvent));assert.equal(open,true);
const drag=installDialogDrag(modal,{topmost:()=>true,bounds:()=>({left:0,top:0,width:1200,height:900})});
const pointer=(target,x,y)=>({target,isPrimary:true,button:0,pointerId:1,clientX:x,clientY:y,preventDefault(){}});
modal.dispatchEvent({...pointer(modal,100,100),type:'pointerdown'});assert.equal(open,true);
modal.dispatchEvent({...pointer(modal.title,100,100),type:'pointerdown'});assert.equal(open,false);assert.equal(value,'KEEP');dispose(p.r);
modal.dispatchEvent({...pointer(modal.title,240,180),type:'pointermove'});modal.dispatchEvent({...pointer(modal.title,240,180),type:'pointerup'});
open=true;p=popup();assert.equal(p.result.element.props.style.left,initialLeft+140);assert.equal(p.result.element.props.style.top,anchor.getBoundingClientRect().bottom+4);assert.equal(p.result.element.props.style.visibility,'visible');
scrollTop=130;window.dispatchEvent(new Event('scroll'));p.result=render(FloatingSelectMenu,p.props,p.r);assert.equal(p.result.element.props.style.top,anchor.getBoundingClientRect().bottom+4);assert.equal(p.result.target,document.body);dispose(p.r);drag.dispose();
// Actual searchable-select callbacks: dismiss preserves value; arrow/enter still selects.
const {SearchableSelect}=load('src/components/ui/searchable-select.tsx');
for(const label of ['UOM','Warehouse','GST Type']){
 let selected='A',changes=[];const props={label,value:selected,options:[{id:'A',text:'Current'},{id:'B',text:'Next'}],onValueChange:v=>changes.push(v)};const r=runner();
 let tree=render(SearchableSelect,props,r);find(tree,n=>n.type==='input').props.ref.current=input;
 find(tree,n=>n.type==='input').props.onFocus();tree=render(SearchableSelect,props,r);let menu=find(tree,n=>n.type===FloatingSelectMenu);assert.ok(menu,label);
 const pr=runner();render(FloatingSelectMenu,{...menu.props,menuRef:{current:{scrollHeight:100}}},pr);flush(pr);modal.dispatchEvent(new Event(dialogDragStartEvent));assert.deepEqual(changes,[]);tree=render(SearchableSelect,props,r);assert.equal(find(tree,n=>n.type==='input').props['aria-expanded'],false);dispose(pr);
 const key=key=>({key,currentTarget:input,preventDefault(){},stopPropagation(){},nativeEvent:{}});
 find(tree,n=>n.type==='input').props.onKeyDown(key('ArrowDown'));tree=render(SearchableSelect,props,r);assert.equal(find(tree,n=>n.type==='input').props['aria-expanded'],true);find(tree,n=>n.type==='input').props.onKeyDown(key('ArrowDown'));tree=render(SearchableSelect,props,r);find(tree,n=>n.type==='input').props.onKeyDown(key('Enter'));assert.deepEqual(changes,['A']);
}
const {CustomerPriceProductLookup}=load('src/features/sales/sales-operation/customer-sales/maintenance/components/customer-price-product-lookup.tsx');
let selectedProducts=[];const productProps={value:'-0001',productName:'Mock product',disabled:false,onSelect:v=>selectedProducts.push(v)};const productRunner=runner();let tree=render(CustomerPriceProductLookup,productProps,productRunner);find(tree,n=>n.type==='input').props.ref.current=input;
find(tree,n=>n.type==='input').props.onFocus();tree=render(CustomerPriceProductLookup,productProps,productRunner);tree=render(CustomerPriceProductLookup,productProps,productRunner);let productMenu=find(tree,n=>n.type===FloatingSelectMenu);assert.ok(productMenu);
const productPopup=runner();render(FloatingSelectMenu,{...productMenu.props,menuRef:{current:{scrollHeight:200}}},productPopup);flush(productPopup);modal.dispatchEvent(new Event(dialogDragStartEvent));tree=render(CustomerPriceProductLookup,productProps,productRunner);assert.equal(find(tree,n=>n.type==='input').props['aria-expanded'],false);assert.deepEqual(selectedProducts,[]);assert.ok(find(tree,n=>n.type==='input').props.value.includes('-0001'));dispose(productPopup);
// The shared Radix selector closes through onOpenChange, never onValueChange.
const {Select,SelectTrigger}=load('src/components/ui/select.tsx');
const radixRunner=runner(),radixChanges=[],openChanges=[];
const radixProps={value:'A',defaultOpen:true,onValueChange:v=>radixChanges.push(v),onOpenChange:v=>openChanges.push(v)};
let radixTree=render(Select,radixProps,radixRunner);const context=contexts.at(-1);context._value=radixTree.props.value;
let forwarded;const triggerRunner=runner();const triggerTree=render(SelectTrigger,{ref:node=>{forwarded=node;}},triggerRunner);triggerTree.props.ref(anchor);assert.equal(forwarded,anchor);flush(radixRunner);
modal.dispatchEvent(new Event(dialogDragStartEvent));radixTree=render(Select,radixProps,radixRunner);assert.equal(radixTree.props.children.props.open,false);assert.deepEqual(radixChanges,[]);assert.deepEqual(openChanges,[false]);dispose(radixRunner);
console.log('PASS: actual drag-start ownership, Product/UOM/Warehouse/GST close without value changes, title-only drag, reopen/current bounds, scrolled-body fixed body portal, popup layering, searchable-select keyboard navigation. Mock DOM; no browser screenshot verification.');
