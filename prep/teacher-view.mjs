import {escapeHtml,formatMathText} from './math-format.mjs';
const kinds=['优先校订','原页增补','转为课前阅读','保留现状'];
const practice=n=>n<=13?'h2':n<=20?'symmetry':n<=24?'acsf':n<=28?'soap':n<=33?'moments':n<=39?'messages':n<=41?'vectors':n<=44?'mace':'harmonics';
export function teacherView(el,rows,page,filter=''){
 const target=rows.find(row=>row.page===Number(page));
 if(!kinds.includes(filter))filter='';
 const select='<label>建议类别 <select data-teacher-filter><option value="">全部</option>'+kinds.map(k=>'<option'+(k===filter?' selected':'')+'>'+k+'</option>').join('')+'</select></label>';
 el.innerHTML='<h1>《ML-10》教师逐页建议</h1><p>按课件实际放映顺序，逐页核对原页内容、增补位置与课堂检验。点选课号可直接定位到原课单元。</p><div class="fc-controls">'+select+'<label>跳到页码 <select data-slide></select></label><a href="TEACHING-ML10.html" target="_blank" rel="noopener">打开独立打印页</a></div><p data-count role="status"></p><div data-teacher-rows></div>';
 const rowsEl=el.querySelector('[data-teacher-rows]'),pages=el.querySelector('[data-slide]');
 function render(kind,selected){
  const chosen=rows.filter(row=>!kind||row.kind===kind);
  pages.innerHTML='<option value="">选择页码</option>'+chosen.map(r=>'<option value="'+r.page+'">P'+String(r.page).padStart(2,'0')+' '+escapeHtml(r.title)+'</option>').join('');
  if(chosen.some(r=>r.page===selected))pages.value=selected;
  el.querySelector('[data-count]').textContent='当前显示 '+chosen.length+' / '+rows.length+' 页';
  rowsEl.innerHTML=chosen.map(r=>'<article class="fc-hit" id="teaching-page-'+r.page+'"><h2>P'+String(r.page).padStart(2,'0')+'　'+formatMathText(r.title)+'</h2><p class="fc-note">'+escapeHtml(r.kind)+'</p><dl>'+[['原页已有',r.original],['建议与位置',r.action],['课堂检验',r.check]].map(([k,v])=>'<dt>'+k+'</dt><dd>'+formatMathText(v)+'</dd>').join('')+'</dl><p>'+r.links.map(([name,url])=>'<a href="'+escapeHtml(url)+'"'+(url.startsWith('#')?'':' target="_blank" rel="noopener"')+'>'+escapeHtml(name)+'</a>').join(' · ')+' · <a href="#/'+practice(r.page)+'">相关实验</a></p></article>').join('');
 }
 function syncURL(n,k){const p=new URLSearchParams({view:'teacher'});if(k)p.set('filter',k);if(n)p.set('slide',n);try{history.replaceState(null,'','#/prep?'+p);}catch{}}
 render(filter,target?.page);
 function reveal(n){const a=el.querySelector('#teaching-page-'+Number(n));if(a){a.scrollIntoView({block:'start'});a.setAttribute('tabindex','-1');a.focus({preventScroll:true});}}
 const choose=el.querySelector('[data-teacher-filter]');
 choose.onchange=()=>{render(choose.value,null);syncURL(null,choose.value);};
 pages.onchange=()=>{syncURL(pages.value,choose.value);reveal(pages.value);};
 if(target&&(!filter||filter===target.kind))requestAnimationFrame(()=>{if(el.isConnected)reveal(target.page);});
}
