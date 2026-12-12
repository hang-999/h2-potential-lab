// Exercise the actual controller's pure view and request-scheduling functions.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/training-ui.js','utf8');
const functions=['displaySnapshot','selection','requestInspection'].map(name=>source.split(/\r?\n/).find(line=>line.startsWith(' function '+name+'('))).join('\n');
const callbacks=new Map(),sent=[];let nextTimer=0;
const sessionState={version:1,snapshot:{step:8,datasetId:'dataset',data:[{id:1,split:'train',reference:1,prediction:10},{id:2,split:'validation',reference:2,prediction:20}],latest:{value:'after'},slice:{value:'after'}},sampleId:1,atomIndex:0,paramIndex:2,selection:{round:2,channel:1},trace:{token:9,targetStep:8,batchIds:[1],beforePredictions:[{id:1,prediction:3},{id:2,prediction:4}],afterPredictions:[{id:1,prediction:10},{id:2,prediction:20}],beforeMetrics:{value:'before'},afterMetrics:{value:'after'},beforeSlice:{value:'before'},afterSlice:{value:'after'}},phase:1,committed:true};
const sandbox={session:()=>sessionState,active:'soap',shown:true,inspectionTimer:0,renderInspector(){},worker:{postMessage:m=>sent.push(m)},setTimeout:fn=>{callbacks.set(++nextTimer,fn);return nextTimer;},clearTimeout:id=>callbacks.delete(id)};
vm.createContext(sandbox);vm.runInContext(functions+'\nthis.api={displaySnapshot,selection,requestInspection};',sandbox);
const before=JSON.stringify(sessionState.snapshot),d=sandbox.api.displaySnapshot();assert.equal(d.step,7);assert.equal(d.data[1].prediction,4,'validation replay must use frozen before prediction too');assert.equal(d.latest.value,'before');assert.equal(d.slice.value,'before');
sessionState.phase=4;const after=sandbox.api.displaySnapshot();assert.equal(after.step,8);assert.equal(after.data[1].prediction,20);assert.equal(JSON.stringify(sessionState.snapshot),before,'read-only display mutated active snapshot');
sessionState.trace=null;assert.equal(sandbox.api.displaySnapshot(),sessionState.snapshot);
sandbox.api.requestInspection({kernelRowOffset:16,kernelColOffset:32});const first=sessionState.inspectRequest;
sessionState.sampleId=2;sandbox.api.requestInspection({response:true});assert.equal(sessionState.inspectRequest,first+1,'new selection must invalidate replies before its delayed send');assert.equal(callbacks.size,1);
for(const callback of callbacks.values())callback();assert.equal(sent.length,1);assert.equal(sent[0].selection.sampleId,2);assert.equal(sent[0].selection.kernelRowOffset,16);assert.equal(sent[0].selection.kernelColOffset,32);assert.equal(sent[0].explainRequestId,first+1);assert.equal(sent[0].response,true);assert.equal(sent[0].type,'explain');
console.log('Training workspace: full-data frozen replay, immutable display, latest-selection scheduling and kernel pagination passed.');

// Compare labels with physical errors and the frozen solve. Never use training MSE for q.
const helpers=source.slice(source.indexOf('function lossReadings('),source.indexOf('/** The UI reads worker snapshots.'));
vm.runInContext(helpers,sandbox);
const mean=list=>list.reduce((a,b)=>a+b,0)/list.length;
function close(a,b){assert(Number.isFinite(a)&&Math.abs(a-b)<1e-10*(1+Math.abs(b)),a+' vs '+b);}
(async()=>{
 const {createEngine}=require('./training-engine.js'),{validate}=require('./training-data.js');
 for(const method of ['acsf','soap']){
  const e=await createEngine({method},{yieldControl:async()=>{}});
  const snap=await e.snapshot(),t=await e.prepareStep(),u=t.update,kernel=method==='soap',sigma=snap.normalization.sigma;
  const loss=Object.fromEntries(sandbox.lossReadings(kernel,u,sigma,true));
  assert(!sandbox.lossReadings(kernel,u,sigma,false).some(([label])=>label.startsWith('更新后')));
  assert.equal(t.batchIds.length,kernel?128:8);
  const train=new Set(snap.data.filter(q=>q.split==='train').map(q=>q.id));
  assert(t.batchIds.every(id=>train.has(id)));
  for(const [when,records] of [['更新前',t.beforePredictions],['更新后',t.afterPredictions]]){
   const predictions=new Map(records.map(q=>[q.id,q.prediction]));
   const data=snap.data.map(q=>({...q,prediction:predictions.get(q.id)})),chosen=data.filter(q=>t.batchIds.includes(q.id));
   const rows=sandbox.errorsForIds({...snap,data},t.batchIds);
   const mse=mean(chosen.map(q=>(q.prediction-q.reference)**2));
   close(loss[when+(kernel?'训练 MSE':'批次 MSE')],mse);
   assert.equal(rows.length,chosen.length);
   close(mean(rows.map(r=>r['归一化平方误差'])),mse/sigma**2);
   if(!kernel)close(loss[when+' L*'],mse/sigma**2);
   if(kernel)close(loss[when+' ‖r‖'],Math.hypot(...(when==='更新前'?u.cg.rBefore:u.cg.rAfter)));
  }
  if(kernel){
   const cg=u.cg;
   // Exercise actual initial SOAP data and the plotting code without a DOM.
   const plotHelpers=['escape','fmt','val','points'].map(n=>source.split(/\r?\n/).find(l=>l.startsWith('const '+n+'='))).join('\n');
   const svgContext=vm.createContext({session:()=>({snapshot:snap}),displaySnapshot:()=>snap,
      $:()=>({clientWidth:820}),chart:'slice',workspace:'overview',quantity:'energy',
      plotScale:'auto',comparisons:[],uid:'initial-soap'});
   vm.runInContext(plotHelpers+'\n'+source.slice(source.indexOf(' function chartData('),source.indexOf(' function renderPlot('))+'\n'+
     source.slice(source.indexOf(' function axisTicks('),source.indexOf(' function drawHistogram(')),svgContext);
   const data=svgContext.chartData(),svg=svgContext.drawPlot(data);
   assert.equal((svg.match(/class="tr-line-end"/g)||[]).length,2,'Both curves have room for endpoint labels on the initial desktop slice.');
   assert.equal((svg.match(/class="tr-probe-point"/g)||[]).length,2);
   close(data.probeY[0],snap.probe.reference);
   close(data.probeY[1],snap.probe.prediction);
   assert(!/NaN|tr-range-note/.test(svg));
   svgContext.$=()=>({clientWidth:320});svgContext.quantity='residual';
   const residual=svgContext.chartData();
   close(residual.probeY[0],0);close(residual.probeY[1],snap.probe.prediction-snap.probe.reference);
   assert(!/class="tr-line-end"/.test(svgContext.drawPlot(residual)),'Small screens keep the key outside the plot.');
   svgContext.plotScale='locked';
   assert.match(svgContext.drawPlot(data),/tr-range-note/);
   close(loss['更新前 q'],0);
   close(loss['更新后 q'],cg.Ap.reduce((q,ap,i)=>q+u.after[i]*(.5*cg.alpha*ap-cg.rBefore[i]),0));
   assert(loss['更新后 q']<loss['更新前 q']&&loss['更新后训练 MSE']>loss['更新前训练 MSE']);
  }
  console.log(method,'frozen sample count',t.batchIds.length,loss);
 }
 for(const regularization of [1e-10,1e-6,.001000001,1])assert.equal(validate({method:'soap',regularization}).regularization,regularization);
 for(const regularization of [0,1e-11,1.1])assert.throws(()=>validate({method:'soap',regularization}),e=>e.field==='regularization');
 assert.match(source,/numeric\('regularization','岭正则化 λ',1e-10,1,'any'/);
})().catch(e=>{console.error(e);process.exitCode=1;});
