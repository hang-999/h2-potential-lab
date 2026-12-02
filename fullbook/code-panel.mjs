const escape = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function sourcePanel(id,language,lines,markup,lang){
  const zh=lang==='zh';
  if(language==='Output')
    return '<div class="fb-output fb-prose-output"><p>'+ (zh?'输出':'Output') +'</p><pre tabindex="0"><code>'+markup+'</code></pre></div>';
  const codeId='fb-source-'+id;
  return '<div class="br-codeblock"><div class="br-codelabel"><span class="fb-code-lang">'+escape(language)+'</span>'+
    '<span class="fb-code-lines">'+lines+(zh?' 行':' lines')+'</span><div class="fb-code-actions">'+
    '<button type="button" data-full-copy>'+(zh?'复制代码':'Copy code')+'</button>'+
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
