const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8');
const html=read('page.html'),css=read('ui.css')+read('workbench.css')+read('display.css')+read('course-layout.css');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size,'duplicate IDs break shell controls');
for(const id of ['more-nav','mode-controls','share-experiment','share-dialog','share-pending','share-summary','share-error','load-shared','discard-shared','share-url','copy-share','download-share','share-file','chapter-train-link'])assert(ids.includes(id),'missing '+id);
assert(!/\.mode-controls\s*\{[^}]*position\s*:\s*fixed/.test(css),'chapter mode must occupy normal layout flow');
assert(!/margin-right\s*:\s*286px/.test(css),'removed navigation spacer must not return');
for(const media of ['min-width:1200px','min-width:900px','max-width:899px'])assert(css.includes(media));
assert(/<details id="more-nav"/.test(html)&&/<summary><span id="nav-label">更多<\/span><\/summary>/.test(html));
assert(/id="share-url"[^>]*readonly/.test(html));
const release = 'v' + JSON.parse(read('package.json')).version.replace(/\.0$/,'');
assert(html.includes('METHODS LAB · '+release),'Footer identifies the course release');
const primary=[...html.matchAll(/<a data-primary="([^"]+)" href="([^"]+)" data-en="([^"]+)">([^<]+)<\/a>/g)].map(m=>m.slice(1));
assert.deepEqual(primary,[
 ['quickstart','#/quickstart','Quick start','快速入门'],
 ['book','#/prep','Systematic lectures','系统讲义'],
 ['methods','#/map','Interactive labs','交互实验'],
 ['resources','#/prep?view=resources','Exercises &amp; resources','练习与资源']
]);
assert(html.includes('id="skip-content"') && read('app.js').includes("e.preventDefault();const main=$('main');main.focus"));
assert(!html.includes('href="#/prep?chapter=curriculum"'),'Home links to all 48 contents entries');
assert(!html.includes('small-navigation'),'Keep the same four links and their semantic state at every width');
for(const content of [html,read('prep/interface.mjs'),read('fullbook/view.mjs')]){
  assert(!/href=["'](?:#\/prep\?view=teacher|TEACHING-ML10)|data-teacher|教师逐页指南/i.test(content),'student routes must not render retired teaching materials');
}
const scene=read('scene.js');assert(scene.includes('二维投影：拖动旋转视角'));assert(scene.includes("setEdit(false);const observer=new ResizeObserver"));
// Bundle from source without rewriting tracked artifacts. Catches missing imports,
// duplicate lexical declarations and accidental browser imports of Node modules.
const result=require('esbuild').buildSync({entryPoints:[path.join(__dirname,'app.js')],bundle:true,write:false,format:'iife',platform:'browser',target:['chrome110','edge110'],logLevel:'silent'});
assert(result.outputFiles[0].text.includes('mlip-experiment'));
assert(result.outputFiles[0].text.includes('H2Config'));
console.log('Shell contract passed: unique controls, normal-flow mode switch, responsive menu, accessible share surface, browser source bundle.');

assert.ok(!require('node:fs').readFileSync(require('node:path').join(__dirname,'app.js'),'utf8').includes("$('more-nav').open=matchMedia("),'Outside click and Escape close the menu at all widths');
