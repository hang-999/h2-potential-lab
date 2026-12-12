# MLIP 双语交互课程 v6.2 逐章内容核查表

按阅读顺序列出 48 项。网页单元数包括站内补充，原课单独按 ID 追溯。公式列为有编号的展示式，内链列为中英文正文指向章节或单元的链接次数。

- [快速入门、五讲基础、六个专题与术语](prep/REVIEW-V62.md)
- [原始单元、七个随书页与校注依据](fullbook/ORIGINAL-REVIEW.md)
- [19 种模型、论文与实际试算](fullbook/MODEL-REVIEW.md)
- [H₂ 与多原子训练核查](TRAINING-REVIEW-V62.md)

## 范围与结论

结构检查逐项覆盖中英文简介、原始 ID、层级与编号、公式错误标记及章内引用目标。人工校审按章选取概念、数学、推导、图形、代码与译文中的实际风险点。已核实正确仅指表中所列检查项。核对原课代码和存档不等于重新训练上游全部 GPU 模型。

| 篇章 | 核查重点 | 网页单元 | 公式 | 内链 | 处理 |
|---|---|---:|---:|---:|---|
| [等变图神经网络与e3nn](index.html#/prep?chapter=intro) | 读者要求、原始目录与下载位置 | 6 | 0 | 10 | 已修复 |
| [搭建环境](index.html#/prep?chapter=setup) | 运行环境与可选 GPU 依赖 | 4 | 0 | 2 | 已修复 |
| [如何使用这本书](index.html#/prep?chapter=how-to-use) | 离线读者可用的功能与目录名 | 9 | 0 | 63 | 已修复 |
| [课程概览](index.html#/prep?chapter=curriculum) | 本站可读路线与待发布来源内容 | 7 | 0 | 51 | 已修复 |
| [0.1 从原子构型到监督学习样本](index.html#/prep?chapter=ml-1) | 两条伸缩能之和 0.08 eV，三支箭头来自同一力数组 | 8 | 1 | 6 | 已修复 |
| [0.2 多层感知机怎样预测能量](index.html#/prep?chapter=ml-2) | 能量、键长力和损失的权重导数分开核对 | 8 | 3 | 4 | 已核实正确 |
| [0.3 从原子坐标到图](index.html#/prep?chapter=ml-3) | 发送者和接收者、镜像索引、与 II.1 方向对照 | 7 | 2 | 12 | 已修复 |
| [0.4 手算一轮消息传递](index.html#/prep?chapter=ml-4) | 两条入边及同步更新，一轮 0.1400 eV、两轮 0.2528 eV | 6 | 1 | 3 | 已核实正确 |
| [0.5 从预测到训练与检验](index.html#/prep?chapter=ml-5) | 标准化下标、力分量计数与短程新增边 | 9 | 3 | 4 | 已修复 |
| [I.1 对称性、等变性与几何神经网络](index.html#/prep?chapter=01a) | 刚体变换与置换 | 31 | 6 | 21 | 已核实正确 |
| [I.2 群表示](index.html#/prep?chapter=01b) | 复合顺序和表示矩阵 | 26 | 8 | 16 | 已核实正确 |
| [I.3 o3.Irreps 是等变网络的类型系统](index.html#/prep?chapter=02a) | 表示维度、重数、宇称 | 21 | 3 | 18 | 已核实正确 |
| [I.4 球谐函数与方向的等变嵌入](index.html#/prep?chapter=02b) | 球谐分量、基序和归一化 | 34 | 12 | 50 | 已核实正确 |
| [I.5 张量积与基于 Clebsch–Gordan 系数的不可约表示耦合](index.html#/prep?chapter=03a) | 两个极向量耦合的维数与宇称 | 28 | 11 | 34 | 已核实正确 |
| [I.6 e3nn 中的张量积](index.html#/prep?chapter=03b) | 张量积路径与输出类型 | 36 | 5 | 36 | 已核实正确 |
| [I.7 等变非线性、范数激活与门控](index.html#/prep?chapter=04) | 门控与标量激活的适用条件 | 44 | 11 | 60 | 已核实正确 |
| [II.1 从点云到原子图](index.html#/prep?chapter=05a) | 相对位移的符号与 0.3 的索引对照 | 30 | 8 | 20 | 已修复 |
| [II.2 径向基函数与平滑截断](index.html#/prep?chapter=05b) | 截断连续性与能量漂移方向 | 26 | 7 | 19 | 已修复 |
| [II.3 等变点卷积（张量场网络 TFN）](index.html#/prep?chapter=06a) | 边方向与点卷积聚合 | 30 | 13 | 54 | 已核实正确 |
| [II.4 三维手性俄罗斯方块：端到端实战](index.html#/prep?chapter=06b) | 镜像输出的浮点容差 | 33 | 4 | 29 | 已修复 |
| [III.1 ACSF / BPNN · 从分元素描述符到原子能](index.html#/prep?chapter=model-acsf-bpnn) | 元素分槽、角向计数与原子读出 | 11 | 4 | 2 | 已核实正确 |
| [III.2 SOAP–GAP · 从环境密度到核预测](index.html#/prep?chapter=model-soap-gap) | 固定系数与核拟合的两套答案 | 11 | 5 | 2 | 已修复 |
| [III.3 线性 ACE · 密度乘积与能量读出](index.html#/prep?chapter=model-linear-ace) | 重复邻居、设计矩阵与岭回归 | 11 | 3 | 4 | 已核实正确 |
| [III.4 DeepPot-SE · 距离嵌入与几何矩阵](index.html#/prep?chapter=model-deeppot) | 两行环境矩阵与收缩，补二级标题 | 21 | 5 | 2 | 已修复 |
| [III.5 EANN · 轨道振幅与角相关](index.html#/prep?chapter=model-eann) | 先叠加再平方产生交叉项 | 11 | 3 | 2 | 已核实正确 |
| [III.6 GM-NN · 高斯径向通道与矩收缩](index.html#/prep?chapter=model-gmnn) | 正方形默认旋转，矩自收缩保持 8 | 11 | 3 | 2 | 已修复 |
| [III.7 NEP3 · 元素对系数怎样进入描述符](index.html#/prep?chapter=model-nep3) | 元素对的径向与角向通道 | 11 | 4 | 4 | 已核实正确 |
| [III.8 CGCNN · 周期多重边上的门控卷积](index.html#/prep?chapter=model-cgcnn) | 镜像多重边门控及池化 | 11 | 3 | 4 | 已核实正确 |
| [III.9 SchNet 与连续滤波卷积](index.html#/prep?chapter=07a) | 径向连续滤波、能量与力 | 48 | 20 | 32 | 已核实正确 |
| [III.10 DimeNet 与仅基于距离的图神经网络的局限性](index.html#/prep?chapter=07b) | 有向三元组和固定半径图的区别 | 59 | 20 | 59 | 已核实正确 |
| [III.11 M3GNet · 从三体更新到材料能量](index.html#/prep?chapter=model-m3gnet) | 三体项对目标边的贡献 | 11 | 3 | 4 | 已核实正确 |
| [III.12 在 rMD17 阿司匹林数据集上的再度交锋](index.html#/prep?chapter=07c) | 验证力 MAE 的分母及两套输出，窄屏子图选择 | 40 | 3 | 64 | 已修复 |
| [IV.1 PaiNN：从单位键方向生成向量消息](index.html#/prep?chapter=model-painn) | 初始零向量到方向消息，补二级标题 | 21 | 3 | 2 | 已修复 |
| [IV.2a 作为 E(3) 等变原子间势的 NequIP 理论](index.html#/prep?chapter=08a) | 耦合路径的类型约束 | 45 | 16 | 48 | 已核实正确 |
| [IV.2b 在 e3nn 中逐模块实现 NequIP](index.html#/prep?chapter=08b) | 实现中张量形状与特征通道 | 35 | 6 | 33 | 已核实正确 |
| [IV.2c 训练 NequIP 与 rMD17 阿司匹林再对决](index.html#/prep?chapter=08c) | 历史基准与当次训练的区别、实际计时 | 35 | 2 | 56 | 已修复 |
| [IV.3a Allegro 与严格局域的等变原子间势](index.html#/prep?chapter=09a) | 局域性的中心与有向边能的对称条件 | 41 | 23 | 45 | 已修复 |
| [IV.3b 用 e3nn 实现 Allegro](index.html#/prep?chapter=09b) | 逐原子偏移，系统总偏移 Nμ | 50 | 12 | 46 | 已修复 |
| [IV.4a 原子团簇展开（ACE）](index.html#/prep?chapter=10a) | 密度乘积与重复指标 | 30 | 24 | 28 | 已核实正确 |
| [IV.4b 多原子团簇展开（MACE）](index.html#/prep?chapter=10b) | 角阶、关联阶与轮数 | 32 | 25 | 47 | 已核实正确 |
| [IV.5 eSCN：沿边对齐的 SO(2) 卷积](index.html#/prep?chapter=model-escn) | 边轴对齐与逆变换 | 11 | 3 | 4 | 已核实正确 |
| [IV.6 EquiformerV2：一个接收原子如何分配注意力](index.html#/prep?chapter=model-equiformerv2) | 第二条边注意力权重随上下文变化 | 12 | 3 | 6 | 已修复 |
| [IV.7 eSEN：能量光滑性与梯度力](index.html#/prep?chapter=model-esen) | 截断两侧的能量和梯度力 | 13 | 3 | 4 | 已核实正确 |
| [IV.8 UMA：任务条件与线性专家混合](index.html#/prep?chapter=model-uma) | 任务条件与线性专家参数的预合并 | 12 | 3 | 8 | 已核实正确 |
| [V.1 cuEquivariance 基础](index.html#/prep?chapter=12a) | 融合条件、硬件要求及未收录章目 | 22 | 1 | 12 | 已修复 |
| [进一步阅读资料](index.html#/prep?chapter=further-reading) | 扩展材料与章号 | 8 | 0 | 68 | 已修复 |
| [参考文献](index.html#/prep?chapter=bibliography) | 作者和正式引用 | 1 | 0 | 2 | 已核实正确 |
| [课件编写规范](index.html#/prep?chapter=style-guide) | 原作者写作规则的适用范围 | 7 | 0 | 0 | 已修复 |

## 需要进一步研究

模型复算针对教学系数和列出的输入，不能据此给不同体系的势函数排精度名次。涉及训练速度、硬件融合的结论须给出设备、批量和测量方法。系统保留两套历史输出供读者逐格对照。
