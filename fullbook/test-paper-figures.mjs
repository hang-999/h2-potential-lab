import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync} from 'node:fs';
import {renderPaperFigure} from './figure-cards.mjs';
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
for (const f of figures) {
  for (const lang of ['zh','en']) {
    const html = renderPaperFigure(f.id,lang);
    assert.equal(html.match(/<figure data-paper-id=/g).length, 1);
    assert.equal(html.match(/class="fb-paper-heading"/g)?.length,1);
    assert.doesNotMatch(html,/<h[1-4]\b/);
    assert.equal(html.match(/<details class="fb-paper-zoom">/g).length, 1);
    assert.equal(html.match(/tabindex="0"/g).length, 1);
    assert.equal(html.match(/<img /g).length, 2);
    assert.ok(!/<img[^>]+src="(?:https?:|\/\/)/i.test(html));
    assert.ok(html.includes('src="fullbook/figures/'+f.file+'"'));
    assert.ok(html.includes(lang==='zh'?'动手核对':'Check the claim'));
  }
}
assert.equal(renderPaperFigure('unrecognized'), '');
assert.match(renderPaperFigure('multi-ace-fig1'),/3BPA/);
assert.match(renderPaperFigure('m3gnet-fig1'),/SchNet/);
console.log('Eight individually selected licensed figures, PNG hashes, bilingual readings, keyboard zoom and offline paths passed.');

