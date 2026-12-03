const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, 'reading');
const scripts = html => [...html.matchAll(/<script\b[^>]*\bsrc=['"]([^'"]+)['"][^>]*>/gi)].map(match => match[1]);
const figureCount = html => [...html.matchAll(/<figure\b/gi)].length;
const ids = html => [...html.matchAll(/\bid=['"]([^'"]+)['"]/g)].map(match => match[1]);
const citations = html => [...html.matchAll(/<d-cite\b[^>]*key=['"]([^'"]+)['"]/g)].map(match => match[1]).sort();

function assertResources(html, directory) {
  for (const match of html.matchAll(/<(?:script|img|link)\b[^>]*?\b(?:src|href)=['"]([^'"]+)['"]/gi)) {
    const source = match[1];
    if (/^(?:[a-z]+:|\/\/)/i.test(source)) continue;
    const file = path.resolve(directory, source.split(/[?#]/, 1)[0]);
    assert.ok(fs.existsSync(file), 'Missing article resource ' + source);
  }
}

for (const article of ['gnn']) {
  const directory = path.join(root, article);
  const english = fs.readFileSync(path.join(directory, 'index.html'), 'utf8');
  const chinese = fs.readFileSync(path.join(directory, 'zh.html'), 'utf8');
  assert.match(chinese, /<html lang="zh-CN">/);
  assert.deepEqual(scripts(chinese), scripts(english), 'Both editions use the same runtime scripts');
  assert.deepEqual(ids(chinese), ids(english), 'Article anchors and graph mounts retain their IDs');
  assert.equal(figureCount(chinese), figureCount(english));
  assert.deepEqual(citations(chinese), citations(english), 'Preserve all original citation keys');
  assertResources(english, directory);
  assertResources(chinese, directory);
}

const readingHtml = fs.readFileSync(path.join(__dirname, 'reading.html'), 'utf8');
assert.ok(!readingHtml.includes('reading/pair/'), 'Removed off-topic NLP PAIR article link');
for (const m of readingHtml.matchAll(/<a\b[^>]*href="reading\/gnn\/[^"]+"[^>]*>/gi)) {
  assert.match(m[0], /target="_blank"/, 'External standalone Distill GNN page opens in a new tab');
}
console.log('Reading editions preserve GNN article assets, citation keys, and non-destructive tab links.');
require('./reading-src/test-performance.cjs')();
