const fs = require('node:fs');
const path = require('node:path');
const {gzipSync} = require('fflate');

// Inert MIME blocks keep chapter media, downloads and Plotly out of the
// application bundle. Only the requested chapter is inflated by the browser.
module.exports = function embedFullCourse(root) {
  const read = file => fs.readFileSync(path.join(root, file));
  const json = file => JSON.parse(read(file));
  const pack = value => Buffer.from(gzipSync(value, {level: 8, mtime: 0})).toString('base64');
  const block = (id, data) => {
    if (!/^[a-z0-9-]+$/.test(id)) throw Error('Invalid course asset ID: ' + id);
    return '<script type="application/octet-stream" id="fb-' + id + '">' + data + '</script>';
  };
  const strip = html => String(html).replace(/<annotation\b[^>]*>([\s\S]*?)<\/annotation>/gi, ' $1 ')
    .replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const catalog = json('fullbook/catalog.json');
  const rows = [], blocks = [];
  for (const chapter of catalog.chapters) {
    const content = read('fullbook/data/' + chapter.id + '.json');
    blocks.push(block('chapter-' + chapter.id, pack(content)));
    let title = chapter.title.zh;
    for (const c of JSON.parse(content).cells) {
      if (c.kind === 'markdown') {
        const heading = c.html.zh.match(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/i);
        if (heading) title = strip(heading[1]);
      }
      rows.push({id:chapter.id, cell:c.id, title, body:c.kind === 'code' ? c.source : strip(c.html.zh) + '\n' + strip(c.html.en)});
    }
  }
  for (const [i, d] of catalog.downloads.entries()) {
    const file = path.resolve(root,d.path);
    if (!file.startsWith(path.join(root,'fullbook','resources') + path.sep)) throw Error('Unexpected course resource path ' + d.path);
    blocks.push(block('download-' + i,fs.readFileSync(file).toString('base64')));
  }
  blocks.push(block('search', pack(Buffer.from(JSON.stringify(rows)))));
  const plotly = require.resolve('plotly.js-gl3d-dist-min');
  blocks.push(block('plotly', pack(fs.readFileSync(plotly))));
  catalog.plotlyLicense = fs.readFileSync(path.join(path.dirname(plotly),'LICENSE'),'utf8');
  blocks.unshift('<script id="fb-catalog" type="application/json">' + JSON.stringify(catalog).replace(/</g,'\\u003c') + '</script>');
  return blocks.join('\n');
};
