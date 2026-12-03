const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const html=read('index.html'),scripts=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)];
const main=scripts.at(-1)[2];
assert(main.length>100000 && !main.includes('/*APP*/'),'The browser application must occupy the executable script');
new vm.Script(main);
const embedded=JSON.parse(scripts.find(m=>m[1].includes('embedded-assets'))[2]).h2;
assert.equal(embedded,read('h2/index.html'));
for(const match of embedded.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(match[1]);
assert(!embedded.includes('/*APP*/'),'Literal replacement strings must survive embedding unchanged');
const header=read('page.html').match(/<header class="topbar"[\s\S]+?<\/header>/)[0];
for(const key of ['language-toggle','toggle-theme']){assert(header.indexOf('id="'+key+'"')>header.indexOf('</details>'));assert.equal(header.match(new RegExp('id="'+key+'"','g')).length,1);}
assert(!read('prep/quick-reader.mjs').includes('data-quick-lang='));
assert(!read('fullbook/view.mjs').includes("b('data-lang="));
const {terms}=require('./prep/catalog.mjs');
const lessons=['early','middle','late'].flatMap(s=>require('./prep/'+s+'.mjs').lessons);
const g=require('./prep/glossary.mjs').makeGlossary(lessons,terms).entries,en=require('./prep/glossary-en.json');
assert.equal(Object.keys(en).length,168);for(const [zh,english] of g){const term=zh+'|'+english;assert(en[term]?.length>35 && !/[\u3400-\u9fff]/u.test(en[term]),term);}
const topics=require('./prep/advanced-en.mjs').advancedEn;assert.equal(topics.length,6);for(const t of topics)assert(t.steps.length===3&&t.answer&&t.example);
const review=read('COURSE-REVIEW.html');assert(review.includes('data-edition-lang="en"')&&review.match(/<article>/g).length===48);
console.log('Checked executable site and H₂ scripts, global preference controls, 168 English glossary definitions, six topics and 24 paired course notes.');
