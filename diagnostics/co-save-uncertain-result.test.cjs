const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript');
const root=path.resolve('src/features/sales/sales-operation/customer-sales/add');const cache=new Map();
function load(file){file=path.resolve(file);if(cache.has(file))return cache.get(file).exports;const module={exports:{}};cache.set(file,module);const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;new Function('require','module','exports',code)((name)=>name.startsWith('.')?load(path.resolve(path.dirname(file),name+'.ts')):require(name),module,module.exports);return module.exports;}
const {CoSaveCoordinator,coSaveFailure}=load(path.join(root,'co-save-coordinator.ts'));
const rejection={status:503,data:{success:false,statusCode:503,message:'The sales order menu item is not configured.',errors:null,data:null}};
const snapshot={header:{company:'mock',type:'CO',customer:'00040001',salesPerson:'',fields:{date:'2026-11-10',deliveryDate:'2026-11-12',currency:'USD',exchangeRate:'1',gstFixed:'0',roundingDifference:'0',narration:'keep my draft'},flags:{taxInclusive:false}},lines:[],modalDraft:null,unsupportedTabs:[]};
const receipt={company:'mock',transactionType:'CO',transactionNumber:9876,documentNumber:'MOCK-9876'};
const forbidden=async()=>{throw Error('unexpected adapter call');};
(async()=>{
 assert.equal(coSaveFailure(rejection,'header').uncertain,false);
 assert.equal(coSaveFailure(rejection).uncertain,true); // exception is header-specific
 for(const error of [
  {status:503,data:{message:'Service unavailable'}},
  {status:503,data:{message:rejection.data.message}},
  {status:503,data:{...rejection.data,success:true}},
  {status:500,data:rejection.data},
  {status:'FETCH_ERROR',error:'Response lost'},
  {status:'TIMEOUT_ERROR',error:'Request timed out'},
  {status:408,data:{message:'Request timed out'}},
  {status:'PARSING_ERROR',originalStatus:503,data:'upstream HTML'},
 ])assert.equal(coSaveFailure(error,'header').uncertain,true);
 let creates=0,configured=false;
 const adapters={progress(){},serverRecalculatesTotals:true,createHeader:async()=>{creates++;if(!configured)throw rejection;return receipt;},updateHeader:forbidden,createDetail:forbidden};
 const coordinator=new CoSaveCoordinator(snapshot,null,true);const original=structuredClone(snapshot);
 assert.equal(await coordinator.save(snapshot,adapters,true),false);
 assert.equal(coordinator.errors.header,rejection.data.message);assert.equal(coordinator.identity,null);assert.equal(creates,1);assert.deepEqual(snapshot,original);
 // Nothing retries automatically. A subsequent explicit Save can retry after correction.
 assert.equal(creates,1);configured=true;
 assert.equal(await coordinator.save(snapshot,adapters,true),true);assert.equal(creates,2);assert.equal(coordinator.identity.transactionNumber,9876);assert.deepEqual(coordinator.errors,{});
 // Once a header is confirmed, later edits update that number rather than create again.
 const edited=structuredClone(snapshot);edited.header.fields.narration='new edit';let updates=[];
 assert.equal(await coordinator.save(edited,{...adapters,createHeader:forbidden,updateHeader:async(_h,number)=>{updates.push(number);return receipt;}},true),true);assert.deepEqual(updates,[9876]);

 let lostCreates=0,serverRecord;
 const lostAdapters={...adapters,createHeader:async(header)=>{lostCreates++;serverRecord={receipt,header:structuredClone(header),lines:[]};throw {status:'FETCH_ERROR',error:'Response lost after commit'};}};
 const lost=new CoSaveCoordinator(snapshot,null,true);
 assert.equal(await lost.save(snapshot,lostAdapters,true),false);assert.equal(lostCreates,1);assert.match(lost.errors.header,/Response lost after commit.*Result uncertain/);
 assert.equal(await lost.save(snapshot,lostAdapters,true),false);assert.equal(lostCreates,1);assert.match(lost.errors.header,/Automatic retry is blocked.*Original failure: Response lost after commit/);assert.deepEqual(snapshot,original);
 // A verified read/reopen of that server order initializes existing-order mode.
 // Never guess a match or clear the uncertain create guard merely because a lookup is empty.
 const found={...snapshot,header:serverRecord.header,lines:serverRecord.lines};
 const resumed=new CoSaveCoordinator(found,serverRecord.receipt,true,{billAmount:0,gstAmount:0});
 assert.equal(await resumed.save(found,{...adapters,createHeader:forbidden,updateHeader:forbidden}),true);
 const pending=structuredClone(found);pending.header.fields.narration='retained edit after recovery';
 assert.equal(await resumed.save(pending,{...adapters,createHeader:forbidden,updateHeader:async(_h,number)=>{assert.equal(number,9876);return receipt;}},true),true);assert.equal(lostCreates,1);
 const unavailable=new CoSaveCoordinator(snapshot,null,true);let unavailableCreates=0;
 const unavailableAdapters={...adapters,createHeader:async()=>{unavailableCreates++;throw {status:503,data:{success:false,statusCode:503,message:'Database unavailable'}};}};
 assert.equal(await unavailable.save(snapshot,unavailableAdapters,true),false);assert.equal(await unavailable.save(snapshot,unavailableAdapters,true),false);assert.equal(unavailableCreates,1);
 console.log('PASS: exact pre-write menu rejection permits manual retry, configuration message/draft retained; generic 503/timeouts/lost responses stay guarded; original cause retained; verified existing order resumes with its number and no create replay. Mock adapters only.');
})().catch(error=>{console.error(error);process.exitCode=1;});
