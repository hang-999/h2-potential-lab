const quick = unit => '#/quickstart?unit='+unit;
const book = chapter => '#/prep?chapter='+chapter;

// IDs in previously shared links keep their topic even when the new order changes.
const formerUnits = [quick('energy'),quick('learning'),book('ml-5'),quick('symmetry'),
  quick('descriptors'),book('model-soap-gap'),book('10a'),quick('messages'),quick('direction'),quick('validation')];
const originalModules = [
  ['energy','energy','descriptors'], ['symmetry','symmetry','direction'],
  ['energy','energy','validation'], ['symmetry','energy','energy'],
  ['validation','validation','validation'], ['learning','learning','learning'],
  ['learning','messages','learning'], ['symmetry','symmetry','direction'],
  ['descriptors','descriptors','descriptors'], ['direction','direction','direction'],
  ['messages','descriptors','messages'], ['descriptors','direction','validation']
];
const deeper = {'7.2':'03a','8.3':'02a','9.2':'02b','10.2':'03a','10.3':'04'};
export function priorDestination(id) {
  if(deeper[id])return book(deeper[id]);
  const [module,lesson]=String(id).split('.').map(Number);
  const unit=originalModules[module-1]?.[(lesson||1)-1];
  return unit ? quick(unit) : '#/quickstart';
}
function oldNumber(n) {
  if(n<=6)return 1;if(n<=12)return 2;if(n===13)return 3;if(n<=18)return 4;
  if(n<=23)return 5;if(n<=28)return 6;if(n<=33)return 7;if(n<=39)return 8;
  return n<=48 ? 9 : 10;
}
export function legacyDestination(params) {
  const id=params.get('lesson')||params.get('lab');
  const number=(params.get('q')||'').trim().match(/^(?:P\.?\s*|第\s*)?(\d{1,2})\s*页?$/i);
  let dest;
  if(id)dest=priorDestination(id);
  else if(params.has('unit'))dest=formerUnits[Number(params.get('unit'))-1];
  else if(number && +number[1]>=1 && +number[1]<=50)dest=formerUnits[oldNumber(+number[1])-1];
  const [route,query]=(dest||'#/quickstart').split('?');
  const next=new URLSearchParams(query);
  if(!number && !dest && params.get('q'))next.set('q',params.get('q'));
  if(['zh','en'].includes(params.get('lang')))next.set('lang',params.get('lang'));
  return route+(next.size?'?'+next:'');
}
