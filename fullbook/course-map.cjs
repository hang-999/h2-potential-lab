// Public IDs are stable bookmarks. Only this table assigns textbook numbers.
const models = require('./model-catalog.json');
const foundations = require('./supplement-paths.json').foundations;
const chapters = new Map();
const parts = [];

function part(key, zh, en, ids, numbers) {
  parts.push({key, zh, en, ids});
  ids.forEach((id, i) => {
    if (chapters.has(id)) throw Error('Duplicate course chapter ' + id);
    const number = Array.isArray(numbers) ? numbers[i] : numbers == null ? '' : numbers + '.' + (i + 1);
    chapters.set(id, {id, part:key, number});
  });
}
part('guide', '阅读指南', 'Course guide', ['intro','setup','how-to-use','curriculum']);
part('0','序篇　机器学习基础','Prelude · Machine learning foundations',foundations,'0');
part('I','I　对称性与等变算子','I · Symmetry and equivariant operators',['01a','01b','02a','02b','03a','03b','04'],'I');
part('II','II　从算子到原子图网络','II · From operators to atomistic networks',['05a','05b','06a','06b'],'II');
part('III','III　不变基线与几何极限','III · Invariant baselines and geometric limits',[...models.filter(m=>m.part==='III').map(m=>m.chapter),'07c'],'III');
part('IV','IV　现代等变原子间势','IV · Modern equivariant interatomic potentials',
  ['model-painn','08a','08b','08c','09a','09b','10a','10b','model-escn','model-equiformerv2','model-esen','model-uma'],
  ['IV.1','IV.2a','IV.2b','IV.2c','IV.3a','IV.3b','IV.4a','IV.4b','IV.5','IV.6','IV.7','IV.8']);
part('V','V　综合实践','V · Capstone',['capstone'],'V');
part('VI','VI　高性能算子专题','VI · High-performance operators',['12a'],'VI');
part('ref','参考资料','Reference',['further-reading','bibliography','style-guide']);
const legacyParts=['guide','I','II','III','IV','VI','V','0','III'];

function getChapter(id) { return chapters.get(id); }
function getPart(key) { return parts.find(p=>p.key===key); }
function baseTitle(title) { return String(title).replace(/^\s*(?:第\s*\d+[a-z]?\s*课\s*[：:]|Lesson\s+\d+[a-z]?\s*[:：·])\s*/i,''); }
function notebookTitle(id, lang='zh') {
  const chapter=getChapter(id);
  if (!chapter) throw Error('Unknown notebook chapter '+id);
  const model=models.find(m=>m.chapter===id);
  if (!model) throw Error('No model notebook registered for '+id);
  const label=model.id==='linear-ace' && lang==='zh' ? '线性 ACE' : model.title;
  return chapter.number+' · '+label;
}
module.exports={parts,getChapter,getPart,legacyParts,baseTitle,notebookTitle};
