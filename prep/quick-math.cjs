const {makeMath} = require('../reader/markdown.cjs');

// The browser reads pre-typeset expressions, including when opened via file://.
module.exports = function compileGuideMath(lessons) {
  const render = makeMath();
  const originals=['early','middle','late'].flatMap(name=>require('./'+name+'.mjs').lessons);
  const {terms}=require('./catalog.mjs');
  const {entries:glossary}=require('./glossary.mjs').makeGlossary(originals,terms);
  const result = {inline:{},display:{},glossary};
  function typeset(source, displayMode=false){
    const markup=render(source,displayMode);
    if(!/<math\b/.test(markup)||/<merror\b|class="(?:math-error|formula-error)"/.test(markup)){
      throw Error('Invalid quick-start formula: '+source);
    }
    return markup;
  }
  function collect(value, key) {
    if (typeof value === 'string') {
      if (key === 'formula') {
        if(value.trim()) result.display[value] ||= typeset(value,true);
      } else {
        const parts = value.split('$');
        if(parts.length % 2 === 0) throw Error('Unpaired inline math delimiter in '+value);
        for(let i=1;i<parts.length;i+=2) result.inline[parts[i]] ||= typeset(parts[i]);
      }
    } else if(value && typeof value === 'object') {
      for(const [child,v] of Object.entries(value)) collect(v,child);
    }
  }
  collect(lessons,'');
  return JSON.stringify(result).replace(/</g,'\\u003c');
};
