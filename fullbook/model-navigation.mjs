import models from './model-catalog.json' with {type:'json'};
import course from './course-map.cjs';

export const modelById = new Map(models.map(model => [model.id, model]));
export const modelByChapter = new Map(models.map(model => [model.chapter, model]));
export const retiredBooks = ['invariant-models', 'equivariant-models'];

// Extra pages remain adjacent to the model whose computation they develop.
export function modelChapters(part) {
  const chapters = [];
  for (const model of models.filter(m => m.part === part)) {
    if (model.id === 'mace') chapters.push('10a');
    chapters.push(model.chapter);
    if (model.id === 'nequip') chapters.push('08b', '08c');
    if (model.id === 'allegro') chapters.push('09b');
  }
  if (part === 'III') chapters.push('07c');
  return chapters;
}

const oldGroups = {
  'group-fixed':'acsf-bpnn', 'group-local':'deeppot', 'group-graph':'cgcnn',
  'group-typed':'painn', 'group-product':'mace', 'group-universal':'escn'
};
export function canonicalBookParams(params) {
  const book = params.get('chapter');
  const key = params.get('cell') || params.get('section') || '';
  const result = new URLSearchParams(params);
  const legacyPart=!book && key.match(/^part-(\d+)$/);
  if (book === 'capstone' || (!book && (key === 'course-V' || key === 'part-6'))) return new URLSearchParams();
  if (!book && (key === 'course-VI' || key === 'part-5')) {
    result.delete('cell'); result.delete('section'); result.set('chapter','12a'); return result;
  }
  if (legacyPart && course.legacyParts[Number(legacyPart[1])]) {
    result.delete('cell'); result.set('section','course-'+course.legacyParts[Number(legacyPart[1])]);
    return result;
  }
  if (!retiredBooks.includes(book)) return params;
  const part = book === retiredBooks[0] ? 'III' : 'IV';
  const [oldCell] = key.split('.eq-');
  const model = modelById.get(oldGroups[oldCell] || (oldCell === 'readout-check' ? 'painn' : oldCell));
  result.delete('cell'); result.delete('section'); result.delete('edition');
  if (model?.part === part) {
    result.set('chapter',model.chapter);
    result.set('cell',oldCell === 'readout-check' ? 'painn-check' : oldGroups[oldCell] ? model.id : key);
  } else {
    result.delete('chapter');
    result.set('section','course-'+part);
  }
  return result;
}
