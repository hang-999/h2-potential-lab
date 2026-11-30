# 教师索引 · MLIP 与 e3nn 基础自学

学生可以按概念路线学习，也可以从课件中的具体问题进入。线上单课链接定位到相应知识点；离线授课可在主页“基础自学”中查同一编号。本索引基于讲稿《机器学习势的基本原理和发展》（ML-10.pptx，2026 年 11 月，50 页）的真实放映顺序。编号 m.k 指自学课程第 m 模块第 k 课，两套课程序号分列。

## 先修关系与课堂检验

每模块依次完成三节课。下表第 3 栏给出一次可以让学生独立操作、写出理由并核对数值的课堂任务。诊断通过者可以直接尝试模块实验；需补习者先沿第 2 栏返回相应知识点。

| 自学模块 | 建议先学 | 课堂任务 |
|---|---|---|
| 1 符号、单位与数组 | 可直接开始 | 两原子间距的单位；说明能量和力各依赖哪条索引 |
| 2 空间几何与线性代数 | 1 | 手算一个旋转矩阵、区别旋转物体与换基 |
| 3 微积分与数值误差 | 1、2 | 在两个差分步长下检验同一能量导数并解释差异 |
| 4 原子体系与势能面 | 2、3 | 给能量加常数后预测力、平衡位置和刚度 |
| 5 概率、统计与数据集 | 1 | 比较同一轨迹的两种划分，判断邻近帧和覆盖范围的作用 |
| 6 回归、神经网络与优化 | 3、5；6.3 前补 4.3 | 从同一弹性模型求位置导数和参数导数，手算一次真实更新 |
| 7 Python、张量与自动微分 | 1；7.3 前补 3.3、6.2 | 写出坐标、边索引、边向量和力的形状 |
| 8 对称性、群与表示 | 2；8.3 复习 2.3 | 把位移、叉积、有向体积分配给正确的宇称 |
| 9 函数空间与球谐 | 2、3、8 | 比较旋转前后的展开系数和各阶的功率 |
| 10 张量积与等变算子 | 2、8、9 | 将两个向量外积分解，交换输入识别反对称部分 |
| 11 原子图与消息传递 | 4、7.2；11.3 前补 8.2 | 手算一条入边和节点聚合，辨认两轮传播路径 |
| 12 把基础拼成机器学习势 | 6、9、10、11；12.3 复习 4.3、7.3 | 从坐标求模型能量、力，并用变换残差检验输出 |

概念路径举例：学生能写代码却读不懂角向通道时，从 2.3 的换基进入 8.3 的表示块，再做 9.1–9.3 的函数投影。学生有化学背景但不熟悉拟合时，先用 5.2 的分组划分和 5.3 的均值基线解释“怎样证明拟合有效”，再进入 6.1–6.3 和现有 H₂ 实验。两条路线最终都可尝试模块 12 的检验。

## PPT 页码反查

| 页码 | 讲稿标题 | 先修课 |
|---:|---|---|
| 1 | 机器学习势的基本原理和发展 | 课程入口 |
| 2 | 课程目录 | 课程入口 |
| 3 | 势能面：构型、能量与原子力 | 4.2、3.2、4.3 |
| 4 | 原子模拟方法中的机器学习势 | 4.2、6.1 |
| 5 | 经典势怎样从原子构型得到能量？ | 4.1、4.2、4.3 |
| 6 | 机器学习势的计算与训练流程图 | 4.2、5.2、6.3 |
| 7 | 机器学习基础 | 6.1、6.2、6.3 |
| 8 | 给定键长，神经网络怎样预测这根键的势能？ | 1.1、4.2、6.2 |
| 9 | 从一个键长上的转折点，到多个输入中的响应方向 | 2.1、6.2 |
| 10 | 距离和取向怎样共同决定相互作用能？ | 2.1、3.2、4.2 |
| 11 | 前向传播与能量误差 | 1.2、5.3、6.2 |
| 12 | 反向传播与参数更新 | 3.3、6.3、7.3 |
| 13 | 从能量求原子力，用能量和力训练模型 | 3.2、4.3、6.3 |
| 14 | 原子环境与描述符 | 8.2、11.1、12.1 |
| 15 | 同一局域环境怎样形成三种不变表示？ | 9.1、11.1、12.1 |
| 16 | 截断边界处，权重、斜率和曲率怎样变化？ | 3.1、4.1、11.2 |
| 17 | 原子构型的对称性与实现方法 | 2.2、8.2 |
| 18 | 整体转动分子，坐标、能量和力各怎样变？ | 2.2、4.3、8.2 |
| 19 | ACSF：由距离与夹角构造局域指纹 | 2.1、11.2、12.1 |
| 20 | ACSF 径向探针：选择元素、中心与宽度 | 9.3、11.2、12.1 |
| 21 | 径向表示的边界：相同距离，不同夹角 | 2.1、11.2、12.1 |
| 22 | ACSF 角向对称函数 | 2.1、11.2、12.1 |
| 23 | 邻居元素增加，ACSF 指纹会变多长？ | 1.3、7.2、12.1 |
| 24 | SOAP 邻居密度：哪些原子进入 H 通道？ | 4.1、9.1、12.1 |
| 25 | SOAP 基函数：用距离和方向展开同一份密度 | 9.1、9.2、9.3 |
| 26 | SOAP 系数：对应基函数，并随整体旋转变换 | 2.3、8.3、9.3 |
| 27 | SOAP 功率谱：把随朝向变化的系数组合成不变量 | 2.1、9.3、10.1 |
| 28 | SOAP 能区分哪些环境？两组四邻居算例 | 9.3、10.1、12.1 |
| 29 | 从 SOAP 的二次相关到 ACE | 9.3、10.2、12.1 |
| 30 | ACE 单邻居基：每条邻边贡献一组分量 | 1.3、9.3、11.2 |
| 31 | 两个聚合通道怎样组成乘积表？ | 1.3、7.2、10.1 |
| 32 | 九个乘积怎样耦合成能量项？ | 8.3、10.2、12.1 |
| 33 | ACSF、SOAP 与 ACE 能显式描述几体关联？ | 10.1、11.2、12.1 |
| 34 | 不变表示机器学习势 | 11.1、11.3、12.2 |
| 35 | 固定表示与可训练表示 | 6.1、6.3、12.1 |
| 36 | 同一分子可以怎样连边？ | 4.1、7.2、11.1 |
| 37 | 消息传递 | 7.2、11.2、11.3 |
| 38 | 不变模型怎样学习原子的局域表示？ | 6.3、11.3、12.2 |
| 39 | SchNet：元素嵌入、交互块与原子读出 | 6.2、11.2、12.2 |
| 40 | 能量保持不变，原子力为什么跟着转？ | 3.3、4.3、8.2 |
| 41 | 等变表示机器学习势 | 8.3、10.2、12.2 |
| 42 | 把邻域的方向存为等变特征 | 2.1、8.2、11.2 |
| 43 | 等变模型如何利用方向信息？ | 8.3、10.3、12.2 |
| 44 | MACE 怎样把邻边信息读成原子能？ | 9.3、10.2、12.2 |
| 45 | 沿一条邻边，读出 s、p、d 九个方向分量 | 8.3、9.2、9.3 |
| 46 | 把九个分量与自身作外积，p × p 在哪里？ | 7.2、10.1、10.2 |
| 47 | 九个乘积怎样分成 1、3、5 个分量？ | 8.3、10.1、10.2 |
| 48 | 从 1e 轴向特征读出原子磁矩 | 8.2、8.3、10.3 |
| 49 | 全课总结 | 5.3、12.3 |
| 50 | 从原子构型到势函数学习 | 6.3、11.3、12.3 |

P46 的九个分量组成 9×9 自外积，其 p×p 子块为 3×3 对称矩阵。P47 改用两条不同的 p 通道，反对称部分可以非零。课堂可先让学生圈出 P46 的第 2–4 行和列，再请他们在 P47 交换两向量，预测哪些耦合分量改变符号。P48 额外给出磁态条件；空间反演与时间反演分别处理。

## e3nn 教材与数值约定

本地材料包含同一上游版本的 22 份英文原课，以及各自的中文译本。索引内文件名相对各语言目录的 `notebooks/`。中文的术语与技术校译记录位于 `zh-CN/book/glossary.md` 和 `zh-CN/book/translation-review.md`。需要复核公式时，先找对应课号、章节和 notebook cell ID，再对照英文代码、数据轴和实际输出。Web 参考文献链接指向上游，可能随后更新；本索引对应下列固定上游版本。

| 课号 | 实际文件名 | 可回查的概念 |
|---|---|---|
| 01a | [01a_symmetry_and_equivariance.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/01a_symmetry_and_equivariance.ipynb) | 对称性、等变性及增强对照 |
| 01b | [01b_group_representations.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/01b_group_representations.ipynb) | 表示、不变子空间、块对角与宇称 |
| 02a | [02a_irreps_in_e3nn.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/02a_irreps_in_e3nn.ipynb) | 不可约表示、重数、维数、切片 |
| 02b | [02b_spherical_harmonics.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/02b_spherical_harmonics.ipynb) | 实球谐与方向展开 |
| 03a | [03a_tensor_products_theory.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/03a_tensor_products_theory.ipynb) | 双线性、张量积与 CG 投影 |
| 03b | [03b_tensor_products_e3nn.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/03b_tensor_products_e3nn.ipynb) | e3nn 张量积指令与可训练路径 |
| 04 | [04_nonlinearities_and_gates.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/04_nonlinearities_and_gates.ipynb) | 等变非线性、范数激活与门控 |
| 05a | [05a_atomistic_graphs.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/05a_atomistic_graphs.ipynb) | 原子图、局域邻域与周期偏移 |
| 05b | [05b_radial_basis_and_cutoffs.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/05b_radial_basis_and_cutoffs.ipynb) | 径向基与平滑截断边界 |
| 06a | [06a_equivariant_convolution.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/06a_equivariant_convolution.ipynb) | 点卷积中的几何边、消息和聚合 |
| 06b | [06b_tetris_end_to_end.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/06b_tetris_end_to_end.ipynb) | 手性形状及镜像标签 |
| 07a | [07a_schnet.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/07a_schnet.ipynb) | SchNet 与连续滤波 |
| 07b | [07b_dimenet.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/07b_dimenet.ipynb) | DimeNet 的角度通道 |
| 07c | [07c_rmd17_aspirin.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/07c_rmd17_aspirin.ipynb) | rMD17 的划分、指标和不变基线对照 |
| 08a | [08a_nequip_theory.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/08a_nequip_theory.ipynb) | NequIP 的等变特征和网络结构 |
| 08b | [08b_nequip_implementation.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/08b_nequip_implementation.ipynb) | 以 e3nn 实现 NequIP 块 |
| 08c | [08c_nequip_training.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/08c_nequip_training.ipynb) | 能量—力损失和训练评估 |
| 09a | [09a_allegro_theory.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/09a_allegro_theory.ipynb) | Allegro 的边中心严格局域性 |
| 09b | [09b_allegro_implementation.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/09b_allegro_implementation.ipynb) | Allegro 的教学实现和训练 |
| 10a | [10a_ace_theory.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/10a_ace_theory.ipynb) | 密度乘积、角动量耦合、关联阶与体阶 |
| 10b | [10b_mace_theory.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/10b_mace_theory.ipynb) | MACE 的高阶等变消息 |
| 12a | [12a_cuequivariance_intro.ipynb](https://github.com/molssi-ai/e3nn-course/blob/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf/notebooks/12a_cuequivariance_intro.ipynb) | cuEquivariance、布局与加速专题 |

- **基和归一化。** 讲稿部分实例的 p 分量顺序为 (y,z,x)，P32 的 0e 投影采用迹除以 √3。本地 02b 课的对照计算使用组件归一化，方向先归一化。与 e3nn 0.6.0 比较时需同时匹配坐标顺序、实基和尺度。02b 的球谐课只在旋转后按组核对变换。
- **表示。** 01b 的中文总结中，“不可约表示可以分解为直和”应读作“有限维正交的可约表示可分解为不可约表示的直和”。对两个极向量作空间反演，张量积的反对称通道为 1e。
- **消息。** 本地 06a 课的几何位移从接收中心 i 指向邻居 j，消息从 j 送到 i。课程卷积按平均邻居数平方根归一化，v5.2 教学训练器的 0.5 因子对应它自己的算子。
- **来源及许可。** Mostafanejad, Mohammad (2026), *Equivariant Graph Neural Networks with e3nn*, The Molecular Sciences Software Institute, [DOI 10.34974/BDKQ-0J86](https://doi.org/10.34974/BDKQ-0J86)。中文课程依据本地材料；公开上游课程为英文，源版本为 [c7b8e1b](https://github.com/molssi-ai/e3nn-course/tree/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf)。以下保留其许可文本。

## 公共教学参考

| 主题 | 材料与使用方式 |
|---|---|
| 线代与多元微积分 | [MIT 18.06](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/) 复习子空间、基与投影；[MIT 18.02SC](https://ocw.mit.edu/courses/18-02sc-multivariable-calculus-fall-2010/) 复习多元函数与方向导数。 |
| 张量与优化 | [动手学深度学习预备知识](https://d2l.ai/chapter_preliminaries/index.html) 与 [PyTorch 基础教程](https://docs.pytorch.org/tutorials/beginner/basics/intro.html) 用于数组、自动微分和训练循环的延伸阅读。 |
| 图示组织 | [3Blue1Brown 换基](https://www.3blue1brown.com/lessons/change-of-basis/) 对照物体与坐标基；[Distill 图网络](https://distill.pub/2021/gnn-intro/) 跟踪选中节点的信息来源。 |
| 描述符 | [DScribe ACSF](https://singroup.github.io/dscribe/latest/tutorials/descriptors/acsf.html) 检查元素分组；[DScribe SOAP](https://singroup.github.io/dscribe/latest/tutorials/descriptors/soap.html) 检查功率谱与归一化核的定义。 |
| 角动量与张量耦合 | [MIT 8.05 讲义](https://ocw.mit.edu/courses/8-05-quantum-physics-ii-fall-2013/pages/lecture-notes/) 提供量子推导参考；[e3nn 张量积](https://docs.e3nn.org/en/stable/api/o3/o3_tp.html) 和[换基说明](https://docs.e3nn.org/en/latest/guide/change_of_basis.html) 解释实现约定。 |

## MolSSI AI 授权原文

MIT License

Copyright (c) 2026 MolSSI AI

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

