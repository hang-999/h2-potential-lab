// Source anchors point into the original course so each suggested bridge is inspectable offline.
const fs = require('node:fs');
const path = require('node:path');
const {getChapter} = require('../fullbook/course-map.cjs');

// Course, original example, first discontinuity, calculation to expose, transfer check.
const rows = [
  ['ml-1','从构型到监督样本','07c','ff629a67','从一张 OHH 标签表走到轨迹划分时，读者容易把一个力分量当成一份独立样本。','列出两个相邻帧及其旋转副本的构型号和组号，再追踪每帧三个原子的九个力分量；刚体旋转只改变分量的表示，各副本仍须进入原构型所在的划分。','给所有构型能量加 5 eV。该帧能量应从 0.08 变为 5.08 eV，总力仍为零，划分仍随组号。'],
  ['ml-2','多层感知机','07a','6d81393e','同一段程序给出力和参数梯度，尚缺一次可独立核对的中间激活输出。','先算短键的隐藏值 (0.313262, 1.313262)，再算构型能量 0.09609161 eV。用两次独立扰动分别移动键长和读出权重。','固定坐标，只做一次参数更新。学习率 0.1 时 w 由 0.2 降到约 0.19922687，几何参考标签保持原值。'],
  ['ml-3','从坐标到图','05a','cbecfe70','边表一转换成整数数组，发送者、接收者和位移的正方向就容易混淆。','选边 1→0，逐行核对索引、约定的位移及距离。对照反向边，验证两个距离相等、位移相反。','增大截断使 H–H 的 1.44222 Å 落在球内。原四条有向边应增至六条，再解释周期镜像标识何时必须保留。'],
  ['ml-4','一轮消息传递','07a','a03e4775','总能求和掩盖了就地修改节点可能让同一轮混用新旧状态。','把短键 Hₐ→O 的 0.9、O→Hₐ 的 1.8 分列，先存所有消息再聚合。O 收到 1.0，首轮由 2 变成 3。','交换两个 H 的编号并重排边表。逐原子的状态应随编号交换，总能应相同。'],
  ['ml-5','训练与检验','08c','ea828fad','全验证集指标和一个短键外推点共处一节，缺少让学生亲自改变分母的检验。','将同一批拆成每构型一个能量残差和每原子三个力残差，先列各自样本数，再说明单位与损失权重。','单列短键探针的 0.2085 eV 预测与 0.29 eV 标签。残差为 −0.0815 eV，报告该点时还需给出验证集自己的样本数。'],
  ['model-acsf-bpnn','ACSF / BPNN','08a','e63473f1','中心 O 的角向槽完成后直接读出总能，容易忽略 H 中心的邻居表不同。','为 O、H₁、H₂ 各填一行同元素及异元素槽。在 90° 例中 O 的径向槽为 1，角向槽约 0.00308047。','交换 H 编号。列出交换的两项原子贡献，再检查总和与交换前相同。'],
  ['model-soap-gap','SOAP–GAP','02b','be5a17bd','采用分量归一化的一阶自功率为 6、9，本章为 2、3。默认查询又恰好是训练构型，容易错判为新环境预测。','写出 Y¹=√3u 和本章缩放后的 u。在两条单位键上，先修的一阶自功率等于本章的三倍。先回代 60° 的训练点。','再查询未入训练的 75°。默认正则强度下，两项约为 +0.346641 和 −0.149000 eV，总预测约 0.197641 eV。'],
  ['model-linear-ace','线性 ACE','10a','9634b7a1','从密度乘积跳到一个拟合解，学生看不到线性相关的两列为什么会有多个等价的系数。','列出设计矩阵的 b 和 2b 两列，验证默认系数 0.04 与 0.08 给出合并斜率 0.20。','把两个系数改为 0.20 与 0，比较所有角度的预测，再判断岭惩罚为何区分两组参数。'],
  ['model-deeppot','DeepPot-SE','06a','1577f16e','旧例把距离嵌入、环境矩阵和读出合在一次调用里，很难指出角度首次进入了哪项乘积。','样章从两行环境矩阵开始，把方向列、两通道嵌入和收缩后的 D₀₀ 分开读数。90° 得 1.50，60° 得 1.75。','保持夹角整体旋转，再单独伸长第二条键。前者保持描述符；后者用中心差分复核该键方向的力。'],
  ['model-eann','EANN','10a','1571c982','平方前的轨道振幅与平方后的密度没有并排，交叉项容易被误解成两个单邻居能量之和。','用 L=1 的两个方向先分别计算自身项，再写 2u·v；直角时后者为零。','保持两条键长，弯到 60°。等权方向的平方和由 2 变为 3，解释单独改变一个元素权重将影响哪些项。'],
  ['model-gmnn','GM-NN','02b','7bf323af','默认正四面体的二阶矩正比于单位矩阵，旋转时看不到分量的变化。','先把形状调到正方形，再绕 y 转 45°，观察 Mxx 从 2 到 1、Mxz 从 0 到 −1，完整收缩仍为 8。','切回正四面体。应解释为什么每个方向都得到 4/3，以及旋转试验为何变得不敏感。'],
  ['model-nep3','NEP3','05b','385d737c','从可学习系数直接读出能量，容易把径向展开系数与角通道权重视为同一参数。','固定 60°，分别扰动径向系数和角系数，列出两列描述符的响应及默认能量 0.35 eV。','只改变一个系数，用正负小扰动估计能量导数，与界面的两种敏感度分别核对。'],
  ['model-cgcnn','CGCNN','05a','cfaed5b1','从抽象边表直接池化，重复原子编号和不同周期镜像的区别不够直观。','给每条边补上晶胞位移，逐条求门控消息，再读出每原子量和超胞总量。','固定门控输入 g=0 并复制晶胞。这个教学读出的每原子形成能保持 0.5 eV/atom，总量随原子数增加。'],
  ['07a','SchNet','07a','a40b6883','补充例的两种构图和配套教材连续滤波分开呈现，读者不容易指出角度究竟通过哪条距离边进入。','分别为星形图和含 H–H 边的图画两轮依赖。记录第一次聚合时 O 只接收哪些旧状态。','取两键各 1 Å、夹角 90°。截断取 2.00 Å 时，对比同一截断下 O 第二轮的半径图与星形图读数（3.223575、3.125）；改为 1.25 Å 时两者均为 1.386525。每次只在同一截断内比较，从而隔离 H–H 边的作用。'],
  ['07b','DimeNet','07b','10a70bc5','单条三元组的手算没有直接连到配套教材的发送边与目标边索引。','把 H₁→O→H₂ 的两条边写成同一行 triplet 索引。在 60° 时单路教学贡献约为 0.731059。','改为 120°，先预测这一项变号，随后另行对照非线性更新后的读数。交换 H 编号后重建索引。'],
  ['model-m3gnet','M3GNet','07b','d2859a69','从三体角度读到能量和应力，中间更新的是哪条键不容易追踪。','把第三原子、中心和目标键列成一行，先读出 60° 的余弦 0.5，再逐步记录三体基、更新后的键和节点。','网页上只变单轴应变，在零点两侧取成对读数，按本例体积和符号约定核对应力。用 Notebook 旋转所有坐标作另一次检验：距离和角度都应保持。'],
  ['model-painn','PaiNN','06a','8a20d43a','旧例直接给出向量和及最终能量，无法看见从零向量输入产生方向信号的第一步。','样章把两个边方向贡献分别写出，再计算通道混合、范数和点积。直角时，合向量为 (1,1,0)。','刚体转 90° 时预计得到 (−1,1,0)。然后只弯一条键，解释为什么这一次连标量也能改变。'],
  ['08a','NequIP','08b','90039c61','允许的表示路径与第一轮实际有非零输入的路径容易混为一谈。','先记录元素标量经方向基生成的 1o，再将下一轮的 1o 与另一方向耦合，定位对应交互块。','反演输入方向。分开预测极向量、轴向量和最终 0e 能量的符号，再到实现章验证。'],
  ['09a','Allegro','09a','1ffd2a53','指定有向边能和全结构总能放在同一屏，截断外移动有时被误读为全系统不敏感。','给 A→B 和 B→A 各画一个中心截断球，只移动 A 球外、B 球内的 C，列出两边对 C 的依赖。','在 C=1.75 Å 两侧对称取点，用两次能量差分别估算 A→B 边项与总能关于 C 位置的导数；网页的导数读数对应 A→B。提高局域层数再做一次。'],
  ['10b','MACE','10b','faadf204','关联阶和层数都能改变输出，单看最终能量难以区分是哪一种机制。','把二次密度乘积展开为四个有序项，给重复邻居着重标记。直角时两项自身贡献相加为 2。','固定一层只增加关联阶，再固定关联阶只增加层数。只改变二跳原子旧特征，记录何时到达中心。'],
  ['model-escn','eSCN','03a','3a5564ec','内部边坐标可以选择不同的横轴。只看局部分量容易把选轴差别误判为等变误差。','记录对齐前、局部 SO(2) 分块后、转回全局的三个向量。先固定边方向，只转局部横轴。','网页的两项残差分别比较不同横轴选择、边坐标算法与全局解析式。另在 Notebook 中同时旋转边方向 u 和输入特征 h，比较重算输出与旋转原输出；只拨动边方向控件会保持 h 固定。'],
  ['model-equiformerv2','EquiformerV2','04','b978743a','注意力权重和离散球面投影误差并排呈现，不能从一个数值判断误差进入哪一步。','先核对两个标量分数、softmax 权重和为 1，再将它们用于两个向量值，保存投影前结果。','依次转动投影前与投影后特征。对照球面上 ±x、±y、±z 六个采样方向与连续球面投影，定位离散误差。'],
  ['model-esen','eSEN','05b','b5ee1755','在截断半径只读一个点无法判断左右导数是否一致；按名次截取邻居还引入另一条边界。','分别在截断半径两侧取成对步长，先比较能量和力极限，再看曲率。单独列出按名次保留的邻居。','交换两个邻居的距离排名。对照全部邻居与只取第一名的输出，说明光滑包络能处理哪一种边界。'],
  ['model-uma','UMA','08a','4f22ca42','任务条件、路由和原子坐标同时可调，学生难以判断哪些变化会使预合并权重过期。','固定组成、电荷、自旋和任务，逐项对照加权专家输出与合并线性算子。默认两个专家权重各为 0.5。','固定几何、只换任务，重新算路由。教学例得到 0.25 与 1 两个读数；比较真实基准的能量还需确认任务和零点。']
];

function buildReview(root) {
  const esc = value => String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const link = (id,cell) => 'index.html#/prep?chapter=' + encodeURIComponent(id) + (cell?'&amp;cell='+encodeURIComponent(cell):'');
  if (rows.length!==24 || new Set(rows.map(row=>row[0])).size!==24) throw Error('Expected 24 distinct course reviews');
  const groups = [[0,5,'序篇 · 机器学习基础'],[5,16,'III 篇 · 不变模型'],[16,24,'IV 篇 · 等变模型']];
  const body=groups.map(([start,end,title],i)=>'<section id="part-'+i+'"><h2>'+title+'</h2>'+rows.slice(start,end).map(([id,name,source,cell,gap,trace,check])=>{
    const original=JSON.parse(fs.readFileSync(path.join(root,'fullbook/data',source+'.json'),'utf8'));
    if(!original.cells.some(c=>c.id===cell)) throw Error('Invalid review reference '+source+'/'+cell);
    return '<article><h3><a href="'+link(id)+'">'+getChapter(id).number+' '+esc(name)+'</a></h3><dl>'+
      [['学习断点',gap],['接续推导',trace],['换条件验证',check]].map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v)+'</dd>').join('')+
      '</dl><a href="'+link(source,cell)+'">对读教材 · '+getChapter(source).number+'</a></article>';
  }).join('')+'</section>').join('');
  const html='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>24 节新增课程逐课诊断</title><style>'+
    ':root{color-scheme:light dark;--paper:#fff;--ink:#202b39;--muted:#455768;--rule:#d5dce2;--link:#264c89}@media(prefers-color-scheme:dark){:root{--paper:#172029;--ink:#edf2f5;--muted:#c0cdd7;--rule:#415464;--link:#a6c5ff}}*{box-sizing:border-box}body{background:var(--paper);color:var(--ink);max-width:54rem;margin:0 auto;padding:1.2rem clamp(1rem,4vw,3rem) 4rem;font:1rem/1.7 system-ui,sans-serif}h1{font-size:1.75rem;line-height:1.3}h2{font-size:1.4rem;margin:2.5rem 0 0}h3{font-size:1.1rem;margin:.2rem 0 .6rem}article{border-top:1px solid var(--rule);padding:1.1rem 0}a{color:var(--link);text-underline-offset:.16em}dl{margin:.4rem 0;display:grid;grid-template-columns:5em minmax(0,1fr);gap:.35em .7em}dt{font-weight:600;color:var(--muted)}dd{margin:0}nav{display:flex;gap:.7em 1.2em;flex-wrap:wrap}@media(max-width:410px){dl{grid-template-columns:1fr;gap:.1rem}dd{margin-bottom:.45rem}}@media print{a{color:inherit}article{break-inside:avoid}}'+
    '</style><main><a href="index.html#/prep">返回课程目录</a><h1>24 节新增课程逐课诊断</h1><p>对照 v5.8 学生网页与配套 Notebook。每课定位一个学习断点，给出可以接上的配套教材单元、一项中间计算和一道换条件的检验。III.4 和 IV.1 的新版样章已经按这条路径编写。</p><p>修订前，19 项模型的本站部分合计 195 个正文单元、19 个代码单元和 19 条网页保存输出。配套教材 SchNet 有 22 个正文、15 个代码单元和 15 条输出。诊断依据是学生能否逐步复算，以及改动输入后能否解释结果。</p><nav>'+
    groups.map(([, ,title],i)=>'<a href="#part-'+i+'">'+title+'</a>').join('')+'</nav>'+body+'</main></html>\n';
  const translation=require('./course-review-en.json');
  const enGroups=['Prelude · Fundamentals','Part III · Invariant models','Part IV · Equivariant models'];
  if(translation.length!==rows.length)throw Error('Missing review translation');
  const enBody=groups.map(([a,b],i)=>'<section id="en-part-'+i+'"><h2>'+enGroups[i]+'</h2>'+rows.slice(a,b).map(([id,,source,cell],j)=>{
    const [name,gap,trace,check]=translation[a+j];return '<article><h3><a href="'+link(id)+'">'+getChapter(id).number+' '+esc(name)+'</a></h3><dl>'+[['Where readers get stuck',gap],['Follow the calculation',trace],['Change one condition',check]].map(([t,v])=>'<dt>'+t+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl><a href="'+link(source,cell)+'">Related lecture · '+getChapter(source).number+'</a></article>';
  }).join('')+'</section>').join('');
  const english='<main data-edition-lang="en" hidden><a href="index.html#/prep">Return to the lecture outline</a><h1>Learning notes for 24 course additions</h1><p>These notes trace one calculation and one change of conditions in each lesson. Links point to the relevant cell in the lectures. The DeepPot-SE and PaiNN chapters illustrate the worked-example format.</p><p>The initial comparison used the v5.8 student edition and accompanying notebooks. The 19 model supplements then contained 195 prose cells, 19 code cells and 19 saved outputs. The original SchNet lesson contained 22 prose cells, 15 code cells and 15 outputs.</p><nav>'+enGroups.map((v,i)=>'<a href="#en-part-'+i+'">'+v+'</a>').join('')+'</nav>'+enBody+'</main>';
  const controls='<nav class="review-prefs" data-standalone-preferences><button type="button" data-pick-language>English</button><button type="button" data-pick-theme>☾</button></nav>';
  const styled=html.replace('<main>',controls+'<main data-edition-lang="zh">').replace('</main></html>','</main>'+english+'<script src="reading/standalone.js"></script></html>').replace('</style>','html[data-theme=light]{color-scheme:light;--paper:#fff;--ink:#202b39;--muted:#455768;--rule:#d5dce2;--link:#264c89}html[data-theme=dark]{color-scheme:dark;--paper:#172029;--ink:#edf2f5;--muted:#c0cdd7;--rule:#415464;--link:#a6c5ff}.review-prefs{justify-content:flex-end}.review-prefs button{font:inherit;color:inherit;background:var(--paper);border:1px solid var(--rule);padding:.18rem .55rem;border-radius:5px}</style>');
  fs.writeFileSync(path.join(root,'COURSE-REVIEW.html'),styled);
}
module.exports=buildReview;
