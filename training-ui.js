import './training-data.js';
import './training-diagnostics.js';
import {createTrainingInspector} from './training-inspector.js';

// The solver and the gradient-based models use different objectives and units.
const trainingCopy={
  "重置":"Reset",
  "预测结果":"Prediction",
  "A · 伸缩与弯曲":"A · Stretch/bend",
  "B · 四配位":"B · Tetrahedral",
  "C · 角关联":"C · Angular",
  "标量消息":"Scalar messages",
  "向量消息 · PaiNN":"Vectors · PaiNN",
  "张量消息 · NequIP":"Tensors · NequIP",
  "高阶关联 · MACE":"Correlations · MACE",
  "知道了":"Got it",
  "原理观察":"Principle",
  "训练实验":"Training",
  "＋1 迭代":"+1 iteration",
  "验证 RMSE / eV":"Val. RMSE / eV",
  "模型与计算":"Model & math",
  "样本与批次":"Samples & batches",
  "训练模型":"Train model",
  "训练设置": "Settings",
  "四阶段讲解": "Guided step",
  "先看初始误差，再用四阶段讲解检查一次更新。": "Check the initial error, then inspect one update in Guided step.",
  "模型": "Model",
  "当前模型": "Current model",
  "样本与求解": "Data & solver",
  "核回归训练集": "Training set for kernel regression",
  "所有训练构型共同参与核求解。验证构型仅用于评估。": "The solver uses the entire training set. Validation structures are held out for evaluation.",
  "求解中": "Solving",
  "待求解": "Ready to solve",
  "开始求解": "Solve",
  "继续求解": "Resume",
  "求解前目标梯度": "Objective gradient before this iteration",
  "更新前系统残差范数": "System residual norm before",
  "搜索步长 a": "Search step length a",
  "参数数量": "Parameter count",
  "实际学习率": "Effective learning rate",
  "选中参数梯度": "Selected gradient",
  "构型编号": "Structure ID",
  "更新前预测": "Prediction before update",
  "参考能量": "Reference energy",
  "完整训练集误差（更新前）": "All training errors before update",
  "本批实际误差（更新前）": "Batch errors before update",
  "完整训练集": "Entire training set",
  "归一化平方误差": "Normalized squared error",
  "参考/eV": "Reference/eV",
  "预测/eV": "Prediction/eV",
  "误差/eV": "Error/eV",
  "训练集 σE": "Training σE",
  "对照同一数据集的验证误差、更新次数和参数量。": "Compare validation errors, iteration counts and parameter counts on the same data.",
  "所选参数的逐样本批次梯度贡献": "Per-sample contributions to the selected batch gradient",
  "准备四阶段讲解并进入反向阶段，可查看所选参数的逐样本梯度贡献。": "Start Guided step and advance to backpropagation to inspect sample contributions.",
  "参考环境的核相似度与当前系数共同形成预测。": "Predictions combine kernel similarities with the current coefficients.",
  "y 为标准化训练能量。共轭梯度求解二次目标 q，系统残差 r = y − (K + λI)α。": "y is the standardized training energy vector. Conjugate gradients minimize the quadratic q with system residual r = y − (K + λI)α.",
  "用当前线性系统残差构造共轭搜索方向。": "Construct a conjugate search direction from the system residual.",
  "q 可以为负。降低 q 时，系统残差范数和能量 MSE 都可能暂时上升。": "q may be negative. Both the system residual norm and the energy MSE can temporarily rise as q decreases.",
  "优化器使用无量纲 L*。本批能量 MSE 除以训练集能量方差 σE²，得到下表归一化平方误差的均值。": "The optimizer minimizes dimensionless L*. Dividing the batch energy MSE by the training energy variance σE² gives the mean of the normalized squared errors below.",
  "优化器已更新一次。无量纲 L* 乘以训练集能量方差 σE²，得到本批能量 MSE。": "The optimizer has taken one step. The batch energy MSE equals dimensionless L* times the training energy variance σE².",
  "实测": "Measured",
  "训练中": "Training",
  "冻结参数": "Frozen parameters",
  "讲解批次": "Guided batch",
  "选中或最近更新批次": "Selected or last updated batch",
  "当前预测": "Prediction",
  "当前参考": "Reference",
  "模型与指标来自同一迭代":"Model and metrics use the same iteration",
  "更新前 q": "Before · q",
  "更新前 ‖r‖": "Before · ‖r‖",
  "更新前 L*": "Before · L*",
  "更新前训练 MSE": "Before · training MSE",
  "更新前批次 MSE": "Before · batch MSE",
  "更新后 q": "After · q",
  "更新后 ‖r‖": "After · ‖r‖",
  "更新后 L*": "After · L*",
  "更新后训练 MSE": "After · training MSE",
  "更新后批次 MSE": "After · batch MSE"
};
globalThis.MLIPi18n?.register(trainingCopy,[
 [/切片探针 · 迭代 (\d+)/g,'Scan probe · iteration $1'],
 [/同一模型 · 迭代 (\d+)/g,'Same model · iteration $1'],
 [/全部训练构型共同参与求解 · 迭代 (\d+)/g,'All training structures · iteration $1'],
 [/\b(\d+) 个构型/g,'$1 structures']
],Object.fromEntries(Object.entries(trainingCopy).filter(([k])=>k.length>=4)));
// CSS masks leave translated button text and its accessible name intact.
function installLabIcons(root) {
 if (typeof globalThis.courseIcon !== 'function') return;
 for(const icon of ['play','pause','rotate-ccw','settings-2','layers','orbit','view','focus','chevron-down']) {
  const svg=globalThis.courseIcon(icon,16);
  if(svg)root.style.setProperty('--lab-'+icon,'url("data:image/svg+xml,'+encodeURIComponent(svg.includes('xmlns=')?svg:svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))+'")');
 }
}
const Diagnostics=globalThis.MLIPDiagnostics;
const METHODS={
 acsf:{name:'ACSF · 元素网络',case:'A',detail:'固定径向与角向描述符，训练元素分支网络的全部权重。',formula:'Gᵢ/2 → 标准化 → MLPZᵢ；Ê = μE + σE(offset + Σεᵢ)',family:'固定表示 / 可训练网络'},
 soap:{name:'SOAP · 核回归',case:'A',detail:'真实 SOAP 功率谱形成核，迭代求解正则化回归系数。',formula:'Ê(X) = μE + σE Σₙ αₙ K(X, Xₙ)',family:'固定表示 / 核系数求解'},
 moments:{name:'多体基 · 线性回归',case:'A',detail:'对模型系数线性；径向矩与角向收缩对原子坐标非线性。',formula:'Ê(X) = μE + σE (b + Σₖ cₖ Bₖ(X))',family:'固定多体基 / 可训练系数'},
 messages:{name:'标量消息网络',case:'B',detail:'元素嵌入、消息过滤、节点更新与能量读出共同训练。',formula:'mᵢ = 0.5 Σⱼ mⱼ→ᵢ；hᵢ′ = U(hᵢ,mᵢ)',family:'可学习表示 / 标量通道'},
 vectors:{name:'标量＋向量 · PaiNN 思想',case:'B',detail:'用标量门控和向量运算保持等变；学习内部消息参数。',formula:'Aᵢᵛ = ½ Σⱼ mᵛⱼ→ᵢ；vᵢ′ = gᵢ (Aᵢᵛ + ½ vᵢ)',family:'可学习表示 / 等变向量'},
 harmonics:{name:'张量消息 · NequIP 思想',case:'B',detail:'在 0e、1o、2e 表示中进行有限耦合路径的真实训练。',formula:'Aᵢ = ½ Σⱼ mⱼ→ᵢ；mⱼ→ᵢ ∼ W(rᵢⱼ) [hⱼ ⊗ Y(r̂ᵢⱼ)]',family:'可学习表示 / 等变张量'},
 mace:{name:'高阶关联 · MACE 思想',case:'C',detail:'学习邻居嵌入、高阶收缩和读出；关联阶数与消息轮数分别调整。',formula:'Aᵢ = ½ Σⱼ φᵢⱼ；Bᵢ⁽ν⁾ = [Aᵢ ⊗ ⋯ ⊗ Aᵢ]₀ₑ',family:'可学习表示 / 高阶关联'}
};
const CASES={A:'A · 三原子伸缩与弯曲',B:'B · 四配位团簇',C:'C · 高阶角关联'};
const defaults=method=>({method,case:METHODS[method].case,n:160,batch:8,epochs:300,seed:42,lr:.003,optimizer:'adam',schedule:'cosine',hidden:[16,16],channels:4,rounds:2,radial:3,lmax:2,correlation:3,cutoff:3,angleMessages:false,radialOnly:false,regularization:1e-6});
const clone=x=>JSON.parse(JSON.stringify(x));
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(n,d=4)=>Number.isFinite(n)?((Math.abs(n)>0&&Math.abs(n)<10**(-d))||Math.abs(n)>=1e5?n.toExponential(2):n.toFixed(d)):'—';
const val=x=>x?.reference??x?.energy??x?.target;
const points=s=>Array.isArray(s)?s:(s?.points??[]);
const save=(name,text,type='application/json')=>{const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);};

/** Only reveal the candidate result after the frozen step has been committed. */
function lossReadings(kernel,update,sigma,committed){
 const before=update.batchBefore,after=update.batchAfter;
 if(kernel){
  const rows=[['更新前 q',update.objectiveBefore],['更新前 ‖r‖',Math.sqrt(update.cg.rrBefore)],['更新前训练 MSE',before,'eV²']];
  if(committed)rows.push(['更新后 q',update.objectiveAfter],['更新后 ‖r‖',Math.sqrt(update.cg.rrAfter)],['更新后训练 MSE',after,'eV²']);
  return rows;
 }
 const rows=[['更新前 L*',before/(sigma*sigma)],['更新前批次 MSE',before,'eV²'],['训练集 σE',sigma,'eV']];
 if(committed)rows.push(['更新后 L*',after/(sigma*sigma)],['更新后批次 MSE',after,'eV²']);
 return rows;
}

function errorsForIds(display,ids){
 const byID=new Map(display.data.map(row=>[row.id,row]));
 return ids.map(id=>{
  const {reference,prediction}=byID.get(id),error=prediction-reference;
  return {构型:id,'参考/eV':reference,'预测/eV':prediction,'误差/eV':error,'归一化平方误差':(error/display.normalization.sigma)**2};
 });
}

/** The UI reads worker snapshots. It never changes numerical model parameters. */
export function createTrainingLab(host,{createScene,onError=()=>{},onMethodChange=null}={}){
 const uid='train-'+Math.random().toString(36).slice(2,8),sessions=new Map(),comparisons=[];let active='acsf',shown=false,scene=null,chart='slice',plotScale='auto',probeTimer=0,pendingProbe=null,renderTimer=0,animationFrame=0,workspace='overview',quantity='energy',diagnosticSplit='validation',symmetryMode=false,symmetryChoice=null,inspector=null,inspectionTimer=0;
 const $=id=>host.querySelector(`[data-tr="${id}"]`),post=(type,extra={})=>{const s=session();if(['prepare','cancel','step','play'].includes(type))s.lessonRequest=(s.lessonRequest||0)+1;if(type==='prepare')s.preparing=true;if(['cancel','step','play'].includes(type))s.preparing=false;if(['prepare','cancel','commit'].includes(type))extra={...extra,lessonRequest:s.lessonRequest||0};if(type==='select')extra={sampleId:s.sampleId,atomIndex:s.atomIndex,paramIndex:s.paramIndex,...extra};if(type==='probe')s.sampleId=null;if(['probe','select'].includes(type))extra={...extra,viewRequestId:++s.viewRequestId};worker.postMessage({type,session:active,version:s.version,...extra});};
 let onboardingDismissed=false;try{onboardingDismissed=localStorage.getItem('mlip-training-intro-dismissed')==='1';}catch{}
 const session=()=>sessions.get(active);
 host.classList.add('training-lab');host.hidden=true;
 host.innerHTML=`
 <div class="tr-heading"><div><span class="tr-eyebrow" data-tr="family"></span><h1 data-tr="title"></h1></div><span class="tr-teaching">真实训练 · 教学简化模型</span></div>
 <section class="tr-session-picker" data-tr="session-picker" hidden><label>待验证的训练会话 <select data-tr="symmetry-session" aria-label="选择对称性验证模型"></select></label><span data-tr="session-help"></span></section>
 <div class="tr-toolbar"><label>模型<select data-tr="method">${Object.entries(METHODS).map(([id,m])=>`<option value="${id}">${m.name}</option>`).join('')}</select></label><label>案例<select data-tr="case">${Object.entries(CASES).map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select></label><button data-tr="settings">模型与训练设置</button><span class="tr-data-label">解析教学势 · 非 DFT 数据</span></div>
 <p class="tr-operator-note" data-tr="operator-note" hidden></p>
 <div class="tr-state-row"><strong data-tr="training-status" role="status">初始化中</strong><span data-tr="initialization-note"></span></div>
 <div data-tr="onboarding" class="tr-onboarding" hidden><p>先看初始误差，再用四阶段讲解检查一次更新。</p><button data-tr="intro-close" aria-label="关闭首次训练提示">知道了</button></div>
 <div data-tr="error" class="tr-alert" role="alert" hidden></div>
 <div data-tr="progress" class="tr-progress" role="status" hidden><span data-tr="progress-text">准备真实数据与模型…</span><progress data-tr="progress-bar" max="1"></progress></div>
 <div data-tr="dirty" class="tr-dirty" hidden><span>设置尚未应用；当前模型已暂停，已提交结果保留。</span><button data-tr="apply-top" class="primary">应用并重新初始化</button><button data-tr="undo-top">撤销编辑</button></div>
 <details class="tr-settings" data-tr="drawer"><summary>高级设置与导入导出</summary><div class="tr-settings-body"><p>模型、数据或训练参数修改后，点击“应用并重新初始化”。相机、探针和播放速度立即生效。</p><div data-tr="fields" class="tr-fields"></div><div class="tr-settings-actions"><label>每秒更新上限<input type="number" data-tr="speed" min="1" max="100" step="1" value="30"></label><button data-tr="csv">导出 CSV</button><button data-tr="apply" class="primary">应用并重新初始化</button><button data-tr="undo">撤销编辑</button><button data-tr="defaults">恢复默认（待应用）</button><button data-tr="export-config">导出配置 JSON</button><button data-tr="import-config">导入配置</button><input data-tr="config-file" type="file" accept=".json,application/json" hidden></div><p class="tr-note">配置文件不保存训练权重和进度。固定种子与同一配置可重现实验。</p></div></details>
 <div class="tr-workspace"><div class="tr-visual">
 <section class="tr-scene-card"><div class="tr-card-title"><h2>选中构型</h2><span data-tr="sample-status" class="tr-note"></span><button data-tr="fit-scene">适配结构</button></div><div data-tr="scene" class="tr-scene"></div><div class="tr-atom-row"><span>原子</span><div data-tr="atom-buttons"></div><output data-tr="atom-info"></output></div><div class="tr-prediction"><div><span>参考能量</span><strong data-tr="reference">—</strong></div><div><span>模型预测</span><strong data-tr="prediction">—</strong></div><div><span>预测 − 参考</span><strong data-tr="residual">—</strong></div></div></section>
 <section class="tr-chart-card"><div class="tr-chart-tabs" role="tablist" aria-label="训练图表"><button data-chart="slice" role="tab" aria-selected="true">能量切片</button><button data-chart="scatter" role="tab" aria-selected="false">验证集拟合</button><button data-chart="history" role="tab" aria-selected="false">误差历史</button><label>纵轴<select data-tr="scale"><option value="locked">锁定参考范围</option><option value="auto" selected>自动</option></select></label></div><div class="tr-svg-holder" data-tr="plot"></div><div data-tr="plot-legend" class="tr-plot-legend"></div><div class="tr-probe"><label>扫描<select data-tr="axis"><option value="angle">夹角 / °</option><option value="bond">键长 / Å</option></select></label><input type="range" data-tr="probe" aria-label="能量切片探针" min="0" max="1" step="0.001" value=".5"><output data-tr="probe-value">—</output></div><p data-tr="slice-note" class="tr-note">一维切片固定其他自由度；验证指标使用完整验证集。</p></section>
 </div><aside class="tr-calculation">
 <section class="tr-stage-card"><div class="tr-card-title"><h2>一次真实更新</h2><span data-tr="stage-badge" class="tr-stage-badge">实时观察</span></div><div data-tr="stage-tabs" class="tr-stages" role="tablist" aria-label="训练计算阶段"></div><h3 data-tr="stage-title">前向计算</h3><p data-tr="stage-description"></p><div data-tr="formula" class="tr-formula"></div><div data-tr="stage-values" class="tr-core-values"></div><div class="tr-stage-actions"><button data-tr="lesson" class="primary">准备下一次更新</button><button data-tr="next-stage" hidden>下一阶段 →</button><button data-tr="replay" hidden>回放</button><button data-tr="cancel" hidden>退出讲解</button><label>动画<select data-tr="animation"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select></label></div><p data-tr="transaction-note" class="tr-note">前三阶段读取冻结记录；提交时仅更新一次参数。</p><details class="tr-calculation-detail"><summary>查看选中样本的实际计算</summary><div data-tr="model-trace"></div></details></section>
 <section class="tr-metrics-card"><div class="tr-card-title"><h2>完整数据集误差</h2><span data-tr="metric-step" class="tr-note"></span></div><div class="tr-metrics"><div><span>训练 RMSE / eV</span><strong data-tr="train-rmse">—</strong><small data-tr="train-extra"></small></div><div><span>验证 RMSE / eV</span><strong data-tr="val-rmse">—</strong><small data-tr="val-extra"></small></div></div><p data-tr="baseline" class="tr-note"></p></section>
 <details class="tr-checks"><summary>直接解、对称性与能量梯度检查</summary><button data-tr="direct" hidden>计算只读直接解对照</button><div data-tr="direct-result"></div><button data-tr="force">计算选中构型的力与变换残差</button><div data-tr="checks"></div><p class="tr-note">力不参与本版训练。模型力由能量中心差分近似；潜在向量不等于物理受力。</p></details>
 </aside></div>
 <div class="tr-controls"><div class="tr-control-buttons"><button data-tr="play" class="primary">开始训练</button><button data-tr="step">＋1 Step</button><button data-tr="reset">重置</button></div><div class="tr-counts"><strong data-tr="count">Step 0</strong><span data-tr="epoch">等待初始化</span></div><div class="tr-score"><span>验证 RMSE / eV</span><strong data-tr="score">—</strong></div></div>
 <details class="tr-data-details"><summary>数据、当前 Batch 与实验说明</summary><p data-tr="model-detail"></p><p data-tr="case-detail"></p><div class="tr-data-legend"><span>蓝底：训练构型</span><span>橙底：验证构型</span><span data-tr="batch-key">外框：当前 Batch</span></div><div class="tr-residual-legend" aria-label="绝对残差（eV）"><strong>|预测 − 参考| / eV</strong><span class="res-low">&lt; 0.05</span><span class="res-med">0.05–&lt;0.15</span><span class="res-high">0.15–&lt;0.35</span><span class="res-extreme">≥ 0.35</span></div><div data-tr="sample-grid" class="tr-samples"></div><p data-tr="dataset-id" class="tr-note"></p></details><details class="tr-data-details"><summary>本次会话中的模型比较</summary><p>对照同一数据集的验证误差、更新次数和参数量。</p><div data-tr="comparison" class="tr-comparison"></div></details>`;
 host.insertBefore(host.querySelector('.tr-controls'),host.querySelector('.tr-workspace'));
 // Short labels are presentation-only. Keep native option values, the current
 // selection, keyboard navigation and full descriptions for accessibility.
 const narrowToolbar=matchMedia('(max-width: 570px)');
 function compactToolbarLabels(){
  const cases={A:'A · 伸缩与弯曲',B:'B · 四配位',C:'C · 角关联'};
  const models={messages:'标量消息',vectors:'向量消息 · PaiNN',harmonics:'张量消息 · NequIP',mace:'高阶关联 · MACE'};
  for(const name of ['case','method'])for(const option of $(name).options){
    const id=option.value,full=name==='case'?CASES[id]:METHODS[id].name;
    option.setAttribute('aria-label',full);
    option.textContent=narrowToolbar.matches?((name==='case'?cases:models)[id]??full):full;
  }
 }
 compactToolbarLabels();
 narrowToolbar.addEventListener('change',compactToolbarLabels);
 buildWorkspace();
 const source=document.getElementById('training-worker-source');
 if(!source)throw new Error('缺少训练 Worker 源码');
 const workerURL=URL.createObjectURL(new Blob([source.textContent],{type:'text/javascript'})),worker=new Worker(workerURL);
 inspector=createTrainingInspector($('inspector'),{onSelect:selectCalculation,onExplain:options=>requestInspection(options),onSymmetry:options=>requestSymmetry(options),onSample:selectSample});
 function buildWorkspace(){
  installLabIcons(host);
  const old=host.querySelector('.tr-workspace'),tabs=document.createElement('nav'),pages=document.createElement('div');
  tabs.className='tr-workspace-nav';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','训练工作区');
  tabs.innerHTML=[['overview','拟合与诊断'],['computation','模型与计算'],['data','样本与批次']].map(([id,label])=>`<button role="tab" data-workspace="${id}" id="${uid}-${id}-tab" aria-controls="${uid}-${id}" aria-selected="${id==='overview'}" tabindex="${id==='overview'?0:-1}">${label}</button>`).join('');
  pages.className='tr-workspace-pages';pages.innerHTML=['overview','computation','data'].map(id=>`<section data-panel="${id}" role="tabpanel" id="${uid}-${id}" aria-labelledby="${uid}-${id}-tab" ${id==='overview'?'':'hidden'}></section>`).join('');
  host.insertBefore(tabs,old);host.insertBefore(pages,old);const panel=id=>pages.querySelector(`[data-panel="${id}"]`);
  panel('overview').appendChild(old);
  const controls=host.querySelector('.tr-control-buttons');
  controls.insertBefore($('lesson'),$('reset'));
  $('lesson').textContent='四阶段讲解';
  $('settings').textContent='训练设置';$('settings').title='训练设置';$('settings').setAttribute('aria-label','训练设置');
  $('drawer').id=uid+'-settings';
  $('settings').setAttribute('aria-controls',$('drawer').id);
  $('settings').setAttribute('aria-expanded',String($('drawer').open));
  $('drawer').ontoggle=()=>$('settings').setAttribute('aria-expanded',String($('drawer').open));
  host.querySelector('.tr-controls').appendChild($('training-status'));
  host.querySelector('.tr-state-row').hidden=true;
  const modelChoice=$('method').parentElement;
  modelChoice.classList.add('tr-model-choice');
  modelChoice.firstChild.replaceWith(Object.assign(document.createElement('span'),{className:'tr-sr',textContent:'模型'}));
  $('case').parentElement.classList.add('tr-case-choice');

  const calculation=host.querySelector('.tr-calculation'),stage=host.querySelector('.tr-stage-card');
  panel('computation').innerHTML='<div class="tr-computation-grid"><div class="tr-compute-context"></div><div class="tr-compute-body"><div data-tr="inspector"></div></div></div>';
  panel('computation').prepend(stage);
  const brief=document.createElement('section');
  brief.className='tr-explanation';
  brief.innerHTML='<h2>当前模型</h2><p data-tr="overview-detail"></p><div class="tr-formula" data-tr="overview-formula"></div>';
  brief.append($('operator-note'),$('initialization-note'),host.querySelector('.tr-data-label'),$('onboarding'));
  calculation.querySelector('.tr-metrics-card').after(brief);
  const predictionPanel=host.querySelector('.tr-prediction');
  predictionPanel.insertAdjacentHTML('afterbegin','<h2>预测结果</h2>');
  calculation.prepend(predictionPanel);

  const stageDetails=document.createElement('details');stageDetails.className='tr-stage-summary';stageDetails.innerHTML='<summary>当前阶段：公式、损失与更新说明</summary>';
  for(const name of ['stage-title','stage-description','formula','stage-values'])stageDetails.appendChild($(name));stage.appendChild(stageDetails);
  const detail=stage.querySelector('.tr-calculation-detail');detail.hidden=true;
  stage.querySelector('.tr-stage-actions').insertAdjacentHTML('afterbegin','<button data-tr="prev-stage">← 上一步</button><button data-tr="pause-animation">暂停动画</button>');
  stage.querySelector('.tr-card-title').insertAdjacentHTML('afterend','<div class="tr-lesson-selection"><label>讲解构型<select data-tr="lesson-sample"></select></label><button data-tr="inspect-pause">暂停并检查当前模型</button></div>');
  stage.insertAdjacentHTML('beforeend','<div data-tr="lesson-losses" class="tr-batch-losses" hidden></div>');
  const details=Array.from(host.querySelectorAll('.tr-data-details'));details[0].open=true;panel('data').appendChild(details[0]);details[0].insertAdjacentHTML('afterbegin','<div class="tr-data-heading"><h2>真实样本与更新队列</h2><p>训练与验证分开显示；点击构型联动拟合、模型计算和当前梯度。</p></div>');
  details[0].querySelector('summary').hidden=true;
  $('sample-grid').insertAdjacentHTML('beforebegin','<div data-tr="batch-queue" class="tr-batch-queue"></div><div data-tr="batch-detail" class="tr-batch-detail"></div><h3>训练构型</h3>');
  $('sample-grid').insertAdjacentHTML('afterend','<h3>验证构型 · 不参与更新</h3><div data-tr="validation-grid" class="tr-samples"></div>');
  details[1].open=false;panel('overview').appendChild(details[1]);details[1].querySelector('summary').textContent='冻结实验对照 · 最多三个';
  $('comparison').insertAdjacentHTML('beforebegin','<div class="tr-comparison-actions"><button data-tr="freeze">保存当前结果为对照</button><button data-tr="clear-comparisons">清除全部对照</button><span data-tr="comparison-status" role="status"></span></div>');
  const chartTabs=host.querySelector('.tr-chart-tabs');chartTabs.querySelector('label').insertAdjacentHTML('beforebegin','<button data-chart="histogram" role="tab" aria-selected="false">残差分布</button><button data-chart="bond-error" role="tab" aria-selected="false">键长误差</button><button data-chart="angle-error" role="tab" aria-selected="false">夹角误差</button>');
  $('plot').insertAdjacentHTML('beforebegin','<div class="tr-analysis-options"><div class="tr-quantity"><button data-quantity="energy" aria-pressed="true">能量</button><button data-quantity="residual" aria-pressed="false">残差</button></div><label>数据划分<select data-tr="diagnostic-split"><option value="validation">验证集</option><option value="train">训练集</option><option value="all">全部（分色）</option></select></label></div>');
  host.querySelector('.tr-probe').insertAdjacentHTML('afterbegin','<label>扫描来源<select data-tr="scan-mode"><option value="baseline">基准切片</option><option value="local">当前构型局部扫描</option></select></label>');
  $('axis').insertAdjacentHTML('beforeend','<option value="bond2">第二条中心键 / Å</option>');
  calculation.insertAdjacentHTML('beforeend','<details class="tr-error-list"><summary>误差最大的构型</summary><p data-tr="error-list-label"></p><div data-tr="error-list"></div></details>');
  tabs.querySelectorAll('button').forEach((b,i,all)=>{b.onclick=()=>selectWorkspace(b.dataset.workspace,true);b.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const n=e.key==='Home'?0:e.key==='End'?all.length-1:(i+(e.key==='ArrowRight'?1:-1)+all.length)%all.length;all[n].click();all[n].focus();}};});
 }
 function selectWorkspace(value,focus=false){workspace=value;const current=session();if(current){current.workspace=value;chart=current.trace||value==='computation'?'slice':current.overviewChart??'slice';}host.dataset.trainingWorkspace=value;host.querySelectorAll('[data-panel]').forEach(el=>el.hidden=el.dataset.panel!==value);host.querySelectorAll('[data-workspace]').forEach(el=>{const selected=el.dataset.workspace===value;el.setAttribute('aria-selected',String(selected));el.tabIndex=selected?0:-1;});
  const visual=host.querySelector('.tr-visual'),destination=workspace==='computation'?host.querySelector('.tr-compute-context'):host.querySelector('.tr-workspace');if(destination&&visual.parentElement!==destination)destination.prepend(visual);
  const predictions=host.querySelector('.tr-prediction');
  const container=value==='computation'?host.querySelector('.tr-scene-card'):host.querySelector('.tr-calculation');
  if(predictions.parentElement!==container){
   if(value==='computation')container.append(predictions);else container.prepend(predictions);
  }
  scene?.setVisible(shown&&value!=='data');render();if(value==='computation')requestInspection();
 }
 function selection(){const s=session();return{round:1,channel:0,...s.selection,atomIndex:s.atomIndex,paramIndex:s.paramIndex,sampleId:s.sampleId??null};}
 function selectCalculation(patch){const s=session();if(!s)return;if(Number.isInteger(patch.paramIndex)&&!patch.blockId){const block=s.snapshot?.modelCatalog?.blocks?.find(b=>b.parameterIndices.includes(patch.paramIndex));if(block)patch={...patch,blockId:block.id};}if(patch.sampleId!=null&&s.trace&&!s.trace.batchIds.includes(patch.sampleId)){error('当前讲解只展开已冻结的构型；请退出讲解后选择其他参考构型。');return;}s.selection={...selection(),...patch};s.inspection=null;s.symmetryPending=false;s.symmetry=null;if(Number.isInteger(patch.atomIndex))s.atomIndex=patch.atomIndex;if(Number.isInteger(patch.paramIndex))s.paramIndex=patch.paramIndex;if(patch.sampleId!=null){s.sampleId=patch.sampleId;post('select',{sampleId:s.sampleId,atomIndex:s.atomIndex,paramIndex:s.paramIndex});}requestInspection();renderScene();}
 function requestInspection(options={}){const s=session(),method=active;if(!s?.snapshot||s.initializing||s.dirty||s.symmetryPending)return;const {response,...selectionPatch}=options??{};if(Object.keys(selectionPatch).length)s.selection={...selection(),...selectionPatch};clearTimeout(inspectionTimer);s.inspectRequest=(s.inspectRequest||0)+1;const requestId=s.inspectRequest;s.inspectBusy=true;inspectionTimer=setTimeout(()=>{if(active!==method||session()!==s||!shown||requestId!==s.inspectRequest)return;worker.postMessage({type:'explain',session:active,version:s.version,selection:selection(),token:s.trace?.token,phase:s.trace?s.phase:0,response:!!options?.response,explainRequestId:requestId});renderInspector();},40);}
 function requestSymmetry(options={}){const s=session(),method=active;if(!s?.snapshot)return;clearTimeout(inspectionTimer);s.symmetryPending=true;s.inspectRequest=(s.inspectRequest||0)+1;s.inspectBusy=true;s.symmetry=null;pause();inspectionTimer=setTimeout(()=>{if(active!==method||session()!==s||!shown)return;s.inspectRequest=(s.inspectRequest||0)+1;worker.postMessage({type:'symmetry',session:active,version:s.version,selection:selection(),token:s.trace?.token,phase:s.trace?s.phase:0,...(typeof options==='string'?{kind:options}:options),explainRequestId:s.inspectRequest});renderInspector();},40);}
 function operatorNote(cfg){
  if(!cfg)return '';
  if(cfg.method==='moments')return '训练基按中心及邻居元素、径向通道分组。权重 f/2 先形成 S、v、Q；取 S、S²、S³、v·v、Q:Q 及跨通道的 SS、v·v、Q:Q，再按中心求和并标准化。';
  if(cfg.method==='harmonics'||cfg.method==='mace'){
   const channels=['0e（标量）','1o（极向量）','2e（对称无迹张量）'].slice(0,cfg.lmax+1).join('、');
   let note='当前参数使用 '+channels+'，每类 '+cfg.channels+' 个通道，共 '+cfg.rounds+' 轮消息。';
   if(cfg.method==='harmonics')return note+'初始节点只有元素标量；路径菜单列出所选轮次实际使用的耦合。';
   const terms=['s'];
   if(cfg.correlation>=2)terms.push('s²',...(cfg.lmax>=1?['v·v']:[]),...(cfg.lmax>=2?['Q:Q']:[]));
   if(cfg.correlation>=3)terms.push('s³',...(cfg.lmax>=1?['s(v·v)']:[]),...(cfg.lmax>=2?['s(Q:Q)','vᵀQv','tr(Q³)']:[]));
   return note+'每轮 ν ≤ '+cfg.correlation+' 的收缩项为 '+terms.join('、')+'。密度乘积包含重复邻居。';
  }
  return '';
 }
 function renderInspector(){if(!inspector||!session())return;const s=session();inspector.render({snapshot:s.snapshot,trace:s.trace,phase:s.trace?s.phase:0,committed:s.committed,selection:selection(),inspection:s.inspection,busy:s.inspectBusy,symmetryMode,symmetry:s.symmetry});}
 function error(message){if(session())session().error=message;$('error').textContent=message;$('error').hidden=false;onError(new Error(message));}
 function clearError(){if(session())session().error=null;$('error').hidden=true;}
 function init(method,cfg=defaults(method)){
  clearTimeout(probeTimer);probeTimer=0;pendingProbe=null;const old=sessions.get(method),s={version:(old?.version??0)+1,cfg:clone(cfg),draft:clone(cfg),snapshot:null,trace:null,phase:0,committed:false,dirty:false,initializing:true,paramIndex:0,atomIndex:0,sampleId:null,animation:1,running:false,speed:old?.speed??30,viewRequestId:0};sessions.set(method,s);worker.postMessage({type:'init',session:method,version:s.version,cfg});return s;
 }
 function updateSessionPicker(){
  const picker=$('session-picker');picker.hidden=!symmetryMode;
  if(!symmetryMode)return;
  const select=$('symmetry-session');
  select.innerHTML='<option value="">选择模型与会话…</option>'+Object.entries(METHODS).map(([id,model])=>{
   const existing=sessions.get(id);
   const status=existing?(existing.snapshot?'已保存 · Step '+existing.snapshot.step:'初始化中'):'新会话 · Step 0';
   return '<option value="'+id+'">'+escape(model.name+' / '+status)+'</option>';
  }).join('');
  select.value=active??'';
  $('session-help').textContent=active?'变换前后使用同一组参数。切换会话可比较其他模型的对称性。':'选择已有模型可继续检查其当前参数；首次选择的模型会初始化并停在第 0 步。';
 }
 $('symmetry-session').onchange=e=>{if(e.target.value)show(e.target.value,true);else{symmetryChoice=null;show('symmetry',true);}};
 function show(method,asSymmetry=method==='symmetry'){
  const m=method==='symmetry'?symmetryChoice:METHODS[method]?method:'acsf';if(shown&&(m!==active||asSymmetry)){pause();clearTimeout(probeTimer);clearTimeout(inspectionTimer);probeTimer=0;pendingProbe=null;cancelAnimationFrame(animationFrame);}if(m!==active)releaseScene();symmetryMode=asSymmetry;active=m;shown=true;host.hidden=false;host.toggleAttribute('data-await-session',!m);host.toggleAttribute('data-verify-session',asSymmetry);if(asSymmetry)symmetryChoice=m;updateSessionPicker();
  const mode=document.getElementById('mode-controls');
  if(mode)$('case').parentElement.before(mode);
  host.toggleAttribute('data-kernel',m==='soap');
  if(!m){$('family').textContent='01 / 对称性';$('title').textContent='选择模型，验证同一构型变换前后的预测';scene?.setVisible(false);return;}
  const s=sessions.get(m)??init(m);$('method').value=m;$('family').textContent=symmetryMode?'01 / 当前训练模型的对称性检查':METHODS[m].family;$('title').textContent=symmetryMode?'同一模型，改变构型的表示方式':METHODS[m].name+' · 训练实验';$('model-detail').textContent=METHODS[m].detail+' 本页模型为可训练的教学简化模型，不是完整工业架构。';
  $('overview-detail').textContent=METHODS[m].detail;
  if(m==='soap') {
   $('overview-formula').innerHTML='<math display="block"><mrow><mover accent="true"><mi>E</mi><mo>^</mo></mover><mo stretchy="false">(</mo><mi>X</mi><mo stretchy="false">)</mo><mo>=</mo><msub><mi>μ</mi><mi>E</mi></msub><mo>+</mo><msub><mi>σ</mi><mi>E</mi></msub><munder><mo>∑</mo><mi>n</mi></munder><msub><mi>α</mi><mi>n</mi></msub><mi>K</mi><mo stretchy="false">(</mo><mi>X</mi><mo>,</mo><msub><mi>X</mi><mi>n</mi></msub><mo stretchy="false">)</mo></mrow></math>';
  }else $('overview-formula').textContent=METHODS[m].formula;
  host.querySelector('[data-workspace=data]').textContent=m==='soap'?'样本与求解':'样本与批次';
  $('batch-key').hidden=m==='soap';
  host.querySelector('.tr-data-heading h2').textContent=m==='soap'?'核回归训练集':'真实样本与更新队列';
  host.querySelector('.tr-data-heading p').textContent=m==='soap'?'所有训练构型共同参与核求解。验证构型仅用于评估。':'训练与验证分开显示；点击构型联动拟合、模型计算和当前梯度。';
  buildFields();render();if(!scene&&createScene)scene=createScene($('scene'),{training:true,onSelect:index=>{session().atomIndex=index;session().selection={...selection(),atomIndex:index};post('select',{atomIndex:index,paramIndex:session().paramIndex});renderScene();if(workspace==='computation')requestInspection();}});selectWorkspace(symmetryMode?'computation':s.workspace??'overview');if(s.camera)scene?.setCamera(s.camera);if(!s.initializing)post('snapshot');
 }
 function releaseScene(){const s=session();if(scene&&s)s.camera=scene.getCamera();scene?.dispose();scene=null;}
 function hide(){const mode=document.getElementById('mode-controls');if(mode&&host.contains(mode))host.before(mode);pause();releaseScene();shown=false;host.hidden=true;clearTimeout(probeTimer);clearTimeout(inspectionTimer);probeTimer=0;pendingProbe=null;cancelAnimationFrame(animationFrame);scene?.setVisible(false);}
 function pause(){if(sessions.has(active)){post('pause');session().running=false;renderControls();}}
 function setDirty(){const s=session();pause();post('cancel');s.trace=null;s.phase=0;s.committed=false;s.inspection=null;s.symmetry=null;s.symmetryPending=false;s.inspectRequest=(s.inspectRequest||0)+1;s.dirty=true;$('dirty').hidden=false;renderControls();renderStage();}
 function change(key,value){session().draft[key]=value;setDirty();}
 function buildFields(){const s=session(),m=active;$('case').value=s.draft.case;
  const numeric=(key,label,min,max,step=1,hint='')=>`<label><span>${label}</span><input data-cfg="${key}" type="number" min="${min}" max="${max}" step="${step}" value="${s.draft[key]}"><small>${hint}</small></label>`;
  const select=(key,label,options)=>`<label><span>${label}</span><select data-cfg="${key}">${options.map(([value,text])=>`<option value="${value}" ${String(s.draft[key])===String(value)?'selected':''}>${text}</option>`).join('')}</select></label>`;
  let html=numeric('n','构型数量',40,240,1,'固定 80% 训练 / 20% 验证')+numeric('seed','随机种子',0,4294967295);
  if(m!=='soap')html+=numeric('batch','Batch Size',1,32)+numeric('epochs','Epoch 上限',1,2000)+numeric('lr','初始学习率',.0001,.1,'any')+select('optimizer','优化器',[['adam','Adam'],['sgd','SGD'],['momentum','Momentum SGD']])+select('schedule','学习率策略',[['cosine','余弦衰减'],['constant','恒定']]);
  html+=numeric('radial','径向基数量',1,4)+numeric('cutoff','截断半径 / Å',1,5,'any');
  if(m==='acsf')html+=`<label><span>隐藏层宽度</span><input data-cfg="hidden" value="${s.draft.hidden.join(',')}" placeholder="留空为线性模型"><small>逗号分隔，0–4 层，各 1–64 个神经元；留空为线性读出</small></label>`+select('radialOnly','描述符分量',[['false','径向＋角向（默认）'],['true','仅径向实验']]);
  if(['messages','vectors','harmonics','mace'].includes(m))html+=numeric('channels','通道数量',1,8)+numeric('rounds','消息轮数',1,3);
  if(m==='messages')html+=select('angleMessages','消息几何',[['false','距离'],['true','距离＋角度']]);
  if(['soap','harmonics','mace'].includes(m))html+=numeric('lmax','球谐最高阶 l',0,2);
  if(m==='mace')html+=numeric('correlation','关联阶数 ν',1,3);
  if(['soap','moments'].includes(m))html+=numeric('regularization','岭正则化 λ',1e-10,1,'any','10⁻¹⁰ ≤ λ ≤ 1');
  $('fields').innerHTML=html;$('fields').querySelectorAll('[data-cfg]').forEach(el=>el.onchange=()=>{const k=el.dataset.cfg;let v=el.value;if(k==='hidden')v=v.split(/[,，\s]+/).filter(Boolean).map(Number);else if(k==='angleMessages'||k==='radialOnly')v=v==='true';else if(el.type==='number')v=Number(v);change(k,v);});
 }
 function apply(){const s=session();try{const cfg=globalThis.MLIPTrainingData.validate(clone(s.draft));if(!METHODS[cfg.method]||!CASES[cfg.case])throw Error('模型或案例无效。');for(const el of $('fields').querySelectorAll('input[type=number]'))if(!el.checkValidity())throw Object.assign(Error('请检查参数范围：'+el.previousElementSibling?.textContent),{field:el.dataset.cfg});if(!Array.isArray(cfg.hidden)||cfg.hidden.length>4||cfg.hidden.some(n=>!Number.isInteger(n)||n<1||n>64))throw Error('隐藏层须为 0–4 层，每层 1–64 个神经元；留空为线性模型。');pause();clearError();init(active,cfg);buildFields();$('drawer').open=false;render();}catch(e){
   error(e.message);
   const field=Array.from($('fields').querySelectorAll('[data-cfg]')).find(control=>control.dataset.cfg===e.field);
   if(field){$('drawer').open=true;field.setAttribute('aria-invalid','true');field.focus();field.oninput=()=>field.removeAttribute('aria-invalid');}
  }}
 function undo(){const s=session();s.draft=clone(s.cfg);s.dirty=false;s.error=null;buildFields();$('drawer').open=false;render();}
 function render(){if(!shown||!session())return;const s=session();if(symmetryMode&&document.activeElement!==$('symmetry-session'))updateSessionPicker();$('operator-note').textContent=operatorNote(s.cfg);$('operator-note').hidden=!$('operator-note').textContent;$('error').hidden=!s.error;if(s.error)$('error').textContent=s.error;$('dirty').hidden=!s.dirty;$('progress').hidden=!s.initializing;$('progress-bar').removeAttribute('value');renderControls();renderStage();renderMetrics();renderScene();renderPlot();renderSamples();renderComparison();renderErrorList();renderInspector();renderDirect();renderChecks(s.snapshot?.force??s.snapshot?.diagnostics);}
 function renderControls(){if(!session())return;const s=session(),p=s.snapshot,soap=active==='soap',busy=s.initializing||s.preparing,locked=s.dirty||!!s.trace;
  const status=s.dirty?'设置待应用':s.initializing?'初始化中':s.error?'错误':s.preparing?'正在准备讲解':s.trace?'讲解中':s.running?'训练中':p?.finished?'完成':p?.step?'暂停':'待训练';
  $('training-status').textContent=soap&&s.running?'求解中':soap&&status==='待训练'?'待求解':status;$('initialization-note').textContent=p?.step===0?(soap?'初始化模型 · 核系数从零开始':'初始化模型 · 固定种子 '+s.cfg.seed)+(s.dirty?' · 图表仍为已提交设置':''):(soap?'模型与指标来自同一迭代':'模型与指标来自同一 Step');
  $('onboarding').hidden=onboardingDismissed||!p||p.step!==0||s.initializing||s.dirty||!!s.trace||s.running||!!s.error;
 $('play').toggleAttribute('data-playing',s.running);
 $('play').textContent=s.running?'暂停':p?.finished?'已完成':p?.step?(soap?'继续求解':'继续训练'):(soap?'开始求解':'开始训练');$('play').disabled=busy||locked||p?.finished===true;$('step').textContent=soap?'＋1 迭代':'＋1 Step';$('step').disabled=busy||locked||s.running||p?.finished===true;$('lesson').disabled=busy||s.dirty||p?.finished===true;$('csv').disabled=busy||!p;$('speed').value=s.speed;$('count').textContent=`${soap?'迭代':'Step'} ${p?.step??0}`;$('epoch').textContent=soap?`${p?.parameterCount??0} 个核系数 · ${p?.finished?(p?.solver?.converged?'残差达标':'达到迭代上限'):'共轭梯度求解'}`:`Epoch ${p?.completedEpochs??0} / ${s.cfg.epochs} · ${p?.parameterCount??0} 参数`;$('next-stage').disabled=busy||s.committing;$('next-stage').textContent=s.phase===3?'提交这一次更新':s.phase===4?'更新已提交':'下一阶段 →';$('probe').disabled=!!s.trace;$('axis').disabled=!!s.trace;$('scan-mode').disabled=!!s.trace;$('direct').hidden=!['soap','moments'].includes(active);$('force').disabled=busy||!!s.trace;$('direct').disabled=busy||!!s.trace;}
 function metricsCards(items){return items.map(([label,value,unit=''])=>`<div><span>${escape(label)}</span><strong>${escape(typeof value==='number'?/编号|数量|样本数/.test(label)?value.toLocaleString():fmt(value):value??'—')}${unit?` <small>${escape(unit)}</small>`:''}</strong></div>`).join('');}
 function selectedTrace(){const s=session(),t=s.trace;if(t){const samples=s.phase===4&&t.afterSamples?.length?t.afterSamples:t.samples,sample=samples?.find(x=>x.id===s.sampleId)||samples?.[0];return sample?.trace??(s.phase===4?s.snapshot?.probe?.modelTrace:t.modelTrace);}return s.snapshot?.probe?.modelTrace??s.snapshot?.modelTrace;}
 function renderStage(){if(!session())return;const s=session(),soap=active==='soap',p=s.snapshot,t=s.trace,phase=s.phase||1;
  const titles=soap?['核与预测','正则化目标','计算搜索方向','更新回归系数']:['前向传播','计算批次损失','反向传播','更新模型参数'];
  const descriptions=soap?['参考环境的核相似度与当前系数共同形成预测。','y 为标准化训练能量。共轭梯度求解二次目标 q，系统残差 r = y − (K + λI)α。','用当前线性系统残差构造共轭搜索方向。','q 可以为负。降低 q 时，系统残差范数和能量 MSE 都可能暂时上升。']:['选中本批一个构型，查看表示如何经过模型形成能量。','优化器使用无量纲 L*。本批能量 MSE 除以训练集能量方差 σE²，得到下表归一化平方误差的均值。','链式法则计算模型参数对归一化损失的真实梯度。','优化器已更新一次。无量纲 L* 乘以训练集能量方差 σE²，得到本批能量 MSE。'];
  $('stage-tabs').innerHTML=t?titles.map((title,i)=>`<button role="tab" data-phase="${i+1}" aria-selected="${phase===i+1}" ${i+1>(s.committed?4:s.maxPhase||1)?'disabled':''}>${i+1}<span>${title}</span></button>`).join(''):titles.map((title,i)=>`<span><b>${i+1}</b>${title}</span>`).join('');
  $('stage-tabs').querySelectorAll('[data-phase]').forEach(b=>b.onclick=()=>{s.phase=+b.dataset.phase;s.inspection=null;render();animateScene();requestInspection();});
  $('stage-badge').textContent=t?`${phase} / 4 · ${s.committed?'已提交记录':'尚未提交'}`:'实时观察';$('stage-title').textContent=t?titles[phase-1]:'模型正在计算什么';$('stage-description').textContent=t?descriptions[phase-1]:METHODS[active].detail;
  const lr=t?.update?.learningRate??s.cfg.lr;
  const formulas=soap?[METHODS[active].formula,'q(α) = ½ αᵀ(K + λI)α − yᵀα','(K + λI) α = y；pₖ = rₖ + βₖ pₖ₋₁','αₖ₊₁ = αₖ + aₖ pₖ']:[METHODS[active].formula,'L* = MSE(E) / σE² = (1/B) Σₙ (ŷₙ − yₙ)²','∂L*/∂w = Σₙ (∂L*/∂ŷₙ)(∂ŷₙ/∂w)',s.cfg.optimizer==='adam'?'w ← w − η m̂ / (√v̂ + 10⁻⁸)':s.cfg.optimizer==='momentum'?'v ← 0.9v + ∇L；w ← w − ηv':'w ← w − η∇L'];
  $('formula').textContent=formulas[t?phase-1:0];
  const sample=t?(displaySnapshot()?.data.find(x=>x.id===s.sampleId)??t.samples?.[0]):null,probe=p?.probe;
  let items;
  if(!t)items=[['当前预测',probe?.prediction,'eV'],['当前参考',val(probe),'eV']];
  else if(phase===1)items=[['构型编号',sample?.id??'—'],['更新前预测',sample?.prediction,'eV'],['参考能量',val(sample),'eV']];
  else if(phase===3)items=soap
   ?[['更新前系统残差范数',Math.sqrt(t.update.cg.rrBefore)],['搜索步长 a',t.update.cgAlpha]]
   :[['参数数量',p?.parameterCount],['实际学习率',lr],['选中参数梯度',t.update.gradients[s.paramIndex]]];
  else items=lossReadings(soap,t.update,p.normalization.sigma,phase===4);
  $('stage-values').innerHTML=metricsCards(items);$('lesson').hidden=!!t;$('next-stage').hidden=!t||s.committed;$('replay').hidden=!t;$('cancel').hidden=!t;$('transaction-note').textContent=t?(s.committed?`这是已提交的第 ${t.targetStep} 次更新记录。回放不会再次训练。`:'冻结了下一次更新的真实计算；前三阶段不修改模型，第四阶段才提交。'):'前三阶段读取冻结记录；提交时仅更新一次参数。';
  $('lesson-sample').innerHTML=t?(t.batchIds??[]).map(id=>p.data.find(q=>q.id===id)).filter(Boolean).map(q=>`<option value="${q.id}" ${q.id===s.sampleId?'selected':''}>构型 ${q.id} · E=${fmt(q.reference,3)} eV</option>`).join(''):'<option>实时选择构型</option>';$('lesson-sample').disabled=!t;$('prev-stage').hidden=!t;$('prev-stage').disabled=phase<=1;$('pause-animation').hidden=!t;$('pause-animation').textContent=s.animationPaused?'继续动画':'暂停动画';$('lesson-losses').hidden=!(t&&phase===2);if(t&&phase===2){
   const open=$('lesson-losses').querySelector('details')?.open;
   const caption=soap?'完整训练集误差（更新前）':'本批实际误差（更新前）';
   $('lesson-losses').innerHTML='<details'+(open?' open':'')+'><summary>'+caption+' · '+t.batchIds.length+'</summary>'+numericTable(errorsForIds(displaySnapshot(),t.batchIds))+'</details>';
  }
  renderControls();
 }
 function numericTable(rows){if(!rows?.length)return'<p>暂无数值。</p>';const keys=[...new Set(rows.flatMap(r=>typeof r==='object'&&r!==null?Object.keys(r):['value']))];return`<div class="tr-table-scroll"><table><thead><tr>${keys.map(k=>`<th>${escape(k)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${keys.map(k=>{const v=typeof r==='number'?r:r?.[k];return`<td>${escape(typeof v==='number'?(/^(构型|对照|参数量|Step|Epoch)$/.test(k)?String(v):fmt(v)):Array.isArray(v)?v.map(x=>typeof x==='number'?fmt(x,3):JSON.stringify(x)).join(', '):v??'—')}</td>`;}).join('')}</tr>`).join('')}</tbody></table></div>`;}
 function renderMetrics(){const s=session(),p=s.snapshot,m=s.trace?(s.phase===4?s.trace.afterMetrics:s.trace.beforeMetrics):p?.latest;for(const [key,set]of [['train','train'],['val','validation']]){$(key+'-rmse').textContent=fmt(m?.[set]?.rmse);$(key+'-extra').textContent=`MAE ${fmt(m?.[set]?.mae)} eV\nMSE ${fmt(m?.[set]?.mse)} eV²`;}$('score').textContent=fmt(m?.validation?.rmse);$('metric-step').textContent=p?`同一模型 · ${active==='soap'?'迭代':'Step'} ${s.trace?s.trace.targetStep-(s.phase===4?0:1):p.step}`:'等待计算';const b=p?.baseline?.validation?.rmse??p?.baseline?.rmse;$('baseline').textContent=Number.isFinite(b)?`训练集均值基线：${fmt(b)} eV；验证 RMSE 改善 ${Number.isFinite(m?.validation?.rmse)&&b>0?(100*(1-m.validation.rmse/b)).toFixed(1):'—'}%。`:'验证点不参与标准化、梯度或核系数求解。';}
 function renderScene(){const s=session();if(!s||!shown)return;const p=s.snapshot,frozen=s.trace?displaySnapshot()?.data.find(q=>q.id===(s.sampleId??s.trace.batchIds[0])):null,probe=frozen?{...frozen,sampleId:frozen.id}:p?.probe,atoms=probe?.atoms??p?.atoms;if(!atoms?.length)return;
  s.atomIndex=Math.min(s.atomIndex,atoms.length-1);const chosen=selection(),modelTrace=s.inspection?.modelExplain?.trace??selectedTrace(),layer=modelTrace?.layers?.find(x=>x.round===chosen.round)??modelTrace?.layers?.at(-1),nodes=layer?.nodes,channel=chosen.channel??0,vector=nodes?.[s.atomIndex]?.v?.[channel],magnitude=vector?Math.hypot(...vector):0;
  scene?.update({atoms,center:s.atomIndex,selected:s.atomIndex,cutoff:s.cfg.cutoff,highlight:Number.isInteger(chosen.edgeFrom)?[chosen.edgeFrom,s.atomIndex]:[],propagation:s.trace&&s.phase===3?'backward':'forward',vectors:magnitude>1e-12?[{index:s.atomIndex,vector,label:`潜在向量 v${channel+1}`,color:'#2878c8'}]:[],vectorScale:magnitude>1e-12?Math.min(1000,1/magnitude):1});const a=atoms[s.atomIndex];$('atom-buttons').innerHTML=atoms.map((x,i)=>`<button data-atom="${i}" data-element="${x.element}" aria-pressed="${i===s.atomIndex}">${escape(x.element)}${String(i+1).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d])}</button>`).join('');$('atom-buttons').querySelectorAll('button').forEach(b=>b.onclick=()=>{s.atomIndex=+b.dataset.atom;s.selection={...selection(),atomIndex:s.atomIndex};post('select',{atomIndex:s.atomIndex,paramIndex:s.paramIndex});renderScene();if(workspace==='computation')requestInspection();});$('atom-info').textContent=a?`${a.element}${s.atomIndex+1} · [${a.pos.map(x=>fmt(x,3)).join(', ')}] Å${magnitude?` · 第 ${layer.round} 轮 |v${channel+1}|=`+fmt(magnitude):''}`:'';
  $('reference').textContent=fmt(val(probe))+' eV';$('prediction').textContent=fmt(probe?.prediction)+' eV';$('residual').textContent=fmt(probe?.prediction-val(probe))+' eV';$('sample-status').textContent=probe?.sampleId?`构型 ${probe.sampleId} · ${p?.data?.find(q=>q.id===probe.sampleId)?.split==='validation'?'验证集':'训练集'}${s.trace?' · 冻结记录':''}`:(active==='soap'?`切片探针 · 迭代 ${p.step}`:`切片探针 · 模型 Step ${p.step}`);
 }
 /** Full-data display belongs to the same frozen model as the current phase. */
 function displaySnapshot(){const s=session(),p=s?.snapshot;if(!p||!s.trace)return p;const after=s.phase===4&&s.committed,trace=s.trace,predictions=after?trace.afterPredictions:trace.beforePredictions,map=new Map((predictions??[]).map(q=>[q.id,q.prediction]));return{...p,step:trace.targetStep-(after?0:1),data:p.data.map(q=>({...q,prediction:map.get(q.id)??q.prediction})),latest:after?trace.afterMetrics:trace.beforeMetrics,slice:after?trace.afterSlice:trace.beforeSlice};}
 function chartData(){
  const s=session(),p=displaySnapshot();if(!p)return null;
  const committed=!!s.trace&&s.phase===4&&s.committed;
  const slice=(s.trace?(committed?s.trace.afterSlice:s.trace.beforeSlice):p.slice)??{},arr=points(slice);
  if(chart==='slice'){
    const residual=quantity==='residual',prediction=rows=>rows.map(q=>[q.x,q.prediction-(residual?val(q):0)]);
   const series=[
     {name:residual?'零误差':'参考',color:'var(--plot-reference)',dash:'2 4',data:arr.map(q=>[q.x,residual?0:val(q)])},
    {name:committed?'提交后':s.trace?'更新前拟合':p.step===0?'初始化模型':'当前拟合',color:'var(--plot-fit)',data:prediction(arr)},
   ];
   if(committed)series.push({name:'更新前',color:'var(--plot-comparison)',dash:'7 4',data:prediction(points(s.trace.beforeSlice))});
    if(!s.trace)comparisons.forEach((record,i)=>{if(Diagnostics.compatible(record,p)&&record.sliceKey===Diagnostics.sliceKey(slice))series.push({name:`对照 ${i+1} · ${record.name}`,color:['#8b5cf6','#c45188','#4d8b55'][i],dash:'7 4',data:prediction(record.slice.points)});});
    return{xLabel:slice.label??(slice.axis==='bond'?'键长 / Å':'夹角 / °'),yLabel:residual?'预测 − 参考 / eV':'E / eV',series,probe:s.trace||p.probe?.sampleId?null:p.probe?.value,
      probeY:residual?[0,p.probe?.prediction-val(p.probe)]:[val(p.probe),p.probe?.prediction],anchor:slice.mode==='local'?slice.anchorValue:null,locked:residual?undefined:arr.map(val)};
  }
   const data=Diagnostics.rows(p,diagnosticSplit),ref=data.map(val),dots=data.map(q=>({x:val(q),y:q.prediction,id:q.id,split:q.split,label:`构型 ${q.id} · ${q.split==='train'?'训练':'验证'} · 参考 ${fmt(q.reference)} eV · 预测 ${fmt(q.prediction)} eV · 残差 ${fmt(q.prediction-q.reference)} eV`}));
   if(chart==='scatter')return{xLabel:'参考能量 / eV',yLabel:'预测能量 / eV',scatter:dots,series:ref.length?[{name:'理想拟合',color:'var(--plot-reference)',dash:'7 4',data:[[Math.min(...ref),Math.min(...ref)],[Math.max(...ref),Math.max(...ref)]]}]:[],locked:ref};
   if(chart==='histogram')return{xLabel:'预测 − 参考 / eV',yLabel:'构型数量',bars:Diagnostics.histogram(data),series:[]};
   if(['bond-error','angle-error'].includes(chart)){const key=chart==='bond-error'?'bond':'angle',scatter=data.map((q,i)=>({...dots[i],x:Diagnostics.geometry(q)[key],y:q.prediction-q.reference})).filter(q=>Number.isFinite(q.x)),xs=scatter.map(q=>q.x);return{xLabel:key==='bond'?'第一条中心键长 / Å':'第一、第二邻居夹角 / °',yLabel:'预测 − 参考 / eV',scatter,series:xs.length?[{name:'零误差',color:'var(--plot-reference)',dash:'4 4',data:[[Math.min(...xs),0],[Math.max(...xs),0]]}]:[]};}
  return{xLabel:active==='soap'?'求解迭代':'Step',yLabel:'RMSE / eV',series:[{name:'训练集',color:'var(--plot-training)',data:(p.history??[]).map(q=>[q.step,q.train?.rmse??Math.sqrt(q.train?.mse)])},{name:'验证集',color:'var(--plot-comparison)',dash:'7 4',data:(p.history??[]).map(q=>[q.step,q.validation?.rmse??Math.sqrt(q.validation?.mse)])}]};
 }
 function renderPlot(){if(!shown||!session()||workspace==='data')return;const s=session(),p=s.snapshot,d=chartData(),committed=!!s.trace&&s.phase===4&&s.committed;$('plot').innerHTML=d?(d.bars?drawHistogram(d):drawPlot(d)):'<div class="tr-empty">等待真实模型预测…</div>';
  $('plot-legend').classList.toggle('tr-bar-key',chart==='histogram');$('plot-legend').innerHTML=d?(d.series??[]).map(l=>`<span><i class="${l.dash==='2 4'?'dotted':l.dash?'dashed':''}" style="--series-color:${l.color}"></i>${l.name}</span>`).join('')+(['scatter','histogram','bond-error','angle-error'].includes(chart)?'<span><i class="dot" style="--series-color:var(--plot-training)"></i>训练构型</span><span><i class="dot validation" style="--series-color:var(--plot-comparison)"></i>验证构型</span>':''):'';
  host.querySelectorAll('[data-chart]').forEach(b=>{b.setAttribute('aria-selected',b.dataset.chart===chart);b.disabled=!!s.trace&&b.dataset.chart!=='slice';});host.querySelector('.tr-probe').hidden=chart!=='slice';host.querySelector('.tr-quantity').hidden=chart!=='slice';$('diagnostic-split').parentElement.hidden=chart==='slice'||chart==='history';host.querySelectorAll('[data-quantity]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.quantity===quantity)));
  const sourceNote=p?.slice?.mode==='local'?`局部扫描：固定构型 ${p.slice.anchorId??'探针'} 的其他自由度；点划线标记原始位置。`:'独立基准切片；选中数据构型后可切换“当前构型局部扫描”。';
  $('slice-note').textContent=(s.trace?'冻结切片与讲解参数同一状态。':chart==='slice'?sourceNote:chart==='history'?'仅记录真实评估点；曲线允许局部升高。':`${diagnosticSplit==='validation'?'验证集':diagnosticSplit==='train'?'训练集':'训练＋验证'} · ${Diagnostics.rows(p,diagnosticSplit).length} 个构型；点击散点或误差列表联动构型。`)+(p?` 模型 Step ${s.trace?s.trace.targetStep-(committed?0:1):p.step}。`:'');
  const sl=p?.slice;if(sl){$('scan-mode').value=sl.mode??'baseline';$('scan-mode').disabled=!!s.trace;$('axis').value=sl.axis??p.probe?.axis??'angle';const bond=sl.axis!=='angle';$('axis').querySelector('option[value="bond2"]').disabled=s.cfg.case!=='A'||sl.mode!=='local';$('probe').min=sl.min??points(sl)[0]?.x??0;$('probe').max=sl.max??points(sl).at(-1)?.x??1;$('probe').step=bond?.001:.1;$('probe').value=p.probe?.value??$('probe').min;$('probe-value').textContent=fmt(p.probe?.value,bond?3:1)+(bond?' Å':'°');}
  $('plot').querySelectorAll('[data-sample]').forEach(el=>{
   const select=()=>selectSample(+el.dataset.sample);
   el.onclick=select;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select();}};
  });
 }
 function axisTicks(min,max,count,integer=false){
  const raw=(max-min)/count,unit=10**Math.floor(Math.log10(raw));
  if(!(unit>0)||!Number.isFinite(unit))return [min,max];
  const nice=[1,1.5,2,2.5,5,10].reduce((a,b)=>Math.abs(a*unit-raw)<=Math.abs(b*unit-raw)?a:b)*unit;
  const step=integer?Math.max(1,Math.round(nice)):nice;
  const start=Math.ceil(min/step-1e-10),end=Math.floor(max/step+1e-10);
  return Array.from({length:Math.min(9,Math.max(0,end-start+1))},(_,i)=>(start+i)*step);
 }
 function tickLabel(value,span){
  if(!value)return '0';
  if(span<.001||Math.abs(value)>=1e5)return value.toExponential(1);
  return String(+value.toFixed(Math.min(8,Math.max(1,2-Math.floor(Math.log10(span))))));
 }
 function drawPlot(d){const width=Math.max(280,$('plot').clientWidth||650),height=workspace==='computation'?200:width>490?230:236,L=60,R=width>540&&(chart==='slice'||chart==='history')?136:22,T=26,B=44,series=d.series??[],all=series.flatMap(l=>l.data??[]).filter(q=>q.every(Number.isFinite)),dots=d.scatter??[],xs=[...all.map(q=>q[0]),...dots.map(q=>q.x)],ys=[...all.map(q=>q[1]),...dots.map(q=>q.y)];if(!xs.length)return'<div class="tr-empty">尚无评估记录</div>';let xmin=Math.min(...xs),xmax=Math.max(...xs),yvalues=plotScale==='locked'&&d.locked?.length?d.locked:ys,ymin=Math.min(...yvalues),ymax=Math.max(...yvalues);if(xmin===xmax){xmin-=.5;xmax+=.5;}if(ymin===ymax){ymin-=.05;ymax+=.05;}const pad=Math.max((ymax-ymin)*.13,1e-5);ymin-=pad;ymax+=pad;const x=v=>L+(v-xmin)/(xmax-xmin)*(width-L-R),y=v=>height-B-(v-ymin)/(ymax-ymin)*(height-T-B),clipped=ys.some(v=>v<ymin||v>ymax),clip=uid+'-clip';
  const historyLines=series.filter(l=>l.data.some(q=>q.every(Number.isFinite)));
  const area=chart==='history'&&historyLines.length===1&&historyLines[0].data.filter(q=>q.every(Number.isFinite)).length>1
   ?`<linearGradient id="${uid}-history-area" x2="0" y2="1"><stop offset="0" stop-color="${historyLines[0].color}" stop-opacity=".22"/><stop offset="1" stop-color="${historyLines[0].color}" stop-opacity="0"/></linearGradient>`:'';
  let html=`<svg width="100%" height="${height}" viewBox="0 0 ${width} ${height}" data-x0="${L}" data-x1="${width-R}" role="img" aria-label="${escape(d.yLabel)} 对 ${escape(d.xLabel)}"><defs><clipPath id="${clip}"><rect x="${L}" y="${T}" width="${width-L-R}" height="${height-T-B}"/></clipPath>${area}</defs>`;
  for(const v of axisTicks(ymin,ymax,3)){html+=`<line class="tr-grid-line" x1="${L}" y1="${y(v)}" x2="${width-R}" y2="${y(v)}" stroke="#e1e9ee" stroke-dasharray="3 3"/><text x="${L-8}" y="${y(v)+5}" text-anchor="end">${tickLabel(v,ymax-ymin)}</text>`;}for(const v of axisTicks(xmin,xmax,width<460?3:5,chart==='history')){html+=`<text x="${x(v)}" y="${height-B+23}" text-anchor="middle">${tickLabel(v,xmax-xmin)}</text>`;}html+=`<text x="${L}" y="16" class="tr-axis-title">${escape(d.yLabel)}</text><text x="${width-R}" y="${height-3}" text-anchor="end" class="tr-axis-title">${escape(d.xLabel)}</text><g clip-path="url(#${clip})">`;
  for(const l of series){
   const a=l.data.filter(q=>q.every(Number.isFinite));
   if(area&&l===historyLines[0]){
    const poly=[`${x(a[0][0])},${height-B}`,...a.map(q=>`${x(q[0])},${y(q[1])}`),`${x(a.at(-1)[0])},${height-B}`].join(' ');
    html+=`<polygon fill="url(#${uid}-history-area)" points="${poly}" pointer-events="none"/>`;
   }
   html+=`<polyline fill="none" stroke="${l.color}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${l.dash?1.9:2.5}" stroke-dasharray="${l.dash||'none'}" points="${a.map(q=>`${x(q[0])},${y(q[1])}`).join(' ')}"/>`;
   if(a.length===1)html+=`<circle cx="${x(a[0][0])}" cy="${y(a[0][1])}" r="4" fill="${l.color}"/>`;
  }
  // Label only finite endpoints when the drawing has a right-hand margin.
  // Keep the legend for narrow layouts and for close or out-of-bounds series.
  let endLabels='';
  if(R>100) {
    const occupied=[];
    for(const line of series.slice(0,2)){
     const end=line.data.at(-1);
     if(!end?.every(Number.isFinite)||end[0]!==xmax||end[1]<ymin||end[1]>ymax)continue;
     const cy=y(end[1]);
     if(occupied.some(v=>Math.abs(cy-v)<22))continue;
     occupied.push(cy);
     endLabels+=`<g class="tr-line-end" pointer-events="none"><circle cx="${width-R}" cy="${cy}" fill="${line.color}" r="3"/><text x="${width-R+9}" y="${cy+4}" style="fill:${line.color==='var(--plot-comparison)'?'var(--lab-amber)':line.color}">${escape(line.name)}</text></g>`;
    }
  }
  for(const q of dots)html+=`<circle data-sample="${q.id}" tabindex="0" role="button" aria-label="选择${q.split==='train'?'训练':'验证'}构型 ${q.id}" cx="${x(q.x)}" cy="${y(q.y)}" r="${q.id===session().sampleId?6:4.5}" fill="${q.split==='train'?'var(--plot-training)':'var(--panel)'}" stroke="${q.split==='train'?'var(--panel)':'var(--plot-comparison)'}" stroke-width="${q.split==='train'?1.2:2}"><title>${escape(q.label??`构型 ${q.id}`)}</title></circle>`;
  if(Number.isFinite(d.probe)){
   html+=`<line x1="${x(d.probe)}" x2="${x(d.probe)}" y1="${T}" y2="${height-B}" stroke="var(--plot-probe)" stroke-width="1.5" stroke-dasharray="4 3"/>`;
   // A probe belongs to the exact sampled geometry, not the nearest SVG vertex.
   for(const [i,value] of (d.probeY??[]).entries()){
    if(!Number.isFinite(value)||!series[i])continue;
    const fill=i===0?series[i].color:'var(--panel)',stroke=i===0?'var(--panel)':series[i].color;
    html+=`<circle class="tr-probe-point" cx="${x(d.probe)}" cy="${y(value)}" r="4.5" fill="${fill}" stroke="${stroke}" stroke-width="2.25" pointer-events="none"><title>${escape(series[i].name)} · ${fmt(value)} eV</title></circle>`;
   }
  }
  if(Number.isFinite(d.anchor))html+=`<line x1="${x(d.anchor)}" x2="${x(d.anchor)}" y1="${T}" y2="${height-B}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="7 3 2 3"><title>锚点构型的原始位置</title></line>`;return html+'</g>'+endLabels+'</svg>'+(clipped?'<p class="tr-range-note">△ 预测超出纵轴范围，可切换自动</p>':'');
 }
 function drawHistogram(d){const bins=d.bars;if(!bins.length)return'<p>当前划分没有数据。</p>';const width=Math.max(280,$('plot').clientWidth||650),height=workspace==='computation'?190:300,L=54,R=18,T=28,B=45,max=Math.max(1,...bins.map(b=>b.train+b.validation)),bw=(width-L-R)/bins.length,scale=(height-T-B)/max;let html=`<svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="带训练验证划分的残差直方图"><text x="${L}" y="18">构型数量 · n=${bins.reduce((n,b)=>n+b.ids.length,0)}</text>`;bins.forEach((b,i)=>{const x=L+i*bw,y=height-B,th=b.train*scale,vh=b.validation*scale;html+=`<g><title>${fmt(b.min)} 至 ${fmt(b.max)} eV；训练 ${b.train}，验证 ${b.validation}</title><rect x="${x+1}" y="${y-th}" width="${Math.max(1,bw-2)}" height="${th}" fill="var(--plot-training)"/><rect x="${x+1}" y="${y-th-vh}" width="${Math.max(1,bw-2)}" height="${vh}" fill="var(--plot-comparison)"/></g>`;});for(let i=0;i<=3;i++){const v=max*i/3,y=height-B-v*scale;html+=`<line x1="${L}" x2="${width-R}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${L-8}" y="${y+5}" text-anchor="end">${Math.round(v)}</text>`;}html+=`<text x="${L}" y="${height-22}">${fmt(bins[0].min,3)}</text><text x="${width-R}" y="${height-22}" text-anchor="end">${fmt(bins.at(-1).max,3)}</text><text x="${width-R}" y="${height-3}" text-anchor="end">预测 − 参考 / eV</text></svg>`;return html;}
 function renderSamples(){
  const s=session(),p=displaySnapshot();if(!p)return;
  const batch=s.trace?.batchIds??p.lastBatch??[];
  const frozen=s.trace?new Map(((s.phase===4&&s.committed?s.trace.afterSamples:s.trace.samples)??[]).map(q=>[q.id,q])):null;
  const cell=q=>{
   const ref=val(q),prediction=q.prediction;
   const residual=Number.isFinite(prediction)&&Number.isFinite(ref)?Math.abs(prediction-ref):null;
   const tier=residual===null?'':residual<.05?'res-low':residual<.15?'res-med':residual<.35?'res-high':'res-extreme';
   const selected=(s.sampleId??p.probe?.sampleId)===q.id;
   const title=`参考 ${fmt(ref)} eV`+(residual===null?' · 当前讲解未记录该构型':` · 预测 ${fmt(prediction)} eV · 绝对残差 ${fmt(residual)} eV`);
   return `<button data-sample="${q.id}" class="${q.split==='validation'?'validation':''} ${batch.includes(q.id)?'batch':''} ${tier}" aria-pressed="${selected}" ${s.trace&&!s.trace.batchIds.includes(q.id)?'disabled':''} aria-label="选择${q.split==='validation'?'验证':'训练'}构型 ${q.id}" title="${title}">${q.id}</button>`;
  };
  const rowById=new Map(p.data.map(q=>[q.id,q])),order=p.batches?.order??p.data.filter(q=>q.split==='train').map(q=>q.id);
  $('sample-grid').innerHTML=order.map(id=>rowById.get(id)).filter(Boolean).map(cell).join('');$('validation-grid').innerHTML=p.data.filter(q=>q.split==='validation').map(cell).join('');
  [...$('sample-grid').querySelectorAll('button'),...$('validation-grid').querySelectorAll('button')].forEach(b=>b.onclick=()=>selectSample(+b.dataset.sample));
  const batchState=p.batches;$('batch-queue').innerHTML=active==='soap'?`全部训练构型共同参与求解 · 迭代 ${p.step}`:`<h3>第 ${batchState?.epoch??p.currentEpoch} 轮实际顺序 · 已处理 ${batchState?.cursor??0}/${order.length}</h3><div class="tr-batch-strip">${(batchState?.groups??[]).map(g=>`<button data-batch="${g.index}" class="${g.status} ${g.current?'current':''}" aria-pressed="${g.current}" title="构型 ${g.ids.join(', ')}">${g.status==='done'?'✓ ':g.status==='prepared'?'待提交 ':''}Batch ${g.index+1}<small>${g.ids.length} 个${g.tail?' · 尾批次':''}</small></button>`).join('')}</div><p class="tr-note">✓ 已完成；描边为待提交或最近更新批次；其余待处理。每轮实际重新打乱。</p>`;
  $('batch-queue').querySelectorAll('[data-batch]').forEach(b=>b.onclick=()=>{s.viewBatch=+b.dataset.batch;renderSamples();});
  const chosenBatch=active==='soap'?p.data.filter(q=>q.split==='train').map(q=>q.id):s.trace?.batchIds??batchState?.groups?.[s.viewBatch]?.ids??p.lastBatch??[];
  const batchRows=errorsForIds(p,chosenBatch);
  const caption=active==='soap'?'完整训练集':s.trace?'讲解批次':'选中或最近更新批次';
  const open=s.trace||$('batch-detail').querySelector('details')?.open;
  let explanation='';
  if(active!=='soap'&&s.trace){
   const contributions=s.phase>=3&&s.inspection?.gradient?.sampleContributions;
   explanation=contributions?'<h4>所选参数的逐样本批次梯度贡献</h4>'+numericTable(contributions):'<p>准备四阶段讲解并进入反向阶段，可查看所选参数的逐样本梯度贡献。</p>';
  }
  const modelStamp=active==='soap'?'迭代 '+p.step:'当前模型 Step '+p.step;
  $('batch-detail').innerHTML=batchRows.length?`<details ${open?'open':''}><summary>${caption} · ${batchRows.length} 个构型 · ${s.trace?'冻结参数':modelStamp}</summary>${numericTable(batchRows)}${explanation}</details>`:'<p>尚未更新；点击上方 Batch 查看当前模型的样本误差。</p>';
  $('dataset-id').textContent=`数据标识 ${p.datasetId??'—'} · ${p.data?.filter(q=>q.split==='train').length??0} 训练 / ${p.data?.filter(q=>q.split==='validation').length??0} 验证 · 标准化仅由训练集决定`+(frozen?' · 残差来自讲解当前阶段冻结模型；模型 Step '+p.step:'');
  $('case-detail').textContent=s.cfg.case==='A'?'A：两个 0.75–1.35 Å 键长与 70°–145° 夹角；两项 Morse 伸缩能加平滑角弯曲能。水形几何不代表真实水分子势能面。':s.cfg.case==='B'?'B：四面体 C＋4H 团簇的伸缩与弯曲；参考能量为平滑 pair＋angle 教学势。':'C：在四配位团簇的 pair＋angle 势上加入三个邻居方向内积的乘积项。关联阶数与消息轮数是独立变量。';
 }
 function selectSample(id){const s=session();if(s.trace&&!s.trace.batchIds.includes(id)){error('当前冻结记录没有此构型。请先退出讲解，再选择其他样本。');return;}s.sampleId=id;s.selection={...selection(),sampleId:id};s.inspection=null;s.symmetry=null;post('select',{sampleId:id,atomIndex:s.atomIndex,paramIndex:s.paramIndex});if(workspace==='computation')requestInspection();}
 function renderComparison(){const p=session()?.snapshot;const rows=comparisons.map((r,i)=>({对照:i+1,模型:METHODS[r.method].name,Step:r.step,...(r.method==='soap'?{}:{Epoch:r.completedEpochs}),参数量:r.parameterCount,'验证RMSE/eV':r.latest.validation.rmse,'数据可比性':Diagnostics.compatible(r,p)?'相同数据':'不同数据，不直接比较'}));$('comparison').innerHTML=rows.length?numericTable(rows)+comparisons.map((r,i)=>`<button data-remove-comparison="${i}">移除对照 ${i+1}</button>`).join(''):'<p>保存当前模型的曲线、预测和设置；后续训练及重新初始化不会修改对照。不保存训练权重。</p>';$('comparison').querySelectorAll('[data-remove-comparison]').forEach(b=>b.onclick=()=>{comparisons.splice(+b.dataset.removeComparison,1);renderComparison();renderPlot();});$('freeze').disabled=!p||comparisons.length>=3||!!session()?.trace;}
 function renderErrorList(){const p=displaySnapshot();if(!p)return;const data=Diagnostics.rows(p,diagnosticSplit);$('error-list-label').textContent=`${diagnosticSplit==='all'?'全部构型':diagnosticSplit==='train'?'训练集':'验证集'} · ${data.length} 个 · 模型 Step ${p.step}`;$('error-list').innerHTML=Diagnostics.worst(data).map(q=>`<button data-error-sample="${q.id}" aria-pressed="${q.id===session().sampleId}"><span>${q.split==='train'?'训练':'验证'} #${q.id}</span><strong>${fmt(q.prediction-q.reference)} eV</strong><small>参考 ${fmt(q.reference,3)} · 预测 ${fmt(q.prediction,3)}</small></button>`).join('');$('error-list').querySelectorAll('button').forEach(b=>b.onclick=()=>{selectSample(+b.dataset.errorSample);chart='slice';renderPlot();});}
 function animateScene(resume=false){cancelAnimationFrame(animationFrame);const s=session();host.classList.toggle('tr-loss-phase',!!s.trace&&s.phase===2);host.classList.toggle('tr-update-phase',!!s.trace&&s.phase===4);if(!shown||!s.trace||matchMedia('(prefers-reduced-motion: reduce)').matches){scene?.setPhase(0,1);return;}s.animationPaused=false;const start=performance.now()-(resume?(s.animationProgress??0)*1400/s.animation:0),duration=1400/s.animation,run=now=>{if(!shown||s.animationPaused)return;const progress=Math.min(1,(now-start)/duration);s.animationProgress=progress;scene?.setPhase([1,3].includes(s.phase)?s.phase:0,progress);$('inspector').dataset.phase=s.phase;$('inspector').style.setProperty('--phase-progress',String(progress));inspector?.setAnimation?.(s.phase,progress);host.classList.toggle('tr-loss-phase',s.phase===2);host.classList.toggle('tr-update-phase',s.phase===4);if(progress<1)animationFrame=requestAnimationFrame(run);};animationFrame=requestAnimationFrame(run);}
 function sendProbe(axis,value,extra={}){pendingProbe={axis,value,...extra};if(probeTimer)return;probeTimer=setTimeout(()=>{probeTimer=0;const s=session();s.inspection=null;s.symmetry=null;s.sampleId=null;s.selection={...selection(),sampleId:null};post('probe',pendingProbe);},50);}
 worker.onmessage=({data:m})=>{const s=sessions.get(m.session);if(!s||m.version!==s.version)return;if(['explained','symmetry'].includes(m.type)){if(m.explainRequestId!==s.inspectRequest||s.dirty)return;const result=m.inspection??m.result;if(!result)return;if(s.trace&&(result.token!==s.trace.token||result.step!==s.trace.targetStep-(s.phase===4&&s.committed?0:1)))return;if(m.type==='explained'&&result.selection?.sampleId!=null&&result.selection.sampleId!==s.sampleId)return;if(!s.trace&&(result.token||result.step!==s.snapshot?.step)){s.inspectBusy=false;if(m.session===active&&workspace==='computation')requestInspection();return;}s.inspectBusy=false;if(m.session===active&&!s.error)$('error').hidden=true;if(m.type==='explained')s.inspection=result;else{s.symmetry=result;s.symmetryPending=false;}if(m.session===active&&shown){renderInspector();renderScene();renderSamples();}return;}if(['prepared','committed'].includes(m.type)&&(s.dirty||m.lessonRequest!==(s.lessonRequest||0)))return;if(m.type==='error'){if(m.explainRequestId!=null&&m.explainRequestId!==s.inspectRequest)return;s.symmetryPending=false;s.inspectBusy=false;if(m.readonly){if(m.session===active){$('error').textContent='计算检查未完成：'+m.message;$('error').hidden=false;renderInspector();}return;}s.preparing=false;s.initializing=false;s.running=false;s.committing=false;s.error=m.message??'计算失败，保留最后有效模型。';s.errorStep=s.snapshot?.step??0;if(m.session===active){error(s.error);render();}return;}if(m.type==='progress'){if(m.session===active){$('progress').hidden=false;$('progress-text').textContent=m.message??'预计算描述符与模型…';if(Number.isFinite(m.progress))$('progress-bar').value=m.progress;}return;}
  if(m.snapshot&&(m.snapshot.viewRequestId??0)>=s.viewRequestId){if(s.snapshot?.step!==m.snapshot.step&&!s.trace){s.inspection=null;s.symmetry=null;}s.snapshot=Object.freeze(m.snapshot);s.running=!!m.snapshot.running;s.initializing=false;if(m.snapshot.error){s.error=typeof m.snapshot.error==='string'?m.snapshot.error:m.snapshot.error.message??'训练已停止，保留最后有效模型。';s.errorStep=m.snapshot.step;}else if(Number.isFinite(s.errorStep)&&m.snapshot.step>s.errorStep){s.error=null;s.errorStep=null;}if(m.snapshot.cfg){s.cfg=clone(m.snapshot.cfg);if(!s.dirty)s.draft=clone(s.cfg);}}
  if(m.type==='prepared'){s.preparing=false;if(m.session===active&&shown){host.querySelector('.tr-stage-summary').open=true;requestAnimationFrame(()=>$('next-stage').focus({preventScroll:true}));}s.trace=m.trace;s.phase=1;s.maxPhase=1;s.committed=false;s.running=false;s.committing=false;s.sampleId=m.trace?.batchIds?.[0]??null;s.inspection=null;s.selection={...s.selection,sampleId:s.sampleId};if(m.session===active){chart='slice';post('select',{sampleId:s.sampleId,paramIndex:s.paramIndex,atomIndex:s.atomIndex});}}
  if(m.type==='committed'){if(m.trace)s.trace=m.trace;s.phase=4;s.maxPhase=4;s.committed=true;s.committing=false;s.running=false;s.inspection=null;}
  if(m.type==='export'&&m.csv)save(`MLIP-${m.session}-${s.cfg.case}-step-${m.step??s.snapshot?.step??0}.csv`,m.csv,'text/csv;charset=utf-8');
  if(m.type==='ready'){s.initializing=false;worker.postMessage({type:'speed',session:m.session,version:s.version,value:s.speed});}
  if(m.type==='direct')s.directResult={...m.result,step:s.snapshot?.step};
  if(m.force&&s.snapshot)s.snapshot={...s.snapshot,force:m.force};
  if(m.session===active&&shown){cancelAnimationFrame(renderTimer);renderTimer=requestAnimationFrame(()=>{if(!shown||session()!==s)return;render();renderChecks(m.force??s.snapshot?.force??s.snapshot?.diagnostics);if(workspace==='computation'&&!s.symmetryPending)requestInspection();if(['prepared','committed'].includes(m.type))animateScene();if(symmetryMode&&m.type==='ready')requestSymmetry({kind:'rotation'});});}
 };
 worker.onerror=e=>error('训练线程异常：'+e.message);
 function renderDirect(){const r=session()?.directResult;$('direct-result').innerHTML=r?`<p class="tr-note">只读 ${escape(r.method??'直接解')}，没有覆盖当前模型或增加 Step。比较模型 Step ${r.step}。</p><div class="tr-core-values">`+metricsCards([['直接解训练 RMSE',r.metrics?.train?.rmse,'eV'],['直接解验证 RMSE',r.metrics?.validation?.rmse,'eV'],...(Number.isFinite(r.coefficientDistance)?[['与当时系数距离',r.coefficientDistance]]:[])])+'</div>':'';}
 function renderChecks(result){if(!result){$('checks').innerHTML='';return;}if(Array.isArray(result.reference)&&Array.isArray(result.prediction)){$('checks').innerHTML=`<p class="tr-note">模型 Step ${result.step} · 力单位 eV/Å · 中心差分 h=${escape(result.h??'—')} Å</p>`+numericTable(result.reference.map((f,i)=>({原子:i+1,参考力:f,预测力:result.prediction[i]})))+`<div class="tr-core-values">${metricsCards([['旋转后能量残差',result.energyRotationResidual,'eV']])}</div>`;}else $('checks').innerHTML=`<pre>${escape(JSON.stringify(result,null,2))}</pre>`;}
 $('intro-close').onclick=()=>{onboardingDismissed=true;try{localStorage.setItem('mlip-training-intro-dismissed','1');}catch{}renderControls();};

 $('method').onchange=e=>{if(symmetryMode)show(e.target.value,true);else if(onMethodChange)onMethodChange(e.target.value);else show(e.target.value);};$('case').onchange=e=>{change('case',e.target.value);$('drawer').open=true;};$('settings').onclick=()=>{$('drawer').open=!$('drawer').open;};$('apply').onclick=$('apply-top').onclick=apply;$('undo').onclick=$('undo-top').onclick=undo;$('defaults').onclick=()=>{session().draft=defaults(active);setDirty();buildFields();};
 $('play').onclick=()=>{const s=session();if(s.running)pause();else{post('play');s.running=true;renderControls();}};$('step').onclick=()=>{post('step');};$('reset').onclick=()=>{pause();init(active,session().cfg);render();};$('speed').onchange=()=>{const n=Math.max(1,Math.min(100,Math.round(+$('speed').value)||1));session().speed=n;$('speed').value=n;post('speed',{value:n});};$('csv').onclick=()=>post('export');
 $('lesson').onclick=()=>{pause();selectWorkspace('computation');post('prepare');renderControls();};$('next-stage').onclick=()=>{const s=session();if(!s.trace||s.committed||s.committing)return;if(s.phase<3){s.phase++;s.maxPhase=Math.max(s.maxPhase,s.phase);s.inspection=null;render();animateScene();requestInspection();}else{s.committing=true;post('commit',{token:s.trace.token});renderControls();}};$('replay').onclick=()=>{const s=session();s.phase=1;s.inspection=null;render();animateScene();requestInspection();};$('cancel').onclick=()=>{post('cancel');const s=session();s.trace=null;s.phase=0;s.committed=false;s.inspection=null;s.inspectRequest=(s.inspectRequest||0)+1;s.selection={...selection(),sampleId:s.sampleId};post('snapshot');render();animateScene();};$('animation').onchange=()=>{session().animation=+$('animation').value;};
 $('prev-stage').onclick=()=>{const s=session();if(s.trace&&s.phase>1){s.phase--;s.inspection=null;render();animateScene();requestInspection();}};$('pause-animation').onclick=()=>{const s=session();s.animationPaused=!s.animationPaused;if(s.animationPaused)cancelAnimationFrame(animationFrame);else animateScene(true);$('pause-animation').textContent=s.animationPaused?'继续动画':'暂停动画';};$('lesson-sample').onchange=e=>selectSample(+e.target.value);$('inspect-pause').onclick=()=>{pause();requestInspection();};
 $('freeze').onclick=()=>{const p=session()?.snapshot;if(!p||comparisons.length>=3)return;comparisons.push(Diagnostics.freeze(p,`${METHODS[active].name} / ${p.step}`));$('comparison-status').textContent=`已冻结 ${comparisons.length}/3 个结果；包含预测和配置，不包含权重。`;renderComparison();renderPlot();};$('clear-comparisons').onclick=()=>{comparisons.length=0;$('comparison-status').textContent='对照已清除，训练模型保留。';renderComparison();renderPlot();};
 $('force').onclick=()=>{pause();$('checks').innerHTML='<p>正在对选中构型计算数值梯度与变换残差…</p>';post('force');};$('direct').onclick=()=>{pause();post('direct');};$('fit-scene').onclick=()=>scene?.resetCamera();
 $('probe').oninput=()=>sendProbe($('axis').value,+$('probe').value);$('axis').onchange=()=>sendProbe($('axis').value,undefined);$('scan-mode').onchange=()=>sendProbe($('scan-mode').value==='local'?'bond':$('axis').value,undefined,{mode:$('scan-mode').value,anchorSampleId:session().sampleId??undefined,atomIndex:Math.max(1,session().atomIndex)});$('scale').onchange=()=>{plotScale=$('scale').value;renderPlot();};host.querySelectorAll('[data-chart]').forEach(b=>b.onclick=()=>{chart=b.dataset.chart;if(workspace==='overview')session().overviewChart=chart;renderPlot();});host.querySelectorAll('[data-quantity]').forEach(b=>b.onclick=()=>{quantity=b.dataset.quantity;renderPlot();});$('diagnostic-split').onchange=()=>{diagnosticSplit=$('diagnostic-split').value;renderPlot();renderErrorList();};
 $('plot').onpointerdown=e=>{if(chart!=='slice'||!session()?.snapshot?.slice||session().trace)return;const sl=session().snapshot.slice,min=sl.min??points(sl)[0]?.x,max=sl.max??points(sl).at(-1)?.x;if(!Number.isFinite(min)||!Number.isFinite(max))return;const svg=$('plot').querySelector('svg[data-x0]');if(!svg||!svg.getScreenCTM())return;const localX=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()).x;const fraction=Math.max(0,Math.min(1,(localX-Number(svg.dataset.x0))/(Number(svg.dataset.x1)-Number(svg.dataset.x0))));sendProbe(sl.axis??'angle',min+(max-min)*fraction);};
 $('plot').onkeydown=e=>{if(e.target?.dataset?.sample&&['Enter',' '].includes(e.key)){e.preventDefault();selectSample(+e.target.dataset.sample);}};
 $('export-config').onclick=()=>save(`MLIP-${active}-training-config.json`,JSON.stringify({schema:'mlip-training-config',version:1,cfg:session().draft},null,2));$('import-config').onclick=()=>$('config-file').click();$('config-file').onchange=async e=>{try{const f=e.target.files?.[0];if(!f)return;const obj=JSON.parse(await f.text());if(obj.schema!=='mlip-training-config'||obj.version!==1||!obj.cfg)throw Error('请选择 v5 训练配置文件。H₂ 与原理设置请在对应页面导入。');if(!METHODS[obj.cfg.method])throw Error('配置中的模型无效。');if(obj.cfg.method!==active)show(obj.cfg.method);session().draft={...defaults(active),...obj.cfg};setDirty();buildFields();$('drawer').open=true;}catch(err){error(err.message);}finally{e.target.value='';}};
 const resize=new ResizeObserver(()=>{if(shown){cancelAnimationFrame(renderTimer);renderTimer=requestAnimationFrame(renderPlot);}});resize.observe($('plot'));
 const topbar=document.querySelector('.topbar');
 const headerSize=new ResizeObserver(()=>{if(topbar)host.style.setProperty('--training-topbar',topbar.getBoundingClientRect().height+'px');});
 if(topbar)headerSize.observe(topbar);
 function getAppliedConfig(){const s=session();if(!s||s.initializing||!s.snapshot)throw Error('模型尚未初始化完成，请稍后分享。');return{schema:'mlip-training-config',version:1,cfg:clone(s.cfg)};}
 function stageImportedConfig(envelope){
  if(envelope?.schema!=='mlip-training-config'||envelope.version!==1)throw Error('训练配置格式无效。');
  const cfg=globalThis.MLIPTrainingData.validate(envelope.cfg);if(!METHODS[cfg.method])throw Error('训练模型无效。');
  pause();if(active!==cfg.method)show(cfg.method,symmetryMode);session().draft=clone(cfg);setDirty();buildFields();$('drawer').open=true;
 }
 return{show,hide,pause,getAppliedConfig,stageImportedConfig,debug:()=>({active,shown,chart,workspace,symmetryMode,session:clone(session()??{}),sessions:[...sessions.keys()],webgl:scene?.isWebGL}),dispose(){pause();worker.terminate();URL.revokeObjectURL(workerURL);headerSize.disconnect();resize.disconnect();narrowToolbar.removeEventListener('change',compactToolbarLabels);scene?.dispose();inspector?.destroy();clearTimeout(probeTimer);clearTimeout(inspectionTimer);cancelAnimationFrame(renderTimer);cancelAnimationFrame(animationFrame);}};
}
