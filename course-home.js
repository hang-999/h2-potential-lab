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

// The bent triatomic, three scalar features, and scalar-to-force readout
// form a single reading path. Vectors are derivatives of the scalar energy.
function molecularDiagram(t) {
  const curve = x => 80 + 91 * Math.exp(-(x-463)/23) - 129 * Math.exp(-(x-463)/9);
  const x0 = 501;
  const slope = -91/23 * Math.exp(-(x0-463)/23) + 129/9 * Math.exp(-(x0-463)/9);
  const tangent = x => curve(x0) + (x - x0)*slope;
  const points=Array.from({length:94},(_,i)=>(461+i)+','+curve(461+i).toFixed(2)).join(' ');
  const nodes = [[252,66],[252,110],[252,154],[316,48],[316,89],[316,130],[316,171],[380,86],[380,134]];
  const links = [];
  for (const [i, j] of [[0,3],[3,7]]) {
    for (const [x,y] of nodes.slice(i,j)) {
      for (const [u,v] of nodes.slice(j,j===3?7:9)) links.push(`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}"/>`);
    }
  }
  return `<svg class="hm-figure" viewBox="0 0 570 242" role="img" aria-label="${t('弯曲的三原子构型经过特征提取和网络计算得到标量能量，能量对坐标的负梯度给出力。','A bent triatomic geometry is encoded as features. A network predicts a scalar energy whose negative coordinate gradient gives the forces.')}">
   <defs>
    <radialGradient id="hm-o" cx=".3" cy=".22" r=".8"><stop stop-color="#ffd3b6"/><stop offset=".38" stop-color="#f48658"/><stop offset="1" stop-color="#ad342b"/></radialGradient>
    <radialGradient id="hm-h" cx=".3" cy=".22" r=".8"><stop stop-color="white"/><stop offset=".47" stop-color="#d9edff"/><stop offset="1" stop-color="#6e9ec7"/></radialGradient>
    <linearGradient id="hm-bond" x2="0" y2="1"><stop stop-color="#80a8c6"/><stop offset=".36" stop-color="#d3e7f5"/><stop offset="1" stop-color="#628cad"/></linearGradient>
    <marker id="hm-head" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0 6 3 0 6Z" fill="var(--blue)"/></marker>
   </defs>
   <g fill="none" stroke="var(--scene-line)" stroke-width="1.25">
    <ellipse cx="105" cy="106" rx="95" ry="77" stroke-dasharray="3 6"/>
    <path d="M66 104 A49 49 0 0 1 144 104" stroke="var(--blue)"/>
    <path d="M193 110h35M398 110h39" marker-end="url(#hm-head)" stroke="var(--blue)" stroke-width="2"/>
   </g>
   <path d="M44 86 105 133 166 86" fill="none" stroke="url(#hm-bond)" stroke-width="11"/>
   <circle cx="105" cy="133" r="29" fill="url(#hm-o)"/>
   <circle cx="44" cy="86" r="19" fill="url(#hm-h)"/><circle cx="166" cy="86" r="19" fill="url(#hm-h)"/>
   <g fill="var(--ink)" text-anchor="middle" font-size="17">
    <text x="105" y="140" fill="#fff" font-size="20" font-weight="700">O</text>
    <text x="44" y="92" fill="#153853">H</text><text x="166" y="92" fill="#153853">H</text>
    <text x="105" y="73" font-family="Georgia,serif" font-style="italic" font-size="23">θ</text>
    <g stroke="var(--scene-line)" stroke-width="1.45" opacity=".75">${links.join('')}</g>
    ${nodes.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8" fill="${x===316?'var(--blue)':'var(--panel)'}" stroke="var(--blue)" stroke-width="2.5"/>`).join('')}
    <path d="M453 46v91h103" stroke="var(--scene-line)" stroke-width="1.5" fill="none"/>
    <polyline points="${points}" stroke="var(--blue)" stroke-width="3.5" fill="none"/>
    <path d="M479 ${tangent(479)} L523 ${tangent(523)}" stroke="var(--inspect)" stroke-width="2.6"/>
    <circle cx="${x0}" cy="${curve(x0)}" r="4" fill="var(--inspect)"/>
    <text x="501" y="167" font-family="Georgia,serif" font-size="19" font-style="italic">F = −∇E</text>
    <text x="105" y="221">${t('原子构型','Geometry')}</text>
    <text x="316" y="221">${t('特征表示','Representation')}</text>
    <text x="504" y="221">${t('能量与力','Energy & forces')}</text>
   </g>
  </svg>`;
}

export function renderHome(root, lang) {
  const t = (zh,en) => lang === 'en' ? en : zh;
  const recent = resumeLink(lang);
  const links = [
    ['#/quickstart', '快速入门', 'Quick start'],
    ['#/prep?section=course-0','机器学习基础','Machine learning'],
    ['#/prep?section=course-I','对称性与表示','Symmetry'],
    ['#/prep?section=course-II','原子图网络','Atomic graphs'],
    ['#/prep?section=course-III','不变模型','Invariant models'],
    ['#/prep?section=course-IV','等变模型','Equivariant models']
  ];
  const contents = [
    ['#/prep?section=course-0','序篇','构型、神经网络与训练','Data, networks and training'],
    ['#/prep?section=course-I','I','对称性、球谐与张量积','Symmetry, spherical harmonics and tensor products'],
    ['#/prep?section=course-II','II','从算子到原子图网络','From operators to atomic graphs'],
    ['#/prep?section=course-III','III','不变模型 · SOAP、DeepPot-SE、SchNet','Invariant models · SOAP, DeepPot-SE, SchNet'],
    ['#/prep?section=course-IV','IV','等变模型 · PaiNN、NequIP、MACE','Equivariant models · PaiNN, NequIP, MACE'],
    ['#/prep?section=course-high-performance','V','高性能算子专题','High-performance operators']
  ];
  const labs = [
    ['#/h2','H₂','拟合势能曲线与力','Fit an energy curve and forces'],
    ['#/symmetry','01','旋转构型，检验对称性','Rotate a structure and test symmetry'],
    ['#/acsf','02','弯曲键角，观察描述符','Bend a bond angle and inspect descriptors'],
    ['#/soap?mode=train','03','用参考环境预测能量','Predict energies from reference environments'],
    ['#/messages','05','追踪一轮消息传递','Trace a message-passing round'],
    ['#/vectors','06','追踪随原子旋转的向量','Track rotating vector features']
  ];
  const list = rows => rows.map(([href,num,zh,en])=>`<a href="${href}"><span>${num==='序篇'?t('序篇','0'):num}</span>${t(zh,en)}</a>`).join('');
  root.innerHTML = `<header class="hm-hero">
    <div class="hm-intro">
      <h1>${t('从原子构型到能量与力','From atomic geometry to energies and forces')}</h1>
      <p>${t('保持两条键的长度，改变夹角，模型怎样识别这次变化？从氢分子的势能曲线出发，逐步读懂原子环境、图神经网络和等变模型。','How can a model detect a change in bond angle when both bond lengths stay fixed? Start with the H₂ potential and work toward local environments, graph networks and equivariance.')}</p>
      <p class="hm-prereq">${t('建议基础　微积分与线性代数','Prerequisites · Calculus and linear algebra')}</p>
      <div class="hm-start"><a class="button primary" href="#/quickstart?unit=energy">${t('开始学习','Start learning')} →</a>
      <a class="button" href="${recent?.href || '#/prep'}">${recent?t('继续阅读','Resume reading'):t('全书目录','Browse lectures')}</a></div>
      ${recent?'<p class="hm-recent"></p>':''}
    </div>
    ${molecularDiagram(t)}
  </header>
  <section class="hm-path"><h2>${t('学习路径','Learning path')}</h2><ol>${links.map(([href,zh,en])=>`<li><a href="${href}">${t(zh,en)}</a></li>`).join('')}</ol></section>
  <div class="hm-columns">${[[contents,'#/prep','系统讲义','Lectures','完整目录','Full contents'],[labs,'#/map','交互实验','Interactive labs','全部实验','All labs']].map(([rows,href,zh,en,more,all])=>`<section><div><h2>${t(zh,en)}</h2><a href="${href}">${t(more,all)} →</a></div>${list(rows)}</section>`).join('')}</div>
  <nav class="hm-tools"><a href="#/prep?view=resources">${t('练习与 Notebook','Exercises and notebooks')}</a><a href="#/prep?view=lookup">${t('公式与术语','Equations and terms')}</a><a href="#/reading">${t('图网络阅读馆','Graph reading room')}</a><a href="#/prep?chapter=bibliography">${t('文献与说明','References and credits')}</a></nav>`;
  if (recent) root.querySelector('.hm-recent').textContent = t('最近阅读　','Last visited · ') + recent.name;
}
