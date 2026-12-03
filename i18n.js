// UI text can change on every model snapshot. Retain each node's source without
// replacing the controls, graphics, listeners, or model that produced it.
(() => {
  const exact = new Map(), rules = [], pieces = new Map(), remembered = new WeakMap();
  const attributes = ['title','aria-label','aria-description','placeholder','alt'];
  const ignore = 'script,style,textarea,pre,code,math,.js-plotly-plot,.qs-reader,#course-header,#course-view [data-en],#skip-content,[data-ui-native]';
  let pattern, language = 'zh', observing;
  const han = /[\u3400-\u9fff]/u;
  const punctuation = {'，':',','、':',','：':':','。':'.','；':';','！':'!','？':'?','（':'(','）':')'};
  const punctOnly = /^[，、：。；！？（）]+$/u;
  function register(entries = {}, patterns = [], fragments = {}) {
    for (const [key,value] of Object.entries(entries)) exact.set(key.trim(),value);
    rules.push(...patterns);
    for (const [key,value] of Object.entries(fragments)) pieces.set(key,value);
    pattern = undefined;
  }
  function translate(input, lang = language) {
    if (typeof input !== 'string' || lang !== 'en') return input;
    const key = input.trim();
    if (punctOnly.test(key)) return input.replace(/[，、：。；！？（）]/gu, mark => punctuation[mark]);
    if (!han.test(key)) return input;
    let value = exact.get(key);
    if (value === undefined) {
      value = key;
      for (const [regex,replacement] of rules) value = value.replace(regex,replacement);
      if (han.test(value) && pieces.size) {
        pattern ||= new RegExp([...pieces.keys()].sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g,'\\$&')).join('|'),'gu');
        value = value.replace(pattern, s=>pieces.get(s));
      }
      if(value!==key&&!han.test(value))value=value.replace(/[，、]/g,', ').replace(/。/g,'. ').replace(/；/g,'; ').replace(/：/g,': ').replace(/？/g,'?').replace(/！/g,'!').replace(/（/g,' (').replace(/）/g,')').replace(/／/g,'/').replace(/[“”]/g,'"').replace(/([?.!])\1+(?=\s|$)/g,'$1').replace(/[ \t]+/g,' ').trim();
    }
    return input.slice(0,input.indexOf(key)) + value + input.slice(input.indexOf(key)+key.length);
  }
  function localize(node, property, current, write) {
    let state = remembered.get(node);
    const prior = state?.get(property);
    const source = prior && current === prior.shown ? prior.source : current;
    if (!han.test(source) && !punctOnly.test(source.trim())) { state?.delete(property); return; }
    const shown = translate(source);
    if (!state) { state = new Map(); remembered.set(node,state); }
    state.set(property,{source,shown});
    if (shown !== current) write(shown);
  }
  function render(node) {
    if (!node || !node.isConnected) return;
    const el = node.nodeType===3 ? node.parentElement : node;
    if (!el || el.closest(ignore)) return;
    if (node.nodeType===3) { localize(node,'text',node.data,s=>{node.data=s;}); return; }
    if (node.nodeType!==1) return;
    // Options without an explicit value otherwise start submitting translated text.
    if (node.tagName==='OPTION' && !node.hasAttribute('value')) node.value=node.value;
    for (const name of attributes) if(node.hasAttribute(name))localize(node,name,node.getAttribute(name),s=>node.setAttribute(name,s));
    // Skip entire ignored subtrees instead of walking serialized course archives.
    for(let child=node.firstChild;child;child=child.nextSibling)render(child);
  }
  function setLanguage(lang) {
    language = lang === 'en' ? 'en' : 'zh';
    document.documentElement.lang = language === 'en' ? 'en' : 'zh-CN';
    render(document.body); render(document.querySelector('title'));
  }
  function start(lang) {
    setLanguage(lang);
    if(observing)return;
    observing = new MutationObserver(mutations=>{
      for(const m of mutations){
        if(m.type==='childList'){for(const node of m.addedNodes)if(node.nodeType===1||node.nodeType===3)render(node);}
        else if(m.type==='attributes'){
          const el=m.target;if(el.closest(ignore)||!el.hasAttribute(m.attributeName))continue;
          localize(el,m.attributeName,el.getAttribute(m.attributeName),s=>el.setAttribute(m.attributeName,s));
        }else render(m.target);
      }
    });
    observing.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:attributes});
  }
  globalThis.MLIPi18n={register,translate,start,setLanguage,get language(){return language;}};
})();