// Regenerate edited studio equations with the locked authoring dependencies.
const fs=require('node:fs'), path=require('node:path');
const {makeMath}=require('../../reader/markdown.cjs');
const base=path.join(__dirname,'..');
const math=makeMath(path.resolve(process.argv[2]||path.join(__dirname,'node_modules'),'mathjax-full'));
const tex=JSON.parse(fs.readFileSync(path.join(base,'studio-equations.json')));
const entries=Object.fromEntries(Object.entries(tex).map(([id,rows])=>[id,rows.map(([step,source])=>[step,math(source,true)])]));
fs.writeFileSync(path.join(base,'studio-mathml.json'),JSON.stringify(entries)+'\n');
