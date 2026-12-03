// Exercise both complete lesson text and the shorter text nodes created by formula markup.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const scope = vm.createContext({});
for (const file of ['i18n.js', 'method-i18n.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, file), 'utf8'), scope, {filename: file});
}
const t = scope.MLIPi18n.translate;
const han = /\p{Script=Han}/u;
function check(text) {
  const en = t(text, 'en');
  assert.ok(en.trim(), 'Empty English label for '+text);
  assert.ok(!han.test(en), 'Missing English for '+text+' → '+en);
  assert.equal(t(text,'zh'), text);
}

async function verify() {
  const {lessons, methodCards, resources} = await import('./lessons.js');
  const visit = value => {
    if (typeof value === 'string') { if(han.test(value))check(value); }
    else if (value && typeof value === 'object') Object.values(value).forEach(visit);
  };
  visit([lessons, methodCards, resources]);
  assert.equal(lessons.length,8);
  assert.equal(lessons.reduce((n,c)=>n+c.stages.length,0),34);
  for(const value of [
    '；其余为 0','E教学 = c₀s + c₁(','新 = g(s)','本页 u ⊗',
    '→ 0e ⊕ 1e ⊕ 2e；训练特征类型由配置决定',')；本页低阶实例：s、',
    '第 7 轮实际顺序 · 已处理 8/128','54 个参数块','第1轮第1通道入边聚合','冻结记录只读。第 3 阶段揭示梯度。',
    '标量＋向量 · PaiNN 思想 · 训练实验','张量消息 · NequIP 思想 · 训练实验',
    '高阶关联 · MACE 思想 · 训练实验','正则化矩阵不正定，请增加正则化。',
    '训练集均值基线：0.3238 eV；验证 RMSE 改善 16.4%。',
  ])check(value);
  assert.match(t('第 7 轮实际顺序 · 已处理 8/128','en'),/Epoch 7.*8\/128/);
  assert.match(t('训练集均值基线：0.3238 eV；验证 RMSE 改善 16.4%。','en'),/0\.3238 eV.*16\.4%/);
  const expr='E(RX) = E(X), v′ = Rv, Q′ = RQRᵀ';
  assert.equal(t(expr,'en'),expr);
  console.log('Method-language checks passed for 8 chapters, 34 stages, resources, split equations and dynamic training labels.');
}
verify().catch(e=>{console.error(e);process.exitCode=1;});
