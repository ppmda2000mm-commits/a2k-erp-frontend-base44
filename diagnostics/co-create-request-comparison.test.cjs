// Run from the repository root with diagnostics/compare-co-create-request.ps1.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript');
const {configureStore}=require('@reduxjs/toolkit');
const revision=process.argv[3] || 'b1692d0',root=process.cwd(),base='src/features/sales/sales-operation/customer-sales/add/';
function read(file,old){const rel=path.relative(root,file).replaceAll('\\','/');return old?fs.readFileSync(path.join(process.argv[2],rel),'utf8'):fs.readFileSync(file,'utf8');}
function loader(old,mocks){const cache=new Map();return function load(file){file=path.resolve(file);if(cache.has(file))return cache.get(file).exports;const module={exports:{}};cache.set(file,module);
const source=read(file,old).replaceAll('import.meta.env','({ VITE_NEW_API_BASE_URL: "/new-api" })');const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
new Function('require','module','exports',code)((name)=>Object.hasOwn(mocks,name)?mocks[name]:name.startsWith('@/')?load(path.resolve('src',name.slice(2)+'.ts')):name.startsWith('.')?load(path.resolve(path.dirname(file),name+'.ts')):require(name),module,module.exports);return module.exports;};}
const NativeRequest=global.Request;
global.Request=class extends NativeRequest {constructor(input,init){super(typeof input==='string'&&input.startsWith('/')?'https://frontend.mock'+input:input,init);}};
const requests=[];
global.fetch=async(request)=>{requests.push({url:request.url,method:request.method,authorization:request.headers.get('Authorization'),contentType:request.headers.get('Content-Type'),body:await request.json()});return new Response(JSON.stringify({success:false,statusCode:503,message:'The sales order menu item is not configured.',errors:null,data:null}),{status:503,headers:{'Content-Type':'application/json'}});};
async function execute(old){
 const mocks={
 '@/services/common/auth-token':{getAccessToken:async()=> 'mock-token',renewAccessToken:async()=>{throw Error('unexpected token renewal');},ApiTokenRequiredError:class extends Error{}},
 '@/services/common/mvc-session':{assertMvcSessionActive(){},checkMvcSession:async()=>{},MvcSessionExpiredError:class extends Error{}},
 };
 const load=loader(old,mocks);const {coHeaderApi:api}=load(base+'customer-sales-add-api.ts');
 const store=configureStore({reducer:{[api.reducerPath]:api.reducer},middleware:get=>get().concat(api.middleware)});
 const unused=()=>[()=>{throw Error('unexpected detail/shipping write or read');}];
 mocks['../customer-sales-add-api']={useSaveCoHeaderMutation:()=>[(args)=>store.dispatch(api.endpoints.saveCoHeader.initiate(args))],useCreateOrderItemMutation:unused,useUpdateSalesOrderDetailMutation:unused,useLazyGetSavedSalesOrderQuery:unused,useSaveSalesOrderShippingMutation:unused};
 mocks['../customer-sales-additional-api']={useSaveSalesOrderAdditionalDetailMutation:unused};
 mocks.react={useRef:(value)=>({current:value}),useState:(value)=>{let cell=typeof value==='function'?value():value;return [cell,(next)=>{cell=typeof next==='function'?next(cell):next;}];},useLayoutEffect:(fn)=>fn()};
 const source=read(path.resolve(base+'hooks/use-customer-sales-add.ts'),old);
 const companyExpression=source.match(/const company = (.*);/)[1];
 const company=new Function('deliveryContext','return '+companyExpression)({company:' nn '});assert.equal(company,'nn');
 const snapshot={header:{company,type:'CO',customer:'00040001',salesPerson:'',flags:{taxInclusive:false,b2b:false,notify:false},fields:{date:'2026-11-10',deliveryDate:'2026-11-12',currency:'USD',exchangeRate:'1',gstFixed:'0',roundingDifference:'0',docNo:'',narration:'unsaved narration'}},lines:[],modalDraft:null,unsupportedTabs:[],totals:{billAmount:0,gstAmount:0}};
 const original=structuredClone(snapshot);
 const {useCoSave}=load(base+'hooks/use-co-save.ts');const state=useCoSave(snapshot,undefined,async()=>({errors:{},totals:snapshot.totals}));
 assert.equal(await state.saveOrder(true),false);assert.deepEqual(snapshot,original);assert.equal(state.savedIdentity,null);
 assert.match(state.currentErrors().header,/menu item is not configured/);
 store.dispatch(api.util.resetApiState());return companyExpression;
}
function saveHandler(old){const source=read(path.resolve('src/pages/sales/customer-sales-order-add-page.tsx'),old);return source.slice(source.indexOf('  const saveAndExit ='),source.indexOf('\n  };',source.indexOf('  const saveAndExit ='))+5).replaceAll('\r','');}
(async()=>{
 assert.equal(saveHandler(false),saveHandler(true));
 assert.equal(await execute(true),await execute(false));
 assert.equal(requests.length,2);assert.deepEqual(requests[0],requests[1]);
 assert.equal(requests[1].url,'https://frontend.mock/new-api/api/SalesOrders/CreateSalesOrderHeader/nn/CO');assert.equal(requests[1].method,'POST');assert.equal(requests[1].authorization,'Bearer mock-token');
 // Compare actual Vite proxy functions with old and current environment settings.
 const {loadEnv}=await import('vite');const currentEnv=loadEnv('development',root,'');
 const oldEnv=Object.fromEntries(read(path.resolve('.env.development'),true).split(/\r?\n/).filter(line=>line&&!line.startsWith('#')).map(line=>line.split('=')));
 const vm=require('node:vm');function proxy(old,env){const source=read(path.resolve('vite.config.ts'),old);const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;const module={exports:{}};vm.runInNewContext(code,{module,exports:module.exports,__dirname:root,process,require:(name)=>name==='vite'?{defineConfig:fn=>fn,loadEnv:()=>env}:name==='path'?path:()=>({})});return module.exports.default({mode:'development'}).server.proxy['/new-api'];}
 const previous=proxy(true,oldEnv),current=proxy(false,currentEnv);assert.equal(current.target,previous.target);assert.equal(current.target,'https://localhost:7216');assert.equal(current.changeOrigin,previous.changeOrigin);assert.equal(current.secure,previous.secure);assert.equal(current.rewrite('/new-api/api/SalesOrders/CreateSalesOrderHeader/nn/CO'),'/api/SalesOrders/CreateSalesOrderHeader/nn/CO');
 console.log('PASS: current vs '+revision+': same Save handler, trusted company expression, authenticated POST URL, headers/body, and development proxy target/rewrite. Both mocked 503 responses retain the draft. No live order submitted.');
})().catch(e=>{console.error(e);process.exitCode=1;});
