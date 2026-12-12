import {plate,thumbnail} from './cover-figures.js';
import {courseIcon as icon} from './course-icons.js';
import {lastReading, chapterName} from './reader/reader.mjs';
import {quickLessons} from './prep/quick-lessons.mjs';
import book from './fullbook/course-map.cjs';

const recentKey = 'mlip-last-reading-route';
const quickById = new Map(quickLessons.map(lesson => [lesson.id, lesson]));

export function rememberReadingRoute(route, params) {
  const unit = params.get('unit');
  const chapter = params.get('chapter');
  try {
    if (route === 'quickstart' && quickById.has(unit)) {
      localStorage.setItem(recentKey, unit);
    } else if (book.getChapter(chapter)?.number) {
      localStorage.removeItem(recentKey);
    }
  } catch { /* The course also works with storage disabled. */ }
}

function resumeLink(lang) {
  let unit;
  try { unit = quickById.get(localStorage.getItem(recentKey)); } catch {}
  if (unit) return {href: '#/quickstart?unit=' + unit.id, name: unit.title[lang]};
  const mark = lastReading();
  if (!mark) return null;
  const catalog = JSON.parse(document.getElementById('fb-catalog').textContent);
  const chapter = catalog.chapters.find(c => c.id === mark.id);
  if (!chapter) return null;
  const title = lang === 'zh' && chapter.kind === 'lesson' ? chapterName(mark.id) : book.baseTitle(chapter.title[lang]);
  const href = '#/prep?chapter=' + mark.id + (mark.position ? '&cell=' + encodeURIComponent(mark.position) : '');
  return {href, name: book.getChapter(mark.id).number + ' · ' + title};
}


const routes=[
  ['#/quickstart?unit=energy','理解势能与力','Energy and forces','读懂势能曲线的斜率，理解原子为什么相互吸引或排斥。','Read a potential energy curve to explain attraction and repulsion.'],
  ['#/prep?section=course-III','构建原子表示','Atomic representations','用距离、键角和邻居密度，描述一个原子周围的几何环境。','Encode an atomic environment with distances, angles and neighbor density.'],
  ['#/prep?section=course-IV','学习等变模型','Equivariant models','让方向信息随构型一起旋转，同时保持预测能量不变。','Rotate features along with a structure while keeping its predicted energy invariant.']
];
const selections=[
  ['#/prep?chapter=ml-2','0.2','多层感知机怎样预测能量','How an MLP predicts energy'],
  ['#/prep?chapter=02b','I.4','球谐函数与方向的等变嵌入','Spherical harmonics as directional features'],
  ['#/prep?chapter=05a','II.1','从点云到原子图','From point clouds to atomic graphs'],
  ['#/prep?chapter=model-deeppot','III.4','DeepPot-SE 的距离嵌入','Distance embeddings in DeepPot-SE'],
  ['#/prep?chapter=model-painn','IV.1','PaiNN 中的向量消息','Vector messages in PaiNN']
];
const labs=[
  ['#/h2','chart-spline','H₂ 势能拟合与力预测','H₂ energy and force fitting'],
  ['#/symmetry','rotate-ccw','分子构型与对称性','Molecular symmetry'],
  ['#/acsf','activity','键角与原子描述符','Bond angles and atomic descriptors'],
  ['#/soap?mode=train','orbit','SOAP 核回归','SOAP kernel regression'],
  ['#/vectors','network','向量消息传递','Vector message passing']
];
export function renderHome(root, lang) {
 const t=(zh,en)=>lang==='en'?en:zh;
 const recent=resumeLink(lang);
 const arrow=icon('arrow-right',17);
 const panel=(title,rows,all,path,graphic=false)=>
   `<section class="selection"><div class="sc-title"><h2>${title}</h2><a href="${path}">${all} ${arrow}</a></div>
   ${rows.map(([href,num,zh,en])=>`<a class="entry" href="${href}"><span>${graphic?icon(num,18):num}</span><strong>${t(zh,en)}</strong>${icon('arrow-up-right',16)}</a>`).join('')}</section>`;
 root.innerHTML=`<header class="cover-main">
   <div class="cover-copy">
     <span class="overline" lang="en">MACHINE LEARNING INTERATOMIC POTENTIALS</span>
     <h1>${t('从原子构型<br>到<em>能量与力</em>','From atoms to<br><em>energy and forces</em>')}</h1>
     <p>${t('从氢分子的势能曲线出发，看神经网络如何根据原子周围的环境预测能量，再由能量的梯度求出力。','Start with the potential curve of H₂. Learn how a neural network turns atomic environments into energy and predicts the force on each atom.')}</p>
     <div class="cover-actions"><a class="course-go" href="#/quickstart?unit=energy">${t('开始学习','Start learning')} ${arrow}</a><a class="course-continue" href="${recent?.href||'#/prep'}">${icon('book-open',17)} ${recent?t('继续阅读','Resume'):t('浏览讲义','Lectures')}</a></div>
     <div class="resume-text"></div>
   </div>
   <div class="cover-visual">${plate(t)}</div>
 </header>
 <section class="pathways">
   <div class="sc-title"><h2>${t('学习路径','Learning path')}</h2><a href="#/quickstart">${t('快速入门 · 7 节','Quick start · 7 lessons')} ${arrow}</a></div>
   <ol>${routes.map(([href,zh,en,desc,eng],i)=>`<li><a href="${href}"><div class="path-heading"><span>0${i+1}</span><h3>${t(zh,en)}</h3>${icon('arrow-up-right',18)}</div>${thumbnail(i)}<p>${t(desc,eng)}</p></a></li>`).join('')}</ol>
 </section>
 <div class="index-rows">
   ${panel(t('精选讲义','Selected lectures'),selections,t('全部讲义','All lectures'),'#/prep')}
   ${panel(t('交互实验','Interactive labs'),labs,t('全部实验','All labs'),'#/map',true)}
 </div>
 <nav class="cover-footer" aria-label="${t('练习与资源','Exercises and resources')}">
   <a href="#/prep?view=resources">${icon('notebook-pen')} ${t('练习与 Notebook','Exercises and notebooks')}</a>
   <a href="#/prep?view=lookup">${icon('variable')} ${t('公式与术语','Equations and terms')}</a>
   <a href="#/reading">${icon('network')} ${t('图网络阅读馆','Graph reading room')}</a>
   <a href="#/prep?chapter=bibliography">${icon('book-text')} ${t('文献与说明','References and credits')}</a>
 </nav>`;
 const caption=root.querySelector('.resume-text');
 caption.textContent=recent?t('上次读到　','Last visited · ')+recent.name:t('建议基础　微积分与线性代数','Prerequisites · Calculus and linear algebra');
 caption.title=caption.textContent;
}
