import figures from './figures/credits.json' with {type: 'json'};

const labels = {
  zh: {heading: '读论文原图', question: '读图问题', formula: '从图到公式', check: '动手核对', zoom: '放大原图', help: '将焦点移入大图后，可用方向键平移。', paper: '作者原文', rights: '许可依据', source: '原图来源'},
  en: {heading: 'Read the original figures', question: 'Reading question', formula: 'From diagram to equation', check: 'Check the claim', zoom: 'Enlarge original figure', help: 'Focus the enlarged image and use the arrow keys to pan.', paper: 'Original paper', rights: 'License evidence', source: 'Figure source'}
};

const css = `
.fb-paper-group {margin:1.3rem 0; overflow-wrap:anywhere}
.fb-paper-group figure {margin:1rem 0; padding:1rem; border:1px solid var(--line,#b5c5ce); border-radius:.55rem}
.fb-paper-group h4 {margin:.2rem 0 .7rem}
.fb-paper-image {display:block; width:auto; max-width:100%; height:auto; max-height:min(56vh,31rem); margin:0 auto; background:white; object-fit:contain}
.fb-paper-group figcaption p {margin:.55rem 0}
.fb-paper-group figcaption dl {margin:.6rem 0}
.fb-paper-group dt {font-weight:650}
.fb-paper-group dd {margin:0 0 .45rem}
.fb-paper-zoom summary {cursor:pointer; padding:.4rem 0}
.fb-paper-pan {max-height:70vh; overflow:auto; overscroll-behavior:contain; background:white}
.fb-paper-pan:focus-visible {outline:3px solid var(--blue,#286595); outline-offset:2px}
.fb-paper-group .fb-paper-pan > img {display:block; width:max(130%,800px); min-width:max(130%,800px); max-width:none; height:auto; max-height:none}
.fb-paper-cite {font-size:.9em; color:var(--muted,#52616d)}
@media print {.fb-paper-zoom {display:none}}
`;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
}

function sourceLink(url, label) {
  return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(label)}</a>`;
}

function renderFigure(figure, lang) {
  const t = labels[lang];
  const content = figure[lang];
  const src = 'fullbook/figures/' + encodeURIComponent(figure.file);
  const title = escapeHtml(content.heading);
  const alt = escapeHtml(content.alt);
  const cite = escapeHtml(`${figure.authors} (${figure.year}). ${figure.title}. ${figure.figure}.`);
  const details = ['question', 'formula', 'check'].map(key =>
    `<dt>${t[key]}</dt><dd>${escapeHtml(content[key])}</dd>`
  ).join('');
  const links = [
    sourceLink(figure.paper, t.paper),
    sourceLink(figure.source, t.source),
    sourceLink(figure.licenseUrl, figure.license),
    sourceLink(figure.rights, t.rights)
  ];
  if (figure.related) links.push(sourceLink(figure.related, figure.relatedLabel[lang]));
  return `<figure data-paper-id="${escapeHtml(figure.id)}">
    <h4>${title}</h4>
    <img class="fb-paper-image" src="${src}" width="${figure.width}" height="${figure.height}" loading="lazy" alt="${alt}">
    <figcaption><p class="fb-paper-cite">${cite}</p><dl>${details}</dl><p>${links.join(' · ')}</p><p class="fb-paper-cite">${escapeHtml(figure.copyright)} · ${escapeHtml(content.adaptation)}</p></figcaption>
    <details class="fb-paper-zoom"><summary>${t.zoom}</summary><p>${t.help}</p><div class="fb-paper-pan" role="region" tabindex="0" aria-label="${title}"><img src="${src}" loading="lazy" alt="${alt}"></div></details>
  </figure>`;
}

/** Returns a bilingual paper-figure section for a supplement. Image assets are always local. */
export function renderPaperGroup(group, language = 'zh') {
  const lang = language === 'en' ? 'en' : 'zh';
  const selected = figures.filter(item => item.group === group);
  if (!selected.length) return '';
  const heading = labels[lang].heading;
  return `<section class="fb-paper-group" aria-label="${heading}"><style>${css}</style><h3>${heading}</h3>${selected.map(f => renderFigure(f, lang)).join('')}</section>`;
}
