# 课程概览

本地交付包含 22 节已发布课件。本页也保留上游计划中的课程条目。理论课程被标记为`a`，实现课程被标记为`b`/`c`，每节课都足够独立，可以独立学习。

## 第一部分：基础：对称性、不可约表示和等变操作（课程01-04）

从“为什么要有对称性”到一种等变的MLP，它能够推广到未观测到的方向，无需用旋转副本扩充训练数据。

| 课程 | 你所学的知识 | 关键API |
|---|---|---|
| [01a · 对称性与等变性](../notebooks/01a_symmetry_and_equivariance.ipynb) | 区分欧氏群 E(3)、正交群 O(3) 和旋转群 SO(3)。从能量、力和偶极矩的变换规律说明不变与等变。在未见过的取向上比较数据增强与结构约束。 | — |
| [01b · 群表示](../notebooks/01b_group_representations.ipynb) | 用表示矩阵的复合律解释层如何变换特征；推导可约与不可约表示、角阶 ℓ 的 2ℓ+1 个分量、Schur 正交关系与反演宇称。 | `o3.wigner_D` |
| [02a · 把不可约表示当作类型](../notebooks/02a_irreps_in_e3nn.ipynb) | 逐项读取 `16x0e + 8x1o` 的重数、角阶、宇称与存储切片；用手性与角动量区分赝标量、极向量和轴向量，辨认保持类型的运算。 | `o3.Irreps`, `Irreps.D_from_matrix` |
| [02b · 球谐函数](../notebooks/02b_spherical_harmonics.ipynb) | 将单位方向映射到按 ℓ 分组的实球谐。旋转混合同阶分量，反演给出因子 (−1)ˡ。比较三种归一化，讨论展开截断怎样滤除球面上的高角频。 | `o3.spherical_harmonics` |
| [03a · 张量积理论](../notebooks/03a_tensor_products_theory.ipynb) | 用角动量加法和宇称乘法确定允许路径。两个极向量的标量、轴向量、对称无迹部分维数为 1、3、5。等变双线性层是允许的 Clebsch–Gordan 耦合的线性组合。 | — |
| [03b · 在 e3nn 中实现张量积](../notebooks/03b_tensor_products_e3nn.ipynb) | 把耦合路径做成可训练层；读取 instructions 与 `uvw`、`uvu` 连接模式，用 `einsum` 重建一次张量积，核对权重数，并测试普通全连接层的等变误差。 | `o3.TensorProduct`, `o3.FullyConnectedTensorProduct` |
| [04 · 非线性与门控](../notebooks/04_nonlinearities_and_gates.ipynb) | 检验逐分量 tanh 或 ReLU 对非标量特征的影响，构造基于范数的激活与标量门控。在 `0o` 上施加偶函数并保留原类型，用反演检测只测 SO(3) 会遗漏的问题。 | `e3nn.nn.Gate`, `NormActivation` |

## 部分II：从等变运算到网络（课程05-06）

在III至V部分的每个模型中，几何形状和记账方式都是相互依赖的，因此卷积运算是课程其余部分的基础。

| 课程 | 你所学的知识 | 关键API |
|---|---|---|
| [05a · 原子图与周期边界](../notebooks/05a_atomistic_graphs.ipynb) | 由分子或晶体构造半径图。定义从 i 指向 j 的相对位移 rⱼ−rᵢ；平移抵消，旋转时向量随输入旋转。晶体的周期边还需记录晶格镜像平移 `edge_shift`。 | `ase.neighborlist`, `radius_graph` |
| [05b · 径向基与平滑截断](../notebooks/05b_radial_basis_and_cutoffs.ipynb) | 比较 SchNet 的高斯基与 DimeNet 的 Bessel 基。截断外取零时，能量项在边界需趋零才能连续，其一阶导数也趋零才能使径向力连续。观察硬截断的伪力。 | 余弦截断，多项式包络 |
| [06a · 等变卷积](../notebooks/06a_equivariant_convolution.ipynb) | 按边方向球谐、径向标量滤波、发送节点特征和张量积逐项推导点卷积，数值比较旋转前后的两条计算路径，沿图追踪多层感受野。 | 完整TFN块位于e3nn |
| [06b · 手性方块分类](../notebooks/06b_tetris_end_to_end.ipynb) | 批处理多个小图。镜像构型具有相同的 `0e` 输出，`0o` 在反演下变号；在本架构中追踪三层耦合产生的手性通道，复核一次取向训练后的随机旋转分类与消融结果。 | 分散批处理 |

## 部分III：不变基线（课程07）

*仅凭距离所能获得的东西——以及距离何时不再足以满足需求的关键点。*

| 课程 | 你所学的知识 | 关键API |
|---|---|---|
| [07a · SchNet](../notebooks/07a_schnet.ipynb) | 从元素嵌入、连续滤波卷积到逐原子能量读出；用自动微分计算保守力 Fᵢ=−∂E/∂rᵢ，构造带权能量与力损失。 | 自动微分 |
| [07b · DimeNet](../notebooks/07b_dimenet.ipynb) | 在原课构造的反例上比较基于成对距离的消息聚合与有向边上的角度消息。分解球面 Fourier–Bessel 基，检查 DimeNet++ 的计算简化，以及 N 个原子、平均 k 个邻居时的 O(Nk²) 三元组成本。 | 有向边和三元组索引 |
| [07c · 用 rMD17 阿司匹林复核两种基线](../notebooks/07c_rmd17_aspirin.ipynb) | 沿用 07b 的模型，核对单位、官方划分与 1,000 帧训练上限；对比实际误差、屏蔽角度后的结果和三元组计算耗时。 | `load_rmd17` |

## 部分IV：等变势（课程08-10）

本部分讲解 NequIP、Allegro 与 MACE。固定版本包含前两者的可运行实现，MACE 发布至 10b；课程计划中的条目在表中另有标记。

| 课程 | 你所学的知识 | 关键API |
|---|---|---|
| [08a · NequIP 理论](../notebooks/08a_nequip_theory.ipynb) | 从 E=Σᵢ Eᵢ 出发，将径向滤波、球谐、张量积、自相互作用、残差更新及门控对应到交互块，检查模型如何引入元素信息，以及原论文关于数据效率的实验依据。 | — |
| [08b · 实现 NequIP](../notebooks/08b_nequip_implementation.ipynb) | 搭建 `SimpleNequIP`。训练前验证能量不变性、由能量求导的力的等变性，以及原子越过截断半径时的光滑性。 | — |
| [08c · 训练 NequIP](../notebooks/08c_nequip_training.ipynb) | 在相同的 rMD17 划分上联合训练能量与力，比较 07 系列基线并重测等变性；保存和加载用于后续推断的权重。原课报告的误差对应其运行记录。 | 训练循环，`artifacts/` |
| [09a · Allegro 理论](../notebooks/09a_allegro_theory.ipynb) | 普通节点消息网络经过 T 轮可获得多跳信息，几何可达距离上界为 T r꜀。Allegro 在固定的边局域环境内耦合标量与张量并求和边能量；检查增加层数时哪些坐标可影响该边，以及大规模并行的依据。 | — |
| [09b · 实现 Allegro](../notebooks/09b_allegro_implementation.ipynb) | 实现标量和张量两条计算支路，在双精度下检查旋转、反演与平移。按 08c 的划分训练并比较能量和力误差，测量邻居数受控时前向成本随原子数的变化。 | e3nn块 |
| [10a · 原子簇展开](../notebooks/10a_ace_theory.ipynb) | 对比显式多重邻居求和与先聚合为原子密度系数 A 再做乘积的算法。投影得到不变基 B，区分理论完备性和有限截断的实际精度；联系消息传递。 | — |
| [10b · MACE 理论](../notebooks/10b_mace_theory.ipynb) | 用 ACE 密度积构造等变消息。逐层追踪 A、B、消息更新和读出；在课中多项式体阶计数约定下，ν=3 的一层最高涉及中心和三个邻居，两层上界可达 13。比较关联阶、消息深度和实际不同原子数。 | — |
| 10c · 实现 MACE（上游规划） | 课程路线图提出搭建 `SimpleMACE`，用连续的成对张量积实现广义 CG 耦合，验证等变性并与 NequIP、Allegro 作同协议比较。 | e3nn个块 |

## 第五部分：应用（课程11）

| 课程 | 你所学的知识 | 关键API |
|---|---|---|
| 11 · 用 ASE 运行分子动力学（上游规划） | 将势封装为 ASE Calculator，绘制留出构型的预测—参考能量及力分量散点图；借助速度 Verlet、NVE 能量漂移、Langevin NVT 与径向分布函数检查轨迹。预测—参考图的对角线表示预测等于参考。 | `ase.md`, `Calculator` |

## 部分VI：高级主题（课程12）

*额外材料。第一部分到第五部分中的所有内容都可以使用CPU来运行，但这一部分需要支持相应 CUDA 环境的 NVIDIA GPU。*

| 课程 | 你所学的知识 | 关键API |
|---|---|---|
| [12a · cuEquivariance 基础](../notebooks/12a_cuequivariance_intro.ipynb) | 辨认张量积的内存带宽与小系统的内核启动成本。由 EquivariantPolynomial 到 SegmentedPolynomial，核对 `mul_ir`、`ir_mul` 的内存顺序，验证一处后端替换的数值一致性。 | `cuequivariance`, `cue.descriptors` |
| 12b · 使用 cuEquivariance 加速（上游规划） | 源课程路线图列举卷积约 2.5–4 倍、部分对称收缩最高约 120 倍、整模约 2 倍，以及某项融合降至约 0.08 倍的案例。用 Amdahl 定律区分局部与总体收益，并按 float32 精度设定误差容限。 | `cuequivariance_torch` |
