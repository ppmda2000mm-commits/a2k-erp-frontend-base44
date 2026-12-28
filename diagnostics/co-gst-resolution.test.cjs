const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict'), ts=require('typescript');
const root=path.resolve('src/features/sales/sales-operation/customer-sales/add');
const mocks={ '@/services/common/mvc-session': { mvcParentOrigin() {} } },cache=new Map();
function load(file){file=path.resolve(file);if(cache.has(file))return cache.get(file).exports;const module={exports:{}};cache.set(file,module);
const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
new Function('require','module','exports',code)((name)=>Object.hasOwn(mocks,name)?mocks[name]:name.startsWith('.')?load(path.resolve(path.dirname(file),name+'.ts')):require(name),module,module.exports);return module.exports;}
const {defaultCoGstType,coGstRate,coLineGstErrors}=load(path.join(root,'co-gst.ts'));
const {normalizeCoHostContext,coContextCalculation}=load(path.join(root,'co-host-context.ts'));
const {createOrderLineDraft}=load(path.join(root,'order-line-draft.ts'));
const {CoSaveCoordinator}=load(path.join(root,'co-save-coordinator.ts'));
const header={company:'mock',type:'CO',customer:'00040001',salesPerson:'',flags:{taxInclusive:false},fields:{date:'2026-11-10',deliveryDate:'2026-11-12',currency:'USD',exchangeRate:'1',gstFixed:'0',roundingDifference:'0'}};
const context=normalizeCoHostContext({settings:{countryCode:'SG',roundingFormat:2},taxRateUnit:'fraction',taxRates:{' SR ':0.09,ZR:0},defaultGstType:'SR'});
assert.equal(defaultCoGstType('', '  ',context.defaultGstType),'SR');
assert.equal(defaultCoGstType('ZR','SR'),'ZR');
assert.equal(coGstRate(context.taxRates,' SR '),0.09);assert.equal(coGstRate(context.taxRates,'ZR'),0);assert.equal(coGstRate(context.taxRates,'UNKNOWN'),undefined);
let detail={company:'mock',product:'-0001',salesGstType:'SR'},cells=[],cursor=0;
mocks.react={useRef:(v)=>cells[cursor++]??=( {current:v}),useEffect:(fn)=>fn()};
mocks['../../product-maintenance/product-maintenance-api']={useGetMaintenanceProductQuery:()=>({currentData:{success:true,data:detail}})};
const {useCoLineGst}=load(path.join(root,'hooks/use-co-line-gst.ts'));
let draft=createOrderLineDraft(1,{date:'2026-11-10',deliveryDate:'2026-11-12',warehouse:'MAIN',gstType:'',quantity:3});Object.assign(draft,{product:'-0001',price:'2',uom:'EA'});
const render=()=>{cursor=0;return useCoLineGst('mock',draft,defaultCoGstType('', 'SR'),(gstType)=>{draft={...draft,details:{...draft.details,gstType}};});};
(async()=>{
render();assert.equal(draft.details.gstType,'SR');
let result=coContextCalculation(header,[draft],context);assert.equal(result.totals.subtotal,6);assert.equal(result.totals.gstAmount,0.54);assert.equal(result.totals.displayedBillAmount,6.54);
assert.deepEqual(coLineGstErrors([draft],context.taxRates),{});
async function saveResolved(line) {
  const calc=coContextCalculation(header,[line],context);
  const snapshot={header,lines:[line],modalDraft:null,unsupportedTabs:[],totals:calc.totals};
  const coordinator=new CoSaveCoordinator(snapshot,null,true);
  let savedBody;
  const identity={company:'mock',transactionType:'CO',transactionNumber:999,documentNumber:'MOCK'};
  const ok=await coordinator.save(snapshot,{
    serverRecalculatesTotals:true,progress(){},
    preflight:async()=>({errors:coLineGstErrors([line],context.taxRates),totals:calc.totals}),
    createHeader:async()=>identity,updateHeader:async()=>identity,
    createDetail:async(_header,_number,body)=>{savedBody=body;return {...identity,serialNumber:1,detailSerialNumber:1,product:'-0001'};},
  },true);
  assert.equal(ok,true,JSON.stringify(coordinator.errors));assert.equal(savedBody.gstType,line.details.gstType);
}
await saveResolved(draft);
// Explicit 0% selection survives later product detail hydration and editor remount.
render()();draft={...draft,gstTypeSelected:true,details:{...draft.details,gstType:'ZR'}};detail={...detail,salesGstType:'SR'};render();cells=[];render();assert.equal(draft.details.gstType,'ZR');
result=coContextCalculation(header,[draft],context);assert.equal(result.totals.gstAmount,0);assert.equal(result.totals.billAmount,6);await saveResolved(draft);
// Saved lines keep historical rates, but changing their code clears that rate.
const {overlayOrderLine}=load(path.join(root,'order-calculation-lines.ts'));
const saved={...draft,serverSerialNumber:1,gstRate:0.09};assert.equal(coContextCalculation(header,[saved],context).totals.gstAmount,0.54);
const edited=overlayOrderLine(saved,{details:{gstType:'BAD'}});assert.equal(edited.gstRate,undefined);assert.ok(coLineGstErrors([edited],context.taxRates)['line:1.gstType']);
draft={...draft,details:{...draft.details,gstType:'UNKNOWN'}};
result=coContextCalculation(header,[draft],context);assert.equal(result.totals,null);assert.equal(result.footerAmounts.subtotal,6);assert.equal(result.footerAmounts.totalLessTax,6);
const errors=coLineGstErrors([draft],context.taxRates);assert.match(errors['line:1.gstType'],/Item -0001.*active sales GST type/);
const snapshot={header,lines:[draft],modalDraft:null,unsupportedTabs:[],totals:null};const coordinator=new CoSaveCoordinator(snapshot,null,true);let writes=0;
const adapters={progress(){},preflight:async()=>({errors,totals:null,totalsBlockedByGst:result.missingInputs.length===1&&result.missingInputs[0]==='lines.gstRate'}),createHeader:async()=>{writes++;},createDetail:async()=>{writes++;},updateHeader:async()=>{writes++;}};
const before=structuredClone(draft);assert.equal(await coordinator.save(snapshot,adapters,true),false);assert.equal(writes,0);assert.equal(coordinator.errors.totals,undefined);assert.equal(coordinator.errors['line:1.gstType'],errors['line:1.gstType']);assert.deepEqual(draft,before);
// A separate missing operand must still report unavailable totals.
assert.equal(await coordinator.save(snapshot,{...adapters,preflight:async()=>({errors,totals:null,totalsBlockedByGst:false})},true),false);assert.ok(coordinator.errors.totals);
console.log('PASS: mocked customer 00040001 / product -0001, product/customer/company defaults, taxable 9%, valid 0%, preserved selection, edited code invalidation, unresolved item guard without duplicate totals, retained draft/subtotal.');
})().catch(e=>{console.error(e);process.exitCode=1;});
