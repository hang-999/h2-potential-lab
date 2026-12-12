// Editorial front matter for the student edition. Archival JSON, code cells and
// downloads retain their original text and licenses.
const brand='MLIP双语交互课程';
const credits='#/prep?chapter=bibliography', quickstart='#/quickstart';
const archives=['fullbook/resources/molssi-original-c7b8e1be.zip','fullbook/resources/molssi-zh-cpu.zip'];
const link=(url,text)=>'<a href="'+url+'">'+text+'</a>';
const upstream=/(?:molssi-ai\.(?:github\.io)\/e3nn-course|(?:github\.com|githubusercontent\.com|mybinder\.org|colab\.research\.google\.com)[^"' ]*molssi-ai(?:%2f|\/)e3nn-course|doi\.org\/10\.34974\/bdkq-0j86|fullbook\/resources\/molssi-(?:original|zh-))/i;
const pair=(zh,en)=>({zh,en});
const {getChapter}=require('./course-map.cjs');
const route=(...ids)=>ids.map(id=>link('#/prep?chapter='+id,getChapter(id).number)).join(' → ');
const macePath=route('02a','02b','03a','03b','04','06a','10a','10b');
const potentialPath=route('05a','05b','06a','08a','08b','08c','09a','09b','10a','10b');
const theoryPath=route('01a','01b','02a','03a','08a','09a','10a','10b');
const front={
  'intro-2':pair(
    '<h2>教学理念</h2><p><strong>先讲原理。</strong>从一个具体的物理问题出发，说明模型如何表示几何信息，再推导需要实现的运算。</p><p><strong>边推导边实现。</strong>每段代码对应一个计算步骤。观察输入、输出和中间张量的形状，可以定位索引或归一化上的错误。</p><p><strong>用数值检验推导。</strong>配套归档的 <code>course_utils/equivariance.py</code> 比较先变换再计算与先计算再变换的结果。残差取决于数据类型与算子。数值测试能暴露错误，数学证明仍需依靠推导。</p><p><strong>读图。</strong>结合球谐曲面、原子图、张量积路径和训练曲线理解结果。部分三维图可以旋转。</p><p><strong>分段阅读。</strong>较长的主题拆成带 a、b、c 后缀的 Notebook，每一册聚焦一个问题。</p>',
    '<h2>The teaching philosophy</h2><p><strong>Theory first.</strong>Start with a physical question, identify the geometric information a model needs and derive the operations that encode it.</p><p><strong>Pair derivations with code.</strong>Each block implements one step. Inspect the shapes of inputs, outputs and intermediate tensors to locate indexing or normalization errors.</p><p><strong>Test the derivation.</strong>The helper in <code>course_utils/equivariance.py</code> compares transforming before evaluation with transforming the result. Residuals depend on the operator and numerical precision. Tests can reveal mistakes. A proof requires a derivation.</p><p><strong>Read the figures.</strong>Relate the equations to spherical harmonics, atomic graphs, tensor product paths and training curves. Several 3D plots can be rotated.</p><p><strong>Read in stages.</strong>Longer topics are divided into notebooks with suffixes a, b and c, each centered on a specific question.</p>'),
  'how-to-use-4':pair(
    '<h3>交互式图形</h3><p>球谐曲面和原子图中的部分三维图用 Plotly 绘制。拖动可旋转视角，缩放可检查局部结构。改变视角只影响观察方向，数值结果保持不变。由 Matplotlib 保存的静态图适合打印和对照曲线。</p>',
    '<h3>Interactive figures</h3><p>Some spherical harmonics and atomic graphs use interactive Plotly scenes. Drag to rotate the view or zoom to inspect a local feature. Moving the camera leaves the computed values unchanged. Static Matplotlib figures are useful for printing and comparing curves.</p>'),
  '13b41ea2':pair(
    '<p>硬截断高斯项使势能跳变，其负导数在分布意义下含有狄拉克 δ 项。程序打印的是两侧常规导数对应的力之差，无法据此读出 δ 项。裸贝塞尔项在边界趋零，但斜率仍有跃变，因而力不连续。乘上本例的平滑包络后，边贡献及其一阶导数均趋零。</p><p>前两种截断都可能导致数值积分中的能量漂移。一次穿越造成的误差与运动方向和积分步长等因素有关，符号并不固定。</p>',
    '<p>The hard-cutoff Gaussian gives a jump in energy. Its negative derivative contains a Dirac delta in the distributional sense. The printed force jump compares the ordinary one-sided derivatives and cannot measure that delta term. The bare Bessel term vanishes at the boundary but retains a slope discontinuity, so the force jumps. With the smooth envelope used here, both the edge contribution and its first derivative approach zero.</p><p>The first two cutoffs can introduce energy drift in numerical integration. The sign of the error at a crossing depends on factors such as the direction of motion and the integration step.</p>'),
  '001e6460':pair(
    '<p>只读出偶标量时，镜像构型的输出在数学上相同。上面的未训练网络在存档运行中得到的最大差为 0，本地复算得到 1.7 × 10<sup>−18</sup>。两者在浮点舍入误差内相符。训练会改变权重，镜像不变性仍由输出类型约束。</p>',
    '<p>With only even scalar outputs, mirror images give equal predictions in exact arithmetic. Before training, the largest difference was zero in the archived run and 1.7 × 10<sup>−18</sup> in the local run. These agree within floating-point roundoff. Training changes the weights while the output type still enforces reflection invariance.</p>'),
  'intro-1': pair(
    '<h1>'+brand+'</h1><p>给同一组原子坐标做刚体旋转，标量能量应保持，力和向量特征则随之旋转。课程从这个可计算的要求出发，依次建立原子图、等变算子和图神经网络，并用数据检验拟合质量。</p>',
    '<h1>MLIP Bilingual Interactive Course</h1><p>Rotate a set of atomic coordinates. The scalar energy should stay fixed, while forces and vector features should rotate with the atoms. Starting with this test, the course develops atomic graphs, equivariant operators and graph networks, then evaluates their predictions against data.</p>'),
  'how-to-use-6':pair(
    '<h2>建议学习路径</h2><p><strong>首次学习。</strong>从'+link('#/prep?chapter=ml-1','机器学习基础')+'开始，沿'+link('#/prep','全书目录')+'逐章读到 IV 篇。高性能算子见 '+route('12a')+'。每本配套教材的 Notebook 可预留 15–30 分钟阅读，另安排练习时间。</p>'+
    '<p><strong>推导 MACE 的高阶关联。</strong>从表示类型、球谐和张量积出发，经过门控与卷积，最后从 ACE 密度乘积推到多体消息。</p><p>'+macePath+'</p>'+
    '<p><strong>从原子图走到等变势。</strong>比较 NequIP 的节点消息、Allegro 的局域边和 MACE 的高阶特征。沿途可以在 NequIP 训练章核对能量和力。</p><p>'+potentialPath+'</p>'+
    '<p><strong>侧重理论。</strong>由对称性进入表示和耦合，再比较不同模型的构造。</p><p>'+theoryPath+'</p>',
    '<h2>Suggested learning paths</h2><p><strong>First pass.</strong>Begin with the '+link('#/prep?chapter=ml-1','machine learning foundations')+' and follow the '+link('#/prep','full contents')+' through Part IV. For high-performance operators, see '+route('12a')+'. Allow 15–30 minutes of reading per companion notebook, plus time for exercises.</p>'+
    '<p><strong>Derive higher-order correlations in MACE.</strong>Start with representations, spherical harmonics and tensor products. Follow gates and convolutions to see how products of ACE densities become many-body messages.</p><p>'+macePath+'</p>'+
    '<p><strong>From atomic graphs to equivariant potentials.</strong>Compare node messages in NequIP, local edges in Allegro and higher-order features in MACE. Check energy and forces in the NequIP training chapter.</p><p>'+potentialPath+'</p>'+
    '<p><strong>Theory path.</strong>Follow symmetry through representations and coupling, then compare model constructions.</p><p>'+theoryPath+'</p>'),
  '2ff5398c':pair(
    '<aside class="full-note"><p><strong>运行条件。</strong>普通浏览器即可阅读和查看保存的输出。重新运行本章的 CUDA 算例需要兼容的 NVIDIA GPU。原课程规划的后续性能比较未收入本版。</p></aside>',
    '<aside class="full-note"><p><strong>Hardware.</strong>Use a regular browser to read this lesson and its saved outputs. Rerunning the CUDA examples requires a compatible NVIDIA GPU. The planned follow-up benchmark lies outside this edition.</p></aside>'),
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
  // Keep the two recorded runs immutable. Distinguish analytical identities,
  // measured errors and constants copied from an earlier benchmark.
  if(cell==='bd1d147f'){
    const comparison=zh?
      '<ul><li><strong>验证集力误差的排序随数据改变。</strong>在 LJ 氩示例中，SchNet 与 SimpleDimeNet 的力 MAE 分别为 0.678 和 3.463 meV/Å。在 rMD17 阿司匹林子集上，两者的存档读数分别为 129.51 和 97.77 meV/Å。以 SchNet 为基准，SimpleDimeNet 的力 MAE 降低了约 24.5%，即 (129.51 − 97.77) / 129.51。</li></ul><aside class="full-note"><p>本地复算的两项读数为 130.12 和 97.47 meV/Å，降幅约 25.1%。两次实验使用相同的课堂划分。改变训练设置或样本后，误差与排序都可能变化。</p></aside>':
      '<ul><li><strong>The force MAE ranking changes with the dataset.</strong>On LJ argon, SchNet and SimpleDimeNet gave 0.678 and 3.463 meV/Å, respectively. On the rMD17 aspirin subset, the archived run gave 129.51 and 97.77 meV/Å. Relative to SchNet, the reduction in force MAE is (129.51 − 97.77) / 129.51, about 24.5%.</li></ul><aside class="full-note"><p>The local run gave 130.12 and 97.47 meV/Å, a reduction of about 25.1%. Both runs use the same classroom split. Different training settings or samples may change both the errors and their ranking.</p></aside>';
    html=html.replace(/<ul>[\s\S]*?<\/aside>/,comparison)
      .replace('消融实验确证了键角信息的决定性作用','消融实验检验角度信息的作用')
      .replace('这证明性能优势确实源自被消融去掉的高阶角度基函数','这一结果支持以下解释，完整模型能利用被移除的角度基函数');
  }
  if(cell==='1d2a27a4'){
    const note=zh?
      '上表中 SchNet 和 SimpleDimeNet 的前两行是写在代码里的历史基准，力 MAE 分别为 128.61 和 97.20 meV/Å。只有第三行来自本章的 SimpleNequIP 模型。切换运行记录时，前两行保持不变。要比较同一次实验中的消融结果，请查阅 '+route('07c')+' 的验证表。':
      'The first two rows of the table are historical baselines stored as constants in the code. SchNet and SimpleDimeNet have force MAEs of 128.61 and 97.20 meV/Å. Only the third row evaluates this chapter’s SimpleNequIP model. Changing the displayed run leaves the baselines fixed. For a comparison within one run, see the validation table in '+route('07c')+'.';
    html=html.replace('</h3>','</h3><aside class="full-note"><p>'+note+'</p></aside>')
      .replace(/每轮训练耗时约[\s\S]*?单轮吞吐最慢的模型。/,'SimpleNequIP 存档运行每轮用时 0.81 秒，本地 CPU 复算每轮用时 9.61 秒。表中 SchNet 的历史计时为每轮 0.09 秒。硬件与运行环境会影响计时，比较计算效率时应控制这些条件。')
      .replace(/At <span class="book-inline-math">[\s\S]*?0\.9 s\/epoch[\s\S]*?slowest\s+model in the table\./,'SimpleNequIP took 0.81 s per epoch in the archived run and 9.61 s in the local CPU run. The historical SchNet timing was 0.09 s per epoch. Compare efficiency on the same hardware and software stack.');
  }
  if(cell==='d5c6f423'&&!zh)html=html
    .replace(/<li><p><strong>[\s\S]*?, by design\.<\/strong>/,'<li><p><strong>Reversing the edge can change its energy.</strong>')
    .replace(/The two terms are\s+computed independently and only their sum is physically meaningful\./,'The two values may coincide in a symmetric environment. The observables of interest are the total energy and its negative coordinate gradient.')
    .replace(/everything depends only on atoms\s+within/,'each directed edge term depends only on atoms in');
  if(cell==='a989f75b'){
    // The implemented shift is per atom (5d57bf19). Keep the same equation
    // anchor, update the visible MathML together with its TeX annotation.
    const note=zh?
      '代码先给每个原子的能量加一次偏移，再对构型求和。含 N 个原子时，总偏移为 Nμ。因此下面的双原子测试从总能量中扣除 2μ。':
      'The code adds the shift once per atom before summing the structure. For N atoms the total shift is Nμ. This is why the dimer test below subtracts 2μ from the total energy.';
    html=html.replace(/<div data-equation="7"[\s\S]*?<\/div>/,eq=>eq
      .replace('</munderover><mi>&#x3C3;','</munderover><mo>(</mo><mi>&#x3C3;')
      .replace('<mi>&#x3BC;</mi></mrow><annotation','<mi>&#x3BC;</mi><mo>)</mo></mrow><annotation')
      .replace('\\sum_i^N \\sigma E_i + \\mu','\\sum_i^N (\\sigma E_i + \\mu)')+'<aside class="full-note"><p>'+note+'</p></aside>');
  }
  if(cell==='62d813de')html=html.replace('edge featyres','edge features');
  if(cell==='56772452')html=html.replace('denisty trick','density trick');
  if(cell==='03c0e590')html=html.replace('为什么绝不将绝对坐标直接输入网络','本章为何使用相对坐标');
  if(id==='05a') {
    html=html.replace('贯穿全课程的','本章采用的').replace('全课程统一约定','本章索引约定')
      .replace('The course-wide <strong>edge convention','This chapter’s <strong>edge convention')
      .replace('Convention (course-wide):','Index order in this chapter:')
      .replace('绝不直接将原子的绝对坐标输入网络','通常使用相对坐标表示局域环境');
    if(cell==='cbecfe70'){
      const primer=route('ml-3');
      html=html.replace(/为了保证全课程代码与公式的一致性[^。]+。/,'与序篇 '+primer+' 的发送者在前约定对照，重排这两行索引后再读取坐标。本章的几何向量从接收者指向发送者，与消息流向相反。')
        .replace(/This sign\/order convention[^.]+\.md<\/code>\)\./,'Compare the sender-first layout in '+primer+'. Swap the two index rows before gathering coordinates. Here the geometric vector points from receiver to sender, opposite to the message flow.');
    }
  }
  if(cell==='8a20d43a')html=html.replace('本课程统一约定','本章约定').replace('我们在全课程中始终沿用本课程的边方向约定。','本章沿用 II.1 的边方向约定。')
    .replace('Our course convention','This chapter’s convention').replace('We use the course convention throughout.','We follow the convention in II.1 throughout this chapter.');
  if(cell==='c66d631f')html=html.replace('与全课程符号约定一致','沿用 II.1 的符号约定');
  if(cell==='style-guide-4')html=html.replace('在整个课程中保持一致使用','配套 Notebook 的约定').replace('used consistently across the whole course','conventions in the companion notebooks');
  if(cell==='curriculum-3')html=html.replace('在III至V部分的每个模型中，几何形状和记账方式都是相互依赖的，因此卷积运算是课程其余部分的基础。','从邻居索引和相对坐标开始，建立 III、IV 篇模型共用的图表示，再将径向函数与方向信息组合成卷积。')
    .replace(/The geometry and bookkeeping every model[\s\S]*?variations on\./,'From neighbor indices and relative coordinates, construct the graphs used in Parts III and IV. Combine radial filters and directions in a convolution.')
    .replace('the course-wide edge convention','the edge convention in II.1')
    .replace('and why absolute positions never enter a network','and how relative coordinates eliminate dependence on the coordinate origin');
  if(cell==='setup-3')html=html.replace('MD积分器（课程11）','分子动力学积分器').replace('MD integrators (Lesson 11)','MD integrators');
  if(cell==='curriculum-5')html=html.replace('export the checkpoint Lesson 11 drives MD with','export the trained weights for later molecular dynamics simulations');
  if(cell==='curriculum-7')html=html
    .replace(/<em>[^<]*<\/em>/,zh?'<em>可在网页中阅读保存结果。复算本章 CUDA 示例需要兼容的 NVIDIA GPU。</em>':'<em>Read the saved outputs in the browser. Repeating the CUDA examples requires a compatible NVIDIA GPU.</em>')
    .replace('Why equivariant tensor products are <strong>memory-bound</strong> rather than compute-bound, and limited by kernel-launch overhead at small system sizes','When memory traffic can limit tensor products and why kernel-launch overhead matters for small systems')
    .replace(/<td>Measured <strong>2\.5-4×[\s\S]*?<\/td>/,'<td>The source roadmap compares speedups of 2.5–4× for convolution, up to 120× for a contraction and around 2× for the full model. One fused example runs at just 0.08× the baseline speed. These figures describe benchmark cases outside this edition.</td>');
  if(cell==='further-reading-4')html=html.replace('<td>10b, 10c</td>','<td>10b</td>').replaceAll('<td>10c</td>','<td>10b · '+(zh?'延伸阅读':'Further reading')+'</td>').replace('<td>11</td>','<td>'+(zh?'分子动力学拓展':'Molecular dynamics extension')+'</td>');
  if(cell==='42ecfbb9')html=html.replace('供第 08c 课训练及第 11 课运行分子动力学模拟时直接调用','供第 08c 课训练和后续模拟调用').replace('Lesson 08c trains and Lesson 11 deploys','Lesson 08c uses for training');
  if(cell==='e37c519e')html=html
    .replace(/<p>[^<]+(?=<a href="#\/prep\?chapter=08c")/,zh?'<p>后续计算可以直接复用上面的类定义。':'<p>We can reuse the classes defined above. ')
    .replace('，而第 11 课 <small>(上游规划)</small>将加载训练好的模型来驱动分子动力学模拟。','。训练好的模型还可用于分子动力学模拟。')
    .replace(' and Lesson 11 <small>(planned upstream)</small> drives',' and we can then run');
  if(cell==='0ab1b7e2')html=html.replace('供第 11 课加载并运行分子动力学模拟','供后续分子动力学模拟加载').replace(/for Lesson 11 to enable running\s+a molecular dynamics simulation with it/,'for later molecular dynamics simulations');
  if(cell==='48da5a54')html=html.replace('导出模型供第 11 课与第 13a 课使用','导出氩和阿司匹林模型').replace('在第 11 课中，我们将把训练好的','在后续模拟中，可将训练好的').replace('我们为第 11 课导出','我们导出')
    .replace('供第 13a 课 <small>(上游规划)</small>进一步拆解剖析','以便进一步分析')
    .replace('Exporting the models for Lessons 11 and 13a','Exporting the argon and aspirin models').replace('In Lesson 11, we wrap','For a molecular dynamics run, we can wrap').replace('model for Lesson 11 because it compares the learned','model to compare the learned')
    .replace(', which Lesson 13a <small>(planned upstream)</small> opens up to',', so we can later');
  if(cell==='77826f46')html=html.replace('in Lessons 12a and 12b','in Lesson 12a');
  if(cell==='6b906ba0')html=html.replace('原课规划的12b 性能比较 <small>(上游规划)</small>将讨论卷积、对称收缩及整模型的加速与退化情形。','进行计时对照时，应分开测量卷积、对称收缩与整模型推理。融合后也可能变慢。');
  if(id==='12a'&&!zh)html=html
    .replace(/<li>Equivariant tensor products are not <strong>compute-bound[\s\S]*?<\/li>/,'<li>Low-degree tensor products evaluated path by path can be limited by <strong>memory bandwidth</strong>. For small systems, <strong>kernel-launch overhead</strong> can dominate.</li>')
    .replace(/It then compiles the\s+whole descriptor object into <strong>one fused CUDA kernel<\/strong>\./,'This lets a backend fuse compatible paths. The number of launches depends on the backend and the operation.')
    .replace('what\na kernel is about to be computed','which operations the descriptor specifies')
    .replace(/Lesson 12b measures\s+both regimes\./,'To compare these regimes, time both a small and a large system on the same device.')
    .replace(/This growth in the number\s+of terms is precisely why Lesson 10c[\s\S]*?which we will see in Lesson 12b\./,'As the number of terms grows, an implementation may iterate tensor products or fuse these rows. Whether fusion saves time depends on the device and the workload.')
    .replace(/Verifying it is not optional, and\s+Lesson 12b[^<]+/,'After a swap, compare numerical outputs and equivariance errors at the same precision.')
    .replace(/<p><strong>Next<\/strong>: Lesson 12b[\s\S]*?<\/p>/,'<p>For a timing study, measure convolution, symmetric contraction and end-to-end inference separately. Fusion can also slow down a workload.</p>')
    .replace(/In\s+Lesson 12b, we show that a fused kernel version of this operation can help\s+improve the performance\./,'A fused kernel can save some of the work of launching these separate operations.')
    .replace(/Check your prediction against\s+the timings in Lesson 12b\./,'Compare that estimate with the launch count in a local GPU profile.')
    .replace(/The fused kernel descriptor\s+issues one kernel launch\. That ratio explains why the speedup in Lesson 12b is[\s\S]*?sufficiently busy\./,'When these paths share one fused launch, the saving in launch overhead can be most visible on small systems. With larger tensors, memory traffic and arithmetic can dominate. A descriptor alone does not determine the hardware launch count.');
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
