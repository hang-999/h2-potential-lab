const fs = require('node:fs');
const path = require('node:path');
module.exports = function courseAssets() {
  const folder = path.join(__dirname, 'notebooks');
  const notebooks = Object.fromEntries(fs.readdirSync(folder).filter(f => f.endsWith('.ipynb')).sort().map(f => [f, fs.readFileSync(path.join(folder, f),'utf8')]));
  if (Object.keys(notebooks).length !== 6) throw Error('Expected six course notebooks');
  const rows = fs.readFileSync(path.join(__dirname,'../TEACHING-ML10.md'),'utf8').split(/\r?\n/).filter(line=>/^\| P\d{2} /.test(line)).map(line=>{
    const [heading,kind,original,action,check,refs]=line.slice(1,-1).split(/\s+\|\s+/).map(s=>s.trim());
    const [,number,title]=heading.match(/^P(\d+)\s+(.+)$/);
    const links=[...refs.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m=>[m[1],m[2].replace(/^index\.html#/,'#')]);
    return {page:Number(number),title,kind,original,action,check,links};
  });
  if(rows.length!==50||rows.some((r,i)=>r.page!==i+1||!r.links.length))throw Error('教师逐页讲义不完整');
  return JSON.stringify({slides:rows,notebooks, teacher:fs.readFileSync(path.join(__dirname,'../TEACHER-FOUNDATIONS.md'),'utf8'), license:fs.readFileSync(path.join(__dirname,'LICENSE-MolSSI.txt'),'utf8')}).replace(/</g,'\\u003c');
};
