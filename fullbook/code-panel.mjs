const escape = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function sourcePanel(id,language,lines,markup,lang){
  const zh=lang==='zh';
  if(language==='Output')
    return '<div class="fb-output fb-prose-output"><p>'+ (zh?'输出':'Output') +'</p><pre tabindex="0"><code>'+markup+'</code></pre></div>';
  const codeId='fb-source-'+id;
  const numbers=zh?'行号':'Line numbers';
  return '<div class="br-codeblock"><div class="br-codelabel"><span class="fb-code-lang">'+escape(language)+'</span>'+
    '<span class="fb-code-lines">'+lines+(zh?' 行':' lines')+'</span><div class="fb-code-actions">'+
    '<button type="button" data-code-lines aria-pressed="false" aria-controls="'+escape(codeId)+'" title="'+numbers+'" aria-label="'+numbers+'">'+
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" width="17" height="17" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5h12M9 12h12M9 19h12M3 4l1-1v5M2 16a1.5 1.5 0 1 1 3 0c0 1-3 3-3 4h3"/></svg></button>'+
    '<button type="button" data-full-copy aria-label="'+(zh?'复制代码':'Copy code')+'">'+(zh?'复制':'Copy')+'</button>'+
    (lines>24?'<button type="button" data-code-toggle aria-expanded="true" aria-controls="'+escape(codeId)+'">'+(zh?'收起':'Collapse')+'</button>':'')+
    '</div></div><pre tabindex="0" id="'+escape(codeId)+'" aria-label="'+escape(language)+(zh?' 源码':' source')+'"><code>'+
    markup+'</code></pre></div>';
}

// Render Markdown examples from the same chapter data used for notebooks.
// Mathematical text and inline code retain their normal paragraph layout.
export function formatProseCode(html,id,compiled,lang){
  if(!compiled?.length)return html;
  let i=0;
  return html.replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi,original=>{
    const entry=compiled[i++];
    return entry?sourcePanel(id+'-snippet-'+i,entry.language,entry.lines,entry.markup,lang):original;
  });
}

export function toggleLineNumbers(button) {
  const pre=button.closest('.br-codeblock').querySelector('pre');
  const on=button.getAttribute('aria-pressed')!=='true';
  button.setAttribute('aria-pressed',String(on));
  // Keep numbers in generated content, separate from code.textContent and the clipboard.
  if(on){
    const count=pre.querySelector('code').textContent.split('\n').length;
    pre.dataset.lineNumbers=Array.from({length:count},(_,i)=>i+1).join('\n');
    pre.style.setProperty('--fb-gutter-ch',String(count).length+'ch');
  }else delete pre.dataset.lineNumbers;
}

// Never round or rewrite saved values. Ignore software versions and variable names.
export function formatOutput(source){
  return escape(source).replace(/(^|[\s=(,\[:])([+\-−]?(?:\d+\.\d*|\.\d+|\d+)(?:[eE][+\-]?\d+)?)(?=$|[\s,)\];])/g,
    '$1<span class="fb-output-value">$2</span>');
}
