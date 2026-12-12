// Parallel text shares one set of equations and numerical conventions in both editions.
const pair = (zh, en) => ({zh, en});
function bi(strings) {
  const [zh, en, ...rest] = strings.raw[0].trim().split('\n').map(line => line.trim());
  if (!zh || !en || rest.length) throw new Error('Expected one Chinese and one English line');
  return pair(zh, en);
}
const tex = String.raw;
const link = (href, zh, en) => ({href, label: pair(zh, en)});
const section = (title, paragraphs, formula, figure) => ({title, paragraphs, ...(formula ? {formula} : {}), ...(figure ? {figure} : {})});

const energy = {
  id:'energy', title:pair('从 H₂ 的势能曲线读出力','Reading forces from the H₂ potential energy curve'),
  question:bi`H₂ 的势阱两侧可以有相同的能量，为什么一侧排斥，另一侧吸引？
    Two H₂ bond lengths can have the same potential energy. Why does one repel while the other attracts?`,
  sections:[
    section(pair('用键长标记一个电子态上的构型','Label geometries on one electronic surface by bond length'),[
      bi`孤立 H₂ 有两个核。固定两核的元素与电子态后，整体平移或转动不改变分子内部几何，两个核之间的距离 $r=\|R_2-R_1\|$ 就能标记构型。沿这一个自由度改变核间距，得到能量随键长的函数。对于不同电子态、净电荷或参考计算方法，仍需分别说明能量属于哪一条曲线。
        An isolated H₂ molecule has two nuclei. With species and electronic state fixed, moving or rotating the entire molecule preserves its internal geometry, which is specified by $r=\|R_2-R_1\|$. Varying this one degree of freedom traces energy against bond length. The electronic state, total charge and reference method identify which energy curve is being modeled.`,
      bi`这里沿用 H₂ 实验的 Morse 经验势，阱深 $D_e=4.748$ eV，宽度参数 $a=1.944$ Å⁻¹，平衡键长 $r_e=0.7417$ Å。约定远处两个孤立原子的势能和为零，因此势阱底部为 $-D_e$。曲线上的数值由经验公式生成，可用作有解析答案的学习样本。
        We use the lab’s empirical Morse potential with depth $D_e=4.748$ eV, inverse length $a=1.944$ Å⁻¹ and equilibrium separation $r_e=0.7417$ Å. The energy of the two infinitely separated atoms defines zero, so the minimum lies at $-D_e$. The empirical formula generates learning examples with known analytic labels.`
    ],tex`q=e^{-a(r-r_e)},\qquad E(r)=D_e(1-q)^2-D_e`),
    section(pair('负斜率决定吸引或排斥','The negative slope determines attraction or repulsion'),[
      bi`令单位向量 $\hat u=(R_2-R_1)/r$ 从第一个核指向第二个。沿这条方向移动第二个核会增加键长。由 $dq/dr=-aq$ 得到下式：当 $r<r_e$，$q>1$，第二个核受到沿 $\hat u$ 的力，分子趋向伸长；当 $r>r_e$，力沿反方向，趋向缩短。这两个核受力的大小相等、方向相反。
        Let $\hat u=(R_2-R_1)/r$ point from nucleus 1 to nucleus 2. Moving the second nucleus along it lengthens the bond. Differentiating with $dq/dr=-aq$ gives the expression below. At $r<r_e$, $q>1$ and the force on nucleus 2 points along $\hat u$, tending to lengthen the bond. For $r>r_e$ it points inward. The nuclei experience equal and opposite forces.`,
      bi`在 $q=1.5$ 和 $q=0.5$ 两处，能量相同，都是 $-0.75D_e=-3.561$ eV。短键侧的力为 $+1.5D_e a$，长键侧为 $-0.5D_e a$，单位均为 eV/Å。短键约 0.5331 Å，对应排斥力 +13.85 eV/Å；长键约 1.0983 Å，对应吸引力 −4.62 eV/Å。图中两段切线给出斜率，力与斜率反号。
        At $q=1.5$ and $q=0.5$ the same energy occurs, $-0.75D_e=-3.561$ eV. The short-bond force is $+1.5D_e a$ and the long-bond force is $-0.5D_e a$, both in eV/Å. The short separation is about 0.5331 Å, with a repulsive force of +13.85 eV/Å. The long separation is about 1.0983 Å, with an attractive force of −4.62 eV/Å. The two tangents in the plot show slopes; the force has the opposite sign.`
    ],tex`F_r=-\frac{dE}{dr}=-2D_e a\,q(1-q),\qquad F_2=F_r\hat u,\qquad F_1=-F_2`,'energy'),
    section(pair('势阱的底部、曲率与零点','The well minimum, curvature and energy zero'),[
      bi`在 $r_e$ 处力为零，二阶导数 $E''(r_e)=2D_e a^2$ 大于零，因此小幅位移受到回复力。若给所有能量加 5 eV，解离极限与最低能量都会上移 5 eV，但 $D_e$、力和曲率都不变。能量训练须给不同样本使用一致的零点；力标签本身无法确定这个常数。
        The force vanishes at $r_e$. The positive curvature $E''(r_e)=2D_e a^2$ produces a restoring force for small displacements. Adding 5 eV to all energies shifts both the dissociation limit and the minimum by 5 eV, leaving the well depth, force and curvature unchanged. Energy labels must share a reference zero; force labels alone cannot determine that constant.`
    ],tex`E(r_e+\delta r)= -D_e+\tfrac12(2D_e a^2)(\delta r)^2+O((\delta r)^3)`),
    section(pair('从一条曲线到多原子的势能面','From a curve to a many-atom energy surface'),[
      bi`对 $N$ 个原子，每个构型由元素与 $N\times3$ 个坐标数描述，参考数据可含一个总能量和 $3N$ 个力分量。固定其他自由度只改变一个键长，得到的是势能面的一条切片。下一节先在 H₂ 上区分“改变构型”和“改变预测函数”，随后再引入夹角自由度。
        An $N$-atom structure has species and an $N\times3$ array of coordinates. Its reference data can include one total energy and $3N$ Cartesian force components. Varying one bond length while fixing the remaining coordinates gives a slice through the surface. We next distinguish moving the nuclei from updating a learned function on H₂ before introducing a bending degree of freedom.`
    ])
  ],
  links:[link('#/prep?chapter=ml-1','构型与监督学习样本','Geometries and supervised labels'),link('#/prep?chapter=ml-5','势能与梯度力','Potential energy and gradient forces')]
};

const descriptors = {
  id: 'descriptors',
  title: pair('局部描述符保留了哪些几何信息', 'Which geometric distinctions survive a local descriptor?'),
  question: bi`两条中心键的长度完全相同，如何分辨弯到 60° 和弯到 120° 的两个环境？
    How can we distinguish 60° and 120° environments with exactly the same two central bond lengths?`,
  sections: [
    section(pair('先定义谁是邻居', 'First specify the neighborhood'), [
      bi`仍看第三讲的弯键：O 在原点，两条 1.5 Å 的键各连一个 H；只移动第二个 H，保持其到 O 的距离。中心原子本身不作自己的邻居。记 $\mathcal N_i=\{j:j\ne i,\,0<r_{ij}<r_c\}$；在这个孤立构型中，它只包括截断半径内的其他原子。对本例取 $r_c=3$ Å，两个 H 都在中心邻域中。局域能量模型通常读出每个中心的贡献并求和；这是一种数学分解，总能量标签通常不能唯一确定逐原子能量。对带电体系等长程作用显著的任务，还需评估截断外的信息。
        Return to the bend in lesson three: O is at the origin with one H at the end of each 1.5 Å bond. Move only the second H while keeping its distance to O fixed. The center itself is excluded. In this isolated structure $\mathcal N_i=\{j:j\ne i,\,0<r_{ij}<r_c\}$ contains the other atoms inside the cutoff. With $r_c=3$ Å both hydrogens are present. Local energy models commonly sum a contribution from each center. This mathematical decomposition is generally not uniquely determined by total-energy labels. Systems with significant long-range effects, such as charged systems, also require checking what lies beyond the cutoff.`,
      bi`在截断球内采用余弦包络，外侧设为零。将平滑的单边函数 $g(r)$ 乘包络，$f_c(r_c)=f'_c(r_c)=0$ 可使这项能量及其一阶导数衔接到零。在复杂模型中，边数归一化或邻居选择等依赖也需连续，才能把这个结论用于总力。
        Use a cosine envelope inside the cutoff and zero outside. For a smooth edge function $g(r)$, multiplying by an envelope with $f_c(r_c)=f'_c(r_c)=0$ joins its energy contribution and first derivative to zero. In a full model other operations, including neighbor-count normalization and neighbor selection, must also be continuous before the argument extends to all forces.`
    ], tex`f_c(r)=\begin{cases}\tfrac12[1+\cos(\pi r/r_c)],&0\le r<r_c\\0,&r\ge r_c\end{cases}`),
    section(pair('相同的径向指纹可以对应不同能量', 'Equal radial fingerprints can have different energy labels'), [
      bi`选一个中心在 $r_s=1.5$ Å 的高斯探针，参数 $\eta>0$ 的单位为 Å⁻²；它越大，响应越窄。把指数写成 $-(r-r_s)^2/(2\sigma_r^2)$，探针宽度便是 $\sigma_r=1/\sqrt{2\eta}$。只对 H 槽累加。两条键都位于高斯峰值，且每条的截断权重均为 0.5。于是 60° 与 120° 的 O 中心都有 $G^2=1$，而第三讲构造的参考能量分别是 0.500 eV 和零。
        Choose a Gaussian probe centered at $r_s=1.5$ Å with a positive inverse-width parameter $\eta$ in Å⁻². Larger $\eta$ produces a narrower response: writing the exponent as $-(r-r_s)^2/(2\sigma_r^2)$ gives $\sigma_r=1/\sqrt{2\eta}$. Accumulate the hydrogen channel only. Both bonds lie at the Gaussian peak with cutoff weight 0.5 each. Thus the oxygen-centered $G^2$ is 1 at both 60° and 120°, although our constructed reference energies are 0.500 eV and zero.`,
      bi`任何只接收这个相同数值的确定性函数都只能给出同一预测。这个碰撞限定在所选中心和径向特征：若读出其他中心，或把 H—H 距离作为输入，网络可以得到新信息。增加径向探针数也不能让 O 中心两组相同的距离凭空产生角度信息。
        A deterministic function of this same number must give the same prediction. The collision concerns the chosen center and radial information. A readout from another center or an H–H edge can supply additional information. Adding radial probes at O still yields identical responses to the same multiset of central distances.`
    ], tex`G^2_{i,Z}=\sum_{\substack{j\in\mathcal N_i\\ Z_j=Z}} e^{-\eta(r_{ij}-r_s)^2}\,f_c(r_{ij})`,'descriptors'),
    section(pair('增加角特征便能分开两种构型', 'An angular feature separates the two geometries'), [
      bi`两条单位方向的点积等于夹角余弦。取一个简单的响应 $1+\cos\theta$，60° 与 120° 分别给 1.5 和 0.5。它对应角向 ACSF 中的一种角因子。实际描述符还会用距离权重与截断限制这对邻居的影响。对第二种邻居元素，应分别保留 HH、HO 等元素对的通道；同种原子的任意重新编号都应给出同一结果。
        The dot product of two unit bond directions is the cosine of their included angle. A simple response $1+\cos\theta$ is 1.5 at 60° and 0.5 at 120°. This is an angular factor used by an angular ACSF. A full descriptor also weights the neighbor pair by distances and cutoff functions. If a second species is present, HH and HO pairs can occupy separate channels; relabeling identical atoms must leave the result unchanged.`,
      bi`同一个角度还能从第三条边读出：两氢之间的距离在 60° 时为 1.500 Å，在 120° 时约为 2.598 Å。一个读入三条边长的模型与一个只读两条中心键的模型拥有不同的几何信息。比较表示能力时，要先说清输入究竟包含哪些边。
        The third side of the triangle also carries the angle. The H–H separation is 1.500 Å at 60° and approximately 2.598 Å at 120°. A model given all three side lengths has different geometric information from one given only the two central bonds. Comparing representations starts with specifying which edges each model receives.`
    ],tex`r_{\rm HH}^2=r_1^2+r_2^2-2r_1r_2\cos\theta`),
    section(pair('从一项角因子走向密度表示', 'From a single angular factor to density features'), [
      bi`把两个单位方向相加得 $A=\hat u_1+\hat u_2$。其模平方 $A\cdot A=2+2\cos\theta$ 在两个环境中给 3 和 1。展开双和会同时出现两个重复邻居项和两个交叉项。这一小算例说明“先聚合、后乘积”怎样保留角关联。
        Add the two unit directions to obtain $A=\hat u_1+\hat u_2$. Its squared norm $A\cdot A=2+2\cos\theta$ yields 3 and 1. The expanded double sum contains two repeated-neighbor terms and two cross terms. This miniature calculation shows how a product formed after aggregation encodes angular correlations.`,
      bi`将每个邻居位置替换为圆滑的高斯峰，再将同元素邻居的峰值逐点相加，得到邻居密度。图中取 $\sigma=0.50$ Å，两峰各乘 $f_c(1.5)=0.5$。在两氢中点，密度为 $\exp[-r_{\rm HH}^2/(8\sigma^2)]$，由约 0.325 降至 0.034。等高线使用同一标尺。这里峰宽 $\sigma$ 与前面径向探针的宽度属于不同算子。SOAP 将这样的三维平滑密度按径向基与球谐展开，再对同一角阶的系数取内积形成旋转不变量。ACE 可对多份聚合系数耦合并构造多体基。比较不同教材的数值时，应先核对径向权重、球谐基序与归一化；这里的两个单位向量只演示一阶角通道。
        Replacing each neighbor position by a Gaussian peak and summing same-species peaks point by point yields a neighbor density. The figure uses $\sigma=0.50$ Å and a weight $f_c(1.5)=0.5$ for each peak. At the H–H midpoint the density is $\exp[-r_{\rm HH}^2/(8\sigma^2)]$, dropping from about 0.325 to 0.034. Both panels have the same contour levels. Their width $\sigma$ belongs to a different operator from the radial probe above. SOAP expands this smooth three-dimensional density in radial functions and spherical harmonics and contracts coefficients of the same angular degree to form rotation invariants. ACE can couple several aggregated coefficients into many-body basis functions. Numerical comparisons require matching radial weights, harmonic basis order and normalization. Our two unit vectors illustrate one angular channel.`
    ],tex`\rho_i^Z(\mathbf x)=\sum_{\substack{j\in\mathcal N_i\\ Z_j=Z}}f_c(r_{ij})\exp\!\left[-\frac{\|\mathbf x-\mathbf d_{ij}\|^2}{2\sigma^2}\right]`,'density')
  ],
  links:[link('#/prep?chapter=model-acsf-bpnn','ACSF 的角向通道与元素网络','ACSF channels and element networks'),link('#/prep?chapter=model-soap-gap','SOAP 功率谱与回归','SOAP power spectra and regression')]
};

const learning = {
  id:'learning', title:pair('机器学习势怎样拟合一条曲线','How a machine-learning potential fits a curve'),
  question:bi`同一个 H₂ 键长上，移动原子与更新权重分别改变什么？一次训练后，曲线上哪些预测会变？
    At the same H₂ separation, what changes when atoms move and what changes when a weight is updated? Which predictions move after one training step?`,
  sections:[
    section(pair('把参考能量配给键长','Pair each bond length with a reference energy'),[
      bi`沿用前一节 H₂ 的 $D_e,a,r_e$。选择伸长侧的参考构型 $r_* = r_e+\ln(2)/a$，此时 $q=1/2$。取无量纲输入 $x=a(r-r_*)$、标签 $y=(E+D_e)/D_e$，于是这个构型有 $x=0,y=0.25$。模型应对任何输入给出 $\hat y$；本节图的纵轴是无量纲的 $y$。用 $\widehat E=D_e(\hat y-1)$ 换算回 eV，例如 $y=0.25$ 对应第一节的 −3.561 eV。
        The H₂ parameters $D_e,a,r_e$ carry over unchanged. The stretched-branch point $r_* = r_e+\ln(2)/a$ has $q=1/2$. The dimensionless input and target are $x=a(r-r_*)$ and $y=(E+D_e)/D_e$. This structure has $x=0,y=0.25$. The model predicts $\hat y$ at each input; the figure uses the dimensionless $y$ scale. Conversion to eV uses $\widehat E=D_e(\hat y-1)$, so $y=0.25$ corresponds to −3.561 eV in the first lesson.`,
      bi`监督学习用一批带参考值的构型确定参数，再将同一组参数用于未见构型。这里的长度与能量尺度来自已明确给出的经验势。若在真实数据上估计均值或方差，估计过程应只使用训练集，以免把验证数据带入拟合。
        Supervised learning uses labeled structures to determine parameters and applies those same parameters to new geometries. The scales here come from the explicitly specified empirical potential. If means or variances must be estimated from data, estimate them on the training set to keep validation information out of the fit.`
    ]),
    section(pair('用一个 tanh 单元走完前向计算','Trace one forward pass through a tanh unit'),[
      bi`本例的输入权重为 $w=1$、偏置 $b=\ln(3)/2$、读出权重 $v=1$。隐藏单元先算仿射组合再施加 tanh；读出层将隐藏激活映射回一个标量。多个单元并列构成一层，几层依次作用构成多层感知机。非线性激活使各层能产生弯曲的预测函数。
        This example has input weight $w=1$, bias $b=\ln(3)/2$ and readout weight $v=1$. A hidden unit applies tanh to an affine combination, then a readout maps the activation to a scalar. Several units make a layer, and composing layers gives a multilayer perceptron. Nonlinear activations allow this construction to bend the fitted function.`,
      bi`在 $x=0$ 时有 $h=0.5$，所以 $\hat y=0.5$。参考标签是 0.25，归一化残差为 $+0.25$。本节选取半平方损失，因而 $L=0.03125$。这几个量对应同一组坐标和同一版参数，可以依序检查每一步。
        At $x=0$ the activation is $h=0.5$, so $\hat y=0.5$. The target is 0.25 and the normalized residual is $+0.25$. With the half-squared loss used here, $L=0.03125$. All figures refer to a single geometry and a single parameter state, allowing each operation to be checked in order.`
    ],tex`z=wx+b,\quad h=\tanh z,\quad\hat y=vh,\quad L=\tfrac12(\hat y-y)^2`),
    section(pair('更新读出权重会移动整条拟合曲线','A readout update moves the fitted curve'),[
      bi`本次固定隐藏层，以学习率 1 更新 $v$。残差乘局部导数 $h$ 得 $\partial_v L=0.125$，所以 $v$ 从 1 变为 0.875。重新前向计算，$\hat y$ 变成 0.4375，损失降到约 0.01758。键长和参考势在这一步都不变。
        One step holds the hidden layer fixed and updates $v$ with learning rate 1. The residual times the local derivative $h$ gives $\partial_v L=0.125$, so $v$ changes from 1 to 0.875. Repeating the forward pass yields $\hat y=0.4375$ and a loss of about 0.01758. The bond length and the reference potential stay fixed during this update.`,
      bi`参数对所有输入共享，每个键长的能量变化为 $D_e(v_{\rm new}-v_{\rm old})h(x)$。在 $h=0$ 的位置两条曲线相交；在训练点改变量为 $-0.0625D_e$。单点下降不能担保所有位置变准。一个单调的 tanh 单元也无法拟合 Morse 势左右两侧的完整形状。
        The parameter is shared across inputs, so each energy moves by $D_e(v_{\rm new}-v_{\rm old})h(x)$. The curves cross where $h=0$. At the training point the change is $-0.0625D_e$. Reducing loss on one point gives no guarantee elsewhere. A single monotone tanh unit also cannot represent both branches of the full Morse well.`
    ],tex`\frac{\partial L}{\partial v}=(\hat y-y)h,\qquad v_{\rm new}=v_{\rm old}-\gamma\frac{\partial L}{\partial v},\quad\gamma=1`,'learning'),
    section(pair('坐标梯度与训练梯度','Coordinate and training gradients'),[
      bi`固定旧权重，沿键长求导会经过 $x=a(r-r_*)$。在 $r_*$ 处模型给 $F_r=-0.75D_e a$，参考力为 $-0.5D_e a$。能量与斜率误差可以分别测量。对一般结构，只要始终从同一可微能量对坐标求负梯度，所得力就是保守力。
        Holding the old weight fixed, differentiating with respect to bond length passes through $x=a(r-r_*)$. At the training point the model gives $F_r=-0.75D_e a$, against $-0.5D_e a$ from the reference. Errors in energy and slope can be assessed separately. For a general structure, the negative coordinate gradient of a differentiable energy defines a conservative force.`,
      bi`真实训练会对一批构型求平均并更新多个权重。能量每构型一项，笛卡尔力每原子三项；联合损失需先指定能量、力的尺度与平均分母。力损失对权重求导会经过一次坐标求导，因而需要参数与坐标的混合导数。验证构型只用于评估。
        In real training a batch averages multiple structures and many weights can update together. Each structure supplies one energy and each atom three Cartesian force components. A joint loss requires energy and force scales and explicit averaging denominators. Differentiating its force term with respect to a weight passes through a coordinate derivative, giving a mixed parameter-coordinate derivative. Validation structures are reserved for evaluation.`
    ],tex`F_r=-D_e\,v(1-h^2)w a,\qquad \partial_v F_r=-D_e(1-h^2)wa`)
  ],
  links:[link('#/prep?chapter=ml-2','多层感知机与反向传播','Multilayer perceptrons and backpropagation')]
};

const symmetry = {
  id: 'symmetry',
  title: pair('同一个构型应给出哪些相同的预测', 'Which predictions must agree for the same geometry?'),
  question: bi`将整组三原子绕原点旋转 90°，再单独弯折一条键。这两种操作怎样区分？
    How does a rigid 90° rotation differ from bending just one bond of the trimer?`,
  sections:[
    section(pair('给两条键再加一个夹角','Add an angle to two bond lengths'),[
      bi`令 O 位于原点，H₁ 在 $(1.5,0,0)$、H₂ 在 $1.5(\cos\theta,\sin\theta,0)$，坐标以 Å 计。这里 H₁、H₂ 是两个氢原子的编号。固定两条中心键均为 1.5 Å，将夹角取为 60°、90°、120°。以后关于描述符、图和方向特征的算例都来自这组三原子构型。
        Put O at the origin, H₁ at $(1.5,0,0)$ and H₂ at $1.5(\cos\theta,\sin\theta,0)$ in Å. Here H₁ and H₂ label the two hydrogen sites. The two central bonds stay at 1.5 Å as the angle takes values of 60°, 90° and 120°. The descriptor, graph and directional-feature examples use this family of three-atom geometries.`,
      bi`为讨论能量变化，取解析教学势，$r_0=1.5$ Å，$k_r=2$ eV/Å²、$k_b=1$ eV。此时两个伸缩项为零，弯曲项在三个角度分别给出 0.500、0.125、0 eV。这个构造的势用于区分几何变换，实际水分子的平衡角与能量需由物理参考确定。
        For a known energy label, use an analytic teaching potential with $r_0=1.5$ Å, $k_r=2$ eV/Å² and $k_b=1$ eV. Both stretch terms vanish here. Bending gives 0.500, 0.125 and 0 eV at the three angles. This constructed potential distinguishes geometric changes. The equilibrium angle and energies of physical water require a physical reference.`
    ],tex`E=\tfrac12 k_r\!\sum_{a=1}^{2}(r_a-r_0)^2+\tfrac12 k_b(\cos\theta+\tfrac12)^2`),
    section(pair('先说明变换作用在哪个量上','Specify what the transformation acts on'),[
      bi`把每个 $R_i$ 视为列向量。刚体运动先对所有原子施加同一个正交矩阵 $Q$，再平移同一个向量 $t$。在无外场的孤立体系中，同时移动整个构型只改变位置和朝向。若只绕 O 转动 H₂ 而固定 H₁，夹角和 H—H 距离会改变，参考势通常也随之改变。
        Treat each $R_i$ as a column vector. A rigid motion applies a common orthogonal matrix $Q$ to every atom and adds the same translation $t$. For an isolated system without an external field, this only changes location and orientation. Moving H₂ around O while holding H₁ fixed changes the included angle and the H–H distance, and can change the reference potential.`,
      bi`相对位移 $\mathbf d_{ij}=R_j-R_i$ 消去平移；其分量仍随 $Q$ 变化。长度和内积能消去共同的正交变换，因为 $Q^\mathsf{T}Q=I$。对于周期晶体，还需随构型一起变换晶格，并用镜像偏移区分跨边界的相对位移。
        The relative displacement $\mathbf d_{ij}=R_j-R_i$ removes translation. Its components still change under $Q$. Lengths and inner products remove a common orthogonal transform because $Q^\mathsf{T}Q=I$. For a periodic crystal the cell must transform with the structure; image shifts distinguish displacements across its boundaries.`
    ],tex`R'_i=QR_i+t,\qquad \mathbf d'_{ij}=Q\mathbf d_{ij},\qquad (Q\mathbf u)\cdot(Q\mathbf v)=\mathbf u\cdot\mathbf v`),
    section(pair('不变的能量怎样导出等变的力','How an invariant energy gives equivariant forces'),[
      bi`设光滑能量满足任意允许的刚体转动下总能量相同。对这个等式中的旧坐标求梯度，左边通过 $Q$ 回传一个 $Q^\mathsf{T}$。整理后，新的力必须等于旧力随构型转动后的结果。“不变”描述标量数值不变；“等变”要求输出依照自己的变换规则变化。
        Suppose a differentiable energy has the same scalar value after every admissible rigid rotation. Taking its gradient with respect to the original coordinates passes a factor of $Q^\mathsf{T}$ through the transformed argument. Rearranging shows that the new forces equal the rotated old forces. Invariance preserves the scalar value; equivariance specifies how a changing output follows the input transformation.`,
      bi`在 90° 构型中，H₂ 沿圆弧移动 $r_2\,d\theta$，角度以弧度计。沿增角切向的力为 $-(1/r_2)\partial_\theta E=+1/3$ eV/Å。H₂ 在正 y 轴，该切向朝负 x；径向力为零，H₂ 的力为 $(-1/3,0,0)$ eV/Å。整个构型绕 z 轴正向转 90° 后，力为 $(0,-1/3,0)$ eV/Å，总能量仍为 0.125 eV。比较两次输出前应先把旧力转到新坐标方向。
        At the right angle H₂ moves an arc length $r_2\,d\theta$ with angle measured in radians. Its force along the increasing-angle tangent is $-(1/r_2)\partial_\theta E=+1/3$ eV/Å. H₂ lies on the positive y-axis and this tangent points along negative x. The radial force vanishes, giving $(-1/3,0,0)$ eV/Å. Rotate everything 90° about positive z and the force becomes $(0,-1/3,0)$ eV/Å, with total energy still 0.125 eV. Rotate the old force into the new orientation before comparing arrays.`
    ],tex`E(R')=E(R)\ \Longrightarrow\ Q^\mathsf{T}\nabla_{R'_i}E(R')=\nabla_{R_i}E(R),\qquad F'_i=QF_i`,'symmetry'),
    section(pair('原子编号与反射是两类独立的检查','Relabeling and reflection test different properties'),[
      bi`交换 H₁ 与 H₂ 的编号，把每个原子的元素、位置及其力行一起交换。总能量应相同，力表应按相同置换重排。若交换两种元素在固定空间位置的占据，改变的是物质组成在空间中的安排，模型可以给出不同结果。
        Swap the identifiers of H₁ and H₂, carrying along each atom’s species, position and force row. The total energy stays the same and the force array follows the same permutation. Exchanging which species occupies two fixed sites changes the chemical arrangement and can change the prediction.`,
      bi`正规旋转的行列式为 $+1$；反射和三维空间反演的行列式为 $-1$。对这里的距离与夹角势，镜像构型也给同一能量。极向量力仍按 $Q$ 变换。后面会看到两支极向量的叉积在反射下还带一个行列式因子；判断一个量时必须说明它代表的物理对象。
        Proper rotations have determinant $+1$, whereas reflections and three-dimensional inversion have determinant $-1$. Our length-and-angle energy also agrees on mirror images. The polar force vector still transforms by $Q$. A cross product of two polar vectors will acquire an extra determinant under reflection. Identifying the physical meaning of the output determines the test.`
    ])
  ],
  links:[link('#/prep?chapter=01a','不变性与等变性','Invariance and equivariance')]
};

const messages = {
  id:'messages', title:pair('原子图怎样逐轮传递邻域信息','How an atomic graph passes information in rounds'),
  question:bi`接收原子第一次只读近邻。隔着一个原子的变化，究竟要经过几轮才有机会影响它？
    A receiver initially reads its neighbors. How many updates can it take for a change two edges away to reach it?`,
  sections:[
    section(pair('根据距离生成有向边','Build directed edges from distances'),[
      bi`继续使用两条 O—H 键均长 1.5 Å 的三原子构型。取严格小于 $r_c=2.0$ Å 的原子对，给每对加入两个方向。60° 构型中 H—H 距离为 1.500 Å，三对原子全有边，共六条有向边；120° 时该距离为 $1.5\sqrt3\approx2.598$ Å，只剩四条 O—H 边。因为 $r_{\rm HH}=2L\sin(\theta/2)$，两氢刚好相距 $r_c$ 的临界角是 $2\arcsin[r_c/(2L)]\approx83.62^\circ$，其中 $L=1.5$ Å。这里选择较小的截断，让边的出现或消失可以直接观察。
        Continue with the trimer and its two 1.5 Å O–H bonds. Connect each pair strictly closer than $r_c=2.0$ Å in both directions. At 60° the H–H distance is 1.500 Å, so all three pairs supply six directed edges. At 120° it is $1.5\sqrt3\approx2.598$ Å, leaving four directed O–H edges. From $r_{\rm HH}=2L\sin(\theta/2)$, the H–H separation reaches the cutoff at $2\arcsin[r_c/(2L)]\approx83.62^\circ$, with $L=1.5$ Å. The shorter cutoff makes the change in connectivity visible.`,
      bi`用 $j\to i$ 表示消息从 $j$ 送到 $i$，而几何向量约定为从接收中心指向发送者的 $R_j-R_i$。化学键与半径图服务不同目的。上式的有限原子对规则用于孤立构型。周期晶体还需晶格矩阵与整数偏移 $n$：当 $i=j$ 但 $n\ne0$ 时，若距离在截断内，同一编号的非零镜像也可以成为邻居。唯一总要排除的自边是 $(i,i,0)$。
        Write $j\to i$ for a message from sender $j$ to receiver $i$, and use the geometric vector $R_j-R_i$ from the receiver center toward the sender. Chemical bonds and radius-graph edges serve different purposes. The finite-pair rule in the equation applies to an isolated structure. Crystal edges require a cell matrix and integer image shift $n$. Even $i=j$ with $n\ne0$ can represent a neighbor inside the cutoff. The trivial self edge $(i,i,0)$ is always excluded.`
    ],tex`\mathcal E=\{(j,i):j\ne i,\ 0<\|R_j-R_i\|<r_c\}`,'topology'),
    section(pair('把一条边的消息算到整个节点','From a single edge message to a node update'),[
      bi`在 120° 的链 H₁—O—H₂ 上，取标量初值 $(1,2,1)$ 对应同种氢的共享嵌入和氧的嵌入。令每条边的标量权重均为 0.5，节点保留旧值，再加所有入边的加权和。两条 H→O 边各送 0.5，O 从 2 变为 3；两条 O→H 边各送 1，两氢都从 1 变为 2。形状变化会改变连接表或边权。
        On the 120° chain H₁–O–H₂, start from scalar features $(1,2,1)$, with a shared embedding for both hydrogens and a distinct oxygen embedding. Give each edge weight 0.5, retain the old node value and add all incoming weighted values. Each H→O edge sends 0.5, taking O from 2 to 3. Each O→H edge sends 1, taking both hydrogens from 1 to 2. Geometry changes can alter edges or their weights.`,
      bi`下一轮必须读第一轮完成后的同一份状态。于是左端 H₁ 的第二轮数值是 $2+0.5\times3=3.5$。作为依赖检查，人为在输入特征 H₂ 上加一个单位扰动，H₁ 的第一轮不变，第二轮增大 $0.5^2=0.25$。图中圆点显示未扰动的节点值；蓝色路线上一单位扰动给最左端带来的增量为 0.25，这样可以用同一套物理元素嵌入检查计算依赖。
        The next round must read a common snapshot of the completed first round. The second value at H₁ is $2+0.5\times3=3.5$. As a dependency check, inject a unit perturbation into the input feature at H₂. The first-round H₁ stays unchanged; its second-round value increases by $0.5^2=0.25$. The circles show unperturbed node values. The highlighted path accounts for an extra 0.25 at the left endpoint under the unit input perturbation, keeping the species embeddings themselves shared.`
    ],tex`m_{j\to i}^{(t)}=0.5h_j^{(t)},\qquad h_i^{(t+1)}=h_i^{(t)}+\sum_{j\to i}m_{j\to i}^{(t)}`,'messages'),
    section(pair('几何怎样进入可学习的消息','How geometry enters a learned message'),[
      bi`用同一条 H→O 消息比较两种坐标约定。若 O 在原点、H 在正 x 轴上 1.5 Å 处，这里从 O 看向 H，位移为 $(1.5,0,0)$ Å。系统讲义 0.3 沿消息从 H 指向 O，位移写为 $(-1.5,0,0)$ Å。两者的长度相同。涉及方向时，应先核对向量从哪个原子出发。
        Consider the same H→O message with O at the origin and H at 1.5 Å on the positive x axis. Here the displacement points from O to H and equals $(1.5,0,0)$ Å. In Lesson 0.3 the displacement follows the message from H to O, giving $(-1.5,0,0)$ Å. The lengths agree. For a directional model, always identify the origin of the vector.`,
      bi`在 SchNet 类标量模型中，径向基函数把距离编码为数列，过滤器网络把它映射为通道权重，再逐通道调制邻居特征。交换同元素邻居的次序保持入边求和不变。DimeNet 类模型在有向边之间更新，第三个原子的出现使夹角能够直接调制边消息。
        In SchNet-style scalar networks, radial basis functions encode distance and a filter network maps that encoding to channel weights that modulate the neighbor features. Summing incoming messages preserves the result when equivalent neighbors are reordered. DimeNet-style models update directed edges using other directed edges, allowing a third atom to modulate an edge message through an angle.`,
      bi`若把节点状态送入与元素共享的能量读出并求和，就得到一个结构标量。在这个固定图手算中令读出为节点数值乘 1 eV，则第一轮三个节点的数学贡献相加为 7 eV；它只是说明读出方式，第三讲的参考弯曲势仍是另一套标签。在图中所示临界角两侧，常权 0.5 会让这个教学读出从 8 跳到 7 eV。用于求连续力的模型还需让删边时消息及其坐标导数平滑趋零，并处理其他邻接依赖。实际模型通过数据学习边权、更新函数和读出。
        Applying a shared or species-specific energy readout at every node and summing produces one scalar per structure. For this toy layer, multiplying each node value by 1 eV yields a first-round sum of 7 eV. This illustrates the readout convention; the reference bending labels still come from the third lesson. Crossing the critical angle in the diagram makes this constant-weight readout jump from 8 to 7 eV. A differentiable potential with continuous forces must make disappearing edge contributions and their coordinate derivatives vanish smoothly, including the effects of any other adjacency-dependent operations. Data are used to learn the filter, update and readout.`
    ],tex`m_{j\to i}=W(r_{ij})\odot h_j,\qquad \widehat E=\sum_i g_{Z_i}(h_i^{(T)})`)
  ],
  links:[link('#/prep?chapter=05a','原子图与镜像边','Atomistic graphs and image shifts'),link('#/prep?chapter=07a','SchNet 距离过滤','SchNet distance filters')]
};

const direction = {
  id:'direction',title:pair('方向特征如何参与标量能量的计算','How directional features enter a scalar energy'),
  question:bi`把两条键的单位方向相加，刚体转动和内部弯曲怎样留下不同的读数？
    After adding two unit bond directions, what separates a rigid rotation from internal bending?`,
  sections:[
    section(pair('用单位方向生成第一支向量','Generate a first vector from bond directions'),[
      bi`设 O 中心的隐藏向量初始为零，两条 H→O 消息的标量系数都取 1。每条边取从 O 指向 H 的位移除以 1.5 Å，得到无量纲单位向量，聚合得到 $v=\hat u_1+\hat u_2$。这演示了标量和方向如何生成极向量通道。PaiNN 还会学习径向滤波、通道混合及更新门。
        Start with a zero hidden vector at O and unit scalar coefficients for both H→O messages. Dividing each displacement pointing from O toward H by 1.5 Å gives a dimensionless unit vector, giving $v=\hat u_1+\hat u_2$. This illustrates how scalar coefficients and directions generate a polar-vector channel. PaiNN also learns radial filters, channel mixing and update gates.`,
      bi`在 90° 的构型中，两向量分别沿 x、y 轴，因此 $v=(1,1,0)$。将整组三原子绕 z 轴转 90° 后，两向量分别朝正 y、负 x，所得 $v'=(-1,1,0)=Qv$。其平方范数始终为 2。这个潜在向量由选定的教学系数定义，并没有物理力的单位。
        At 90° the bonds point along x and y, yielding $v=(1,1,0)$. Rotating the entire trimer by 90° about z sends the directions to positive y and negative x, so $v'=(-1,1,0)=Qv$. The squared norm stays 2. This latent vector uses chosen teaching coefficients and has no physical force units.`
    ],tex`v_i=\sum_j s_{ij}\hat u_{ij},\qquad v_i(QR)=Qv_i(R)\quad \text{if }s_{ij}(QR)=s_{ij}(R)`,'direction'),
    section(pair('保持方向信息，再构造允许的标量','Retain directions, then form an admissible scalar'),[
      bi`若保持第一条键不动，将第二条从 90° 弯到 60°，$v=(1.5,\sqrt3/2,0)$，$v\cdot v$ 从 2 升至 3。刚体旋转在这个数上消去，内部夹角却能影响它。于是网络可把向量点积送回标量通道，再读出能量。
        Keep the first bond fixed and bend the second from 90° to 60°. The vector is now $v=(1.5,\sqrt3/2,0)$ and $v\cdot v$ rises from 2 to 3. The contraction removes rigid orientation while retaining information about the internal angle. A network can feed such inner products into scalar channels and then read out energy.`,
      bi`给 $v$ 乘一个只依赖模平方的标量门，在旋转前后的门值相同，输出依旧随 $Q$ 变换。若对三个笛卡尔分量各做 ReLU，先转动 $(1,1,0)$ 再截断得到 $(0,1,0)$；先截断再转动却是 $(-1,1,0)$。这个具体反例揭示了逐分量非线性的问题。
        Multiply $v$ by a scalar gate depending only on its squared norm. The gate is unchanged by rotation, preserving the transformation of its output. Applying ReLU separately to Cartesian components fails here: rotating $(1,1,0)$ before clipping gives $(0,1,0)$, while clipping before rotating gives $(-1,1,0)$. This explicit discrepancy diagnoses componentwise nonlinearity.`
    ],tex`g(v)=\sigma(v\cdot v)v,\qquad g(Qv)=Q g(v)`),
    section(pair('从一支极向量到多种表示类型','From a polar vector to typed features'),[
      bi`球谐函数将一个单位方向编码成各角阶的一组分量：$\ell=0,1,2$ 分别有 1、3、5 个。旋转后，同一阶的分量按照固定的表示矩阵彼此混合。记 $\ell_p$ 为角阶与宇称组成的标签。宇称 $p=e$ 表示空间反演下保持，$p=o$ 表示变号；张量积则把两个已有表示组合成新的、遵守确定变换规律的表示。这三件事分别对应方向编码、反演判别和特征耦合。
        Spherical harmonics encode a unit direction in groups of angular components: degrees $\ell=0,1,2$ have one, three and five components. Rotation mixes components of each degree according to a known representation matrix. Write $\ell_p$ for angular degree and parity. Even parity ($p=e$) preserves the feature under inversion, while odd parity ($p=o$) reverses its sign. A tensor product combines two representations into outputs with prescribed transformation laws. These are distinct operations: encoding a direction, specifying inversion behavior and coupling features.`,
      bi`对两个极向量 $u,v$ 构成外积，九个数可分为迹的 1 个自由度、反对称部分的 3 个和对称无迹部分的 5 个。反演使两个输入各自变号，乘积全为偶宇称。三维反对称部分可用轴向量表示，它在镜像下的规律为 $\det(Q)Q(u\times v)$。取关于 yz 平面的镜像，$Q=\operatorname{diag}(-1,1,1)$。沿正 z 的极向量保持；对 $u=\hat x,v=\hat y$，叉积起初同样沿正 z，镜像后却沿负 z，因为 $\det Q=-1$。
        The outer product of polar vectors $u,v$ has nine entries. Its trace carries one degree of freedom, the antisymmetric part three and the symmetric traceless part five. Inversion flips both inputs, so every product has even parity. The antisymmetric part can be represented by an axial vector, transforming under a mirror as $\det(Q)Q(u\times v)$. For reflection across the yz plane, $Q=\operatorname{diag}(-1,1,1)$. A polar vector along positive z is unchanged. For $u=\hat x,v=\hat y$ their cross product initially points along positive z too, but the mirror sends it to negative z since $\det Q=-1$.`,
      bi`NequIP 用类型化通道组织几何耦合；Allegro 围绕一条局域有向边组织依赖；MACE 可对聚合邻居密度作高阶乘积。表示角阶控制分量怎样旋转，相关阶控制一次乘积有多少密度因子，消息轮数控制逐层依赖。一个模型可以独立改变这三项。
        NequIP organizes geometric couplings by representation type. Allegro builds features around a local directed edge, and MACE can form higher products of aggregated neighbor densities. Angular degree governs how components rotate, correlation order counts density factors in a product, and message depth controls successive dependencies. These are independent design choices.`
    ],tex`1_o\otimes 1_o=0_e\oplus 1_e\oplus 2_e`,'parity')
  ],
  links:[link('#/prep?chapter=model-painn','PaiNN 的向量更新','PaiNN vector updates'),link('#/prep?chapter=03a','张量积与耦合','Tensor products and coupling')]
};

const validation = {
  id:'validation',title:pair('怎样判断一个势在哪些构型上可信','Where can a potential be trusted?'),
  question:bi`H₂ 的验证能量误差只有百分之几 eV，能据此相信模型在更短键长上的排斥力吗？
    If H₂ validation energy errors are a few hundredths of an eV, what does that establish about repulsion at shorter bonds?`,
  sections:[
    section(pair('先界定训练分布和独立验证样本','Define the training distribution and independent holdout'),[
      bi`假设同一条 Morse 参考曲线只在 0.80–1.40 Å 提供训练样本。区间内留出的构型可评估这段伸长支的插值。0.55 Å 的短键以及平衡键长 0.7417 Å 均在训练覆盖之外；这里关于排斥侧或最低点的判断都涉及外推。
        Suppose training examples from the same Morse curve cover 0.80–1.40 Å. Held-out points within that range assess interpolation on part of the stretched branch. Both the 0.55 Å short bond and the equilibrium separation of 0.7417 Å lie outside the observed interval. Predictions about repulsion or the minimum therefore require extrapolation.`,
      bi`在多原子数据中，键长范围只是分布的一面，还应检查元素、配位、角度及电子态。强相关轨迹宜先以轨迹、母构型或连续时间块分组，再划分训练与留出样本。同一构型的旋转副本必须留在同组。调参用验证集，最终估计泛化性能时使用独立测试集。即使不复制构型，同一条轨迹相邻帧也可能高度相关。若只能按连续块划分，块间缓冲时长应结合相关时间设定。
        For many-atom data a bond-length range is only one aspect of coverage. Species, coordination, angular distributions and electronic states also matter. Group correlated frames by trajectory, parent configuration or time block before splitting. Rotated copies of one geometry belong in the same group. Validation informs tuning; an independent test set assesses the final model. Even distinct adjacent frames of a single trajectory may be highly correlated. A time-block split may need a buffer informed by the correlation time.`
    ],undefined,'trajectory'),
    section(pair('把覆盖内误差与外推读数分别报告','Report interpolation errors separately from an extrapolation probe'),[
      bi`三个覆盖内验证构型的示例能量残差 $\hat E-E$ 分别为 $+0.01,-0.01,+0.02$ eV。这里 $V$ 是验证构型集合，$N_{\mathrm{val}}=3$ 数的是构型。三者 RMSE 约为 0.01414 eV，MAE 约为 0.01333 eV。位于 0.55 Å 的外推示例残差为 $-0.20$ eV，负号表示模型低估短键能量。下图展示的是教学残差，学生实际训练得到的值取决于配置和数据。
        The illustrative in-range validation residuals are $\hat E-E$ values of $+0.01,-0.01,+0.02$ eV. Here $V$ is the set of held-out validation structures and $N_{\mathrm{val}}=3$ counts structures. Their RMSE is about 0.01414 eV and MAE about 0.01333 eV. The separate probe residual is $-0.20$ eV at 0.55 Å: its negative sign means that this short-bond energy is underestimated. The plot uses illustrative residuals; actual training results depend on the configuration and data.`,
      bi`若把四项混算，RMSE 约为 0.10075 eV。这个数无法告诉读者误差集中在哪侧。有解释力的误差报告还列出样本数、划分方式、能量零点及基线模型在同一验证集的得分。力误差有独立的 eV/Å 单位，按分量与按原子的汇总也有不同含义。
        Combining all four produces an RMSE of about 0.10075 eV, obscuring where the error lies. An interpretable report includes the count, split policy, energy zero and a baseline score on the same validation set. Force errors have their own units of eV/Å and depend on whether aggregation is by component or by atom.`
    ],tex`\delta_s=\hat E_s-E_s,\quad\operatorname{RMSE}_E=\sqrt{\frac{\sum_{s\in V}\delta_s^2}{N_{\mathrm{val}}}},\quad\operatorname{MAE}_E=\frac{\sum_{s\in V}|\delta_s|}{N_{\mathrm{val}}}`,'validation'),
    section(pair('检验能量、力与变换关系','Check energies, forces and transformation laws'),[
      bi`在 0.55 Å 处，第一讲给出的 Morse 力约为 $+12.10$ eV/Å，方向是排斥。即使能量残差已知，该点的力误差仍需要单独评估。可把模型的解析或自动微分力与同一模型能量的中心差分比较，再将模型力与参考力比较。前一项检查导数实现，后一项检查物理预测。
        At 0.55 Å the Morse force from the first lesson is about $+12.10$ eV/Å, pointing outward. Knowing the energy residual does not determine the force error there. The model’s analytic or autodifferentiated force can be compared to a centered difference of its own predicted energy and independently to the reference force. The first comparison checks differentiation; the second checks physical prediction.`,
      bi`差分随步长有两个误差来源。步长过大时，高阶导数带来截断误差；步长过小时，相近浮点数相减会损失精度。对三原子模型，刚体变换和同元素编号交换还可用于核对能量、力及内部特征各自的变换规律。对称性通过检验说明实现遵守该结构约束，覆盖不足仍可能造成大的物理误差。
        Difference steps expose two sources of error. Large steps incur truncation error from higher derivatives. Very small steps lose precision when nearby floating-point energies are subtracted. For the trimer, rigid transformations and relabeling of identical species also test the stated laws for energy, forces and internal representations. Passing symmetry checks supports the implementation of that constraint while leaving errors from inadequate coverage possible.`,
      bi`几何覆盖范围还有物理边界：即使测试误差很小，严格局域的能量项也无法直接读取其截断之外的原子。若目标有显著的长程静电、极化或色散，改变远处邻居可能改变参考能量或力；此时需要相应的长程表示或显式物理项。短程模型的验证分数只适用于给定边界条件、物态与采样任务。
        Geometric coverage also has a physical boundary. A strictly local energy term cannot directly read atoms outside its cutoff even when a test score is small. If long-range electrostatics, polarization or dispersion matters, remote changes can affect reference energies or forces, requiring an appropriate long-range representation or explicit physical term. The validation score of a short-range model applies to the sampled task, state and boundary conditions.`
    ],tex`F_{\rm FD}(r;h)=-\frac{\widehat E(r+h)-\widehat E(r-h)}{2h}`)
  ],
  links:[link('#/prep?chapter=ml-5','模型评估与检验','Model evaluation and checks'),link('#/prep?chapter=08c','NequIP 的结构级训练与评估','Structure-level training and evaluation for NequIP')]
};

export const quickLessons = [energy, learning, symmetry, descriptors, messages, direction, validation];

