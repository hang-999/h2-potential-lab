import {gunzipSync} from 'fflate';
import {formatMathText, cleanSourceTitle, leadMathML} from '../prep/math-format.mjs';
import {mountExample} from '../reader/examples.mjs';
import legacyEquations from '../reader/legacy-anchors.json';
import {renderPaperFigure} from './figure-cards.mjs';
import {mountModelStudio} from './studio-ui.mjs';
import course from './course-map.cjs';
import references from './course-references.cjs';
import {canonicalBookParams, modelById, modelByChapter, retiredBooks} from './model-navigation.mjs';

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url = (id, cell) => '#/prep' + (id ? '?chapter=' + encodeURIComponent(id) + (cell ? '&cell=' + encodeURIComponent(cell) : '') : '');

const parts = course.parts.map(part=>[part,part.ids]);
const ids = parts.flatMap(([, chapters]) => chapters);
const chapterNumber = id => course.getChapter(id)?.number || '';

const labByLesson = {
  '01a':'symmetry','01b':'symmetry','02a':'harmonics','02b':'harmonics',
  '03a':'harmonics','03b':'harmonics','04':'vectors','05a':'messages',
  '05b':'messages','06a':'messages','06b':'symmetry','07a':'messages',
  '07b':'messages','07c':'h2','08a':'harmonics','08b':'harmonics',
  '08c':'h2','09a':'messages','09b':'messages','10a':'moments','10b':'mace'
};
const modelSections = {
  '01a':'acsf-bpnn','05a':'cgcnn','05b':'schnet','06a':'nequip',
  '07a':'schnet','07b':'dimenet','07c':'dimenet','08a':'nequip',
  '08b':'nequip','08c':'nequip','09a':'allegro','09b':'allegro','10a':'linear-ace','10b':'mace'
};

const shortTitle = {
  intro: {zh:'课程导言', en:'Introduction'},
  setup: {zh:'环境配置', en:'Environment Setup'},
  'how-to-use': {zh:'如何使用本书', en:'How to Use This Book'},
  curriculum: {zh:'课程总览', en:'Curriculum at a Glance'},
  capstone: {zh:'毕业实验 · 能量与力核验', en:'Capstone Lab · Energy & Forces'},
  'further-reading': {zh:'延伸阅读', en:'Further Reading'},
  bibliography: {zh:'参考文献', en:'Bibliography'},
  'style-guide': {zh:'写作规范', en:'Style Guide'}
};

let active, catalog, chapterCache = new Map(), searchPromise, plotlyPromise, themeObserver;
let lang = preference('language', 'zh'), origin = preference('origin', 'upstream');

function preference(key, initial) {
  try { return localStorage.getItem('molssi-full-' + key) || initial; } catch { return initial; }
}
function store(key, value) {
  try { localStorage.setItem('molssi-full-' + key, value); } catch {}
}
const tr = (zhText, enText) => lang === 'en' ? enText : zhText;

function getCatalog() {
  return catalog ??= JSON.parse(document.getElementById('fb-catalog').textContent);
}
function meta(id) {
  return getCatalog().chapters.find(c => c.id === id);
}
function title(id, langKey = lang) {
  if (shortTitle[id]) return shortTitle[id][langKey] || shortTitle[id].zh;
  const item = meta(id);
  return item?.title?.[langKey] || id;
}
function navTitle(s, id) {
  if (shortTitle[id]) return shortTitle[id][lang];
  const model=modelByChapter.get(id);
  if(model && !model.after) return model.id==='linear-ace' ? tr('线性 ACE', model.title) : model.title;
  if(meta(id)?.kind==='supplement')return title(id);
  return lang === 'en' ? course.baseTitle(title(id, 'en')) : (s.ctx.chapterName(id) || course.baseTitle(title(id, 'zh')));
}
function numberedTitle(s,id) { return [chapterNumber(id),navTitle(s,id)].filter(Boolean).join(' · '); }

function bytes(encoded) {
  const raw = atob(encoded), out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}
async function inflate(id) {
  const encoded = await loadAsset(id);
  if (!encoded) throw Error(tr('课程资源没有数据：', 'Empty course asset: ') + id);
  const packed = bytes(encoded);
  if (typeof DecompressionStream === 'function') {
    return new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  }
  return new TextDecoder().decode(gunzipSync(packed));
}
// Local classic scripts work from file://, unlike fetch() or ES module
// imports of local JSON. The loader discards the encoded text after use.
function loadAsset(id){
  const rev=getCatalog().assets[id];
  if(!rev)return Promise.reject(Error('Unknown course asset '+id));
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='fullbook/assets/'+encodeURIComponent(id)+'.js?v='+rev;
    script.onload=()=>{const data=script.dataset.packed;script.remove();resolve(data);};
    script.onerror=()=>{script.remove();reject(Error(tr('无法打开文件，请保留完整解压目录：','Missing file in the extracted course: ')+'fullbook/assets/'+id+'.js'));};
    document.head.append(script);
  });
}
function readChapter(id) {
  if (!chapterCache.has(id)) {
    if (chapterCache.size >= 3) chapterCache.delete(chapterCache.keys().next().value);
      const pending=inflate('chapter-' + id).then(JSON.parse).catch(error => {
        if(chapterCache.get(id)===pending)chapterCache.delete(id);
      throw error;
      });
      chapterCache.set(id,pending);
  }else{const cached=chapterCache.get(id);chapterCache.delete(id);chapterCache.set(id,cached);}
  return chapterCache.get(id);
}

export function isOriginalRoute(params) {
  const id = canonicalBookParams(params).get('chapter');
  return Boolean(document.getElementById('fb-catalog')) && (!id || ids.includes(id));
}

function loadPlotly() {
  if (!plotlyPromise) plotlyPromise = loadAsset('plotly').then(()=>{
    if(!window.Plotly)throw Error(tr('三维绘图模块未就绪','Plotly failed to initialize'));
    return window.Plotly;
  }).catch(error=>{plotlyPromise=null;throw error;});
  return plotlyPromise;
}

function sourceName(id, cell) {
  if(cell.studioCell)return tr('本站 Python 默认输入复算','Course Python output at default inputs');
  if (id === '12a') return tr('上游保存的 CUDA 输出', 'Upstream stored CUDA output');
  if (origin === 'local') {
    return cell.local === undefined
      ? tr('本地 CPU 复算结果 · 与上游一致', 'Local CPU output · identical to upstream')
      : tr('本地 CPU 复算结果', 'Local CPU re-executed output');
  }
  return tr('上游保存结果', 'Upstream stored output');
}
function pngSize(encoded) {
  const head = bytes(encoded.slice(0, 32)), v = new DataView(head.buffer);
  if (head.length < 24) return '';
  return ' width="' + v.getUint32(16) + '" height="' + v.getUint32(20) + '"';
}

function outputs(s, cell) {
  const rawValues = origin === 'local' && s.id !== '12a' && cell.local !== undefined ? cell.local : cell.upstream;
  const values = rawValues?.map(o => o.reuseUpstream !== undefined ? {...cell.upstream[o.reuseUpstream],...o} : o);
  if (!values?.length) return '';
  return '<div class="fb-output" data-origin="' + escape(cell.studioCell?'course':origin) + '"><p>' + escape(sourceName(s.id, cell)) + '</p>' + values.map(o => {
    if (o.kind === 'png') {
      const alt = o.text || (title(s.id) + tr(' · 单元 ', ' · cell ') + cell.id);
      return '<figure class="fb-png-fig"><img decoding="async" loading="lazy" ' + pngSize(o.data) + ' src="data:image/png;base64,' + o.data + '" alt="' + escape(alt) + '"></figure>';
    }
    if (o.kind === 'plotly') {
      const i = s.figures.push(o.figure) - 1, height = Math.min(820, Math.max(300, Number(o.figure.layout?.height) || 400));
      const scenes = Object.keys(o.figure.layout || {}).filter(k => /^scene\d*$/.test(k));
      const select = scenes.length > 1 ? '<label>' + tr('查看 ', 'View ') + '<select data-scene-select="' + i + '"><option value="all">' + tr('全部子图', 'All subplots') + '</option>' + scenes.map((key, j) => '<option value="' + key + '">' + escape(cleanSourceTitle(o.figure.layout.annotations?.[j]?.text || tr('子图 ', 'Subplot ') + (j + 1))) + '</option>').join('') + '</select></label>' : '';
      return '<figure>' + select + '<div class="fb-plot" data-figure="' + i + '" style="height:' + height + 'px" aria-label="' + escape(o.text || title(s.id) + ' 3D') + '"><span>' + tr('正在载入三维交互图…', 'Loading interactive 3D figure…') + '</span></div><figcaption>' + tr('按住拖动旋转，工具栏可缩放。', 'Drag to rotate; use toolbar to zoom. ') + '<button type="button" data-reset-plot="' + i + '">' + tr('重置视角', 'Reset camera') + '</button></figcaption></figure>';
    }
    return '<pre tabindex="0"><code>' + escape(o.text) + '</code></pre>';
  }).join('') + '</div>';
}

function codeCell(s, c) {
  const lines = c.source.split('\n').length;
  const lineLabel = tr('Python · ' + lines + ' 行', 'Python · ' + lines + ' lines');
  const code = '<div class="br-codeblock"><div class="br-codelabel"><span>' + lineLabel + '</span><button data-full-copy type="button">' + tr('复制代码', 'Copy') + '</button></div><pre tabindex="0"><code>' + escape(c.source) + '</code></pre></div>';
  return (lines > 24 ? '<details class="br-fold"><summary>' + tr('展开完整代码 · ' + lines + ' 行', 'Expand code · ' + lines + ' lines') + '</summary>' + code + '</details>' : code) + outputs(s, c);
}

function cellHtml(s, c) {
  const a = '<a class="fb-cell-link" href="' + url(s.id, c.id) + '" aria-label="' + tr('单元 ', 'Cell ') + escape(c.id) + '">§ ' + escape(c.id) + '</a>';
  const note = lang === 'zh' ? s.ctx.guides[s.id]?.notesByCell?.[c.id] : null;
  return '<section class="fb-cell'+(c.modelAddition?' fb-model-addition':'')+'" data-cell="' + escape(c.id) + '"'+(c.modelAddition?' data-model-addition="'+escape(c.modelAddition)+'"':'')+' tabindex="-1">' +
    (c.startsAddition ? '<p class="fb-model-byline">'+tr('本站补充','Course supplement')+' · '+escape(modelById.get(c.modelAddition).title)+'</p>' : '') +
    (c.kind === 'code' ? codeCell(s, c) : '<div class="br-prose">' + references.readingHtml(s.id,c,lang) + '</div>') +
    (note ? '<details class="br-editor-note"><summary>中文编者校注</summary><p>' + formatMathText(note) + '</p></details>' : '') +
    a + '</section>';
}

function guideFocusCard(s) {
  const g = s.ctx.guides[s.id];
  if (!g) return '';
  const hasWidget = ['02b', '03a', '06a'].includes(s.id);
  const openAttr = s.openGuide ? ' open' : '';
  const priorLinks = g.prior.map(p => '<a href="#/prep?lesson=' + escape(p) + '">先修 ' + escape(p) + '</a>').join(' · ');
  const labLink = labByLesson[s.id] ? ' · <a href="#/' + labByLesson[s.id] + '">进入对应方法实验室 →</a>' : '';
  return '<details class="fb-guide-card" data-sect="focus"' + openAttr + '>' +
      '<summary><span>' + tr('本章导读与算例 · ', 'Study notes in Chinese · ') + escape(g.title) + '</span><small>' + (hasWidget ? tr('含交互算例','Interactive example') : tr('核心公式与手算核对','Formula and worked example')) + '</small></summary>' +
      '<div class="fb-guide-body" lang="zh-CN">' +
      '<p>' + formatMathText(g.thesis) + '</p>' +
      (hasWidget ? '<div data-experiment="' + escape(s.id) + '"></div>' : '') +
      (g.steps?.length ? '<ol class="br-steps">' + g.steps.map(t => '<li>' + formatMathText(t) + '</li>').join('') + '</ol>' : '') +
      '<p class="fb-hand-example"><strong>手算对照：</strong>' + formatMathText(g.example) + '</p>' +
      '<p class="fb-guide-links">' + priorLinks + labLink + '</p>' +
    '</div></details>';
}

const questionsEn={
  '01a':'How would you test energy and dipole moment when a cloud of charges is rotated and translated?',
  '01b':'How can two successive rotations test whether nine components transform consistently?',
  '02a':'How many numbers are in 16×0e + 8×1o, and which must rotate together?',
  '02b':'Which operations preserve the squared norm of a harmonic block: doubling the bond length, rotating the bond or reversing it?',
  '03a':'Why do the dot product, cross product and symmetric traceless product of two vectors need different output types?',
  '03b':'Which indices carry the fixed Clebsch–Gordan coefficients, and which carry the learned weights?',
  '04':'Why can componentwise tanh fail a rotation test while a shared scalar gate passes?',
  '05a':'How can one atom in a unit cell have twelve distinct nearest-neighbour displacement vectors?',
  '05b':'If a function vanishes at the cutoff, under what additional condition does the force vanish there?',
  '06a':'Where do the distance, direction and sending-node features enter the message, and how does a receiver combine messages?',
  '06b':'Which information must the output retain to distinguish two mirror-image point clouds?',
  '07a':'How can a scalar-feature model predict forces that rotate with the molecule?',
  '07b':'Which inputs change if two central bond lengths stay fixed while their angle changes from 60° to 90°?',
  '07c':'How would you isolate the effect of an explicit angular basis in a comparison of force errors?',
  '08a':'With only even scalars at the input, can the first layer produce every requested 0o and 1e channel?',
  '08b':'Which geometry, force and cutoff tests should already pass before the first parameter update?',
  '08c':'How can a loss on coordinate derivatives supply a gradient with respect to model parameters?',
  '09a':'Can another layer make an edge depend on an atom beyond its local cutoff?',
  '09b':'How can code ensure that each feature passed from an environment tensor product to the energy readout is 0e?',
  '10a':'Why does multiplying two neighbour sums include terms in which both factors use the same neighbour?',
  '10b':'How do increasing correlation order in one layer and adding a message-passing layer change the geometric dependence?',
  '12a':'Why can a component array with the right dimension give the wrong vector in a different library?'
};
function learningQuestion(s) {
  const g=s.ctx.guides[s.id];
  if(!g)return '';
  return '<div class="fb-introduction"><p class="br-question">'+formatMathText(tr(g.question,questionsEn[s.id]))+'</p>'+
    '<div class="br-equation"><math display="block" aria-label="'+escape(g.formula)+'">'+leadMathML[s.id]+'</math></div></div>'+guideFocusCard(s);
}

function guideTransferCard(s) {
  const g = s.ctx.guides[s.id];
  if (!g) return '';
  const english=lang==='en';
  return (english ? '<details class="fb-transfer-card" data-sect="exercise"><summary>Additional application exercise (Chinese)</summary><div lang="zh-CN">' : '<section class="fb-transfer-card" data-sect="exercise">') +
    '<h2>迁移推演与毕业衔接</h2>' +
    '<p>' + formatMathText(g.exercise) + '</p>' +
    '<details class="br-fold"><summary>核对参考解法</summary><p>' + formatMathText(g.answer) + '</p></details>' +
    '<p class="fb-capstone-bridge"><strong>毕业实现检查点：</strong>' + formatMathText(g.capstone) + ' <a href="' + url('capstone') + '">前往毕业实验 →</a></p>' +
  (english ? '</div></details>' : '</section>');
}

function capstoneHtml(s) {
  if (lang === 'en') {
    return '<header class="br-title"><p>Capstone Synthesis</p><h1>From Atomic Coordinates to Energy and Conservative Forces</h1></header>' +
      '<p class="br-question">How do you verify numerically that a learned scalar energy is invariant to rigid motions while its negative coordinate gradient rotates covariantly as atomic forces?</p>' +
      '<div class="br-equation" tabindex="0"><math display="block">' + leadMathML.capstone + '</math></div>' +
      '<section data-sect="experiment"><h2>Interactive Equivariance & Finite-Difference Check</h2><div data-experiment="capstone"></div></section>' +
      '<section data-sect="implement"><h2>Independent Implementation Checklist</h2><ol>' +
        '<li>Assign scalar species embeddings and build directed edges from relative displacements, separating bond lengths and unit directions.</li>' +
        '<li>Construct equivariant messages from radial weights and spherical harmonics, then aggregate onto receiver nodes and verify each block shape and parity.</li>' +
        '<li>Contract to even scalars (0e) for total energy; compute analytical forces via negative coordinate gradients and verify all 9 components against central finite differences.</li>' +
        '<li>Apply translation, rotation, inversion, and identical-species permutation to confirm machine-precision energy invariance and force equivariance.</li>' +
      '</ol><a href="#/prep?view=resources">Download Notebook 06 (Equivariant Message Layer) →</a></section>' +
      '<p class="fb-note-muted">The ASE molecular dynamics lesson is planned upstream.</p>';
  }
  return '<header class="br-title"><p>综合毕业实践</p><h1>从原子坐标到不变能量与协变保守力</h1></header>' +
    '<p class="br-question">如何独立验证一层等变原子网络学到的标量能量与空间取向无关，而负梯度力严格随构型同步旋转？</p>' +
    '<div class="br-equation" tabindex="0"><math display="block">' + leadMathML.capstone + '</math></div>' +
    '<section data-sect="experiment"><h2>逐项交互核验</h2><div data-experiment="capstone"></div></section>' +
    '<section data-sect="implement"><h2>独立编程实现清单</h2><ol>' +
      '<li>为原子分配标量元素嵌入，由相对位移构造有向边并分离键长与单位方向向量。</li>' +
      '<li>用径向权重与方向球谐函数构造等变消息并聚合到接收端，逐块核对形状与 O(3) 宇称。</li>' +
      '<li>收缩到偶标量（0e）求和得到总能量；对核坐标求负梯度获得解析力，并用多步长中心有限差分逐分量核验。</li>' +
      '<li>对同一构型施加平移、旋转、空间反演与同种元素置换，检验能量不变残差与力协变残差是否达机器精度。</li>' +
    '</ol><a href="#/prep?view=resources">前往下载第 6 本编程练习《等变消息层》 →</a></section>' +
    '<p class="fb-note-muted">ASE 分子动力学为上游规划单元。</p>';
}

function toc(s) {
  if (s.id === 'capstone') {
    return '<a class="fb-l2" href="' + url('capstone') + '&amp;section=experiment">V.1.1 · ' + tr('逐项交互核验', 'Interactive Check') + '</a>' +
           '<a class="fb-l2" href="' + url('capstone') + '&amp;section=implement">V.1.2 · ' + tr('独立编程清单', 'Implementation Checklist') + '</a>';
  }
  const guideLinks = (s.ctx.guides[s.id] && lang === 'zh')
    ? '<a class="fb-l2" href="' + url(s.id) + '&amp;section=focus">★ 本章导读与算例</a>'
    : '';
  const items = (meta(s.id)?.outline || []).map(row => {
    const cell=s.data?.cells.find(c=>c.id===row.cell);
    const source=cell && [...references.readingHtml(s.id,cell,lang).matchAll(/<h([1-4])\b[^>]*>([\s\S]*?)<\/h\1>/gi)][row.index]?.[2];
    const raw=source ? course.baseTitle(source.replace(/<\/?a(?:\s[^>]*)?>/gi,'')) : escape(row.title[lang]);
    return '<a class="fb-l'+row.level+'" href="'+url(s.id,row.id)+'">'+(row.number?'<span class="fb-outline-number">'+row.number+'</span> ':'')+raw+'</a>';
  }).join('');
  const tailLink = (s.ctx.guides[s.id] && lang === 'zh')
    ? '<a class="fb-l2" href="' + url(s.id) + '&amp;section=exercise">★ 迁移推演练习</a>'
    : '';
  return guideLinks + items + tailLink;
}

function menu(s) {
  return '<div class="br-tools"><a class="br-book-home" href="#/prep">' + tr('e3nn 双语课程', 'MolSSI e3nn Course') + '</a><button type="button" data-full-search>' + tr('全文搜索', 'Search') + ' <kbd>Ctrl K</kbd></button></div>' +
    parts.map(([part, chapters]) => {
      const heading='<h2>'+escape(part[lang])+'</h2>';
      const items=chapters.map(id => {
        const model=modelByChapter.get(id);
        return '<a class="br-chapter" '+(model?'data-model-id="'+model.id+'" ':'')+(s.id===id?'aria-current="page" ':'')+'href="'+url(id)+'">'+
          (chapterNumber(id)?'<span>'+chapterNumber(id)+'</span>':'')+'<b>'+escape(navTitle(s,id))+'</b>'+
          (s.ctx.progress.done.includes(id)?'<i aria-label="'+tr('已读','Read')+'">✓</i>':'')+'</a>';
      }).join('');
      if(chapters.some(id=>modelByChapter.has(id))) {
        return '<section><details class="fb-model-part"'+(!s.id||chapters.includes(s.id)?' open':'')+'><summary>'+heading+'</summary>'+items+'</details></section>';
      }
      return '<section>'+heading+items+'</section>';
    }).join('') +
    '<section class="br-more">' +
      '<a href="#/prep?view=handbook">' + tr('先修手册 · 36 课', 'Foundations · 36 Lessons') + '</a>' +
      '<a href="#/prep?view=diagnostic">' + tr('课前基础诊断', 'Prerequisite Diagnostic') + '</a>' +
      '<a href="#/prep?view=lookup">' + tr('公式与术语检索', 'Formula and Term Index') + '</a>' +
      '<a href="#/prep?view=resources">' + tr('练习与资源', 'Exercises & Resources') + '</a>' +
    '</section>';
}

function resources() {
  const items = getCatalog().downloads.map(d => {
    const label = typeof d.label === 'object' ? d.label[lang] : d.label;
    const sizeMB = d.bytes ? ' (' + (d.bytes / 1048576).toFixed(1) + ' MB)' : '';
    return '<li><a class="fb-download-link" download href="' + escape(d.path) + '">↓ ' + escape(label + sizeMB) + '</a></li>';
  }).join('');
  return '<section class="fb-resources"><h2>' + tr('课程归档包与教学资料', 'Course Archives & Teaching Materials') + '</h2><ul>' +
    items +
    '<li><a href="fullbook/COVERAGE.md">' + tr('逐课来源与覆盖核对','Per-chapter coverage and provenance') + '</a></li>' +
    (location.protocol === 'https:' ? '<li><a download href="downloads/mlip-course-offline.zip">' + tr('整站离线包','Complete offline website') + '</a> · <a download href="downloads/mlip-course-source.zip">' + tr('可编辑源码包','Editable website source') + '</a></li>' : '') +
    '<li><a href="#/prep?view=resources">' + tr('下载 6 本先修编程练习 Notebook（01–06）', 'Download 6 Foundation Exercise Notebooks (01–06)') + '</a></li>' +
    '</ul><details><summary>' + tr('课程原作者、固定提交版本与开源许可', 'Course Authorship, Pinned Commit & Licenses') + '</summary><p>Mohammad Mostafanejad · The Molecular Sciences Software Institute (MolSSI)。' + tr('上游固定提交 ', 'Pinned upstream commit ') + '<a href="https://github.com/molssi-ai/e3nn-course/tree/' + escape(getCatalog().commit) + '" target="_blank" rel="noopener">' + escape(getCatalog().commit.slice(0, 8)) + '</a>（MIT License）。</p><pre>' + escape(getCatalog().plotlyLicense) + '</pre></details></section>';
}

function home(s) {
  const resume = s.ctx.progress.last;
  const resumedPart=retiredBooks.indexOf(resume);
  const resumedSection=resumedPart===0?'III':'IV';
  const resumeHref=resumedPart<0 ? url(resume,s.ctx.progress.positions?.[resume]) : '#/prep?section=course-'+resumedSection;
  return '<header class="br-title"><p>MolSSI　/　e3nn 双语精校教材</p><h1>' + tr('等变图神经网络与机器学习原子间势', 'Equivariant Graph Neural Networks & ML Interatomic Potentials') + '</h1><p class="br-intro">' +
    tr('序篇五讲从监督学习和原子图起步。I、II 篇建立等变算子，III、IV 篇逐个推演 19 个原子模型，V、VI 篇衔接综合核验与高性能计算。正文保留 MolSSI 的 22 课与 7 篇随书资料。',
       'Five introductory lessons lead from supervised learning to atomic graphs. Parts I and II develop equivariant operators, III and IV work through 19 atomistic models, and V and VI cover verification and high-performance computation. All 22 MolSSI lessons and seven companion pages are included.') +
    '</p></header>' +
    '<div class="br-actionrow"><a class="br-primary" href="' + url('intro') + '">' + tr('阅读课程导言 →', 'Read Introduction →') + '</a>' +
    (resume ? '<a href="' + resumeHref + '">' + tr('继续阅读 ', 'Resume ') + escape(resumedPart<0?numberedTitle(s,resume):course.getPart(resumedSection)[lang]) + '</a>' : '<a href="' + url('ml-1') + '">' + tr('从 0.1 开始学习', 'Start at 0.1') + '</a>') +
    '<a href="#/prep?view=handbook">' + tr('36 课数理先修手册', '36-Lesson Foundations') + '</a><button type="button" data-full-search>' + tr('检索公式与代码', 'Search Course') + '</button></div>' +
    '<div class="br-outline">' + parts.map(([part, list]) => '<section id="fb-course-' + part.key + '" data-sect="course-' + part.key + '"><h2>' + escape(part[lang]) + '</h2>' +
      (['III','IV'].includes(part.key)&&s.ctx.progress.historyDone?.includes(retiredBooks[part.key==='III'?0:1])?'<p class="fb-note-muted">'+tr('学习记录：旧版模型综述已读。','Reading history: the earlier model overview was marked as read.')+'</p>':'') +
      (part.key==='V'?'<p class="fb-note-muted">'+tr('ASE 分子动力学单元为 MolSSI 上游规划。','The ASE molecular dynamics lesson is planned by MolSSI.')+'</p>':'') +
      '<table><tbody>' + list.map(id => {
      const q = lang === 'zh' && s.ctx.guides[id]?.question ? '<p>' + formatMathText(s.ctx.guides[id].question) + '</p>' : '';
      const model=modelByChapter.get(id);
      return '<tr><td>' + chapterNumber(id) + '</td><td><a '+(model?'data-model-id="'+model.id+'" ':'')+'href="' + url(id) + '">' + escape(navTitle(s, id)) + '</a>' + q + '</td></tr>';
    }).join('') + '</tbody></table></section>').join('') + '</div>' +
    '<p class="fb-note-muted">' + tr('课程总览中的 10c、11、12b 为上游规划。H₂ 实验支持能量与力联合训练，多原子训练实验使用能量标签。', '10c, 11 and 12b are planned upstream. The H₂ lab supports joint energy–force training; the multi-atom labs train on energy labels.') + '</p>' +
    resources();
}

function tools(s) {
  const b = (attr, on, text) => '<button type="button" ' + attr + ' aria-pressed="' + on + '">' + text + '</button>';
  return '<div class="fb-controls"><span class="fb-switch" role="group" aria-label="' + tr('正文语言', 'Language') + '">' + b('data-lang="zh"', lang === 'zh', '中文') + b('data-lang="en"', lang === 'en', 'English') + '</span>' +
    (meta(s.id)?.kind === 'lesson' ? '<label>' + tr('输出 ', 'Output ') + '<select aria-label="' + tr('运行结果来源', 'Output source') + '" data-full-origin><option value="upstream"' + (origin === 'upstream' || s.id === '12a' ? ' selected' : '') + '>' + tr('上游保存结果', 'Upstream stored') + '</option><option value="local"' + (origin === 'local' && s.id !== '12a' ? ' selected' : '') + (s.id === '12a' ? ' disabled' : '') + '>' + tr('本地复算结果', 'Local CPU re-run') + '</option></select></label>' : '') + '</div>';
}

function supplement(s) {
  const g = s.ctx.guides[s.id];
  if (!g) return '';
  const links = g.prior.map(p => '<a href="#/prep?lesson=' + p + '">' + tr('先修 ', 'Prep ') + p + '</a>');
  if (labByLesson[s.id]) links.push('<a href="#/' + labByLesson[s.id] + '">' + tr('对应的 MLIP 方法实验 →', 'Open Matching MLIP Lab →') + '</a>');
  const model=modelById.get(modelSections[s.id]);
  if(model)links.push('<a href="'+url(model.chapter,model.id)+'">'+escape(model.title)+' · '+tr('模型推导与算例 →','Derivation and worked example →')+'</a>');
  return '<p class="fb-related">' + links.join(' · ') + '</p>';
}

function footer(s) {
  const position=ids.indexOf(s.id), previous=ids[position-1], next = ids[position + 1];
  const isDone = s.ctx.progress.done.includes(s.id);
  return guideTransferCard(s) +
    '<div class="br-actionrow">' + (chapterNumber(s.id) ? '<button type="button" data-full-read aria-pressed="' + isDone + '">' + (isDone ? tr('✓ 已读', '✓ Read') : tr('标为已读', 'Mark as read')) + '</button>' : '') +
    (previous ? '<a rel="prev" href="'+url(previous)+'">← '+tr('上一篇 · ','Previous · ')+escape(numberedTitle(s,previous))+'</a>' : '') +
    (next ? '<a rel="next" href="' + url(next) + '">' + tr('下一篇 · ', 'Next · ') + escape(numberedTitle(s, next)) + ' →</a>' : '<a href="#/prep">' + tr('返回全书目录', 'Back to Course Home') + '</a>') + '</div>' + supplement(s);
}

function mountWidgets(s) {
  for (const exp of s.root.querySelectorAll('[data-experiment]')) {
    const guide=exp.closest('details.fb-guide-card');
    if(!guide||guide.open)mountExample(exp,exp.dataset.experiment);
    else guide.addEventListener('toggle',()=>{if(guide.open&&!exp.childElementCount)mountExample(exp,exp.dataset.experiment);});
  }
}

function markHeading(node,text) {
  if(!text || !node)return;
  const badge=document.createElement('span');
  badge.className='fb-heading-number';badge.textContent=text+' ';
  node.prepend(badge);
}

function headReferences(s,article) {
  const cells=new Map([...article.querySelectorAll('[data-cell]')].map(el=>[el.dataset.cell,el]));
  for(const row of meta(s.id)?.outline || []){
    const headings=cells.get(row.cell)?.querySelectorAll('.br-prose h1,.br-prose h2,.br-prose h3,.br-prose h4');
    const heading=headings?.[row.index];
    if(!heading)continue;
    if(heading.matches('h1') && heading.firstChild?.nodeType===Node.TEXT_NODE)
      heading.firstChild.textContent=course.baseTitle(heading.firstChild.textContent);
    heading.dataset.fragment=row.id;
    markHeading(heading,row.number);
  }
}

function attachObject(s,el,r) {
  if(!el)return;
  el.dataset.fragment=r.id;
  const a=document.createElement('a');
  a.href=url(s.id,r.id);
  const labels={eq:tr('式','Eq.'),fig:tr('图','Figure'),code:tr('代码例','Code example')};
  a.className=r.kind==='eq'?'br-eq-number':'fb-object-number';
  a.setAttribute('aria-label',labels[r.kind]+' '+r.number);
  if(r.kind==='eq'){
    const label=document.createElement('span');label.className='fb-eq-label';
    label.textContent=labels.eq+' ';
    a.append(label,'('+r.number+')');
    if(el.dataset.equation){
      const source=document.createElement('small');
      source.textContent=tr('原式 ','Source ')+el.dataset.equation;
      a.append(source);
    }
    el.append(a);
  }else{
    a.textContent=labels[r.kind]+' '+r.number;
    if(r.kind==='code' && el.matches('.br-codeblock')) el.querySelector('.br-codelabel').prepend(a);
    else el.before(a);
  }
}
function objectReferences(s,article) {
  const cells=new Map();
  for(const cell of article.querySelectorAll('[data-cell]')){
    cells.set(cell.dataset.cell,{
      eq:cell.querySelectorAll('.book-equation'),
      code:cell.querySelectorAll('.br-codeblock,.br-prose pre'),
      fig:cell.querySelectorAll('figure,[data-model-studio]')
    });
  }
  cells.set('guide',{eq:article.querySelectorAll('.fb-introduction>.br-equation'),fig:article.querySelectorAll('.fb-guide-card [data-experiment]'),code:[]});
  for(const r of meta(s.id)?.objects||[])attachObject(s,cells.get(r.cell)?.[r.kind]?.[r.index-1],r);
}

function showChapter(s) {
  clearPlots(s);
  const article = s.root.querySelector('.br-article');
  if (s.id === 'capstone') {
    article.innerHTML = capstoneHtml(s)+footer(s);
    markHeading(article.querySelector('h1'),'V.1');
    markHeading(article.querySelector('[data-sect="experiment"] h2'),'V.1.1');
    markHeading(article.querySelector('[data-sect="implement"] h2'),'V.1.2');
    attachObject(s,article.querySelector('.br-equation'),{kind:'eq',id:'capstone.eq-1',number:'V.1.1'});
    attachObject(s,article.querySelector('[data-experiment]'),{kind:'fig',id:'capstone.fig-1',number:'V.1.1'});
    mountWidgets(s);
  } else {
    const part=course.getPart(course.getChapter(s.id).part);
    article.innerHTML = '<div class="fb-byline"><a href="#/prep?section=course-'+part.key+'">'+escape(part[lang])+'</a> · ' + (meta(s.id)?.kind==='supplement'?tr('本站补充教材','Lab supplement'):'MolSSI e3nn'+(/^\d/.test(s.id)?' · '+tr('原课 ','Source lesson ')+escape(s.id):'')) + (s.id === '12a' ? tr(' · CUDA 数值采用上游保存结果', ' · Stored upstream CUDA outputs') : '') + '</div>' +
      (s.data.cells.some(c => c.kind === 'markdown' && /<h1[\s>]/.test(c.html[lang])) ? '' : '<h1>' + escape(title(s.id)) + '</h1>') +
      s.data.cells.map(c => cellHtml(s, c)).join('') + footer(s);
    headReferences(s,article);
    article.querySelector('h1')?.insertAdjacentHTML('afterend',learningQuestion(s));
    for(const slot of article.querySelectorAll('[data-paper-figure]'))slot.innerHTML=renderPaperFigure(slot.dataset.paperFigure,lang);
    objectReferences(s,article);
    void mountModelStudio(article,lang,getCatalog().assets);
    mountWidgets(s);
    attachPlots(s);
  }
  formatDisplayMath(article);
  for(const p of article.querySelectorAll('.fb-cell .br-prose>p')){
    const first=p.firstElementChild?.matches('strong')?p.firstElementChild.firstChild:p.firstChild;
    if(first?.nodeType!==Node.TEXT_NODE)continue;
    const numbered=p.nextElementSibling?.matches('details.full-solution');
    const match=first.textContent.match(numbered?/^((?:(?:练习|Exercise)\s*)?\d{1,2})\s*[.．:：、]\s*/i:/^((?:练习|Exercise)\s*\d{1,2})\s*[:：]\s*/i);
    if(!match)continue;
    first.deleteData(0,match[0].length);
    const source=document.createElement('span'),label=document.createElement('strong');
    source.append(...p.childNodes);label.textContent=match[1];
    p.replaceChildren(label,source);p.classList.add('fb-question-row');
    p.classList.toggle('fb-question-numeric',/^\d/.test(match[1]));
  }
  const right = s.root.querySelector('.br-right'), compact = s.root.querySelector('.br-localtoc nav');
  const outline = toc(s);
  if (right) right.innerHTML = '<p>' + tr('本页内容', 'On this page') + '</p>' + outline;
  if (compact) compact.innerHTML = outline;
}

// Inline expressions keep their ordinary line box. Each display formula has one
// scrollable viewport with symmetric space for an independently aligned number.
function formatDisplayMath(article){
  for(const math of article.querySelectorAll('math[display="block"]')){
    let host=math.parentElement;
    if(!host.matches('.book-equation,.br-equation')){
      const wrapper=document.createElement('div');wrapper.className='book-equation';
      math.before(wrapper);wrapper.append(math);host=wrapper;
    }
    if(host.querySelector(':scope>.fb-eq-scroll'))continue;
    const number=host.querySelector(':scope>.br-eq-number');host.classList.toggle('fb-numbered',!!number);
    if(number){
      const mirror=document.createElement('span');
      mirror.className='fb-eq-spacer';mirror.setAttribute('aria-hidden','true');
      for(const child of number.childNodes)mirror.append(child.cloneNode(true));
      host.append(mirror);
    }
    host.classList.add('fb-display');host.tabIndex=-1;
    const line=document.createElement('div');line.className='fb-eq-scroll';line.tabIndex=0;
    line.setAttribute('role','region');line.setAttribute('aria-label',tr('公式，可左右滚动','Equation; scroll horizontally'));
    math.before(line);line.append(math);
    // Only rearrange a gather whose every row is an equation. Cases, angular
    // momentum symbols, matrices and the source TeX keep their original form.
    for(const table of math.querySelectorAll('mtable')){
      const rows=[...table.children];
      const equals=rows.map(row=>row.children.length===1&&[...row.firstElementChild.children].find(x=>x.localName==='mo'&&x.textContent==='='));
      if(rows.length<2||!equals.every(Boolean))continue;
      table.classList.add('fb-aligned');table.setAttribute('columnspacing','0.2em');
      rows.forEach((row,i)=>{
        const lhs=row.firstElementChild,rhs=document.createElementNS(math.namespaceURI,'mtd');
        while(equals[i].nextSibling)rhs.append(equals[i].nextSibling);
        rhs.prepend(equals[i]);row.append(rhs);lhs.style.textAlign='right';rhs.style.textAlign='left';
      });
    }
  }
}

function shell(s) {
  const outline = s.id ? toc(s) : '';
  s.root.innerHTML = '<div class="br-layout' + (s.ctx.progress.collapsed ? ' br-collapsed' : '') + '" data-full-book><aside class="br-left" aria-label="' + tr('全书目录', 'Course table of contents') + '">' + menu(s) + '</aside>' +
    '<div class="br-content"><div class="br-bar fb-bar"><button type="button" data-full-nav aria-label="' + tr('展开或收起全书目录', 'Toggle course sidebar') + '">☰ ' + tr('目录', 'Contents') + '</button><a href="#/prep?view=handbook">' + tr('先修手册', 'Foundations') + '</a>' + tools(s) + '<button type="button" data-full-search>' + tr('搜索', 'Search') + '</button></div>' +
    (s.id ? '<details class="br-localtoc"><summary>' + tr('本页小节', 'On this page') + '</summary><nav>' + outline + '</nav></details>' : '') +
    '<article class="br-article fb-article">' + (s.id ? (s.id === 'capstone' ? '' : '<p role="status">' + tr('正在打开章节…', 'Loading chapter…') + '</p>') : home(s)) + '</article></div>' +
    '<aside class="br-right" aria-label="' + tr('页内目录', 'Page outline') + '">' + (s.id ? '<p>' + tr('本页内容', 'On this page') + '</p>' + outline : '<p>' + tr('快捷入口', 'Quick Links') + '</p><a href="' + url('setup') + '">' + tr('环境与运行', 'Environment Setup') + '</a><a href="' + url('curriculum') + '">' + tr('22 课总览', 'Curriculum') + '</a><a href="#/prep?view=handbook">' + tr('36 课先修手册', '36-Lesson Foundations') + '</a><a href="#/prep?view=resources">' + tr('练习与资源', 'Exercises & Resources') + '</a>') + '</aside></div>' +
    '<dialog class="br-search"><div><label>' + tr('搜索中英文全文、公式、代码或单元 ID', 'Search bilingual text, equations, code, or cell ID') + '<input type="search" placeholder="' + tr('例如 chirality、0812677b、index_add、球谐', 'e.g. chirality, 0812677b, index_add') + '"/></label><button type="button" data-close-search>' + tr('关闭', 'Close') + '</button></div><nav class="br-results" aria-live="polite"></nav></dialog>';
  s.root.dataset.readerId = 'original:' + s.id;
  const bar=s.root.querySelector('.fb-bar');
  s.barObserver?.disconnect();
  s.barObserver=new ResizeObserver(()=>{
    s.root.style.setProperty('--reader-bar-height',bar.getBoundingClientRect().height+'px');
  });
  s.barObserver.observe(bar);
  updateNav(s);
}

function updateNav(s) {
  const layout = s.root.querySelector('[data-full-book]');
  if (!layout) return;
  layout.querySelector('[data-full-nav]')?.setAttribute('aria-expanded', String(matchMedia('(max-width:1000px)').matches ? layout.classList.contains('br-open') : !layout.classList.contains('br-collapsed')));
}

function findAnchor(s, key) {
  if (!key) return null;
  if (key === 'focus') {
    const det = s.root.querySelector('.fb-guide-card');
    if (det) det.open = true;
    return det;
  }
  const target=[...s.root.querySelectorAll('[data-cell],[data-fragment],[data-sect],.br-article [id]')].find(n =>
    n.dataset.cell === key || n.dataset.fragment === key || n.dataset.sect === key || n.id === key || n.id === 'fb-' + key
  );
  for(let parent=target;parent&&parent!==s.root;parent=parent.parentElement)if(parent.matches('details'))parent.open=true;
  return target;
}

function position(s, key, offset) {
  s.unpin?.();
  const el = findAnchor(s, key);
  if (!el) return;
  const article=s.root.querySelector('.br-article'), hash=location.hash;
  const controller=new AbortController();
  let pending=0;
  const ro=new ResizeObserver(schedule);
  s.unpin=()=>{
    controller.abort();ro.disconnect();cancelAnimationFrame(pending);s.unpin=null;
  };
  function schedule(){
    if(!pending&&!controller.signal.aborted)pending=requestAnimationFrame(()=>{pending=0;align();});
  }
  function align(){
    if (active!==s || !el.isConnected || s.root.hidden || location.hash!==hash || controller.signal.aborted)return;
    const margin=parseFloat(getComputedStyle(el).scrollMarginTop)||8;
    const distance=el.getBoundingClientRect().top-(offset??margin);
    if(Math.abs(distance)>1)window.scrollBy({top:distance,behavior:'instant'});
  }
  if(offset==null){el.tabIndex=-1;el.focus({preventScroll:true});}
  for(const event of ['wheel','pointerdown','touchstart','keydown']){
    window.addEventListener(event,()=>s.unpin?.(),{capture:true,once:true,passive:true,signal:controller.signal});
  }
  if(article){
    ro.observe(article);
    for(const cell of article.querySelectorAll('[data-cell]')){
      ro.observe(cell);
      if(cell===el||cell.contains(el))break;
    }
    article.addEventListener('load',schedule,{capture:true,signal:controller.signal});
  }
  document.fonts?.ready.then(schedule);
  align();schedule();
}

function bookmark(s) {
  const top = (s.root.querySelector('.fb-bar')?.getBoundingClientRect().bottom || 0) + 8;
  const current=s.anchor && [...s.root.querySelectorAll('[data-cell],[data-fragment],[data-sect]')].find(el=>[el.dataset.cell,el.dataset.fragment,el.dataset.sect].includes(s.anchor));
  if(current){
    const box=current.getBoundingClientRect();
    if(Math.abs(box.top-top)<90)return {id:s.anchor,offset:box.top};
  }
  const cells = [...s.root.querySelectorAll('.fb-article [data-fragment],.fb-article [data-cell]')];
  const nearTop = cells.find(e => { const y = e.getBoundingClientRect().top; return y >= top - 6 && y <= top + 85; });
  const cell = nearTop || cells.find(e => e.getBoundingClientRect().bottom > top);
  return cell ? {id: cell.dataset.fragment||cell.dataset.cell, offset: cell.getBoundingClientRect().top} : null;
}

function rememberPosition(s,key) {
  if(!s.id || !key || !s.ctx.progress.positions || s.ctx.progress.last!==s.id)return;
  if(s.ctx.progress.positions[s.id]===key)return;
  s.ctx.progress.positions[s.id]=key;
  s.ctx.save();
}

function switchPreference(s, key, value) {
  const old = bookmark(s);
  if (key === 'language') lang = value; else origin = value;
  store(key, value);
  shell(s);
  events(s);
  if (s.id) {
    if (s.id === 'capstone' || s.data) showChapter(s);
    document.title = numberedTitle(s, s.id) + ' · MLIP 方法实验室';
  }
  if (old) position(s, old.id, old.offset);
  const selector = key === 'language' ? '[data-lang="' + value + '"]' : '[data-full-origin]';
  s.root.querySelector(selector)?.focus({preventScroll: true});
}

function isDarkTheme() {
  return document.documentElement.dataset.theme === 'dark';
}

function applyPlotlyTheme(layout, dark) {
  const fg = dark ? '#dbe7f5' : '#243242';
  const bg = dark ? '#101926' : '#ffffff';
  const grid = dark ? '#2a3a50' : '#dfe6ee';
  const axisBg = dark ? '#142030' : '#f7f9fc';
  layout.paper_bgcolor = bg;
  layout.plot_bgcolor = bg;
  layout.font = {...(layout.font || {}), color: fg};
  if (Array.isArray(layout.annotations)) {
    layout.annotations = layout.annotations.map(a => ({...a, font: {...(a.font || {}), color: fg}}));
  }
  for (const key of Object.keys(layout)) {
    if (/^scene\d*$/.test(key) && layout[key] && typeof layout[key] === 'object') {
      const sc = {...layout[key], bgcolor: bg};
      for (const ax of ['xaxis', 'yaxis', 'zaxis']) {
        sc[ax] = {
          ...(sc[ax] || {}),
          color: fg,
          gridcolor: grid,
          zerolinecolor: grid,
          backgroundcolor: axisBg
        };
      }
      layout[key] = sc;
    }
  }
  return layout;
}

function clearPlots(s) {
  s.figObserver?.disconnect();
  s.figResize?.disconnect();
  themeObserver?.disconnect();
  themeObserver = null;
  for (const el of s.plotElements || []) if (window.Plotly && el._fullLayout) window.Plotly.purge(el);
  s.plotElements = [];
  s.figures = [];
}

function attachPlots(s) {
  s.plotElements = [...s.root.querySelectorAll('[data-figure]')];
  if (!s.plotElements.length) return;
  const create = async (el, selected = el.dataset.selectedScene || 'all') => {
    el.dataset.selectedScene = selected;
    const revision = el.plotRevision = (el.plotRevision || 0) + 1;
    try {
      const lib = await loadPlotly();
      if (active !== s || !el.isConnected || el.plotRevision !== revision) return;
      const original = s.figures[Number(el.dataset.figure)];
      const figure = structuredClone(original), layout = {...figure.layout, autosize: true};
      delete layout.width;
      delete layout.height;
      if (selected !== 'all') {
        figure.data = figure.data.filter(t => (t.scene || 'scene') === selected).map(t => ({...t, scene: 'scene'}));
        const scene = layout[selected];
        for (const k of Object.keys(layout)) if (/^scene\d*$/.test(k)) delete layout[k];
        layout.scene = {...scene, domain: {x: [0, 1], y: [0, 1]}};
        layout.annotations = [];
        layout.title = undefined;
      }
      applyPlotlyTheme(layout, isDarkTheme());
      if (el._fullLayout) lib.purge(el);
      el.replaceChildren();
      await lib.newPlot(el, figure.data, layout, {responsive: true, displaylogo: false, scrollZoom: false, showLink: false, plotGlPixelRatio: 1});
      if (active !== s || !el.isConnected) { lib.purge(el); return; }
      if (figure.frames?.length) await lib.addFrames(el, figure.frames);
      s.figResize.observe(el);
    } catch (err) {
      if (el.isConnected) el.textContent = tr('三维图加载失败：', 'Failed to load 3D plot: ') + err.message;
    }
  };
  s.renderPlot = create;
  s.figResize = new ResizeObserver(entries => {
    for (const e of entries) if (e.target.isConnected && e.target._fullLayout) window.Plotly?.Plots.resize(e.target);
  });
  s.figObserver = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      s.figObserver.unobserve(entry.target);
      void create(entry.target);
    }
  }, {rootMargin: '240px'});
  s.plotElements.forEach(el => s.figObserver.observe(el));

  themeObserver = new MutationObserver(() => {
    if (active !== s) return;
    for (const el of s.plotElements) {
      if (!el.isConnected || !el._fullLayout) continue;
      const sceneKeys=Object.keys(el._fullLayout).filter(k=>/^scene\d*$/.test(k));
      const layout=Object.fromEntries(sceneKeys.map(k=>[k,{}]));
      applyPlotlyTheme(layout, isDarkTheme());
      const patch={paper_bgcolor:layout.paper_bgcolor,plot_bgcolor:layout.plot_bgcolor,'font.color':layout.font.color};
      for(const [i] of (el.layout.annotations||[]).entries())patch['annotations['+i+'].font.color']=layout.font.color;
      for(const scene of sceneKeys){
        patch[scene+'.bgcolor']=layout[scene].bgcolor;
        for(const axis of ['xaxis','yaxis','zaxis'])for(const [prop,value] of Object.entries(layout[scene][axis]))patch[scene+'.'+axis+'.'+prop]=value;
      }
      // Update presentation properties only: camera, selected subplot and
      // trace colours are part of a student's ongoing experiment.
      void window.Plotly.relayout(el,patch).catch(()=>{});
    }
  });
  themeObserver.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
}

async function copyCode(b) {
  const code = b.closest('.br-codeblock').querySelector('code');
  try {
    await navigator.clipboard.writeText(code.textContent);
    b.textContent = tr('已复制', 'Copied');
  } catch {
    const r = document.createRange();
    r.selectNodeContents(code);
    const sel = getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
    b.textContent = tr('已选中', 'Selected');
  }
}

const normalize = value => String(value).normalize('NFKC').toLowerCase().replace(/[\s_\\{}^()]/g, '').replace(/ℓ|ell/g, 'l').replace(/^(?:公式|eq\.|equation)/,'式').replace(/^figure/,'图').replace(/^codeexample/,'代码例');

export function openOriginalSearch() {
  const s = active;
  if (!s) return;
  const dlg = s.root.querySelector('.br-search');
  if (!dlg || dlg.open) return;
  const restore = document.activeElement, input = dlg.querySelector('input'), results = dlg.querySelector('nav');
  let change = 0;
  const update = async () => {
    const rev = ++change, query = input.value.trim(), q = normalize(query);
    if (!q) {
      results.innerHTML = '<p>' + tr('输入中英文术语、LaTeX 符号、Python 代码或单元 ID，直接定位到相应章节位置。', 'Type a term, equation symbol, Python identifier, or cell ID to jump directly.') + '</p>';
      return;
    }
    results.textContent = tr('正在检索…', 'Searching…');
    try {
      searchPromise ??= inflate('search').then(JSON.parse).then(rows => rows.map(r => ({...r, nt: normalize(r.title + ' ' + r.titleEn), nb: normalize(r.body)})));
      const rows = await searchPromise;
      if (change !== rev || active !== s || !dlg.open) return;
      const ranked = rows.map(r => {
        const cell=normalize(r.cell);
        const model=modelByChapter.get(r.id);
        const match=model && r.cell===model.id && (normalize(model.title)===q||cell.split('-').includes(q));
        const exact=r.reference && [r.reference,r.referenceEn].filter(Boolean).some(key=>normalize(key)===q);
        return [r,exact?15:match?11:cell===q?10:normalize(r.id)===q?7:r.nt.includes(q)?5:r.nb.includes(q)?2:0];
      }).filter(v => v[1]).sort((a, b) => b[1] - a[1]);
      const destinations=new Set();
      const matches=ranked.filter(([r])=>{
        const key=r.id+'/'+r.cell;
        if(destinations.has(key))return false;
        destinations.add(key);return true;
      });
      results.innerHTML = '<p>' + matches.length + tr(' 个单元匹配', ' matching cells') + (matches.length > 24 ? tr('，显示前 24 个', ', showing top 24') : '') + '</p>' +
        matches.slice(0, 24).map(([r]) => {
          const p = r.body.toLowerCase().indexOf(query.toLowerCase()), start = Math.max(0, p - 25);
          return '<a href="' + url(r.id, r.cell) + '"><small>' + escape(chapterNumber(r.id)||navTitle(s,r.id)) + '</small><strong>' + escape(lang==='en'?r.titleEn:r.title) + '</strong><span>' + escape(r.body.slice(start, start + 100)) + '</span></a>';
        }).join('') + '<a href="#/prep?view=lookup&amp;q=' + encodeURIComponent(query) + '">' + tr('在先修公式与术语中查找 →', 'Search the Foundation Glossary →') + '</a>';
    } catch (err) {
      results.textContent = err.message;
    }
  };
  input.value = '';
  input.oninput = update;
  dlg.showModal();
  input.focus();
  update();
  dlg.onclick = e => { if (e.target === dlg || e.target.closest('a,[data-close-search]')) dlg.close(); };
  dlg.onclose = () => { if (restore?.isConnected) restore.focus({preventScroll: true}); };
}

function events(s) {
  s.root.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-full-nav')) {
      const layout = s.root.querySelector('[data-full-book]');
      if (matchMedia('(max-width:1000px)').matches) layout.classList.toggle('br-open');
      else { s.ctx.progress.collapsed = layout.classList.toggle('br-collapsed'); s.ctx.save(); }
      updateNav(s);
    } else if (b.hasAttribute('data-lang')) switchPreference(s, 'language', b.dataset.lang);
    else if (b.hasAttribute('data-full-search')) openOriginalSearch();
    else if (b.hasAttribute('data-full-copy')) void copyCode(b);
    else if (b.hasAttribute('data-full-read')) {
      const p = s.ctx.progress, was = p.done.includes(s.id);
      p.done = was ? p.done.filter(x => x !== s.id) : [...p.done, s.id];
      s.ctx.save();
      b.setAttribute('aria-pressed', String(!was));
      b.textContent = was ? tr('标为已读', 'Mark as read') : tr('✓ 已读', '✓ Read');
      s.root.querySelector('.br-left').innerHTML = menu(s);
    } else if (b.hasAttribute('data-reset-plot')) {
      const div = s.root.querySelector('[data-figure="' + Number(b.dataset.resetPlot) + '"]');
      if (!div?._fullLayout) return;
      const layout = s.figures[+b.dataset.resetPlot].layout || {}, reset = {};
      for (const scene of Object.keys(div._fullLayout).filter(key => /^scene\d*$/.test(key))) {
        reset[scene + '.camera'] = layout[scene]?.camera || {eye: {x: 1.25, y: 1.25, z: 1.25}, up: {x: 0, y: 0, z: 1}, center: {x: 0, y: 0, z: 0}};
      }
      window.Plotly.relayout(div, reset);
    }
  };
  s.root.onchange = e => {
    if (e.target.matches('[data-full-origin]')) switchPreference(s, 'origin', e.target.value);
    if (e.target.matches('[data-scene-select]')) {
      const el = s.plotElements[Number(e.target.dataset.sceneSelect)];
      s.figObserver.unobserve(el);
      void s.renderPlot(el, e.target.value);
    }
  };
}

export function disposeFullBook(evict=true) {
  if(evict){chapterCache.clear();searchPromise=null;}
  if (!active) return;
  active.unpin?.();
  window.removeEventListener('scroll',active.onScroll);
  clearTimeout(active.positionTimer);
  active.barObserver?.disconnect();
  clearPlots(active);
  const dlg = active.root.querySelector?.('.br-search');
  if (dlg?.open) dlg.close();
  if (active.root.dataset.readerId?.startsWith('original:')) {
    active.root.onclick = null;
    active.root.onchange = null;
    active.root.replaceChildren();
    delete active.root.dataset.readerId;
  }
  active = null;
}

export async function renderFullBook(root, params, ctx) {
  const canonical=canonicalBookParams(params);
  if(canonical!==params){
    params=canonical;
    history.replaceState(history.state,'','#/prep?'+params.toString());
  }
  const rawId = params.get('chapter') || '';
  const id = ids.includes(rawId) ? rawId : '';
  const legacy=params.get('section');
  const match=legacy?.match(/^eq-([1-9]\d*)$/);
  const key = params.get('cell') || (match && legacyEquations[id]?.[Number(match[1])-1]) || legacy || (params.get('edition') === 'guide' && id ? 'focus' : '');
  const openGuide = params.get('edition') === 'guide' || params.get('section') === 'focus';

  if (active?.id === id && root.dataset.readerId === 'original:' + id && root.querySelector('[data-full-book]')) {
    active.anchor = key;
    if(key)rememberPosition(active,key);
    if (openGuide) {
      const det = root.querySelector('.fb-guide-card');
      if (det) det.open = true;
    }
    const localToc = root.querySelector('.br-localtoc');
    if (localToc) localToc.open = false;
    if (key && (id === 'capstone' || !id || active.data)) position(active, key);
    return;
  }

  disposeFullBook(false);
  const s = {root, id, ctx, anchor: key, openGuide, figures: []};
  active = s;
  if (/^\d/.test(id) || id === 'capstone' || meta(id)?.kind==='supplement') { ctx.progress.last = id; ctx.save(); }
  if(key)rememberPosition(s,key);
  s.onScroll=()=>{
    clearTimeout(s.positionTimer);
    s.positionTimer=setTimeout(()=>{
      if(active===s && s.id && !s.root.hidden)rememberPosition(s,bookmark(s)?.id);
    },220);
  };
  window.addEventListener('scroll',s.onScroll,{passive:true});
  document.title = (id ? numberedTitle(s, id) : tr('e3nn 双语课程', 'MolSSI e3nn Course')) + ' · MLIP 方法实验室';
  shell(s);
  events(s);
  if (!id) {
    if (key) position(s, key);
    return;
  }
  if (id === 'capstone') {
    showChapter(s);
    if (key) position(s, key);
    return;
  }
  try {
    const data = await readChapter(id);
    if (active !== s || root.dataset.readerId !== 'original:' + id) return;
    s.data = data;
    showChapter(s);
    if (s.anchor) position(s, s.anchor);
  } catch (error) {
    if (active === s && root.querySelector('.br-article')) {
      root.querySelector('.br-article').textContent = tr('无法读取课程章节：', 'Unable to load chapter: ') + error.message;
    }
  }
}
