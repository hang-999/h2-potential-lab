# 等变图神经网络与e3nn

机器学习原子间势（MLIPs）正在改变化学、物理和材料科学在原子尺度上模拟物质的方式。通过从量子力学参考数据中学习势能面，这些算法能够以合理的成本实现接近第一性原理的精度：作为分子动力学模拟中的力场，它们加速了催化剂的发现和设计、筛选下一代电池中的电解质和电极材料、预测分子和材料的性质，并探索诸如相变、缺陷和热传输等固态物理问题，这些研究的系统规模远远超出了许多当前电子结构方法的处理能力。这些进展背后有一个共同的架构原则：构建的神经网络要遵循物理空间的欧几里得对称性。

本课程提供了一套全面、循序渐进且易于使用的教程系列，从欧几里得对称性的数学基础开始，逐步介绍最新技术的不变基线模型**SchNet**、**DimeNet**以及等变原子间势，例如**NequIP**、**Allegro**和**MACE**。

:::{admonition} 课程仍在编写中 
:class: note
课程正在不断编写和修订中。如果有些内容不清楚、有误或缺失，请[打开一个问题](https://github.com/molssi-ai/e3nn-course/issues)告知我们。您的反馈对我们非常重要。 

:::

## 教学理念

本书中的每一堂课都遵循着五个核心原则。

**理论优先**。在展示任何代码之前，每个操作都经过数学上的推导和论证。我们选择牺牲一些数学上的严谨性以换取用户友好性，但我们仍然保持与理论的紧密联系，并努力引用相关的关键文献。

**理论与实验并行**。实现过程中，代码被划分为大小不一的模块，这些模块与相应的方程式相互关联。

**验证。** 每个等变操作都通过数值测试进行了验证，使用了来自本地[`course_utils`](https://github.com/molssi-ai/e3nn-course/blob/main/course_utils/equivariance.py)文件夹中的共享辅助函数。您可以随时查看和修改这些函数！教材用双精度数值实验比较先变换再计算与先计算再变换的结果，典型残差约为 $10^{-15}$。证明依赖推导，数值检查用于发现实现错误。

**可视化。** 球谐函数、张量积选择规则、学习到的特征、训练曲线以及MD轨迹都被绘制出来，以帮助读者建立直觉并获得直观的理解：其中一些可视化结果被设计为交互式的3D图形。

**模块化与简洁性。** 长篇课程被分解为带 `a`、`b`、`c` 后缀的独立 Notebook，可以一次性独立完成。

## 你将实现什么

在课程结束时，你将能够深入理解$\mathrm{E}(3)$-等变模型以及e3nn库，并能逐步实现以下模型与检查。

- 一个等变点卷积（张量场网络），能够通过数值$\mathrm{O}(3)$-等变性测试；
- 一个小的等变GNN，用于分类**手性**3D形状：这是任何仅基于距离模型都无法完成的任务。
- 将SchNet和DimeNet++作为不变基线，其中包括了对仅使用距离描述符的不完整性的具体证明；
- 逐块理解 NequIP、Allegro 和 MACE；已发布的 NequIP 和 Allegro 课包含小数据集训练，MACE 课讲解原理与体阶示例。
- 课程路线图还包括把训练好的势函数封装为 ASE 计算器、运行分子动力学，以及用能量守恒和径向分布函数（RDF）检查模拟结果。

## 学习基础

- **线性代数**（矩阵、特征值、基的变换），基本的群论知识有所帮助，但这些内容是在第01课从头开始学习的。
- **PyTorch基础**（张量、自动微分、`nn.Module`、训练循环）。
- 对**分子系统/原子级模拟**的一些了解对于第 III–V 部分来说是有帮助的，但并非必需。

## 从这里开始

`````{grid} 1 1 2 2
:gutter: 3

````{grid-item-card} 搭建运行环境
:link: setup
:link-type: doc

使用 `uv` 安装依赖，注册 Jupyter 内核，通过数值等变性测试检查环境。
````

````{grid-item-card} 如何使用本书
:link: how-to-use
:link-type: doc

了解课文结构、推荐学习路径，以及如何更新 Notebook 保存的输出。
````

````{grid-item-card} 课程概览
:link: curriculum
:link-type: doc

查看 22 节已发布课程的学习目标和 e3nn 接口，并区分上游规划条目。
````

````{grid-item-card} 第 01a 课 · 对称性与等变性
:link: ../notebooks/01a_symmetry_and_equivariance
:link-type: doc

从第一课开始，比较数据增强与在模型结构中施加对称性约束。
````
`````

## 引用这门课程

如果您认为本课程对您的研究有帮助，请按照以下方式引用它：


- APA:

  Mostafanejad, M. (2026). Equivariant Graph Neural Networks with e3nn. The Molecular Sciences Software Institute. https://doi.org/10.34974/BDKQ-0J86

- BibTeX:

  ```
  @misc{https://doi.org/10.34974/bdkq-0j86,
    doi = {10.34974/BDKQ-0J86},
    url = {https://github.com/molssi-ai/e3nn-course},
    author = {Mostafanejad, Mohammad},
    keywords = {FOS: Physical sciences, FOS: Chemical sciences},
    language = {en},
    title = {Equivariant Graph Neural Networks with e3nn},
    publisher = {The Molecular Sciences Software Institute},
    year = {2026},
    copyright = {MIT License}
  }
  ```
