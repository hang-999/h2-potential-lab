import {guides, formulaIndex} from './guide.mjs';
import {renderFullBook, disposeFullBook, openOriginalSearch} from '../fullbook/view.mjs';
import paths from '../fullbook/supplement-paths.json';
import {modelByChapter, retiredBooks} from '../fullbook/model-navigation.mjs';

const order = new Set([...Object.keys(guides),...paths.foundations,...modelByChapter.keys()]);
const titles = {
  '01a':'01a · 对称性与等变性',
  '01b':'01b · 群表示论基础',
  '02a':'02a · 不可约表示类型系统',
  '02b':'02b · 实球谐与方向嵌入',
  '03a':'03a · 张量积与 CG 分解',
  '03b':'03b · e3nn 可学习张量积',
  '04':'04 · 等变非线性与门控',
  '05a':'05a · 原子图与周期边',
  '05b':'05b · 径向基与平滑截断',
  '06a':'06a · 等变点卷积（TFN）',
  '06b':'06b · 手性俄罗斯方块实战',
  '07a':'07a · SchNet 连续滤波',
  '07b':'07b · DimeNet 方向消息',
  '07c':'07c · rMD17 阿司匹林对决',
  '08a':'08a · NequIP 理论剖析',
  '08b':'08b · SimpleNequIP 实现',
  '08c':'08c · NequIP 能量与力训练',
  '09a':'09a · Allegro 严格局域理论',
  '09b':'09b · Allegro 实现与评测',
  '10a':'10a · 原子簇展开（ACE）',
  '10b':'10b · MACE 高体阶理论',
  '12a':'12a · cuEquivariance 基础'
};

export const chapterName = id => {
  return titles[id] ? titles[id].replace(/^[0-9a-z]+\s*·\s*/i, '') : id;
};

const progressKey = 'mlip-reader-v54-progress';
function getRecord() {
  try {
    const p = JSON.parse(localStorage.getItem(progressKey) || '{}');
    return {
      last: order.has(p.last) || retiredBooks.includes(p.last) ? p.last : '',
      done: Array.isArray(p.done) ? p.done.filter(id => order.has(id)) : [],
      positions: Object.fromEntries(Object.entries(p.positions&&typeof p.positions==='object'?p.positions:{}).filter(([id,key])=>order.has(id)&&typeof key==='string'&&key.length<160)),
      historyDone: retiredBooks.filter(id => (Array.isArray(p.historyDone) && p.historyDone.includes(id)) ||
        (Array.isArray(p.done) && p.done.includes(id))),
      collapsed: p.collapsed === true
    };
  } catch {
    return {last: '', done: [], positions:{},historyDone: [], collapsed: false};
  }
}
const progress = getRecord();
export function lastReading() {
  const id = progress.last;
  if (!order.has(id)) return null;
  return {id, position: progress.positions[id]};
}
function save() {
  try { localStorage.setItem(progressKey, JSON.stringify(progress)); } catch {}
}

if (typeof document !== 'undefined') {
  document.addEventListener('keydown', e => {
    const r = document.querySelector('#prep-view:not([hidden]) .br-layout[data-full-book]');
    if (r && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openOriginalSearch();
    }
  });
}

export {disposeFullBook, formulaIndex};

export function renderReader(root, params) {
  return renderFullBook(root, params, {guides, chapterName, progress, save});
}
