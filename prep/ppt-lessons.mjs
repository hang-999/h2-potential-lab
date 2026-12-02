// Student study units keyed independently of slide and textbook numbering.
// Source: ML-10.pptx slide text and speaker notes. Additional examples are worked teaching calculations.
export const pptLessons = [
{
  "id": "01",
  "pages": [
    1,
    2,
    3,
    4,
    5,
    6
  ],
  "title": {
    "zh": "能量函数的自变量与负梯度",
    "en": "What the energy depends on, and how to obtain a force"
  },
  "question": {
    "zh": "同一个键长为什么能同时给出一个能量和两支力？",
    "en": "How does a single bond length determine one energy and two forces?"
  },
  "goals": [
    {
      "zh": "从两个原子的坐标导出键长方向的力",
      "en": "Derive the bond forces from two Cartesian positions"
    },
    {
      "zh": "区分参考方法、拟合模型和能量零点",
      "en": "Identify the reference method, model and energy zero"
    }
  ],
  "symbols": {
    "zh": "$Z_i$ 是元素，$R_i$ 以 Å 计，$E$ 用 eV，$F$ 用 eV/Å。",
    "en": "$Z_i$ is the species, $R_i$ is in Å, $E$ in eV and $F$ in eV/Å."
  },
  "steps": [
    {
      "title": {
        "zh": "固定电子状态",
        "en": "Fix an electronic state"
      },
      "body": {
        "zh": "固定元素、总电荷和电子态后，把各核位置合成一个三维坐标表。在 Born–Oppenheimer 近似下，每个构型对应所选电子态的一项势能。改变电子态或参考方法可能得到另一张面。P4 的三条计算路径可以对同一输入给出各自的估计。",
        "en": "Fix species, charge and electronic state, then collect nuclear positions in a coordinate table. In the Born–Oppenheimer approximation a geometry has an energy on that electronic surface. Changing the state or reference method can yield another surface. P4 compares three ways to evaluate the same input."
      },
      "formula": "R\\in\\mathbb R^{N\\times 3},\\qquad E=E(Z,R)"
    },
    {
      "title": {
        "zh": "把笛卡尔导数缩成一个径向导数",
        "en": "Reduce the Cartesian derivatives to a radial derivative"
      },
      "body": {
        "zh": "对孤立双原子，沿第二个原子位移的单位方向做投影，正好给出键长的一阶变化。移动第一个原子时符号相反。于是两支力大小相等、方向相反。固定其余几何只扫描一个量，得到的是高维面的一条切片。",
        "en": "For an isolated dimer, projecting atom 2’s displacement onto the bond direction gives the first-order change in length. Moving atom 1 has the opposite sign. The forces are opposite vectors of equal magnitude. Scanning one coordinate in a larger system produces a slice with all other chosen coordinates fixed."
      },
      "formula": "r=\\|R_2-R_1\\|,\\quad \\hat u=(R_2-R_1)/r,\\quad F_2=-E'(r)\\hat u,\\quad F_1=-F_2"
    },
    {
      "title": {
        "zh": "沿 Morse 势读取斜率",
        "en": "Read the slope of the Morse potential"
      },
      "body": {
        "zh": "P5 中 $D_e$ 控制阱深，$a$ 控制宽度。令指数部分为 $q$，先对 $q$ 求导，再乘上它对距离的导数。正的径向力把第二原子推向键长增大的方向。整体平移能量零点不会改变斜率。",
        "en": "In P5 the well depth is determined by $D_e$ and the width by $a$. Differentiate the energy with respect to the exponential $q$, then multiply by its distance derivative. A positive radial force pushes atom 2 toward larger separation. An additive energy offset leaves the slope unchanged."
      },
      "formula": "q=e^{-a(r-r_e)},\\quad E=D_e(1-q)^2-D_e,\\quad F_r=-2D_e a\\,q(1-q)"
    }
  ],
  "example": {
    "prompt": {
      "zh": "取教学参数 $D_e=1$ eV、$a=2$ Å⁻¹、$r_e=1$ Å。当 $q=1/2$ 时核对能量与力。",
      "en": "Use teaching parameters $D_e=1$ eV, $a=2$ Å⁻¹ and $r_e=1$ Å. Evaluate the energy and force at $q=1/2$."
    },
    "solution": {
      "zh": "$r=1+\\ln(2)/2$ Å，$E=-0.75$ eV，$F_r=-1$ eV/Å。两原子相互吸引。平衡点 $r=1$ Å 的能量更低，为 −1 eV。",
      "en": "At $r=1+\\ln(2)/2$ Å the energy is −0.75 eV and the force is −1 eV/Å. The atoms attract. The equilibrium energy at 1 Å is lower, −1 eV."
    }
  },
  "exercise": {
    "prompt": {
      "zh": "把每个构型的能量都加 5 eV。解离极限、平衡位置和受力怎么变？",
      "en": "Add 5 eV to every geometry. What happens to the dissociation limit, equilibrium length and forces?"
    },
    "solution": {
      "zh": "极限从 0 移到 5 eV；能量差和所有坐标导数不变，因此平衡位置与受力不变。",
      "en": "The limit shifts from 0 to 5 eV. Energy differences and all coordinate derivatives are unchanged, preserving the equilibrium position and forces."
    }
  },
  "links": [
    {
      "label": {
        "zh": "H₂ 势能实验",
        "en": "H₂ energy experiment"
      },
      "href": "#/h2"
    },
    {
      "label": {
        "zh": "构型与监督样本",
        "en": "Geometries and labels"
      },
      "href": "#/prep?chapter=ml-1"
    }
  ],
  "demo": {
    "label": {
      "zh": "第二原子的键长 r / Å",
      "en": "Bond length r / Å"
    },
    "min": 0.7,
    "max": 1.7,
    "step": 0.01,
    "value": 1.2,
    "calculate": r => { const q = Math.exp(-2*(r-1)); return -4*q*(1-q); },
    "output": {
      "zh": "径向力",
      "en": "Radial force"
    },
    "unit": "eV/Å"
  }
},
{
  "id": "02",
  "pages": [
    7,
    8,
    9,
    10,
    11,
    12
  ],
  "title": {
    "zh": "从一个隐藏单元到一次参数更新",
    "en": "From one hidden unit to a parameter update"
  },
  "question": {
    "zh": "一条能量误差如何改变某个具体权重？",
    "en": "How does an energy error change one particular weight?"
  },
  "goals": [
    {
      "zh": "解释隐藏单元的投影与非线性",
      "en": "Interpret projection and nonlinearity in a hidden unit"
    },
    {
      "zh": "沿计算顺序核对反向传播",
      "en": "Verify backpropagation through intermediate values"
    }
  ],
  "symbols": {
    "zh": "$x$、$w$、$b$、$h$ 和 $v$ 均无量纲；$E_*=1$ eV 将能量换算为无量纲标签 $y$。",
    "en": "$x,w,b,h,v$ are dimensionless. Use $E_*=1$ eV to convert energies into dimensionless labels $y$."
  },
  "steps": [
    {
      "title": {
        "zh": "同一单元何时过零",
        "en": "Find the zero-response set"
      },
      "body": {
        "zh": "P8 把归一化键长送进 7 个 tanh 单元。P9 增加第二个输入，某个单元的加权和在一条直线上为零。权重向量垂直于这条线；改变偏置使整条线平移。不同单元沿不同方向响应，经读出相加后可以描述弯曲的二维能量面。",
        "en": "P8 feeds normalized bond length to seven tanh units. P9 adds a second input. One weighted sum vanishes along a line with the weight vector as its normal. Changing the bias shifts the line. A sum of nonlinear responses in several directions can describe curved energy surfaces."
      },
      "formula": "z=2x_1+x_2-1,\\qquad h=\\tanh z,\\qquad \\hat y=c+\\sum_k v_k h_k"
    },
    {
      "title": {
        "zh": "构型和标签先配对",
        "en": "Pair each geometry with a label"
      },
      "body": {
        "zh": "P10 固定 NaCl 键长，以 Ar 到质心的距离和相对分子轴的角度描述构型。可以用余弦表示角度，减小角度坐标拼接的问题。增加网络宽度可以增加可表示函数的范围，实际短程区或稀疏角度区的精度还取决于数据覆盖与训练。",
        "en": "P10 holds the NaCl bond fixed and uses the Ar–center-of-mass separation and angle to the molecular axis. An angle cosine is a convenient input. More hidden units enlarge the family of representable functions; accuracy in the short-range or sparsely sampled angular region still depends on coverage and training."
      },
      "formula": "x=(R/R_*,\\cos\\theta),\\qquad L=\\tfrac12(\\hat y-y)^2"
    },
    {
      "title": {
        "zh": "一条参数链的梯度",
        "en": "Follow one parameter gradient"
      },
      "body": {
        "zh": "从读出先得到残差，再算损失对隐藏值的导数，最后乘 tanh 的局部斜率和输入。若两层之间去掉所有激活，将多个仿射层复合仍得到仿射映射。大幅进入饱和区时，隐藏层权重的梯度会变小。",
        "en": "Start at the output residual, differentiate with respect to a hidden value, then multiply by the tanh slope and the input. Composing affine layers without activations gives another affine map. Far into saturation the hidden weight receives a smaller gradient."
      },
      "formula": "\\frac{\\partial L}{\\partial v}=(\\hat y-y)h,\\qquad \\frac{\\partial L}{\\partial w_j}=(\\hat y-y)v(1-h^2)x_j"
    }
  ],
  "example": {
    "prompt": {
      "zh": "令 $x=(0.5,1)$，$v=1,c=0,y=0.5$。只更新 $v$，步长 0.1。",
      "en": "Use $x=(0.5,1)$, $v=1,c=0,y=0.5$. Update only $v$ with learning rate 0.1."
    },
    "solution": {
      "zh": "$z=1$，$h=0.761594$，残差为正。梯度约 0.19923，更新后 $v\\approx0.98008$。输入与标签均未变化。",
      "en": "Here $z=1$, $h=0.761594$ and the residual is positive. The gradient is about 0.19923 and the updated $v$ is about 0.98008. Both input and label stay fixed."
    }
  },
  "exercise": {
    "prompt": {
      "zh": "在 $x=(0.2,0.6)$ 且 $y\\ne0$ 时，输出端和输入端的权重梯度都为零吗？",
      "en": "At $x=(0.2,0.6)$ and nonzero $y$, do both output and input weights receive zero gradient?"
    },
    "solution": {
      "zh": "此时 $h=0$，所以读出权重的梯度为零；但 $1-h^2=1$，若 $v\\ne0$，输入权重通常有梯度。",
      "en": "Here $h=0$ and the readout-weight gradient is zero. The local tanh slope equals one, so input weights generally receive a gradient for nonzero $v$."
    }
  },
  "links": [
    {
      "label": {
        "zh": "MLP 读出与反向传播",
        "en": "MLP readout and backpropagation"
      },
      "href": "#/prep?chapter=ml-2"
    },
    {
      "label": {
        "zh": "H₂ 交互训练",
        "en": "Interactive H₂ training"
      },
      "href": "#/h2"
    }
  ],
  "demo": {
    "label": {
      "zh": "输入 x₂，固定 x₁=0.5",
      "en": "Input x₂ at x₁=0.5"
    },
    "min": -2,
    "max": 2,
    "step": 0.05,
    "value": 1,
    "calculate": x => Math.tanh(x),
    "output": {
      "zh": "隐藏响应 h",
      "en": "Hidden response h"
    },
    "unit": ""
  }
},
{
  "id": "03",
  "pages": [
    6,
    11,
    12,
    13,
    50
  ],
  "title": {
    "zh": "用同一能量模型学习数值与斜率",
    "en": "Learning values and slopes from one energy model"
  },
  "question": {
    "zh": "坐标导数和参数导数在同一计算图上从哪里分叉？",
    "en": "Where do coordinate and parameter derivatives diverge on one graph?"
  },
  "goals": [
    {
      "zh": "把一帧的力标签整理为笛卡尔分量",
      "en": "Organize one frame’s force labels by Cartesian component"
    },
    {
      "zh": "计算联合损失的一项混合导数",
      "en": "Compute a mixed derivative in the joint loss"
    }
  ],
  "symbols": {
    "zh": "$N$ 为原子数。能量尺度 $E_*$ 用 eV，力尺度 $F_*$ 用 eV/Å，$\\lambda_F$ 是两项无量纲误差的权重。",
    "en": "$N$ counts atoms. $E_*$ is an energy scale in eV, $F_*$ a force scale in eV/Å, and $\\lambda_F$ weights two dimensionless errors."
  },
  "steps": [
    {
      "title": {
        "zh": "先固定参数，再动坐标",
        "en": "Hold parameters fixed and move a coordinate"
      },
      "body": {
        "zh": "一个八原子构型只有一个总能量标签，却可有 24 个笛卡尔力标签。对总能量求导必须穿过所有读取该坐标的局域能量项。用于反传的是总和，每个原子的能量分解本身可以依模型而变。",
        "en": "One eight-atom configuration has a single total-energy label and can have 24 force components. Differentiating total energy must reach every local contribution that reads the moved coordinate. Atomic-energy decompositions can differ across models even when their total agrees."
      },
      "formula": "E_\\theta=\\sum_i\\varepsilon_i,\\qquad F_{j\\alpha}=-\\sum_i\\frac{\\partial\\varepsilon_i}{\\partial R_{j\\alpha}}"
    },
    {
      "title": {
        "zh": "先数分母，再合并误差",
        "en": "Count the denominator before combining errors"
      },
      "body": {
        "zh": "对 P13 的一帧，能量残差是一项，力残差有 $3N$ 项。分别除以具有对应单位的尺度再平方。多帧且原子数不等时，还须说明是每帧先平均还是跨全部力分量平均，大体系在两种规则中的权重可能不同。",
        "en": "For a single frame in P13 there is one energy residual and there are $3N$ force residuals. Divide each by its physical scale before squaring. For frames of unequal size, averaging per frame or over all components can give large structures different weights."
      },
      "formula": "L=\\left(\\frac{E_\\theta-E_{\\rm ref}}{E_*}\\right)^2+\\frac{\\lambda_F}{3N}\\sum_{j,\\alpha}\\left(\\frac{F_{j\\alpha}-F^{\\rm ref}_{j\\alpha}}{F_*}\\right)^2"
    },
    {
      "title": {
        "zh": "再固定构型，更新参数",
        "en": "Hold the geometry fixed and update a parameter"
      },
      "body": {
        "zh": "在一维教学模型中取无量纲坐标 $x=(r-r_0)/(1\\,\\mathrm{Å})$，规定能量单位为 1 eV。力以 eV/Å 报告。对 $w$ 求力残差的导数时，计算图穿过先前的坐标求导；这一项即参数与坐标的混合导数。",
        "en": "Use the dimensionless displacement $x=(r-r_0)/(1\\,\\mathrm{Å})$, an energy unit of 1 eV and force units of eV/Å. When differentiating the force residual with respect to $w$, the graph passes through the earlier coordinate differentiation. The resulting derivative mixes a parameter and a coordinate."
      },
      "formula": "\\hat y=w x^2,\\quad \\hat f=-2wx,\\quad \\partial_w\\hat f=-2x"
    }
  ],
  "example": {
    "prompt": {
      "zh": "只取一条径向力，$x=0.5,w=1$，参考值 $y=0.20,f=-1.20$。令两项权重均为 1。",
      "en": "Use one radial force, $x=0.5,w=1$, reference values $y=0.20,f=-1.20$ and unit weights."
    },
    "solution": {
      "zh": "预测为 0.25 和 −1。能量与力的平方误差分别为 0.0025 和 0.04。能量项梯度为 $2(0.05)(0.25)=0.025$，力项为 $2(0.20)(-1)=-0.4$，梯度和为 −0.375。此例只有一个独立径向标签。",
      "en": "The predictions are 0.25 and −1. Squared errors are 0.0025 and 0.04. The energy gradient contributes $2(0.05)(0.25)=0.025$ and the force gradient contributes $2(0.20)(-1)=-0.4$, totaling −0.375. This example uses one radial label."
    }
  },
  "exercise": {
    "prompt": {
      "zh": "若 $\\lambda_F=0$，模型还会产生保守力吗？若只有力标签，能确定能量零点吗？",
      "en": "With $\\lambda_F=0$, are the forces conservative? With only forces, can the energy zero be determined?"
    },
    "solution": {
      "zh": "只要始终取同一可微能量的负梯度，力就是保守的。添加任何常量都不改变力，需要能量锚点才能固定零点。",
      "en": "Forces remain conservative when they are the negative gradient of the same differentiable energy. An arbitrary additive constant changes no force; an energy anchor is needed to fix the zero."
    }
  },
  "links": [
    {
      "label": {
        "zh": "联合训练与外推",
        "en": "Joint training and extrapolation"
      },
      "href": "#/prep?chapter=ml-5"
    },
    {
      "label": {
        "zh": "H₂ 能量与力",
        "en": "H₂ energy and forces"
      },
      "href": "#/h2"
    }
  ],
  "demo": {
    "label": {
      "zh": "力损失权重 λF",
      "en": "Force-loss weight λF"
    },
    "min": 0,
    "max": 2,
    "step": 0.025,
    "value": 1,
    "calculate": w => 0.025 - 0.4*w,
    "output": {
      "zh": "总损失对 w 的梯度",
      "en": "Total-loss gradient with respect to w"
    },
    "unit": ""
  }
},
{
  "id": "04",
  "pages": [
    14,
    15,
    16,
    17,
    18,
    40
  ],
  "title": {
    "zh": "构造邻域并保证边界上的力连续",
    "en": "Constructing neighborhoods with continuous cutoff forces"
  },
  "question": {
    "zh": "原子跨过晶胞边界和截断球时，哪两次处理必须分开？",
    "en": "What must be handled separately at a cell boundary and at a cutoff?"
  },
  "goals": [
    {
      "zh": "写出带整数镜像的邻边",
      "en": "Index an edge by its integer periodic image"
    },
    {
      "zh": "沿乘积求导核对截断处的左右极限",
      "en": "Use a product rule to check one-sided cutoff limits"
    }
  ],
  "symbols": {
    "zh": "$H$ 的列是晶格矢量，$n$ 为整数三元组，$r_c$ 是截断半径，均匀转动时也须转动晶胞。",
    "en": "Columns of $H$ are lattice vectors, $n$ is an integer triplet and $r_c$ is a cutoff. Rotate the cell with the atoms in a rigid rotation."
  },
  "steps": [
    {
      "title": {
        "zh": "同一原子编号的不同镜像",
        "en": "Distinguish different images of one atom"
      },
      "body": {
        "zh": "先构造相对位移以消去整体平移，再按距离筛边。P16 的镜像标识能区分同一原子编号在相邻晶胞中的多个邻居。只有在合适的晶格和截断条件下才可只保留最近镜像。",
        "en": "Relative displacements remove common translations. Filter the resulting images by distance. The image index in P16 distinguishes several occurrences of the same atom in neighboring cells. Keeping a single nearest image requires a compatible cell and cutoff."
      },
      "formula": "d_{ij,n}=R_j+Hn-R_i,\\qquad 0<\\|d_{ij,n}\\|<r_c"
    },
    {
      "title": {
        "zh": "能量不变如何约束力",
        "en": "How energy invariance constrains forces"
      },
      "body": {
        "zh": "P18 把整个三原子构型转动。设正交矩阵 $Q$ 作用于每个坐标。对能量等式两边应用链式法则，再用 $Q^TQ=I$，逐原子力便随坐标一起转。若置换同元素原子，逐原子输出也应随行交换。",
        "en": "P18 rotates all three atoms. Apply an orthogonal $Q$ to each position. Differentiate the energy identity and use $Q^TQ=I$; each force rotates with the positions. Permuting identical atoms permutes per-atom output rows."
      },
      "formula": "E(QR)=E(R)\\quad\\Longrightarrow\\quad Q^{T}\\nabla E(QR)=\\nabla E(R),\\quad F_i(QR)=QF_i(R)"
    },
    {
      "title": {
        "zh": "让消失的边平滑退出",
        "en": "Switch a disappearing edge off smoothly"
      },
      "body": {
        "zh": "令单边能量为平滑函数 $g(r)$ 与包络的乘积，截断外恒为零。包络在边界取零，可衔接能量；其一阶导数也为零，可衔接力。余弦包络通常有非零的内侧二阶导数；P16 的五次包络能进一步匹配二阶。",
        "en": "Write one edge energy as a smooth $g(r)$ times an envelope, set to zero outside. Vanishing envelope gives energy continuity; vanishing first derivative also matches the force. A cosine envelope generally has nonzero inner curvature, whereas the quintic envelope of P16 can match the second derivative as well."
      },
      "formula": "u=r/r_c,\\quad f_c=(1+\\cos\\pi u)/2\\ (0\\le u<1),\\quad F_r=-g'f_c-g f_c'"
    }
  ],
  "example": {
    "prompt": {
      "zh": "用 P16 的 $r_c=1.22$ Å，并令 $g=1$ eV。对半径一半处算出能量和力。",
      "en": "Use $r_c=1.22$ Å from P16 and $g=1$ eV. Find the energy and force halfway to the cutoff."
    },
    "solution": {
      "zh": "$u=1/2$，能量为 0.5 eV，$F_r=\\pi/(2r_c)\\approx1.288$ eV/Å。若把对 $u$ 的导数直接当成力，就遗漏了因子 $1/r_c$。",
      "en": "At $u=1/2$ the energy is 0.5 eV and $F_r=\\pi/(2r_c)\\approx1.288$ eV/Å. A derivative with respect to $u$ alone would miss the $1/r_c$ factor."
    }
  },
  "exercise": {
    "prompt": {
      "zh": "把截断内的单边能量换为 $1-u$ eV，截断外保持零。穿越边界时有什么可观测的跳变？",
      "en": "Replace the inner edge energy by $1-u$ eV and keep zero outside. What jumps when the edge crosses the boundary?"
    },
    "solution": {
      "zh": "能量两边同为零；力从内侧的 $1/r_c$ eV/Å 跳到零（半径以 Å 代入），恰在边界无法指定唯一导数。",
      "en": "The energy tends to zero on both sides. In numerical Å units the force jumps from $1/r_c$ eV/Å inside to zero outside, with no unique derivative at the boundary."
    }
  },
  "links": [
    {
      "label": {
        "zh": "几何与对称性",
        "en": "Geometry and symmetry"
      },
      "href": "#/symmetry"
    },
    {
      "label": {
        "zh": "平滑截断",
        "en": "Smooth cutoffs"
      },
      "href": "#/prep?chapter=05b"
    }
  ],
  "demo": {
    "label": {
      "zh": "距离 / Å",
      "en": "Distance / Å"
    },
    "min": 0,
    "max": 1.5,
    "step": 0.01,
    "value": 0.61,
    "calculate": r => r < 1.22 ? Math.PI*Math.sin(Math.PI*r/1.22)/(2*1.22) : 0,
    "output": {
      "zh": "余弦包络的径向力",
      "en": "Radial force for the cosine envelope"
    },
    "unit": "eV/Å"
  }
},
{
  "id": "05",
  "pages": [
    19,
    20,
    21,
    22,
    23,
    38
  ],
  "title": {
    "zh": "ACSF 如何区分距离、夹角与元素",
    "en": "How ACSF separates distances, angles and species"
  },
  "question": {
    "zh": "固定两条中心键，只弯曲夹角，哪一组指纹最先改变？",
    "en": "With both central bonds fixed, which fingerprint channels first respond to bending?"
  },
  "goals": [
    {
      "zh": "从逐邻居和过渡到逐邻居对求和",
      "en": "Move from a neighbor sum to a sum over neighbor pairs"
    },
    {
      "zh": "区分元素分槽数与实际邻居对数",
      "en": "Distinguish the channel count from the number of physical pairs"
    }
  ],
  "symbols": {
    "zh": "$\\mu$ 用 Å，$\\eta$ 用 Å⁻²，$\\lambda=\\pm1$，$\\zeta$ 控制角度选择性。",
    "en": "$\\mu$ is in Å, $\\eta$ in Å⁻², $\\lambda=\\pm1$ and $\\zeta$ controls angular selectivity."
  },
  "steps": [
    {
      "title": {
        "zh": "选择元素和径向探针",
        "en": "Choose an element and a radial probe"
      },
      "body": {
        "zh": "固定中心 i，仅取元素为 Z 的邻居。每个邻居的贡献是距探针中心的高斯响应乘截断包络。按元素求和保证同种邻居互换顺序后通道不变。增大 η 会把探针集中在更窄的距离范围。",
        "en": "Fix a center i and select neighbors of species Z. Multiply a Gaussian centered at the target distance by the cutoff envelope for each neighbor. Summing within species preserves invariance to their order. Increasing η narrows the range of distances probed."
      },
      "formula": "G^2_{i,Z}=\\sum_{j:Z_j=Z} e^{-\\eta(r_{ij}-\\mu)^2}f_c(r_{ij})"
    },
    {
      "title": {
        "zh": "寻找径向描述的退化",
        "en": "Find a degeneracy of radial features"
      },
      "body": {
        "zh": "P21 中两条中心键均为 1.5 Å。把探针放在这个半径，两邻居对径向通道的响应之和约为 1.7071，与夹角无关。邻居之间的距离却在弯曲时变化。一个含邻居间边的模型可能通过该距离区分构型。",
        "en": "P21 fixes both central bonds at 1.5 Å. Center the probe at that radius and the two contributions sum to about 1.7071 for any angle. The inter-neighbor distance does change on bending. A model that includes the edge between those neighbors may distinguish the two structures through its length."
      },
      "formula": "r_{jk}^2=2r^2(1-\\cos\\theta),\\qquad G^2=2 f_c(1.5)\\quad(r_c=6\\ {\\rm Å})"
    },
    {
      "title": {
        "zh": "从单对角响应到整条通道",
        "en": "Build a complete angular channel"
      },
      "body": {
        "zh": "P22 的单对角因子与三个距离的指数衰减和三个截断权重相乘，才是一对邻居的完整贡献。给定两个 H 和两个 O，六个无序几何对分成 HH 一对、HO 四对、OO 一对。实现时若对同种元素遍历有序对，需要明确双计数与系数约定。",
        "en": "The angular factor in P22 is multiplied by an exponential of three squared distances and three cutoff factors. Two H and two O neighbors yield six unordered physical pairs, partitioned as one HH, four HO and one OO. Enumerating ordered same-species pairs requires an explicit double-counting convention."
      },
      "formula": "a(\\theta)=2^{1-\\zeta}(1+\\lambda\\cos\\theta)^\\zeta,\\qquad D=S K_r+\\tfrac12 S(S+1)K_a"
    }
  ],
  "example": {
    "prompt": {
      "zh": "取 $\\zeta=1,\\lambda=+1$。将夹角从 60° 增至 120°，对照径向值、单对角因子和邻居间距。",
      "en": "Set $\\zeta=1,\\lambda=+1$. Compare the radial channel, angular factor and inter-neighbor distance at 60° and 120°."
    },
    "solution": {
      "zh": "径向值都是 1.7071。角因子从 1.5 减至 0.5；间距从 1.50 增到 $1.5\\sqrt3\\approx2.598$ Å。若模型只对两条中心键求成对能，能量相同；读取角度的势可以给出不同能量。",
      "en": "The radial channel is 1.7071 in both cases. The angular factor falls from 1.5 to 0.5 while the separation grows from 1.50 to $1.5\\sqrt3\\approx2.598$ Å. A pair energy using only the two central bonds is unchanged. An angle-sensitive potential can yield different energies."
    }
  },
  "exercise": {
    "prompt": {
      "zh": "加入第三种邻居元素，每种元素有两个径向探针，每种无序元素对有三个角向探针。指纹有多长？",
      "en": "With three neighbor species, two radial probes per species and three angular probes per unordered species pair, how long is the fingerprint?"
    },
    "solution": {
      "zh": "6 个径向通道与 $6\\times3=18$ 个角向通道，共 24 个。某个构型缺少某个元素时相应槽可以为零，网络输入宽度固定。",
      "en": "There are 6 radial channels and $6\\times3=18$ angular channels, for 24 in total. Missing species can give zero entries while the network input width stays fixed."
    }
  },
  "links": [
    {
      "label": {
        "zh": "ACSF 计算实验",
        "en": "ACSF calculation"
      },
      "href": "#/acsf"
    },
    {
      "label": {
        "zh": "ACSF/BPNN 模型章",
        "en": "ACSF/BPNN chapter"
      },
      "href": "#/prep?chapter=model-acsf-bpnn"
    }
  ],
  "demo": {
    "label": {
      "zh": "键角 / °",
      "en": "Bond angle / °"
    },
    "min": 30,
    "max": 150,
    "step": 1,
    "value": 60,
    "calculate": a => 1 + Math.cos(a*Math.PI/180),
    "output": {
      "zh": "一对邻居的角因子",
      "en": "Angular factor for one pair"
    },
    "unit": ""
  }
},
{
  "id": "06",
  "pages": [
    24,
    25,
    26,
    27,
    28,
    45
  ],
  "title": {
    "zh": "由球面基展开得到 SOAP 功率谱",
    "en": "From a spherical basis expansion to the SOAP power spectrum"
  },
  "question": {
    "zh": "球谐系数随结构旋转改变，为什么仍可用它比较环境？",
    "en": "How can rotating spherical coefficients yield an orientation-independent comparison?"
  },
  "goals": [
    {
      "zh": "区分空间中的密度与一个基上的系数",
      "en": "Separate the spatial density from its basis coefficients"
    },
    {
      "zh": "复算讲稿表中的同阶内积",
      "en": "Reproduce a same-degree contraction from the slides"
    }
  ],
  "symbols": {
    "zh": "$n$ 是径向编号，$\\ell$ 为角阶，每阶有 $2\\ell+1$ 个分量。下文使用实数基，P27 表中列的是 $100c$。",
    "en": "$n$ indexes radial functions, $\\ell$ is angular degree with $2\\ell+1$ components. We use a real basis; P27 tabulates $100c$."
  },
  "steps": [
    {
      "title": {
        "zh": "密度是待展开的函数",
        "en": "The density is the function to expand"
      },
      "body": {
        "zh": "P24 用邻居的位置作为高斯中心，同元素的峰相加。在空间一点上读取的是密度而非原子编号。将高斯宽度增大，会减弱窄小几何差异。元素拆分后可另行计算 H 与 O 通道的相关性。",
        "en": "P24 places Gaussian peaks on the neighboring positions and sums peaks of the same element. Evaluating the function at a position reports density. Wider Gaussians smooth fine geometric differences. Separate species densities also allow H–O cross-correlations."
      },
      "formula": "\\rho^Z_i(\\mathbf r)=\\sum_{j:Z_j=Z} f_c(r_{ij})\\exp[-\\|\\mathbf r-\\mathbf r_{ij}\\|^2/(2\\sigma^2)]"
    },
    {
      "title": {
        "zh": "投影前先确认基序和归一化",
        "en": "Fix the basis order and normalization before projecting"
      },
      "body": {
        "zh": "径向模式和方向模式的乘积构成空间模板。将密度乘模板，在截断球内积分得到一个系数。P25 的一阶实基按 y、z、x 排列并采用球面积分归一化；常见 e3nn component 归一化的一阶 Cartesian 顺序为 x、y、z，比较数字前需要换序与缩放。",
        "en": "A radial mode times an angular mode gives a spatial template. Integrating its product with the density inside the cutoff ball gives a coefficient. P25 uses integral normalization and orders its real first-degree components as y,z,x. The e3nn component-normalized Cartesian first-degree example uses x,y,z; align order and scale before comparing numbers."
      },
      "formula": "c_{n\\ell m}=\\int_0^{r_c}r^2dr\\int d\\Omega\\,\\rho(\\mathbf r)g_n(r)Y_{\\ell m}^*(\\hat r)"
    },
    {
      "title": {
        "zh": "把同阶的全部分量一起收缩",
        "en": "Contract all components of a degree"
      },
      "body": {
        "zh": "旋转使两行同阶系数乘同一个正交矩阵。取内积后矩阵相消，不同径向模式之间的关联却能保留。P28 用归一化功率谱比较两种不同环境；转动整个环境与只转动其中几个邻居是不同的试验。",
        "en": "Two coefficient vectors at the same degree transform with the same orthogonal matrix. It cancels in their inner product while correlations between different radial modes survive. P28 compares normalized power spectra. Rotating the entire structure is a different operation from rotating only a subset of neighbors."
      },
      "formula": "q=c_n^\\dagger c_{n'},\\qquad p=\\pi\\sqrt{8/(2\\ell+1)}\\,q,\\qquad (Dc_n)^\\dagger(Dc_{n'})=q"
    }
  ],
  "example": {
    "prompt": {
      "zh": "P27 给 $100c_1=(5.024,0.835,4.826)$，$100c_2=(-0.503,-0.126,1.051)$。求未加权和加权的交叉功率。",
      "en": "P27 gives $100c_1=(5.024,0.835,4.826)$ and $100c_2=(-0.503,-0.126,1.051)$. Compute the raw and angular-weighted cross power."
    },
    "solution": {
      "zh": "逐列相乘求和得到 2.439844（用显示值）；再除以 $100^2$ 得 $q\\approx2.44\\times10^{-4}$，乘 $\\pi\\sqrt{8/3}$ 得 $p\\approx1.25\\times10^{-3}$。数值受表格舍入影响。",
      "en": "Summing the three products gives about 2.44 in the displayed scale. Divide by $100^2$ for $q\\approx2.44\\times10^{-4}$; multiplication by $\\pi\\sqrt{8/3}$ gives $p\\approx1.25\\times10^{-3}$. The table is rounded."
    }
  },
  "exercise": {
    "prompt": {
      "zh": "方向为 $(0,0.6,0.8)$ 时，列出 P25 的一阶球谐，再列出 component 基。其分量模平方相差几倍？",
      "en": "For direction $(0,0.6,0.8)$, compute the P25 first-degree harmonics and their component-normalized counterparts. How do squared norms compare?"
    },
    "solution": {
      "zh": "讲稿给 $\\sqrt{3/(4\\pi)}(0.6,0.8,0)$；component 基给 $\\sqrt3(0,0.6,0.8)$。平方模比为 $4\\pi$。两边各自同时旋转两组系数，内积都保持。",
      "en": "The slide gives $\\sqrt{3/(4\\pi)}(0.6,0.8,0)$, the component basis $\\sqrt3(0,0.6,0.8)$. Squared norms differ by $4\\pi$. Simultaneously rotating two coefficient vectors preserves the inner product in either convention."
    }
  },
  "links": [
    {
      "label": {
        "zh": "球谐与密度重建",
        "en": "Spherical harmonics and density"
      },
      "href": "#/prep?chapter=02b"
    },
    {
      "label": {
        "zh": "SOAP 与核回归",
        "en": "SOAP and kernel regression"
      },
      "href": "#/soap?mode=train"
    }
  ],
  "demo": {
    "label": {
      "zh": "共同转动两行系数 / °",
      "en": "Rotate both coefficient rows / °"
    },
    "min": 0,
    "max": 180,
    "step": 5,
    "value": 0,
    "calculate": a => {const t=a*Math.PI/180, c=Math.cos(t), s=Math.sin(t); const v=[5.024,.835,4.826], w=[-.503,-.126,1.051]; const rot=([y,z,x])=>[s*x+c*y,z,c*x-s*y]; const u=rot(v), b=rot(w); return u.reduce((z,n,i)=>z+n*b[i],0)/10000;},
    "output": {
      "zh": "未加权内积 q",
      "en": "Unweighted cross power q"
    },
    "unit": ""
  }
},
{
  "id": "07",
  "pages": [
    28,
    29,
    30,
    31,
    32,
    33,
    44
  ],
  "title": {
    "zh": "ACE 中的密度乘积怎样产生多体相关",
    "en": "How density products produce many-body correlations in ACE"
  },
  "question": {
    "zh": "不显式遍历所有邻居对，能否算出它们的总贡献？",
    "en": "Can all pair contributions be summed without enumerating every neighbor pair?"
  },
  "goals": [
    {
      "zh": "将两份邻居和展开为有序双和",
      "en": "Expand two pooled channels into an ordered double sum"
    },
    {
      "zh": "独立辨认角阶、关联阶和消息轮数",
      "en": "Distinguish angular degree, correlation order and message depth"
    }
  ],
  "symbols": {
    "zh": "$A$ 是邻居聚合量，$\\nu$ 数相乘的因子，$\\ell$ 是角阶。读出系数承担把基值换成 eV 的单位。",
    "en": "$A$ is a pooled neighbor channel, $\\nu$ counts factors, and $\\ell$ labels angular degree. Readout coefficients convert basis products to energy units."
  },
  "steps": [
    {
      "title": {
        "zh": "先按元素、半径、方向加权",
        "en": "Pool species, radial and directional factors"
      },
      "body": {
        "zh": "P30 的单邻居基先筛元素，按距离取径向响应，再读一组球谐。每条边都向相同的分量槽累加。邻居重排只改变求和次序。对于一阶、单位径向权重且略去归一化常数的教学例，聚合量就是单位方向之和。",
        "en": "The P30 one-neighbor basis selects species, weights a radial response and evaluates the spherical harmonics. Each edge accumulates into the same component slots. Relabeling reorders the sum. At first degree, unit radial weights and suppressed normalization constants reduce the toy channel to a sum of unit directions."
      },
      "formula": "A_{a\\ell m}=\\sum_j {\\bf1}_{Z_j=Z_a}R_{n\\ell}(r_{ij})Y_{\\ell m}(\\hat r_{ij})"
    },
    {
      "title": {
        "zh": "展开聚合量的平方",
        "en": "Expand a pooled square"
      },
      "body": {
        "zh": "P31 的聚合后相乘等价于两个独立邻居索引求和。这包括索引相同的自身项。对中心和两个不同邻居，一项最多显式涉及三个原子；碰到重复邻居时涉及的不同原子更少。直接形成两个向量和再点乘，避免逐项构造邻居对表。",
        "en": "Multiplying after pooling in P31 is equivalent to two independent neighbor sums, including terms with identical indices. With a center and two distinct neighbors an individual term involves at most three atoms, fewer when a neighbor repeats. Pooling each vector before taking a dot product avoids constructing an explicit neighbor-pair table."
      },
      "formula": "A\\!\\cdot\\!A=\\sum_{j,k}u_j\\!\\cdot\\!u_k=\\sum_j\\|u_j\\|^2+\\sum_{j\\ne k}u_j\\!\\cdot\\!u_k"
    },
    {
      "title": {
        "zh": "将基耦合到能量允许的类型",
        "en": "Project basis products onto a scalar readout"
      },
      "body": {
        "zh": "P32 在两个一阶通道的九个乘积中选取三个对角项求归一化迹。选定不变基之后，线性 ACE 以常系数求和。坐标通过径向函数、球谐和乘积非线性地影响基值。MACE 在 P44 还可把这一中心的更新状态送入下一轮。",
        "en": "P32 takes a normalized trace over three diagonal entries of a nine-component product. Linear ACE sums the resulting invariant bases with coefficients. Coordinates enter nonlinearly through radial functions, harmonics and products. In P44 MACE can also send the updated center state to another interaction layer."
      },
      "formula": "B^{0e}=(A_1\\cdot A_2)/\\sqrt3,\\qquad \\varepsilon_i=\\sum_\\gamma c_\\gamma B^{0e}_{i\\gamma}"
    }
  ],
  "example": {
    "prompt": {
      "zh": "两个单位邻居夹 60°，取相同通道 $A_1=A_2$。用四项和及直接点积计算未归一化的 $A\\cdot A$。",
      "en": "Take two unit neighbors at 60° and set $A_1=A_2$. Compute the unnormalized $A\\cdot A$ by two routes."
    },
    "solution": {
      "zh": "有序双和为 $1+0.5+0.5+1=3$；显式向量和为 $(1.5,\\sqrt3/2,0)$，模平方也是 3。按 P32 的标量基约定还要除以 $\\sqrt3$。",
      "en": "The ordered sum gives $1+0.5+0.5+1=3$. The vector sum is $(1.5,\\sqrt3/2,0)$ with squared norm 3. Divide by $\\sqrt3$ for the normalized scalar convention of P32."
    }
  },
  "exercise": {
    "prompt": {
      "zh": "能否仅因增加 $\\ell_{\\max}$ 就把这个二因子基变成三邻居显式乘积？多做一轮消息又怎样？",
      "en": "Does raising $\\ell_{\\max}$ turn this two-factor basis into an explicit three-neighbor product? What changes with another message round?"
    },
    "solution": {
      "zh": "增加角阶提供更细角向分辨，因子数仍为二。三份聚合量相乘才有三个独立邻居索引；增加传播轮数可以让邻居已有的环境信息进入中心。",
      "en": "Higher degree resolves finer angular variation but still uses two factors. Three pooled factors provide three independent neighbor indices. Another message round can bring a neighbor’s own environment to the center."
    }
  },
  "links": [
    {
      "label": {
        "zh": "ACE 数学推导",
        "en": "ACE derivation"
      },
      "href": "#/prep?chapter=10a"
    },
    {
      "label": {
        "zh": "MACE 高阶关联",
        "en": "MACE correlations"
      },
      "href": "#/mace?mode=train"
    }
  ],
  "demo": {
    "label": {
      "zh": "两条方向的夹角 / °",
      "en": "Angle between directions / °"
    },
    "min": 0,
    "max": 180,
    "step": 1,
    "value": 60,
    "calculate": a => 2+2*Math.cos(a*Math.PI/180),
    "output": {
      "zh": "有序双和 A·A",
      "en": "Ordered double sum A·A"
    },
    "unit": ""
  }
},
{
  "id": "08",
  "pages": [
    34,
    35,
    36,
    37,
    38,
    39
  ],
  "title": {
    "zh": "构图决定一次消息能看见谁",
    "en": "Which neighbors a message can reach"
  },
  "question": {
    "zh": "固定同一套权重，仅改构图规则，输出为何会改变？",
    "en": "Why can changing the graph alter the output at fixed weights?"
  },
  "goals": [
    {
      "zh": "把化学键和半径图分别写成有向边",
      "en": "Construct directed edges for chemical and radius graphs"
    },
    {
      "zh": "沿真实传播次序区分一跳和两跳",
      "en": "Distinguish one and two hops in update order"
    }
  ],
  "symbols": {
    "zh": "$h_i^{(t)}$ 是第 $t$ 轮节点特征，$j\\to i$ 表示发送给中心的入边。$r_c$ 与距离均以 Å 计。",
    "en": "$h_i^{(t)}$ is a node feature at layer $t$. An edge $j\\to i$ sends to the center. Distances and $r_c$ are measured in Å."
  },
  "steps": [
    {
      "title": {
        "zh": "从坐标表得到有向边表",
        "en": "Turn a coordinate table into directed edges"
      },
      "body": {
        "zh": "P36 的乙醇例中，O2 的共价键邻居只有 C1、H3。选严格小于 2.5 Å 的距离规则时，C0、H4、H5 也进入局部环境。先明确图上有哪些边，再问一个角度能否改变距离消息。元素嵌入只需对相同元素共享查表。",
        "en": "In P36 ethanol, O2 is bonded to C1 and H3. Using the strict 2.5 Å cutoff adds C0, H4 and H5 to its spatial neighborhood. Enumerate edges before asking whether bending can affect distance messages. Identical species share the same initial embedding lookup."
      },
      "formula": "\\mathcal E=\\{(j,i):0<r_{ij}<r_c\\},\\qquad h_i^{(0)}={\\rm Emb}(Z_i)"
    },
    {
      "title": {
        "zh": "同步更新，再扩大依赖范围",
        "en": "Update synchronously before expanding the receptive field"
      },
      "body": {
        "zh": "P37 沿右碳、左碳、左氧追踪两跳。第一轮的氧只能读取左碳的旧状态。先把所有边的消息算好再写各节点，可防止原地循环把两轮计算混成一轮。第二轮氧才可经左碳读取右碳的信息。",
        "en": "P37 follows the right carbon to the left carbon and then the oxygen. In the first layer oxygen can read only the left carbon’s old state. Compute every edge message before writing new node states. This prevents an in-place loop from accidentally performing part of the next layer."
      },
      "formula": "m_{ji}^{(t)}=M(h_j^{(t)},h_i^{(t)},r_{ij}),\\quad h_i^{(t+1)}=U(h_i^{(t)},\\sum_jm_{ji}^{(t)})"
    },
    {
      "title": {
        "zh": "分清邻居求和和结构求和",
        "en": "Separate neighbor aggregation from structure readout"
      },
      "body": {
        "zh": "P39 的连续滤波器把相同距离映到同一组滤波权重，再逐通道乘邻居特征。同元素可因邻域不同在更新后具有不同特征。每个节点经共享读出得到能量贡献，然后再对所有节点求和。",
        "en": "The continuous filter of P39 maps equal distances to equal channel weights, which multiply neighboring features. Atoms of the same species can have different states after interacting with different neighborhoods. A shared site readout produces contributions that are then summed across the entire structure."
      },
      "formula": "m_{ji}=W(r_{ij})\\odot h_j,\\qquad E=\\sum_i g(h_i^{(T)})"
    }
  ],
  "example": {
    "prompt": {
      "zh": "用线形三节点 O–C–C 表示两跳，初值 $(1,2,3)$，每条边权重 $w=0.5$；新值等于旧值加所有入边加权和。",
      "en": "Use a three-node O–C–C chain with initial values $(1,2,3)$ and common edge weight $w=0.5$. Add the weighted incoming sum to each old state."
    },
    "solution": {
      "zh": "第一轮为 $(2,4,4)$；第二轮 O 得 $2+0.5\\times4=4$。只把最右的初值由 3 改为 4，第一轮 O 仍是 2，第二轮增至 4.25。新增依赖的系数正好是 $w^2$。",
      "en": "Layer one gives $(2,4,4)$. Layer-two oxygen is $2+0.5\\times4=4$. Raising the far-right initial value from 3 to 4 leaves first-layer oxygen at 2 and raises second-layer oxygen to 4.25. Its new dependence has coefficient $w^2$."
    }
  },
  "exercise": {
    "prompt": {
      "zh": "两条 O–H 键都为 1 Å。在 60° 与 90° 时，取 1.25 Å 截断，哪个图中有 H–H 边？",
      "en": "Two O–H bonds are 1 Å. At 60° and 90°, which radius graph contains an H–H edge for a 1.25 Å cutoff?"
    },
    "solution": {
      "zh": "两种几何的 H–H 距离分别为 1 和 $\\sqrt2$ Å。前者有该边，后者没有。即使氧的一跳中心键等长，氢节点的状态也可能不同并在下一轮回传。",
      "en": "The H–H distances are 1 and $\\sqrt2$ Å. The edge exists only at 60°. Identical central bond lengths in the first layer can coexist with different H states that propagate back in the following layer."
    }
  },
  "links": [
    {
      "label": {
        "zh": "P38 中的 SchNet",
        "en": "SchNet in P38"
      },
      "href": "#/prep?chapter=07a"
    },
    {
      "label": {
        "zh": "标量消息训练",
        "en": "Scalar message training"
      },
      "href": "#/messages?mode=train"
    }
  ],
  "demo": {
    "label": {
      "zh": "最右节点的初值",
      "en": "Far-right initial state"
    },
    "min": 0,
    "max": 6,
    "step": 0.25,
    "value": 3,
    "calculate": h => 2+0.5*(2+0.5*(1+h)),
    "output": {
      "zh": "第二轮氧特征",
      "en": "Oxygen feature after layer two"
    },
    "unit": ""
  }
},
{
  "id": "09",
  "pages": [
    40,
    41,
    42,
    43,
    44,
    45,
    46,
    47,
    48
  ],
  "title": {
    "zh": "从方向通道到偶标量、轴向量与磁矩",
    "en": "From directional channels to scalars, axial vectors and magnetic moments"
  },
  "question": {
    "zh": "同一张九格乘积表，哪些组合能读成能量，哪些可以携带方向？",
    "en": "Which combinations of a nine-entry product can represent energy or carry orientation?"
  },
  "goals": [
    {
      "zh": "分别追踪极向量、轴向量和偶标量",
      "en": "Trace polar vectors, axial vectors and even scalars separately"
    },
    {
      "zh": "读懂 P47 的归一化系数及 P48 的磁态条件",
      "en": "Interpret the normalization in P47 and the magnetic-state condition in P48"
    }
  ],
  "symbols": {
    "zh": "$Q$ 是正交空间变换；$0e,1e,2e$ 分别有 1、3、5 个分量。P45–48 的一阶分量按 $(y,z,x)$ 排序，磁矩单位为 $\\mu_B$。",
    "en": "$Q$ is an orthogonal spatial transformation. The types $0e,1e,2e$ have 1, 3 and 5 components. P45–48 order first-degree components as $(y,z,x)$; magnetic moments use $\\mu_B$."
  },
  "steps": [
    {
      "title": {
        "zh": "把方向作为隐藏特征保留下来",
        "en": "Retain direction in a hidden feature"
      },
      "body": {
        "zh": "P42 从中心指向邻居，单位方向乘距离或元素决定的标量权重，再求和。刚体转动时权重不变，因此可以将同一个旋转从和式中提出。P43 中 PaiNN 携带这种标量与向量，NequIP 将特征按表示类型分组，Allegro 围绕局域有向边组织特征。",
        "en": "P42 weights each center-to-neighbor unit direction by a scalar depending on distance or species, then sums. A common rotation factors out because these weights are unchanged. In P43 PaiNN carries scalars and vectors, NequIP groups features by representation type, and Allegro organizes features around local directed edges."
      },
      "formula": "v_i=\\sum_j w_{ij}\\hat r_{ij},\\qquad v_i(QR)=Qv_i(R)"
    },
    {
      "title": {
        "zh": "用矩阵分解理解 1+3+5",
        "en": "Obtain 1+3+5 by decomposing a matrix"
      },
      "body": {
        "zh": "对两条极向量形成外积。取迹得到一个标量；反对称部分可用三分量轴向量编码；对称部分扣去平均迹留下五个独立分量。空间反演使两个输入各自变号，所以所有乘积都是偶宇称。MACE 的能量读出可使用最终的 0e 通道。",
        "en": "Form the outer product of two polar vectors. Its trace gives a scalar. Its antisymmetric part can be coded as a three-component axial vector. Subtracting the isotropic trace from its symmetric part leaves five components. Inversion changes the sign of each input, giving even parity to all products. MACE can read final 0e channels into energy."
      },
      "formula": "P=uv^T=\\tfrac{\\operatorname{tr}P}{3}I+\\tfrac12(P-P^T)+\\big[\\tfrac12(P+P^T)-\\tfrac{\\operatorname{tr}P}{3}I\\big]"
    },
    {
      "title": {
        "zh": "让读出遵守空间与时间变换",
        "en": "Constrain the readout under spatial and time transformations"
      },
      "body": {
        "zh": "P47 的正交矩阵将九个乘积换到三组标准化分量。P48 取轴向部分，其在空间反射下比普通极向量多一个行列式因子。乘以依赖模平方的标量只改变大小与符号。磁矩对时间反演还要变号；同一几何的相反磁态需要额外的磁态信息。",
        "en": "The orthogonal matrix of P47 changes a nine-entry product to three normalized groups. An axial component gains a determinant factor under a reflection relative to a polar vector. A scalar depending on squared norm can rescale or reverse it. Magnetic moments also reverse under time reversal; opposite magnetic states at the same geometry require additional state information."
      },
      "formula": "a=(u\\times v)/\\sqrt2,\\qquad a(Qu,Qv)=\\det(Q)\\,Qa,\\qquad \\boldsymbol\\mu=b(\\|a\\|^2,\\mathrm{state})a"
    }
  ],
  "example": {
    "prompt": {
      "zh": "按 P47 的 $(y,z,x)$ 次序取 $u=(1,0,0),v=(1,1,0)$。哪个轴向分量非零？",
      "en": "Using the $(y,z,x)$ order of P47, take $u=(1,0,0)$ and $v=(1,1,0)$. Which axial component survives?"
    },
    "solution": {
      "zh": "第一行乘积是 $(1,1,0)$。归一化迹为 $1/\\sqrt3$。按 $(P_{yz}-P_{zy})/\\sqrt2$ 读出沿实验室 x 轴的 $1/\\sqrt2$，位于课件三分量的最后一格。若 $v=u$，反对称部分全为零。",
      "en": "Row one of the outer product is $(1,1,0)$ and the normalized trace is $1/\\sqrt3$. The value $(P_{yz}-P_{zy})/\\sqrt2=1/\\sqrt2$ points along laboratory x, the last entry in the slide’s ordering. For $v=u$ all antisymmetric entries vanish."
    }
  },
  "exercise": {
    "prompt": {
      "zh": "交换 $u,v$，再分别做空间反演和时间反演。哪些操作会改变几何轴向量？",
      "en": "Exchange $u,v$, then consider spatial inversion and time reversal separately. Which operations change the geometric axial vector?"
    },
    "solution": {
      "zh": "交换两输入使叉积反号；将所有位置空间反演时叉积保持。纯几何构造在时间反演下保持，物理磁矩则应换向。这正是读出需注明所选磁态的原因。",
      "en": "Swapping inputs reverses the cross product. Spatial inversion of all positions preserves it. A purely geometric axial vector is unchanged by time reversal, whereas a physical magnetic moment reverses; hence the state condition on the readout."
    }
  },
  "links": [
    {
      "label": {
        "zh": "张量积的理论与实现",
        "en": "Tensor-product theory and its companion implementation"
      },
      "href": "#/prep?chapter=03a"
    },
    {
      "label": {
        "zh": "PaiNN 向量消息",
        "en": "PaiNN vector messages"
      },
      "href": "#/prep?chapter=model-painn"
    },
    {
      "label": {
        "zh": "类型化张量实验",
        "en": "Typed tensor experiment"
      },
      "href": "#/harmonics"
    }
  ],
  "demo": {
    "label": {
      "zh": "v 在 z 方向的分量（P47 基序第二格）",
      "en": "z component of v (second entry in the P47 basis)"
    },
    "min": -2,
    "max": 2,
    "step": 0.1,
    "value": 1,
    "calculate": z => z/Math.SQRT2,
    "output": {
      "zh": "归一化轴向 x 分量",
      "en": "Normalized axial x component"
    },
    "unit": ""
  }
},
{
  "id": "10",
  "pages": [
    4,
    6,
    28,
    33,
    38,
    43,
    49,
    50
  ],
  "title": {
    "zh": "为一个候选势设计能证伪的检验",
    "en": "Designing tests that can falsify a candidate potential"
  },
  "question": {
    "zh": "同一个验证集误差很小，能证明截断、力和外推都可靠吗？",
    "en": "Does a small validation error establish reliable locality, forces and extrapolation?"
  },
  "goals": [
    {
      "zh": "把 P50 的计算图转成独立数值检查",
      "en": "Turn the P50 computation graph into independent tests"
    },
    {
      "zh": "用覆盖范围与基线解释误差",
      "en": "Interpret errors with coverage and baselines"
    }
  ],
  "symbols": {
    "zh": "$E_{\\rm LR}$ 是可选长程项，$h$ 是中心差分步长（Å），RMSE 使用被评估物理量本身的单位。",
    "en": "$E_{\\rm LR}$ is an optional long-range term, $h$ a finite-difference step in Å. RMSE carries the units of the measured target."
  },
  "steps": [
    {
      "title": {
        "zh": "追踪一个截断外的原子",
        "en": "Trace one atom beyond the cutoff"
      },
      "body": {
        "zh": "先画每个原子能的依赖范围，再给图的总能求和。一条严格局域的 A→B 边项对 A 截断外的 C 可以不敏感，但 C 仍可能改变 B 为中心的局部能。若目标存在显著长程静电作用，可另外引入有物理依据的长程项，并对总能一起求力。",
        "en": "Draw the dependency region of each site contribution before summing. A strictly local A→B edge term can be insensitive to C outside A’s cutoff while C changes a B-centered contribution. Long-range electrostatics may call for an additional physical term. Compute forces from the total energy including it."
      },
      "formula": "E=\\sum_i\\varepsilon_i+E_{\\rm LR},\\qquad F_k=-\\partial_{R_k}E"
    },
    {
      "title": {
        "zh": "分别检查几何变换与能量导数",
        "en": "Test geometric transformations and energy derivatives separately"
      },
      "body": {
        "zh": "固定模型，对同一帧施加平移、旋转和一致的同元素重排。总能应保持，力需对齐转动及重排后的行再比较。之后只移动一个笛卡尔分量，改变几个差分步长。前项测试对称结构，后项检查实现中的力是否与能量梯度一致。",
        "en": "Freeze the model. Translate, rotate and consistently permute one geometry. Total energy should be unchanged; align the rotated or permuted force rows before comparison. Then displace just one Cartesian coordinate at several step sizes. These tests examine symmetry and energy–force consistency separately."
      },
      "formula": "F_k^{\\rm FD}(h)=-\\frac{E(R+h e_k)-E(R-h e_k)}{2h},\\qquad \\Delta_F(h)=|F_k-F_k^{\\rm FD}(h)|"
    },
    {
      "title": {
        "zh": "给验证误差写明任务和样本来源",
        "en": "Attach a task and split to every reported error"
      },
      "body": {
        "zh": "对强相关轨迹，先按轨迹、母构型或时间块分组，再划分训练和留出集。单独记录训练键长范围，给短键和长键探针另列结果。与训练集均值预测比较时，对同一批验证构型、同一能量零点计算两种误差。",
        "en": "For correlated trajectories, group by trajectory, parent geometry or time block before assigning held-out examples. Record the range of training bond lengths and report short- and long-bond probes separately. Compare against a training-mean predictor on the same validation structures and energy zero."
      },
      "formula": "\\operatorname{RMSE}_E=\\sqrt{\\tfrac1{N_{\\rm val}}\\sum_{s\\in{\\rm val}}(\\hat E_s-E_s)^2}"
    }
  ],
  "example": {
    "prompt": {
      "zh": "设验证残差为 $(0.01,-0.01,0.02)$ eV，另有一个覆盖外探针残差 $-0.20$ eV。该怎样报告？",
      "en": "Validation residuals are $(0.01,-0.01,0.02)$ eV. A separate extrapolation probe has residual $-0.20$ eV. What should be reported?"
    },
    "solution": {
      "zh": "三帧验证 RMSE 为 $\\sqrt{0.0006/3}=0.01414$ eV，MAE 约 0.01333 eV。单独列出探针残差与它的键长。如果混算四点，得 0.10075 eV，覆盖内外任务被混合。",
      "en": "The three-frame validation RMSE is $\\sqrt{0.0006/3}=0.01414$ eV, with MAE about 0.01333 eV. Report the probe residual and its length separately. Pooling all four gives about 0.10075 eV and mixes distinct coverage regimes."
    }
  },
  "exercise": {
    "prompt": {
      "zh": "模型通过旋转和梯度检查，但在两张不同结构上输出同一错误能量。下一步查什么？",
      "en": "A model passes rotation and force-gradient tests but assigns the same erroneous energy to distinct structures. What should be checked next?"
    },
    "solution": {
      "zh": "先核对标签、元素、单位与电子态。比较几何输入和中间特征是否已经重合；P28 的简并例说明特征碰巧一致时，任何确定性读出都会相同。若特征可区分，再检查拟合容量、覆盖及训练。",
      "en": "Check labels, species, units and electronic states first. Compare the geometry and intermediate features. The degeneracy on P28 shows that identical features force any deterministic readout to agree. If features remain distinct, investigate capacity, coverage and training."
    }
  },
  "links": [
    {
      "label": {
        "zh": "严格局域的边模型",
        "en": "Strictly local edge models"
      },
      "href": "#/prep?chapter=09a"
    },
    {
      "label": {
        "zh": "能量、力与验证",
        "en": "Energy, forces and validation"
      },
      "href": "#/prep?chapter=08c"
    },
    {
      "label": {
        "zh": "H₂ 采样与外推",
        "en": "H₂ sampling and extrapolation"
      },
      "href": "#/h2"
    }
  ],
  "demo": {
    "label": {
      "zh": "第三个验证构型的残差 / eV",
      "en": "Residual of validation sample 3 / eV"
    },
    "min": -0.2,
    "max": 0.2,
    "step": 0.005,
    "value": 0.02,
    "calculate": e => Math.sqrt((.0001+.0001+e*e)/3),
    "output": {
      "zh": "三个验证构型的 RMSE",
      "en": "RMSE of three validation configurations"
    },
    "unit": "eV"
  }
}
];
