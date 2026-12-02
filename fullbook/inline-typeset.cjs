const {makeMath}=require('../reader/markdown.cjs');
const edits=require('./inline-edits.cjs');
let render;
function inlineMath(tex){
  render??=makeMath();
  return render(tex,false);
}
const escapeRE=s=>s.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&');
const greek={α:'alpha',β:'beta',γ:'gamma',δ:'delta',ε:'varepsilon',ζ:'zeta',η:'eta',θ:'theta',λ:'lambda',
  μ:'mu',ν:'nu',ξ:'xi',π:'pi',ρ:'rho',σ:'sigma',τ:'tau',φ:'phi',χ:'chi',ψ:'psi',ω:'omega',ℓ:'ell',
  Δ:'Delta',Φ:'Phi',Ω:'Omega',Σ:'sum',Π:'prod','∂':'partial','∇':'nabla'};
const sub=Object.fromEntries([...('₀₁₂₃₄₅₆₇₈₉ₐᵦ꜀ₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓᵧ𝓏')].map((s,i)=>[s,'0123456789abcehijklmnoprstuvxyz'[i]]));
const sup=Object.fromEntries([...('⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ᵀᵗᴴᴼᴿᴬᵖᵐ')].map((s,i)=>[s,['0','1','2','3','4','5','6','7','8','9','+','-','\\mathsf T','t','\\mathrm H','\\mathrm O','\\mathrm R','\\mathrm A','p','m'][i]]));
function baseTex(symbol){
  if(greek[symbol])return '\\'+greek[symbol];
  if(symbol==='û')return '\\hat u';
  if(symbol==='H'||symbol==='O')return '\\mathrm '+symbol;
  return symbol;
}
const scriptedBases='a-zA-Z0-9û'+Object.keys(greek).join('');
const subChars=Object.keys(sub).join(''),supChars=Object.keys(sup).join('');
const scriptAtom=new RegExp('^(['+scriptedBases+'])([′″]?)(['+subChars+']*)(['+supChars+']*)$','u');
const indexBases='RrfGMTghuzvcqtxyESFεαηθλμω';
const indices='axis|crystal|loc|cut|max|ij[k]?|ik|jk|lm|[abcdijklmnsxyzABHORC12]';
const underscore=new RegExp('^(['+indexBases+'])([′]?)_('+indices+')([′]?)$','u');
function atomTex(token){
  let m=underscore.exec(token);
  if(m){
    const index=/^(?:axis|crystal|loc|cut|max|[ABHORC])$/.test(m[3])?'\\mathrm{'+m[3]+'}':m[3];
    return baseTex(m[1])+(m[2]?"'":'')+'_{'+index+(m[4]?"'":'')+'}';
  }
  m=scriptAtom.exec(token);
  if(!m)throw Error('Unknown inline symbol '+token);
  return baseTex(m[1])+(m[3]?'_{'+[...m[3]].map(x=>sub[x]).join('')+'}':'')+
    (m[2]||m[4]?'^{'+(m[2]==='″'?'\\prime\\prime ':m[2]?'\\prime ':'')+[...m[4]].map(x=>sup[x]).join('')+'}':'');
}

const number='[+−-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)(?:[eE][+−-]?\\d+)?';
const quantity='(?:(?:'+number+')(?:[–−](?:'+number+'))?\\s*)?';
const unit='(?:\\((?:meV|eV)/Å\\)²|(?:meV|eV)(?:/(?:Å[²³]?|atom))?[²³]?|Å(?:⁻¹|[²³])?|kcal/mol|kJ/mol)';
const unitRx=new RegExp('^('+quantity+')('+unit+')$','u');
function unitTex(symbol){
  if(/^\(/.test(symbol))return '\\big('+unitTex(symbol.slice(1,-2))+'\\big)^2';
  if(symbol==='Å⁻¹')return '\\text{Å}^{-1}';
  if(/[²³]$/.test(symbol))return unitTex(symbol.slice(0,-1))+'^{'+sup[symbol.at(-1)]+'}';
  return symbol.split('/').map(u=>u==='Å'?'\\text{Å}':'\\mathrm{'+u+'}').join('/');
}
const scripted='['+scriptedBases+'][′″]?(?:['+subChars+']+['+supChars+']*|['+supChars+']+)';
const indexed='['+indexBases+'][′]?_(?:'+indices+')[′]?';
const names=[...edits.keys()].sort((a,b)=>b.length-a.length).map(escapeRE);
const marks=Object.keys(greek).filter(c=>c!=='Σ'&&c!=='Π'&&c!=='∂'&&c!=='∇').join('');
// Only constrained scientific forms match. Latin words, paths, identifiers,
// punctuation and surrounding prose must survive byte for byte.
const equalityBase='(?:'+scripted+'|'+indexed+'|['+marks+'A-Za-z])';
const eqNumeric=new RegExp('^('+equalityBase+')\\s*([=≈])\\s*('+number+')$','u');
const sci='(?:\\d+(?:\\.\\d+)?[eE][+−-]?\\d+|(?:\\d+(?:\\.\\d+)?\\s*×\\s*)?10[⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)';
const dims='(?:\\d+|[NMBC])(?:×(?:\\d+|[NMBC]′?)){1,3}';
const expression=new RegExp('(?<![\\w./\\\\])(?:'+[
  quantity+unit,number+'\\s+K',sci,...names,dims,equalityBase+'\\s*[=≈]\\s*'+number,scripted,indexed,'['+marks+']'
].join('|')+')(?![a-zA-Z0-9_\\p{M}]|\\.(?:[a-zA-Z]{2}|\\d))','gu');
function texNumber(value){
  return value.replace(/−/g,'-').replace(/([\d.]+)[eE]([+-]?\d+)/,'$1\\times10^{$2}');
}
function formulaText(source){
  return source.replace(expression,token=>{
    if(edits.has(token))return inlineMath(edits.get(token));
    const u=unitRx.exec(token);
    if(u){
      const v=texNumber(u[1].trim()).replace('–','\\text{–}');
      return inlineMath((v?v+'\\,':'')+unitTex(u[2]));
    }
    if(/\sK$/.test(token))return inlineMath(texNumber(token.trim().slice(0,-1).trim())+'\\,\\mathrm K');
    const eq=eqNumeric.exec(token);
    if(eq)return inlineMath(atomTex(eq[1])+(eq[2]==='≈'?'\\approx ':'=')+texNumber(eq[3]));
    if(/^\d+(?:\.\d+)?[eE]/.test(token))return inlineMath(texNumber(token));
    if(/10[⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+$/.test(token))
      return inlineMath(token.replace(/×/g,'\\times ').replace(/[⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+$/,s=>'^{'+[...s].map(c=>sup[c]).join('')+'}'));
    if(token.includes('×'))return inlineMath(token.replace(/×/g,'\\times ').replace(/′/g,"'"));
    return inlineMath(atomTex(token));
  });
}
// Existing MathML, original source code, links, bibliographic titles and
// stable heading anchors are all immutable. Only edition prose is typeset.
const protectedTags=new Set(['math','pre','code','kbd','a','style','script','svg','h1','h2','h3','h4','sup','sub']);
function typesetProse(html){
  let depth=0;
  return html.replace(/<!--[\s\S]*?-->|<[^>]*>|[^<]+/g,chunk=>{
    if(chunk[0]!=='<')return depth?chunk:formulaText(chunk);
    const tag=chunk.match(/^<(\/?)([\w-]+)/);
    if(tag&&protectedTags.has(tag[2])&&!chunk.endsWith('/>'))depth+=tag[1]?-1:1;
    return chunk;
  });
}
module.exports={typesetProse,inlineMath};
