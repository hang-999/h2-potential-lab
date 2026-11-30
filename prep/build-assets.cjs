const fs = require('node:fs');
const path = require('node:path');
module.exports = function courseAssets() {
  const folder = path.join(__dirname, 'notebooks');
  const notebooks = Object.fromEntries(fs.readdirSync(folder).filter(f => f.endsWith('.ipynb')).sort().map(f => [f, fs.readFileSync(path.join(folder, f),'utf8')]));
  if (Object.keys(notebooks).length !== 6) throw Error('Expected six course notebooks');
  return JSON.stringify({notebooks, teacher:fs.readFileSync(path.join(__dirname,'../TEACHER-FOUNDATIONS.md'),'utf8'), license:fs.readFileSync(path.join(__dirname,'LICENSE-MolSSI.txt'),'utf8')}).replace(/</g,'\\u003c');
};
