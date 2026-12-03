(() => {
const api=globalThis.MLIPi18n, lang=document.getElementById('h2-language'),theme=document.getElementById('h2-theme');
const read=(k,f)=>{try{return localStorage.getItem(k)||f;}catch{return f;}};
const save=(k,v)=>{try{localStorage.setItem(k,v);}catch{}};
function appearance(l,t){const dark=t==='dark';
document.documentElement.dataset.theme=dark?'dark':'light';document.documentElement.style.colorScheme=dark?'dark':'light';
lang.textContent=l==='en'?'中文':'English';lang.lang=l==='en'?'zh-CN':'en';
theme.textContent=dark?'☀':'☾';theme.setAttribute('aria-label',l==='en'?(dark?'Light theme':'Dark theme'):(dark?'切换浅色主题':'切换深色主题'));theme.setAttribute('aria-pressed',String(dark));}
const initial=read('molssi-full-language','zh'),initialTheme=read('mlip-theme','light');api.start(initial);appearance(initial,initialTheme);
lang.onclick=()=>{const v=api.language==='zh'?'en':'zh';save('molssi-full-language',v);api.setLanguage(v);appearance(v,document.documentElement.dataset.theme);};
theme.onclick=()=>{const v=document.documentElement.dataset.theme==='dark'?'light':'dark';save('mlip-theme',v);appearance(api.language,v);};
window.addEventListener('message',e=>{if(e.source!==parent)return;if(e.data?.type==='mlip-language'&&['zh','en'].includes(e.data.lang)){api.setLanguage(e.data.lang);appearance(e.data.lang,document.documentElement.dataset.theme);}else if(e.data?.type==='mlip-theme')appearance(api.language,e.data.theme);});
})();