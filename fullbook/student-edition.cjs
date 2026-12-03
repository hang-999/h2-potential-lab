// Editorial front matter for the student edition. Archival JSON, code cells and
// downloads retain their original text and licenses.
const brand='MLIP双语交互课程';
const credits='#/prep?chapter=bibliography', quickstart='#/quickstart';
const archives=['fullbook/resources/molssi-original-c7b8e1be.zip','fullbook/resources/molssi-zh-cpu.zip'];
const link=(url,text)=>'<a href="'+url+'">'+text+'</a>';
const upstream=/(?:molssi-ai\.(?:github\.io)\/e3nn-course|(?:github\.com|githubusercontent\.com|mybinder\.org|colab\.research\.google\.com)[^"' ]*molssi-ai(?:%2f|\/)e3nn-course|doi\.org\/10\.34974\/bdkq-0j86|fullbook\/resources\/molssi-(?:original|zh-))/i;
const pair=(zh,en)=>({zh,en});
const front={
  'intro-1': pair(
    '<h1>'+brand+'</h1><p>给同一组原子坐标做刚体旋转，标量能量应保持，力和向量特征则随之旋转。课程从这个可计算的要求出发，依次建立原子图、等变算子和图神经网络，并用数据检验拟合质量。</p>',
    '<h1>'+brand+'</h1><p>Rotate a set of atomic coordinates. The scalar energy should stay fixed, while forces and vector features should rotate with the atoms. Starting with this test, the course develops atomic graphs, equivariant operators and graph networks, then evaluates their predictions against data.</p>'),
  'intro-5': pair('<h2>从这里开始</h2><p>'+link(quickstart,'快速入门')+'联系所需数学与模型。熟悉张量和群作用的读者可直接打开'+link('#/prep?chapter=01a','对称性与等变性')+'，运行实验前可查阅'+link('#/prep?chapter=setup','环境配置')+'。</p>',
    '<h2>Start here</h2><p>Use the '+link(quickstart,'quick start')+' to connect mathematical preliminaries to the models. If you already work with tensors and group actions, start with '+link('#/prep?chapter=01a','symmetry and equivariance')+'. For local experiments, see '+link('#/prep?chapter=setup','environment setup')+'.</p>'),
  'curriculum-1':pair('<h1>22 课学习纲要</h1><p>本纲要列出从对称性到高性能算子的 22 课。理论、实现与训练分课衔接；机器学习基础与其他模型的独立章节见'+link('#/prep','系统讲义完整目录')+'。</p>',
    '<h1>Outline of the 22 notebook lessons</h1><p>These lessons progress from symmetry to high-performance operators through theory, implementation and training. The '+link('#/prep','full lecture contents')+' also includes the machine-learning foundations and additional model chapters.</p>'),
  'intro-6':pair('<h2>资料与署名</h2><p>教材、归档版本、作者及许可见'+link(credits,'文献与说明')+'。</p>',
    '<h2>Sources and attribution</h2><p>'+link(credits,'References and credits')+' identifies the course materials, versions, authors and licenses.</p>'),
  'how-to-use-3':pair('<h3>阅读器工具</h3><p>顶部可切换中英文或检索章节、公式和代码。容纳多组结果的章节可选择保存输出或本地复算。点小节标题旁的链接可分享当前段落，代码框提供复制按钮。</p>',
    '<h3>Reader controls</h3><p>Use the toolbar to switch language or search chapters, equations and code. Where two sets of results are available, select the saved run or the local recomputation. Use the link beside a heading to share the section, and Copy in a code panel to reuse its source.</p>'),
  'how-to-use-8':pair('<h3>核对运行结果</h3><p>打开同一构型，保留输入、数据类型和归一化，再按单元顺序复算。对照中间张量的形状和数值，最后比较输出。能量使用 eV，力使用 eV/Å 的算例在图上分别标注单位。</p>',
    '<h3>Checking stored results</h3><p>Reuse the same inputs, precision and normalization, then execute the notebook in order. Compare intermediate tensor shapes and values before comparing the final result. Energy and force plots label the units used in each experiment.</p>'),
  'how-to-use-9':pair('<h2>如何复核课文</h2><p>记录章节号、公式号、输入和观察值。可修改 Notebook 逐项复算，并在'+link(credits,'文献与说明')+'查找数据和版本。</p>',
    '<h2>Checking a lesson</h2><p>Record the chapter, equation, inputs and observed values. Use the editable notebook to repeat the calculation. '+link(credits,'References and credits')+' lists the provenance and versions.</p>'),
  'setup-1':pair('<h1>环境配置</h1><p>网页保存了课内数值输出、曲线和图形。双击离线入口即可阅读。修改网络、数据或数值精度后需要重新运行 Python 时，再配置 Notebook 环境。</p>',
    '<h1>Environment setup</h1><p>The web edition includes stored outputs, curves and figures. Open the offline entry point to read. Set up a Python kernel when you want to change a model, dataset or precision and repeat its calculation.</p>'),
  'setup-2':pair('<h2>本地运行</h2><p>解压课程目录并双击 <code>index.html</code> 即可阅读。运行 19 个模型的手算 Notebook 需要 Python 3 和 Jupyter。运行含 PyTorch、e3nn 或专用 GPU 算子的例子，请从'+link(credits,'文献与说明')+'下载匹配环境的归档，在解压目录中按随包配置安装依赖。</p><h3>验证环境</h3><p>在所选 Jupyter 内核中检查下面的表示维数。四个偶标量和两个极向量应占十个分量。</p><pre><code>from e3nn import o3\nassert o3.Irreps("4x0e + 2x1o").dim == 10</code></pre>',
    '<h2>Local execution</h2><p>Extract the course folder and open <code>index.html</code> to read offline. The 19 worked model notebooks use Python 3 and Jupyter. For notebooks using PyTorch, e3nn or specialized GPU operators, obtain the matching archive in '+link(credits,'References and credits')+' and follow its environment specification from the extracted directory.</p><h3>Verify the environment</h3><p>Run the following in your selected Jupyter kernel. Four even scalars and two polar vectors occupy ten components.</p><pre><code>from e3nn import o3\nassert o3.Irreps("4x0e + 2x1o").dim == 10</code></pre>'),
  'setup-4':pair('<h2>重新构建离线课程</h2><p>解压本站源码包，在含有 <code>package.json</code> 的目录运行以下命令，再打开生成的 <code>index.html</code>。</p><pre><code>npm ci\nnpm run build</code></pre>',
    '<h2>Rebuild the offline course</h2><p>Extract the source package. From the directory containing <code>package.json</code>, run the following and open the generated <code>index.html</code>.</p><pre><code>npm ci\nnpm run build</code></pre>'),
  'style-guide-1':pair('<h1>写作规范</h1><p>本页汇集教材单元的结构、数学约定和数值校验方法。读者可用这些约定记录自己的复算结果。</p>',
    '<h1>Authoring conventions</h1><p>This page collects the structure, notation and numerical checks used in a lesson. Use these conventions when documenting your own results.</p>'),
};
function studentHtml(id,cell,lang,html){
  if(!html)return html;
  if(front[cell])return front[cell][lang];
  const zh=lang==='zh';
  if(id==='bibliography')html=html.replace(/<h1>[^<]+<\/h1>\s*<p>[\s\S]*?<\/p>/,'<h1>'+(zh?'文献与说明':'References and credits')+'</h1><p>'+(zh?'下列文献支持各章所用的群表示、图网络与原子间势模型。':'The references below cover group representations, graph networks and interatomic potentials used in the chapters.')+'</p>');
  html=html.replace(/<(code|math|pre)\b[^>]*>[\s\S]*?<\/\1>|<[^>]+>|[^<]+/gi,part=>{
    if(part.startsWith('<'))return part;
    return part.replace(/MolSSI\s+(?=\d{2}[a-c]?\b)/g,zh?'课内 ':'Chapter ')
      .replaceAll('原课的许可','资料的许可').replaceAll('英文原课','英文存档').replaceAll('原课','配套教材')
      .replaceAll('上游 GPU 环境','GPU 存档环境').replaceAll('上游在课程环境下给出的参考时间','记录运行环境下的参考时间').replaceAll('上游计划中的课程条目','未收录的规划条目').replaceAll('上游规划','本版未收录').replaceAll('上游英文原例','英文存档的算例').replaceAll('planned upstream','outside this edition');
  });
  return html.replace(/<a\b([^>]+)>([\s\S]*?)<\/a>/gi,(all,attrs)=>{
    const href=attrs.match(/\bhref="([^"]+)"/i)?.[1]||'';
    return upstream.test(href)?link(credits,zh?'文献与说明':'References and credits'):all;
  });
}
module.exports={brand,credits,archives,studentHtml};
