const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript');
const root=path.resolve('src/features/sales/sales-operation/customer-sales/add');
let cells=[],cursor=0,draft=null,lines=[],writes=[],readFails=false,writeFails=false,stored,totalsRefreshes=0;
const react={useRef:v=>{const i=cursor++;return cells[i]??={current:v};},useState:v=>{const i=cursor++;if(!(i in cells))cells[i]=typeof v==='function'?v():v;return [cells[i],next=>{cells[i]=typeof next==='function'?next(cells[i]):next;}];},useEffect(){},useId:()=> 'test-id'};
const mocks={react,'../customer-sales-add-api':{
 useUpdateSalesOrderDetailMutation:()=>[args=>({unwrap:async()=>{writes.push(args);if(writeFails)throw {status:400,data:{message:'Mock update rejected'}};stored={...stored,...args.body,itemDeliveryDate:args.body.itemDeliveryDate,detailMemo:args.body.detailMemo,serialNumber:args.serialNumber,lineDiscount1:args.body.lineDiscount1/100,lineDiscount2:args.body.lineDiscount2/100,lineDiscount3:args.body.lineDiscount3/100};}})],
 useCreateOrderItemMutation:()=>[()=>{throw Error('Draft edit must not create a line');}],
 useDeleteSalesOrderDetailMutation:()=>[()=>({unwrap:async()=>{writes.push('delete');stored=null;}})],
 useLazyGetSavedSalesOrderQuery:()=>[()=>({unwrap:async()=>{if(readFails)throw Error('Mock refresh failed');return {success:true,data:{header:{company:'nn',transactionType:'CO',transactionNumber:2453,billAmount:6,gstAmount:0},lines:stored?[stored]:[]}};}})],
 useGetAdditionalHeaderWarehousesQuery:()=>({currentData:{success:true,data:{data:[]}}}),
}};
const cache=new Map();function load(file){file=path.resolve(file);if(cache.has(file))return cache.get(file).exports;const module={exports:{}};cache.set(file,module);const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText;new Function('require','module','exports',code)(name=>Object.hasOwn(mocks,name)?mocks[name]:name.endsWith('.css')?{}:name.startsWith('.')?load(path.resolve(path.dirname(file),name+'.ts')):require(name),module,module.exports);return module.exports;}
const {createOrderLineDraft}=load(path.join(root,'order-line-draft.ts'));
const {useInlineOrderLine}=load(path.join(root,'hooks/use-inline-order-line.ts'));
let transactionNumber=2453;
const render=()=>{cursor=0;return useInlineOrderLine({company:'nn',transactionType:'CO',transactionNumber,date:'2026-11-10',draft,setDraft:next=>{draft=typeof next==='function'?next(draft):next;},setLines:next=>{lines=next(lines);},acceptLine(){},serialNumber:id=>lines.find(x=>x.id===id)?.serverSerialNumber,gstRates:{ZR:0},preflight:async()=>({}),acceptSavedOrder:()=>totalsRefreshes++});};
const initial=createOrderLineDraft(7,{date:'2026-11-10',deliveryDate:'2026-11-12',warehouse:'MAIN',gstType:'ZR',quantity:3});Object.assign(initial,{product:'-0001',uom:'EA',price:'2',quotationReferencesKnown:true});Object.assign(initial.details,{discount1:'10',discount2:'5',discount3:'2',lineRemarks:'original remarks',itemMemo:'original memo',quotationNumber:'',quotationLineNumber:''});
function reset(line){cells=[];draft=null;lines=[structuredClone(line)];writes=[];readFails=false;writeFails=false;totalsRefreshes=0;}
(async()=>{
 reset(initial);render().start(lines[0]);let editor=render();assert.notEqual(draft,lines[0]);assert.deepEqual(draft.details,initial.details);editor.change({quantity:'9',details:{itemMemo:'cancel me'}});render().cancel();assert.equal(draft,null);assert.deepEqual(lines[0],initial);assert.equal(writes.length,0);
 // Draft rows update in place even when their parent order already has a number.
 render().start(lines[0]);render().change({quantity:'4',details:{lineRemarks:'draft edit'}});assert.equal(await render().save(),true);assert.equal(draft,null);assert.equal(lines.length,1);assert.equal(lines[0].id,7);assert.equal(lines[0].quantity,'4');assert.equal(writes.length,0);
 // Saved line PUT retains local identity and server SrNo and refreshes totals.
 const saved={...initial,serverSerialNumber:23,serverDetailSerialNumber:51,gstRate:0};reset(saved);stored={serialNumber:23,detailSerialNumber:51,product:'-0001',gst:0,quotationNumber:null,quotationLineNumber:null};render().start(lines[0]);render().change({quantity:'5',details:{deliveryDate:'2026-11-15',lineRemarks:'edited',itemMemo:'memo',discount1:'12'}});assert.equal(await render().save(),true);assert.equal(writes.length,1);assert.equal(writes[0].serialNumber,23);assert.equal(writes[0].transactionNumber,2453);assert.equal(writes[0].body.lineDiscount1,12);assert.equal(writes[0].body.itemDeliveryDate,'2026-11-15');assert.equal(draft,null);assert.equal(lines[0].id,7);assert.equal(lines[0].serverSerialNumber,23);assert.equal(totalsRefreshes,1);
 // A failed write retains the edit copy. Cancel leaves the stored row untouched.
 reset(saved);render().start(lines[0]);render().change({quantity:'6'});writeFails=true;await render().save();assert.ok(draft);assert.equal(draft.quantity,'6');assert.equal(lines[0].quantity,'3');assert.match(render().error,/Mock update rejected/);render().cancel();assert.deepEqual(lines[0],saved);
 // Failed refresh keeps the modal copy and only repeats the GET on retry.
 reset(saved);stored={serialNumber:23,detailSerialNumber:51,product:'-0001',gst:0,quotationNumber:null,quotationLineNumber:null};render().start(lines[0]);render().change({quantity:'7'});readFails=true;assert.equal(await render().save(),false);assert.ok(draft);assert.equal(render().refreshPending,true);readFails=false;await render().retryRefresh();assert.equal(writes.length,1);assert.equal(draft,null);assert.equal(lines[0].quantity,'7');
 // Validation still blocks invalid values and retains the edit.
 reset(saved);render().start(lines[0]);render().change({quantity:'0'});assert.equal(await render().save(),false);assert.equal(writes.length,0);assert.ok(render().fieldErrors.quantity);
 // Existing Delete Item behavior remains: local removal stays local; saved deletion uses the original identity.
 reset(initial);render().start(lines[0]);render().requestDelete(draft);assert.equal(lines.length,0);assert.equal(draft,null);assert.equal(writes.length,0);
 reset(saved);stored={serialNumber:23,detailSerialNumber:51,product:'-0001',gst:0,quotationNumber:null,quotationLineNumber:null};render().start(lines[0]);render().requestDelete(draft);assert.ok(render().deleteTarget);assert.equal(await render().confirmDelete(),true);assert.equal(lines.length,0);assert.equal(draft,null);assert.deepEqual(writes,['delete']);
 // Render the real shared modal to verify Add/Edit actions and reference locks.
 Object.assign(mocks,{
  '../hooks/use-co-line-gst':{useCoLineGst:()=>()=>{}},
  '@/components/ui/button':{Button:'button'},'@/components/ui/input':{Input:'input'},'@/components/ui/label':{Label:'label'},
  '@/components/ui/dialog':{DialogFooter:'footer',DialogHeader:'header',DialogTitle:'title'},
  '@/features/common/page-modal/page-modal':{PageModal:'modal',PageModalContent:'content'},
  '@/components/ui/searchable-select':{SearchableSelect:'select'},'../../maintenance/components/customer-price-product-lookup':{CustomerPriceProductLookup:'product-lookup'},'./co-uom':{CoUom:'uom'},
  '../../product-maintenance/product-maintenance-api':{useGetProductMaintenanceLookupQuery:()=>({data:[]})},
  '../../product-maintenance/hooks/use-product-modal-viewport':{useProductModalViewport:()=>null},
  './order-line-draft-dialogs':{OrderLineDraftDialogs:'child-dialog'},'./order-line-validation':{RequiredMark:'mark',RequiredNote:'note',FieldError:'error'},
 });
 function find(node,predicate){if(!node)return;if(Array.isArray(node)){for(const n of node){const result=find(n,predicate);if(result)return result;}return;}if(predicate(node))return node;return find(node.props?.children,predicate);}
 const {AddOrderItemDialog}=load(path.join(root,'components/add-order-item-dialog.tsx'));
 let added=0,canceled=0,editSaved=0;
 const so={customer:'00040001',company:'nn',fields:{date:'2026-11-10'},flags:{b2b:false},editorAccess:{canWrite:true},inlineLine:{fieldErrors:{},change(){},save(){editSaved++;},cancel(){canceled++;}},confirmLineDraft:()=>added++,cancelLineDraft:()=>canceled++,setLineDraft(){}};
 function modal(mode,row){cells=[];cursor=0;return AddOrderItemDialog({salesOrder:so,draft:row,mode});}
 let tree=modal('add',initial);assert.equal(find(tree,n=>n.type==='title').props.children,'Add Order Item');find(tree,n=>n.type==='button'&&n.props.children==='Save').props.onClick();assert.equal(added,1);assert.ok(find(tree,n=>n.type==='button'&&n.props.children==='Save & Add Another'));
 tree=modal('edit',{...saved,referenceLocked:true});assert.equal(find(tree,n=>n.type==='title').props.children,'Edit Item');assert.equal(find(tree,n=>n.type==='button'&&n.props.children==='Save & Add Another'),undefined);assert.equal(find(tree,n=>n.type==='product-lookup').props.disabled,true);assert.equal(find(tree,n=>n.type==='select'&&n.props.label==='UOM').props.disabled,true);find(tree,n=>n.type==='button'&&n.props.children==='Save Item').props.onClick();assert.equal(editSaved,1);find(tree,n=>n.type==='button'&&n.props.children==='Cancel').props.onClick();assert.equal(canceled,1);
 console.log('PASS: shared Add/Edit modal, copied fields, Cancel integrity, draft in-place edits, saved PUT/SrNo, totals refresh, write/refresh failure retention, read-only references, validation. Mock APIs only.');
})().catch(e=>{console.error(e);process.exitCode=1;});
