import {gunzipSync} from 'fflate';
import {formatMathText, cleanSourceTitle, leadMathML} from '../prep/math-format.mjs';
import {mountExample} from '../reader/examples.mjs';
import legacyEquations from '../reader/legacy-anchors.json';
import {renderPaperFigure} from './figure-cards.mjs';
import {mountModelStudio} from './studio-ui.mjs';
import {sourcePanel,formatProseCode,toggleLineNumbers,formatOutput} from './code-panel.mjs';
import {watchInlineMath} from './inline-layout.mjs';
import {makeSearchIndex,findLectureMatches,cachedResource} from './lecture-search.mjs';
import {openItems,restoreItems,readVisit,updateVisit} from './lecture-position.mjs';
import course from './course-map.cjs';
import transitions from './lecture-transitions.cjs';
import {guideEn} from '../reader/guide-en.mjs';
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
  'further-reading': {zh:'延伸阅读', en:'Further Reading'},
  bibliography: {zh:'文献与说明', en:'References and credits'},
  'style-guide': {zh:'写作规范', en:'Style Guide'}
};

let active, catalog, chapterCache = new Map(), plotlyPromise, themeObserver;
export const lectureSearch=cachedResource(async()=>makeSearchIndex(JSON.parse(await inflate('search')),getCatalog().chapters));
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
const readerTitle=s=>(s.id?numberedTitle(s,s.id):tr('系统讲义','Systematic lectures'))+' · '+tr('MLIP双语交互课程','MLIP Bilingual Interactive Course');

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
    script.onerror=()=>{
      script.remove();
      const message = location.protocol==='file:'
        ? tr('请检查完整解压目录中的文件 ', 'Check this file in the extracted course folder: ')
        : tr('暂时无法下载资源，请检查网络后重试。', 'The resource could not be downloaded. Check your connection and retry. ');
      reject(Error(message+'fullbook/assets/'+id+'.js'));
    };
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
  if(cell.primerExample||cell.studioCell)return tr('本站 Python 默认输入复算','Course Python output at default inputs');
  if (id === '12a') return tr('保存的 CUDA 输出', 'Saved CUDA output');
  if (origin === 'local') {
    return cell.local === undefined
      ? tr('本地 CPU 复算结果 · 与保存值一致', 'Local CPU output · matches the saved run')
      : tr('本地 CPU 复算结果', 'Local CPU re-executed output');
  }
  return tr('保存的运行结果', 'Saved output');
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
  return '<div class="fb-output" data-origin="' + escape(cell.studioCell||cell.primerExample?'course':origin) + '"><p><strong>'+tr('输出','Output')+'</strong> · ' + escape(sourceName(s.id, cell)) + '</p>' + values.map(o => {
    if (o.kind === 'png') {
      const alt = o.text || (title(s.id) + tr(' · 单元 ', ' · cell ') + cell.id);
      return '<figure class="fb-png-fig"><img decoding="async" loading="lazy" ' + pngSize(o.data) + ' src="data:image/png;base64,' + o.data + '" alt="' + escape(alt) + '"></figure>';
    }
    if (o.kind === 'plotly') {
      const i = s.figures.push(o.figure) - 1, height = Math.min(820, Math.max(300, Number(o.figure.layout?.height) || 400));
      const scenes = Object.keys(o.figure.layout || {}).filter(k => /^scene\d*$/.test(k));
      const select = scenes.length > 1 ? '<label class="fb-scene-picker">' + tr('查看 ', 'View ') + '<select data-scene-select="' + i + '"><option value="all">' + tr('全部子图', 'All subplots') + '</option>' + scenes.map((key, j) => '<option value="' + key + '">' + escape(cleanSourceTitle(o.figure.layout.annotations?.[j]?.text || tr('子图 ', 'Subplot ') + (j + 1))) + '</option>').join('') + '</select></label>' : '';
      return '<figure>' + select + '<div class="fb-plot" data-figure="' + i + '" style="height:' + height + 'px" aria-label="' + escape(o.text || title(s.id) + ' 3D') + '"><span>' + tr('正在载入三维交互图…', 'Loading interactive 3D figure…') + '</span></div><figcaption>' + tr('按住拖动旋转，工具栏可缩放。', 'Drag to rotate; use toolbar to zoom. ') + '<button type="button" data-reset-plot="' + i + '">' + tr('重置视角', 'Reset camera') + '</button></figcaption></figure>';
    }
    return '<pre tabindex="0"><code>' + formatOutput(o.text) + '</code></pre>';
  }).join('') + '</div>';
}

function codeCell(s, c) {
  const lines = c.source.split('\n').length;
  return sourcePanel(c.id,'Python',lines,s.data.syntax?.[c.id]??escape(c.source),lang)+outputs(s,c);
}

function cellHtml(s, c) {
  const note = lang === 'zh' ? s.ctx.guides[s.id]?.notesByCell?.[c.id] : null;
  return '<section class="fb-cell'+(c.modelAddition?' fb-model-addition':'')+'" data-cell="' + escape(c.id) + '"'+(c.modelAddition?' data-model-addition="'+escape(c.modelAddition)+'"':'')+' tabindex="-1">' +
    (c.startsAddition ? '<p class="fb-model-byline">'+tr('本站补充','Course supplement')+' · '+escape(modelById.get(c.modelAddition).title)+'</p>' : '') +
    (c.kind === 'code' ? codeCell(s, c) : '<div class="br-prose">' + formatProseCode(references.readingHtml(s.id,c,lang),c.id,s.data.syntax?.[c.id]?.[lang],lang) + '</div>') +
    (note ? '<details class="br-editor-note"><summary>中文编者校注</summary><p>' + formatMathText(note) + '</p></details>' : '') +
    '</section>';
}

function guideFocusCard(s) {
  const g = lang==='en'?guideEn[s.id]:s.ctx.guides[s.id];
  if (!g) return '';
  const hasWidget = ['02b', '03a', '06a'].includes(s.id);
  const openAttr = s.openGuide ? ' open' : '';
  const priorLinks = '<a href="#/quickstart">'+tr('快速入门','Quick start')+'</a>';
  const labLink = labByLesson[s.id] ? ' · <a href="#/' + labByLesson[s.id] + '">'+tr('进入对应方法实验室','Open the related lab')+' →</a>' : '';
  return '<details class="fb-guide-card" data-sect="focus"' + openAttr + '>' +
      '<summary><span>' + tr('本章导读与算例 · ', 'Study notes · ') + escape(g.title) + '</span><small>' + (hasWidget ? tr('含交互算例','Interactive example') : tr('核心公式与手算核对','Formula and worked example')) + '</small></summary>' +
      '<div class="fb-guide-body" lang="'+(lang==='en'?'en':'zh-CN')+'">' +
      '<p>' + formatMathText(g.thesis) + '</p>' +
      (hasWidget ? '<div data-experiment="' + escape(s.id) + '"></div>' : '') +
      (g.steps?.length ? '<ol class="br-steps">' + g.steps.map(t => '<li>' + formatMathText(t) + '</li>').join('') + '</ol>' : '') +
      '<p class="fb-hand-example"><strong>'+tr('手算对照','Worked example')+'</strong> · ' + formatMathText(g.example) + '</p>' +
      '<p class="fb-guide-links">' + priorLinks + labLink + '</p>' +
    '</div></details>';
}

function learningQuestion(s) {
  const g=s.ctx.guides[s.id];
  if(!g)return '';
  return '<div class="fb-introduction"><p class="br-question">'+formatMathText(meta(s.id).summary[lang])+'</p>'+
    '<div class="br-equation"><math display="block" aria-label="'+escape(g.formula)+'">'+leadMathML[s.id]+'</math></div></div>'+guideFocusCard(s);
}

function guideTransferCard(s) {
  const g = lang==='en'?guideEn[s.id]:s.ctx.guides[s.id];
  if (!g) return '';
  return '<section class="fb-transfer-card" data-sect="exercise">' +
    '<h2>'+tr('迁移推演练习','Transfer exercise')+'</h2>' +
    '<p>' + formatMathText(g.exercise) + '</p>' +
    '<details class="br-fold"><summary>'+tr('核对参考解法','Check the reasoning')+'</summary><p>' + formatMathText(g.answer) + '</p></details></section>';
}

function toc(s) {
  const guideLinks = s.ctx.guides[s.id]
    ? '<a class="fb-l2" href="' + url(s.id) + '&amp;section=focus">'+tr('本章导读与算例','Study notes and example')+'</a>'
    : '';
  const items = (meta(s.id)?.outline || []).filter(row=>row.level!==1).map(row => {
    const cell=s.data?.cells.find(c=>c.id===row.cell);
    const source=cell && [...references.readingHtml(s.id,cell,lang).matchAll(/<h([1-4])\b[^>]*>([\s\S]*?)<\/h\1>/gi)][row.index]?.[2];
    const raw=source ? course.baseTitle(source.replace(/<\/?a(?:\s[^>]*)?>/gi,'')) : escape(row.title[lang]);
    return '<a class="fb-l'+row.level+'" href="'+url(s.id,row.id)+'">'+(row.number?'<span class="fb-outline-number">'+row.number+'</span> ':'')+raw+'</a>';
  }).join('');
  const tailLink = s.ctx.guides[s.id]
    ? '<a class="fb-l2" href="' + url(s.id) + '&amp;section=exercise">'+tr('迁移推演练习','Transfer exercise')+'</a>'
    : '';
  return guideLinks + items + tailLink;
}

const contentsIcon='<svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 6C8 3 5 3 2 4v15c4-1 7-.5 10 2 3-2.5 6-3 10-2V4c-3-1-6-1-10 2Z M12 6v15"/></svg>';
function menu(s) {
  return '<div class="br-tools"><a class="br-book-home" href="#/prep">'+contentsIcon+tr('讲义目录','Lecture contents')+'</a></div>'+
    parts.map(([part, chapters]) => {
      const heading='<h2>'+escape(part[lang])+'</h2>';
      const items=chapters.map(id => {
        const model=modelByChapter.get(id);
        return '<a class="br-chapter" '+(model?'data-model-id="'+model.id+'" ':'')+(s.id===id?'aria-current="page" ':'')+'href="'+url(id)+'">'+
          (chapterNumber(id)?'<span>'+chapterNumber(id)+'</span>':'')+'<b>'+escape(navTitle(s,id))+'</b>'+
          (s.ctx.progress.done.includes(id)?'<i aria-label="'+tr('已读','Read')+'">✓</i>':'')+'</a>';
      }).join('');
      return '<section><details class="fb-model-part"'+(!s.id||chapters.includes(s.id)?' open':'')+'><summary>'+heading+'</summary>'+items+'</details></section>';
    }).join('');
}

function downloadRows(items){
  return items.map(d=>'<li><a class="fb-download-link" download href="'+escape(d.path)+'">'+escape(d.label[lang])+'</a></li>').join('');
}
function creditsPanel(){
  const cat=getCatalog(), archived=cat.downloads.filter(d=>d.path.includes('/molssi-'));
  return '<section class="fb-resources" aria-label="'+tr('版本与许可','Versions and licenses')+'"><h2>'+tr('课程版本与署名','Edition and attribution')+'</h2><p>'+
    tr('本课程改编的等变网络教学单元出自 Mohammad Mostafanejad 的 Equivariant Graph Neural Networks with e3nn: A Hands-On Course（MolSSI，2026）。',
       'The adapted equivariant-network lessons are based on Equivariant Graph Neural Networks with e3nn: A Hands-On Course, by Mohammad Mostafanejad (MolSSI, 2026).')+
    ' DOI 10.34974/BDKQ-0J86 · <code>'+escape(cat.commit.slice(0,8))+'</code>.</p><p>Copyright © 2026 MolSSI AI · MIT. <a href="prep/LICENSE-MolSSI.txt">'+
    tr('完整版权与许可文本','Full copyright and license')+'</a> · <a href="THIRD_PARTY_NOTICES.md">'+tr('第三方软件与图形许可','Third-party notices')+'</a></p><p>'+
    tr('归档保留原作者署名、单元编号与保存输出。GPU 章节引用归档中的 CUDA 运行结果。中文包同时提供本地 CPU 复算记录。',
       'The archives retain author credits, source cell IDs and saved outputs. The GPU chapter uses stored CUDA results. The Chinese archive also includes locally recomputed CPU outputs.')+
    '</p><ul>'+downloadRows(archived)+'<li><a href="fullbook/COVERAGE.md">'+tr('章节、图形与输出来源','Chapter and output provenance')+'</a></li></ul></section>';
}
function partNavigation(compact) {
  const label=tr('跳转至篇章','Jump to a part');
  if(compact) {
    return '<select data-part-select aria-label="'+label+'">'+parts.map(([part])=>
      '<option value="'+part.key+'">'+escape(part[lang])+'</option>').join('')+'</select>';
  }
  return '<nav class="fb-parts" aria-label="'+label+'"><strong>'+contentsIcon+tr('全书目录','Contents')+'</strong>'+
    parts.map(([part])=>'<a data-part="'+part.key+'" href="#/prep?section=course-'+part.key+'">'+
      escape(part[lang])+'</a>').join('')+'</nav>';
}

function revisitPart(s, key) {
  if (s.id || location.hash !== '#/prep?section=course-'+key) return false;
  const section = document.getElementById('fb-course-'+key);
  if (!section) return false;
  window.scrollBy(0,section.getBoundingClientRect().top - s.root.querySelector('.fb-bar').getBoundingClientRect().bottom - 10);
  return true;
}

function updatePart(s) {
  if(s.id || active!==s)return;
  const top=s.root.querySelector('.fb-bar').getBoundingClientRect().bottom+24;
  const sections=s.root.querySelectorAll('.br-outline > section');
  let key=parts[0][0].key;
  for (const section of sections) {
    if (section.getBoundingClientRect().top>top) break;
    key=section.dataset.sect.slice('course-'.length);
  }
  if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-2)key=parts.at(-1)[0].key;
  if(s.currentPart===key)return;
  s.currentPart=key;
  for(const link of s.root.querySelectorAll('[data-part]')) {
    if (link.dataset.part===key) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
  s.root.querySelector('[data-part-select]').value=key;
}

function home(s) {
  const resume = s.ctx.progress.last;
  const resumedPart=retiredBooks.indexOf(resume);
  const resumedSection=resumedPart===0?'III':'IV';
  const resumeHref=resumedPart<0 ? url(resume,s.ctx.progress.positions?.[resume]) : '#/prep?section=course-'+resumedSection;
  const readable=ids.filter(chapterNumber);
  const completed=readable.filter(id=>s.ctx.progress.done.includes(id)).length;
  return '<header class="br-title fb-catalog-intro"><h1>'+tr('系统讲义','Systematic lectures')+'</h1>'+
    '<p>'+tr('从一个三原子构型出发，学习怎样把坐标写成图、把方向编码进特征，再由原子环境预测能量与力。','Start with three atoms. Learn to construct a graph from their coordinates, encode directions in features and predict energy and forces from local environments.')+'</p>'+
    (completed?'<p class="fb-read-progress">'+tr('已读章节','Chapters read')+' <b>'+completed+' / '+readable.length+'</b><progress aria-label="'+tr('已读章节','Chapters read')+'" value="'+completed+'" max="'+readable.length+'"></progress></p>':'')+'</header>'+
    (resume?'<p class="br-actionrow"><a href="'+resumeHref+'">'+tr('继续阅读 ','Resume ')+escape(resumedPart<0?numberedTitle(s,resume):course.getPart(resumedSection)[lang])+'</a></p>':'')+
    '<div class="br-outline">' + parts.map(([part, list]) => '<section id="fb-course-' + part.key + '" data-sect="course-' + part.key + '"><h2>' + escape(part[lang]) + '</h2>' +
      (['III','IV'].includes(part.key)&&s.ctx.progress.historyDone?.includes(retiredBooks[part.key==='III'?0:1])?'<p class="fb-note-muted">'+tr('学习记录：旧版模型综述已读。','Reading history: the earlier model overview was marked as read.')+'</p>':'') +
      '<p>'+escape(transitions.parts[part.key][lang==='zh'?0:1])+'</p>'+
      '<table aria-label="'+escape(part[lang])+'"><tbody>' + list.map(id => {
      const summary = formatMathText(meta(id).summary[lang]);
      const model=modelByChapter.get(id);
      const done=s.ctx.progress.done.includes(id)?'<span class="fb-completed">✓ '+tr('已读','Read')+'</span>':'';
      const recent=resume===id?'<span class="fb-recent">'+tr('最近阅读','Last visited')+'</span>':'';
      return '<tr><td>' + chapterNumber(id) + '</td><td><a '+(model?'data-model-id="'+model.id+'" ':'')+'href="' + url(id) + '">' + escape(navTitle(s, id)) + '</a>'+recent+done+'<p>' + summary + '</p></td></tr>';
    }).join('') + '</tbody></table></section>').join('') + '</div>';
}

function tools(s) {
  return '<div class="fb-controls">' +
    (meta(s.id)?.kind === 'lesson' ? '<label>' + tr('输出 ', 'Output ') + '<select aria-label="' + tr('运行结果来源', 'Output source') + '" data-full-origin><option value="upstream"' + (origin === 'upstream' || s.id === '12a' ? ' selected' : '') + '>' + tr('保存的运行结果', 'Saved run') + '</option><option value="local"' + (origin === 'local' && s.id !== '12a' ? ' selected' : '') + (s.id === '12a' ? ' disabled' : '') + '>' + tr('本地复算结果', 'Local CPU re-run') + '</option></select></label>' : '') + '</div>';
}

function supplement(s) {
  const g = s.ctx.guides[s.id];
  if (!g) return '';
  const links = ['<a href="#/quickstart">'+tr('快速入门','Quick start')+'</a>'];
  if (labByLesson[s.id]) links.push('<a href="#/' + labByLesson[s.id] + '">' + tr('对应的 MLIP 方法实验 →', 'Open Matching MLIP Lab →') + '</a>');
  const model=modelById.get(modelSections[s.id]);
  if(model)links.push('<a href="'+url(model.chapter,model.id)+'">'+escape(model.title)+' · '+tr('模型推导与算例 →','Derivation and worked example →')+'</a>');
  return '<p class="fb-related">' + links.join(' · ') + '</p>';
}

function footer(s) {
  const position=ids.indexOf(s.id), previous=ids[position-1], next = ids[position + 1];
  const isDone = s.ctx.progress.done.includes(s.id);
  return guideTransferCard(s) +
    '<div class="br-actionrow fb-read-actions">' + (chapterNumber(s.id) ? '<button type="button" data-full-read aria-pressed="' + isDone + '">' + (isDone ? tr('✓ 已读', '✓ Read') : tr('标为已读', 'Mark as read')) + '</button>' : '') +
    (previous ? '<a rel="prev" href="'+url(previous)+'">← '+tr('上一篇 · ','Previous · ')+escape(numberedTitle(s,previous))+'</a>' : '') +
    (next ? '<a rel="next" href="' + url(next) + '">' + tr('下一篇 · ', 'Next · ') + escape(numberedTitle(s, next)) + ' →</a>' : '<a href="#/prep">' + tr('返回全书目录', 'Back to Course Home') + '</a>') + '</div>' + supplement(s);
}

function mountWidgets(s) {
  for (const exp of s.root.querySelectorAll('[data-experiment]')) {
    const guide=exp.closest('details.fb-guide-card');
    if(!guide||guide.open)mountExample(exp,exp.dataset.experiment,lang);
    else guide.addEventListener('toggle',()=>{if(guide.open&&!exp.childElementCount)mountExample(exp,exp.dataset.experiment,lang);});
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
    // Give a model title and its question an intentional break on narrow screens.
    if(heading.matches('h1') && modelByChapter.has(s.id) && heading.childNodes.length===1){
      const parts=heading.textContent.split(' · ');
      if(parts.length===2){
        const divider=document.createElement('span'),subtitle=document.createElement('span');
        divider.className='fb-chapter-separator';divider.textContent=' · ';
        subtitle.className='fb-chapter-subtitle';subtitle.textContent=parts[1];
        heading.replaceChildren(parts[0],divider,subtitle);
      }
    }
    heading.dataset.fragment=row.id;
    markHeading(heading,row.number);
    const permalink=document.createElement('a');
    permalink.className='fb-heading-link';permalink.href=url(s.id,row.id);
    permalink.innerHTML='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2"/></svg>';
    permalink.title=tr('复制本节链接','Copy section link');
    permalink.setAttribute('aria-label',permalink.title+' · '+(row.number||row.title[lang]));
    heading.append(permalink);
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
    a.textContent='('+r.number+')';
    el.append(a);
  }else{
    a.textContent=labels[r.kind]+' '+r.number;
    if(r.kind==='code' && el.matches('.br-codeblock')) el.querySelector('.br-codelabel').prepend(a);
    else if(el.matches('figure[data-paper-id]'))el.querySelector('.fb-paper-heading').prepend(a);
    else if(el.matches('figure.primer-diagram') && el.querySelector('figcaption'))el.querySelector('figcaption').prepend(a);
    else el.before(a);
  }
}
function objectReferences(s,article) {
  const cells=new Map();
  for(const cell of article.querySelectorAll('[data-cell]')){
    cells.set(cell.dataset.cell,{
      eq:cell.querySelectorAll('.book-equation'),
      code:cell.querySelectorAll('.br-codeblock,.br-prose pre:not(.br-codeblock pre)'),
      fig:cell.querySelectorAll('figure,[data-model-studio]')
    });
  }
  cells.set('guide',{eq:article.querySelectorAll('.fb-introduction>.br-equation'),fig:article.querySelectorAll('.fb-guide-card [data-experiment]'),code:[]});
  for(const r of meta(s.id)?.objects||[])attachObject(s,cells.get(r.cell)?.[r.kind]?.[r.index-1],r);
}

function angleComparison(language) {
  const label=language==='zh'?'两条 O–H 键各长 1 Å，键角从 90° 减小到 60°。':'Two 1 Å O–H bonds bend from 90° to 60°.';
  const pair=(angle,origin)=>{
    const radians=angle*Math.PI/180,x=Math.cos(radians),y=Math.sin(radians);
    return `<g transform="translate(${origin} 99)">
      <path d="M0 0H70 M0 0L${70*x} ${-70*y}" fill="none" stroke="var(--blue)" stroke-width="2.6"/>
      <path d="M27 0A27 27 0 0 0 ${27*x} ${-27*y}" fill="none" stroke="var(--orange)" stroke-width="1.8"/>
      <text x="${angle===90?35:44}" y="-20" font-weight="600">${angle}°</text>
      <circle r="13" fill="var(--fb-oxygen)"/><text y="5" fill="white" font-weight="650">O</text>
      <g stroke="var(--blue)" stroke-width="1.8" fill="var(--panel)"><circle cx="70" r="12"/><circle cx="${70*x}" cy="${-70*y}" r="12"/></g>
      <text x="70" y="5">H</text><text x="${70*x}" y="${5-70*y}">H</text>
    </g>`;
  };
  return `<svg class="fb-bend" viewBox="0 0 278 126" role="img" aria-label="${label}" fill="currentColor" text-anchor="middle" font-size="14">
    ${pair(90,28)}${pair(60,178)}
    <path d="M113 66H145m-6-6 6 6-6 6" fill="none" stroke="var(--muted)" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/>
  </svg>`;
}

// Attach labels by stable bilingual cell IDs. Other quotations and editorial
// notes retain their own wording without a second "Note" or "Definition".
function labelExplanations(article) {
  const concepts = [
    ['9292c0bf','群表示','Group representation'],
    ['dda02aa4','不可约表示','Irreducible representation'],
    ['7bfdbd7e','距离特征与不变性','Invariance from pair distances'],
    ['f01cb5d5','球谐函数的宇称','Parity of spherical harmonics']
  ];
  for(const [id,zh,en] of concepts){
    const quote=article.querySelector('[data-cell="'+id+'"] blockquote');
    if(!quote)continue;
    const title=document.createElement('strong');
    title.className='fb-concept-label';
    title.textContent=tr(zh,en);
    quote.prepend(title);
    quote.classList.add('fb-concept');
  }
}

function showChapter(s) {
  clearPlots(s);
  const article = s.root.querySelector('.br-article');
  article.innerHTML = (s.data.cells.some(c => c.kind === 'markdown' && /<h1[\s>]/.test(c.html[lang])) ? '' : '<h1>' + escape(title(s.id)) + '</h1>') +
    s.data.cells.map(c => cellHtml(s, c)).join('') + footer(s);
  headReferences(s,article);
  labelExplanations(article);
  if(s.id==='model-deeppot'){
    const opening=article.querySelector('.studio-opening');
    if(opening){
      opening.classList.add('fb-deeppot-lead');
      opening.insertAdjacentHTML('beforeend',angleComparison(lang));
    }
  }
  if(s.id==='bibliography')article.querySelector('h1')?.insertAdjacentHTML('afterend',creditsPanel());
  article.querySelector('h1')?.insertAdjacentHTML('afterend',learningQuestion(s));
  for(const slot of article.querySelectorAll('[data-paper-figure]'))slot.innerHTML=renderPaperFigure(slot.dataset.paperFigure,lang);
  objectReferences(s,article);
  void mountModelStudio(article,lang,getCatalog().assets);
  mountWidgets(s);
  attachPlots(s);
  formatDisplayMath(article);
  s.stopInlineLayout?.();
  s.stopInlineLayout=watchInlineMath(article,lang);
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
  s.headings=[...article.querySelectorAll('h2[data-fragment],h3[data-fragment],h4[data-fragment]')];
  s.outlineLinks=new Map([...s.root.querySelectorAll('.br-right a')].map(link=>[link.getAttribute('href'),link]));
  updateOutline(s);
}

function updateOutline(s) {
  if(!s.headings?.length)return;
  const threshold=s.root.querySelector('.fb-bar').getBoundingClientRect().bottom+28;
  const heading=s.headings.findLast(item=>item.getBoundingClientRect().top<=threshold) || s.headings[0];
  const link=s.outlineLinks.get(url(s.id,heading.dataset.fragment));
  if(s.selectedHeading===link)return;
  s.selectedHeading?.removeAttribute('aria-current');
  s.selectedHeading=link;
  link?.setAttribute('aria-current','location');
  const panel=link?.closest('.br-right');
  if(panel?.clientHeight) {
    const y=link.getBoundingClientRect().top-panel.getBoundingClientRect().top;
    if(y<0 || y+link.offsetHeight>panel.clientHeight)panel.scrollTop+=y-panel.clientHeight/3;
  }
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
  const sidebar=s.id?'<aside class="br-left" aria-label="'+tr('全书目录','Lecture contents')+'">'+menu(s)+'</aside>':partNavigation(false);
  const part=s.id ? course.getPart(course.getChapter(s.id).part) : null;
  const toggle=s.id?'<button type="button" data-full-nav aria-label="'+tr('展开或收起全书目录','Toggle lecture contents')+'" title="'+tr('讲义目录','Lecture contents')+'"><svg viewBox="0 0 24 24" fill="none" width="17" height="17" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/></svg><span>'+tr('目录','Contents')+'</span></button>'+
    '<a class="fb-byline" href="#/prep?section=course-'+part.key+'">'+escape(part[lang])+'</a>':partNavigation(true);
  const right=s.id?'<aside class="br-right" aria-label="'+tr('页内目录','Page outline')+'"><p>'+tr('本页内容','On this page')+'</p>'+outline+'</aside>':'';
  s.root.innerHTML='<div class="br-layout'+(!s.id?' br-catalog':s.ctx.progress.collapsed?' br-collapsed':'')+'" data-full-book lang="'+(lang==='zh'?'zh-CN':'en')+'">'+sidebar+
    '<div class="br-content"><div class="br-bar fb-bar">'+toggle+tools(s)+'<button type="button" data-full-search aria-haspopup="dialog">'+tr('搜索讲义','Search lectures')+'</button></div>'+
    (s.id?'<details class="br-localtoc"><summary>'+tr('本页小节','On this page')+'</summary><nav>'+outline+'</nav></details>':'')+
    '<article class="br-article fb-article">'+(s.id?'<p role="status">'+tr('正在打开章节…','Loading chapter…')+'</p>':home(s))+'</article></div>'+right+'</div>'+
    '<dialog class="br-search" aria-label="'+tr('搜索系统讲义','Search lectures')+'"><div><label>'+tr('搜索系统讲义','Search lectures')+'<input type="search" placeholder="'+tr('例如 (II.2.2)、SchNet、球谐','e.g. (II.2.2), SchNet, spherical harmonics')+'"></label><button type="button" data-close-search>'+tr('关闭','Close')+'</button></div>'+
    '<label class="br-search-filter">'+tr('范围','Scope')+' <select data-lecture-filter>'+[['all',tr('全部','All')],['eq',tr('公式','Equations')],['code',tr('代码','Code')],['fig',tr('图','Figures')]].map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('')+'</select></label>'+
    '<nav class="br-results" aria-live="polite"></nav></dialog>';
  s.root.dataset.readerId = 'original:' + s.id;
  if(s.id){
    const layout=s.root.querySelector('[data-full-book]');
    layout.insertAdjacentHTML('beforeend','<dialog class="fb-drawer" aria-label="'+tr('全书目录','Table of contents')+'"><button type="button" data-close-drawer aria-label="'+tr('关闭目录','Close contents')+'"><svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></button><nav></nav></dialog>');
    const drawer=layout.querySelector('.fb-drawer');
    drawer.addEventListener('close',()=>drawer.querySelector('nav').replaceChildren());
    drawer.addEventListener('click',e=>{
      if(e.target.closest('a,[data-close-drawer]') || (e.target===drawer && e.clientX>=drawer.getBoundingClientRect().right)) drawer.close();
    });
  }
  const bar=s.root.querySelector('.fb-bar');
  s.barObserver?.disconnect();
  s.barObserver=new ResizeObserver(()=>{
    s.root.style.setProperty('--reader-bar-height',bar.getBoundingClientRect().height+'px');
  });
  s.barObserver.observe(bar);
  s.currentPart=null;
  if(!s.id)requestAnimationFrame(()=>updatePart(s));
  updateNav(s);
}

function revealCurrentChapter(s,panel=s.root.querySelector('.br-left')) {
  const current=panel?.querySelector('[aria-current="page"]');
  if(!current || panel.clientHeight===0)return;
  const offset=current.getBoundingClientRect().top-panel.getBoundingClientRect().top;
  if(offset<12 || offset+current.offsetHeight>panel.clientHeight-12)
    panel.scrollTop+=offset-(panel.clientHeight-current.offsetHeight)/2;
}

function updateNav(s) {
  const layout = s.root.querySelector('[data-full-book]');
  if (!layout) return;
  layout.querySelector('[data-full-nav]')?.setAttribute('aria-expanded', String(matchMedia('(max-width:1000px)').matches ? layout.querySelector('.fb-drawer')?.open : !layout.classList.contains('br-collapsed')));
  if(s.id)revealCurrentChapter(s);
}

function findAnchor(s, key) {
  if (!key) return null;
  if(/^ml-[1-5]-[a-z]+\.code-1$/.test(key))key=key.replace('.code-1','-python.code-1');
  if (key === 'focus') {
    const det = s.root.querySelector('.fb-guide-card');
    if (det) det.open = true;
    return det;
  }
  let target=[...s.root.querySelectorAll('[data-cell],[data-fragment],[data-sect],.br-article [id]')].find(n =>
    n.dataset.cell === key || n.dataset.fragment === key || n.dataset.sect === key || n.id === key || n.id === 'fb-' + key
  );
  if(target?.matches('[data-cell]')){
    target=target.querySelector(':scope > .br-codeblock') ??
      [...target.querySelectorAll('.br-prose [data-fragment]')].find(el=>el.dataset.fragment===key) ?? target;
  }
  if(target?.matches('.br-codeblock'))setCodeExpanded(target,true);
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
  const opened=openItems(s.root),searchOpen=!!s.root.querySelector('.br-search')?.open;
  s.cameraMemory=new Map((s.plotElements||[]).map(el=>[el.dataset.figure,{selection:el.dataset.selectedScene||'all',scenes:Object.fromEntries(Object.entries(el._fullLayout||{}).filter(([k,v])=>/^scene\d*$/.test(k)&&v.camera).map(([k,v])=>[k,JSON.parse(JSON.stringify(v.camera))]))}]));
  if (key === 'language') lang = value; else origin = value;
  store(key, value);
  if(key==='language')document.dispatchEvent(new CustomEvent('mlip:language',{detail:{lang}}));
  shell(s);
  events(s);
  if(s.id&&s.data){showChapter(s);restoreItems(s.root,opened);}
  else if(s.loadError)showLoadError(s);
  document.title=readerTitle(s);
  if (old) position(s, old.id, old.offset);
  const selector = key === 'language' ? '[data-lang="' + value + '"]' : '[data-full-origin]';
  if(searchOpen)openOriginalSearch();else if(key==='origin')s.root.querySelector(selector)?.focus({preventScroll:true});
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
    const saved=s.cameraMemory?.get(el.dataset.figure);if(saved){selected=saved.selection;s.cameraMemory.delete(el.dataset.figure);}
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
      if(saved){for(const [key,camera] of Object.entries(saved.scenes))if(layout[key])layout[key].camera=camera;const picker=el.parentElement?.querySelector('[data-scene-select]');if(picker)picker.value=selected;}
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

function setCodeExpanded(panel,expanded){
  const button=panel.querySelector('[data-code-toggle]');
  if(!button)return;
  panel.querySelector('pre').hidden=!expanded;
  button.setAttribute('aria-expanded',String(expanded));
  panel.querySelector('[data-code-lines]').disabled=!expanded;
  button.textContent=expanded?tr('收起','Collapse'):tr('展开','Expand');
}

async function copyCode(b) {
  const code = b.closest('.br-codeblock').querySelector('code');
  try {
    await navigator.clipboard.writeText(code.textContent);
    b.textContent = tr('已复制', 'Copied');
  } catch {
    setCodeExpanded(b.closest('.br-codeblock'),true);
    const r = document.createRange();
    r.selectNodeContents(code);
    const sel = getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
    let copied=false;
    try{copied=document.execCommand('copy');}catch{}
    b.textContent = copied?tr('已复制','Copied'):tr('已选中','Selected');
  }
}

function saveReadingVisit(s) {
  if(!s.root.isConnected||s.route!==location.hash)return;
  const patch={open:openItems(s.root)};
  if(s.id && s.data)patch.position=bookmark(s);
  else if(!s.id)patch.catalogY=window.scrollY;
  updateVisit(s.route,patch);
}
function restoreVisit(s,fallback) {
  const visit=readVisit(s.route);
  restoreItems(s.root,visit.open);
  if(visit.position?.id)position(s,visit.position.id,visit.position.offset);
  else if(!s.id && Number.isFinite(visit.catalogY))window.scrollTo({top:visit.catalogY,behavior:'instant'});
  else if(fallback)position(s,fallback);
  if(visit.search?.open)openOriginalSearch();
}

export function openOriginalSearch() {
  const s=active,dlg=s?.root.querySelector('.br-search');
  if(!dlg||dlg.open)return;
  const input=dlg.querySelector('input'), filter=dlg.querySelector('[data-lecture-filter]'), results=dlg.querySelector('nav');
  const route=s.route,previous=readVisit(route).search||{};
  input.value=previous.q||'';filter.value=previous.filter||'all';
  let limit=previous.limit||24,revision=0,following=false;
  const save=open=>updateVisit(route,{search:{q:input.value,filter:filter.value,limit,open}});
  const update=async()=>{
    const version=++revision,query=input.value.trim();
    save(true);
    if(!query){results.textContent=tr('输入课名、正文关键词、公式编号或原单元 ID。','Enter a title, keyword, equation number or source cell ID.');return;}
    results.textContent=tr('正在检索…','Searching…');
    try{
      const rows=await lectureSearch.get();
      if(version!==revision||active!==s||!dlg.open)return;
      const matches=findLectureMatches(rows,query,filter.value),visible=matches.slice(0,limit);
      results.innerHTML='<p>'+matches.length+tr(' 个单元匹配',' matching cells')+'</p>'+visible.map(r=>{
        const hit=r.body.toLowerCase().indexOf(query.toLowerCase()),start=Math.max(0,hit-30);
        return '<a href="'+url(r.id,r.cell)+'"><small>'+escape(chapterNumber(r.id)||navTitle(s,r.id))+'</small><strong>'+escape(lang==='en'?r.titleEn:r.title)+'</strong><span>'+escape(r.body.slice(start,start+100))+'</span></a>';
      }).join('')+(visible.length<matches.length?'<button type="button" data-more-matches>'+tr('显示更多结果','Show more results')+'</button>':'');
    }catch{
      if(version!==revision||active!==s||!dlg.open)return;
      results.innerHTML='<p>'+tr('未能载入讲义索引。在线版可重新连接后重试；离线版请检查解压目录中是否有 fullbook/assets/search.js。','The lecture index could not be loaded. Reconnect and retry, or check fullbook/assets/search.js in your extracted offline folder.')+'</p><button type="button" data-search-retry>'+tr('重新加载索引','Retry loading index')+'</button>';
    }
  };
  dlg.showModal();input.focus();void update();
  input.oninput=filter.onchange=()=>{limit=24;void update();};
  dlg.onclick=e=>{
    if(e.target.closest('[data-search-retry]')){void update();return;}
    if(e.target.closest('[data-more-matches]')){limit+=24;void update();return;}
    const link=e.target.closest('a');
    if(link && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey){
      following=link.hash!==location.hash;save(following);saveReadingVisit(s);dlg.close();
    }else if(e.target===dlg||e.target.closest('[data-close-search]')){dlg.close();}
  };
  dlg.onclose=()=>{
    if(!dlg.open&&!following&&active===s&&route===location.hash){save(false);(document.getElementById('global-search') || s.root.querySelector('[data-full-search]'))?.focus({preventScroll:true});}
  };
}

function events(s) {
  s.root.onclick = e => {
    if(e.target.closest('a[href^="#"]'))saveReadingVisit(s);
    const partLink=e.target.closest('a[data-part]');
    if (partLink && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && revisitPart(s, partLink.dataset.part)) {
      e.preventDefault();
      return;
    }
    const headingLink=e.target.closest('.fb-heading-link');
    if(headingLink&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
      navigator.clipboard?.writeText(headingLink.href).then(()=>{
        headingLink.classList.add('copied');
        setTimeout(()=>headingLink.classList.remove('copied'),1300);
      }).catch(()=>{}); // The anchor still navigates and supports native Copy link.
    }
    const codeLink=e.target.closest('.br-codelabel .fb-object-number');
    if(codeLink)setCodeExpanded(codeLink.closest('.br-codeblock'),true);
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-retry-chapter')) {
      void loadChapter(s);
    } else if (b.hasAttribute('data-full-nav')) {
      const layout = s.root.querySelector('[data-full-book]');
      if (matchMedia('(max-width:1000px)').matches) {
        const drawer=layout.querySelector('.fb-drawer');
        drawer.querySelector('nav').innerHTML=menu(s);
        drawer.onclose=()=>updateNav(s);
        drawer.showModal();
        revealCurrentChapter(s,drawer);
      }
      else { s.ctx.progress.collapsed = layout.classList.toggle('br-collapsed'); s.ctx.save(); }
      updateNav(s);
    }
    else if (b.hasAttribute('data-full-search')) openOriginalSearch();
    else if (b.hasAttribute('data-full-copy')) void copyCode(b);
    else if (b.hasAttribute('data-code-lines')) toggleLineNumbers(b);
    else if (b.hasAttribute('data-code-toggle')) setCodeExpanded(b.closest('.br-codeblock'),b.getAttribute('aria-expanded')!=='true');
    else if (b.hasAttribute('data-full-read')) {
      const p = s.ctx.progress, was = p.done.includes(s.id);
      p.done = was ? p.done.filter(x => x !== s.id) : [...p.done, s.id];
      s.ctx.save();
      b.setAttribute('aria-pressed', String(!was));
      b.textContent = was ? tr('标为已读', 'Mark as read') : tr('✓ 已读', '✓ Read');
      s.root.querySelector('.br-left').innerHTML = menu(s);
      revealCurrentChapter(s);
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
    if(e.target.matches('[data-part-select]')&&!revisitPart(s,e.target.value))location.hash='#/prep?section=course-'+e.target.value;
    if (e.target.matches('[data-full-origin]')) switchPreference(s, 'origin', e.target.value);
    if (e.target.matches('[data-scene-select]')) {
      const el = s.plotElements[Number(e.target.dataset.sceneSelect)];
      s.figObserver.unobserve(el);
      void s.renderPlot(el, e.target.value);
    }
  };
  s.root.removeEventListener('toggle',s.onFold,true);
  s.root.addEventListener('toggle',s.onFold,true);
}

export function changeBookLanguage(value){
  if(lang===value)return;
  if(!active){lang=value;return;}
  active.route=location.hash;switchPreference(active,'language',value);
}

export function disposeFullBook(evict=true) {
  if(evict){chapterCache.clear();lectureSearch.clear();}
  if (!active) return;
  active.unpin?.();
  window.removeEventListener('scroll',active.onScroll);
  clearTimeout(active.positionTimer);
  active.root.removeEventListener('toggle',active.onFold,true);
  active.barObserver?.disconnect();
  active.stopInlineLayout?.();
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
  const linkLanguage=params.get('lang');const nextLang=['zh','en'].includes(linkLanguage)?linkLanguage:(globalThis.MLIPi18n?.language||preference('language',lang));
  if(active && active.id===(params.get('chapter')||''))changeBookLanguage(nextLang);else lang=nextLang;
  const canonical=canonicalBookParams(params);
  if(canonical!==params){
    params=canonical;
    history.replaceState(history.state,'','#/prep'+(params.size ? '?'+params.toString() : ''));
  }
  const rawId = params.get('chapter') || '';
  const id = ids.includes(rawId) ? rawId : '';
  const legacy=params.get('section');
  const match=legacy?.match(/^eq-([1-9]\d*)$/);
  const key = params.get('cell') || (match && legacyEquations[id]?.[Number(match[1])-1]) || legacy || (params.get('edition') === 'guide' && id ? 'focus' : '');
  const openGuide = params.get('edition') === 'guide' || params.get('section') === 'focus';

  if (active?.id === id && root.dataset.readerId === 'original:' + id && root.querySelector('[data-full-book]')) {
    const oldDialog=root.querySelector('.br-search');
    if(active.route!==location.hash&&oldDialog?.open){
      oldDialog.onclose=null;
      oldDialog.close();
    }
    active.route=location.hash;
    active.anchor = key;
    if(key)rememberPosition(active,key);
    if (openGuide) {
      const det = root.querySelector('.fb-guide-card');
      if (det) det.open = true;
    }
    const localToc = root.querySelector('.br-localtoc');
    if (localToc) localToc.open = false;
    if(!id || active.data)restoreVisit(active,key);
    return;
  }

  disposeFullBook(false);
  const s = {root,id,ctx,route:location.hash,anchor:key,openGuide,figures:[]};
  s.onFold=e=>{if(e.target.matches('.fb-article details'))saveReadingVisit(s);};
  active = s;
  if (/^\d/.test(id) || meta(id)?.kind==='supplement') { ctx.progress.last = id; ctx.save(); }
  if(key)rememberPosition(s,key);
  s.onScroll=()=>{
    if(!s.id)updatePart(s);
    else if(s.data)updateOutline(s);
    clearTimeout(s.positionTimer);
    s.positionTimer=setTimeout(()=>{
      if(active===s && !s.root.hidden){if(s.id)rememberPosition(s,bookmark(s)?.id);saveReadingVisit(s);}
    },220);
  };
  window.addEventListener('scroll',s.onScroll,{passive:true});
  document.title=readerTitle(s);
  shell(s);
  events(s);
  if (!id) {
    restoreVisit(s,key);
    return;
  }
  await loadChapter(s);
}

function showLoadError(s) {
  const article=s.root.querySelector('.br-article');
  const note=location.protocol==='file:'
    ?tr('确认已完整解压课程，并保留 index.html 与 fullbook 的相对位置。','Extract the entire course and keep index.html alongside the fullbook folder.')
    :tr('请检查网络连接，重新载入本章。','Check your internet connection and reload this chapter.');
  article.innerHTML='<h1>'+escape(numberedTitle(s,s.id))+'</h1><p role="alert">'+note+
    '</p><button type="button" data-retry-chapter>'+tr('重新加载本章','Retry chapter')+'</button>'+
    '<details><summary>'+tr('错误详情','Error details')+'</summary><p>'+escape(s.loadError)+'</p></details>';
}

async function loadChapter(s) {
  s.loadError=null;
  s.root.querySelector('.br-article').innerHTML='<p role="status">'+tr('正在打开章节…','Loading chapter…')+'</p>';
  try {
    const data = await readChapter(s.id);
    if (active !== s || s.root.dataset.readerId !== 'original:' + s.id) return;
    s.data = data;
    showChapter(s);
    restoreVisit(s,s.anchor);
  } catch (error) {
    if (active === s && s.root.querySelector('.br-article')) {
      s.loadError=error.message;
      s.data=null;
      showLoadError(s);
    }
  }
}
