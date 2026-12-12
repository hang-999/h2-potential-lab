const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({});
for (const file of ['../i18n.js','static-i18n.js','dynamic-i18n.js','engine.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,file),'utf8'),context,{filename:file});
}
const translate = (source,lang='en')=>context.MLIPi18n.translate(source,lang);
const labels = [
  ['完整训练／验证集的能量 MSE，按真实评估点记录。青色实线表示训练集，橙色虚线表示验证集。','Full training and validation energy MSE at measured steps. Solid teal shows training, dashed orange shows validation.'],
  ['已存对照','Saved fit'],
  ['初始化中 · 本地训练引擎','Initializing the local training engine'],
  ['第 7 轮 · 已处理 16/64 样本','Epoch 7 · processed 16/64 samples'],
  ['8 步/轮 · 共 4,000 步 · 1,153 参数','8 steps/epoch · 4,000 total steps · 1,153 parameters'],
  ['选择层 1 神经元 23','Select layer 1, neuron 23'],
  ['隐藏层 2 激活函数','Hidden layer 2 activation'],
  ['能量残差','Energy residual'],
  ['力残差，模型 Step 192，可移动探针','Force residual, model step 192, movable probe'],
  ['能量参考与预测，模型 Step 0，可移动探针','Energy reference and prediction, model step 0, movable probe'],
  ['样本 13 · 验证 · r=0.568 Å','Sample 13 · validation · r=0.568 Å'],
  ['下一阶段：反向传播','Next: backward pass'],
  ['提交一次参数更新','Commit one update'],
  ['完整训练／验证集的力 MSE，按真实评估点记录。蓝色为训练集，橙色为验证集。','Full training and validation force MSE at actual evaluation steps. Blue: training. Orange: validation.']
];
for (const [source,english] of labels) {
  assert.equal(translate(source),english);
  assert.equal(translate(source,'zh'),source);
}
const validate = vm.runInContext('validateH2Config',context);
for (const [invalid,message] of [
  [{lr:-1},'lr must be a number between 0.0001 and 0.1.'],
  [{epochs:0},'epochs must be an integer between 1 and 2000.'],
  [{optimizer:'nonexistent'},'Invalid option for optimizer.']
]) {
  assert.throws(()=>validate(invalid),error=>translate(error.message)===message);
}
console.log('H₂ bilingual labels, phase changes, physical units and engine errors verified.');
