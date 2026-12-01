import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync} from 'node:fs';
import {renderPaperGroup} from './figure-cards.mjs';
import figures from './figures/credits.json' with {type: 'json'};

const groups = ['fixed', 'local', 'graph', 'typed', 'product', 'universal'];
assert.deepEqual(new Set(figures.map(f => f.group)), new Set(groups));
assert.equal(new Set(figures.map(f => f.id)).size, figures.length);
const directory = new URL('./figures/', import.meta.url);
assert.deepEqual(readdirSync(directory).filter(f => f.endsWith('.png')).sort(), figures.map(f => f.file).sort());
for (const f of figures) {
  assert.equal(f.license, 'CC BY 4.0');
  assert.equal(f.licenseUrl, 'https://creativecommons.org/licenses/by/4.0/');
  for (const prop of ['rights','paper','source']) assert.match(f[prop], /^https:\/\//);
  assert.match(f.copyright, /^© /);
  assert.match(f.sourceSha256, /^[a-f0-9]{64}$/);
  if (f.page) {
    const [l,t,r,b] = f.cropPointsTopLeft;
    assert.equal((r-l)*f.rasterScale, f.width);
    assert.equal((b-t)*f.rasterScale, f.height);
    assert.ok(f.source.endsWith('#page='+f.page));
  } else {
    assert.equal(f.sha256, f.sourceSha256);
    assert.ok(f.originalAsset.endsWith('.png'));
  }
  const image = readFileSync(new URL(f.file, directory));
  assert.equal(image.subarray(0,8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(image.readUInt32BE(16), f.width);
  assert.equal(image.readUInt32BE(20), f.height);
  assert.equal(createHash('sha256').update(image).digest('hex'), f.sha256);
  assert.ok(Math.min(f.width,f.height) > 400);
  for (const lang of ['en','zh']) {
    for (const key of ['heading','alt','question','formula','check','adaptation']) assert.ok(f[lang][key].length > 6);
  }
}
for (const group of groups) {
  for (const lang of ['zh','en']) {
    const html = renderPaperGroup(group,lang);
    const expected = figures.filter(f => f.group === group);
    assert.equal(html.match(/<figure data-paper-id=/g).length, expected.length);
    assert.equal(html.match(/<details class="fb-paper-zoom">/g).length, expected.length);
    assert.equal(html.match(/tabindex="0"/g).length, expected.length);
    assert.equal(html.match(/<img /g).length, expected.length*2);
    assert.ok(!/<img[^>]+src="(?:https?:|\/\/)/i.test(html));
    expected.forEach(f => assert.ok(html.includes('src="fullbook/figures/'+f.file+'"')));
    assert.ok(html.includes(lang==='zh'?'动手核对':'Check the claim'));
  }
}
assert.equal(renderPaperGroup('unrecognized'), '');
assert.match(renderPaperGroup('product'),/3BPA/);
assert.match(renderPaperGroup('graph'),/SchNet/);
console.log('Passed: eight licensed original figures, six groups, PNG hashes and dimensions, bilingual readings, keyboard zoom and offline paths.');

