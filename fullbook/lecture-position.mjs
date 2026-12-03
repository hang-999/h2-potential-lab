// Multiple solutions can belong to one Notebook cell. Ordinals stay local to
// that cell and disclosure type, so translated headings never serve as keys.
function disclosures(root){
  const entries=new Map(),counts=new Map();
  for(const el of root.querySelectorAll('.fb-article details')){
    const cell=el.closest('[data-cell]')?.dataset.cell || el.closest('[data-sect]')?.dataset.sect || 'footer';
    const type=el.classList[0]||'details',prefix=cell+':'+type;
    const index=counts.get(prefix)||0;
    counts.set(prefix,index+1);entries.set(prefix+':'+index,el);
  }
  return entries;
}
export const openItems=root=>[...disclosures(root)].filter(([,el])=>el.open).map(([key])=>key);
export function restoreItems(root,keys){
  if(!Array.isArray(keys))return;
  const wanted=new Set(keys);
  for(const [key,el] of disclosures(root))el.open=wanted.has(key);
}
export function readVisit(hash){
  const v=history.state?.lectureVisit;
  return v?.hash===hash?v:{hash};
}
export function updateVisit(hash,patch){
  if(hash!==location.hash)return;
  try{history.replaceState({...history.state,lectureVisit:{...readVisit(hash),...patch}},'');}catch{}
}
