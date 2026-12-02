# MLIP 方法交互实验室 · MolSSI e3nn 完整双语课程 v5.8.1

[在线演示](https://hang-999.github.io/h2-potential-lab/) · [源码](https://github.com/hang-999/h2-potential-lab) · [保留的 v4](https://github.com/hang-999/h2-potential-lab/tree/archive/v4-20261106)

[24 节新增课程逐课诊断](https://hang-999.github.io/h2-potential-lab/COURSE-REVIEW.html)逐节给出推导断点、原课对读位置与换条件检验。两章样章在每一步公式后给出可执行的短代码与数值输出。

从 [III.4 DeepPot-SE](https://hang-999.github.io/h2-potential-lab/#/prep?chapter=model-deeppot&cell=deeppot-experiment) 或 [IV.1 PaiNN](https://hang-999.github.io/h2-potential-lab/#/prep?chapter=model-painn&cell=painn-experiment) 开始，先在讲义中预测一个中间量，再调节输入并核对计算。各章给出中英文推导、作者资料、代码和默认参数的 Python 输出。[19 本双语模型 Notebook](fullbook/resources/model-notebooks.zip) 在 Python 3 中使用标准库运行。

**[进入完整双语课程](https://hang-999.github.io/h2-potential-lab/#/prep)**，逐课阅读全部代码、图形、输出和附解答练习。中文译文与英文原课使用同一单元定位。网页区分 MolSSI 上游保存结果、本地复算结果和实验室的互动算例。[逐章覆盖清单](fullbook/COVERAGE.md) · [机器学习势基础](https://hang-999.github.io/h2-potential-lab/#/prep?chapter=ml-1) · [36 节先修手册](https://hang-999.github.io/h2-potential-lab/#/prep?view=handbook)

教师可以发给学生 [离线教学包](https://hang-999.github.io/h2-potential-lab/downloads/mlip-course-offline.zip)。解压后双击 `index.html`，整书的公式、代码、原始图形和练习可断网阅读。III 篇逐项讲解 11 个不变模型与方法，IV 篇逐项讲解 8 个等变模型。14 个模型有独立新课，另外 5 个直接在对应原课的公式或代码旁补充算例与练习。[完整源码包](https://hang-999.github.io/h2-potential-lab/downloads/mlip-course-source.zip) · [复现与来源](READER.md) · [本版验收](VALIDATION-V5.8.1.md)

面向研究生方法课的交互网站：从手工描述符到等变图神经网络。每章可切换“原理观察”和“真实训练实验”，同时查看原子构型、公式、预测与一次参数更新。原 H₂ 训练实验室独立保留。

阅读馆收录 Distill 图神经网络文章。中英文版在独立标签页打开，原作者的在线交互资源需要网络。[阅读馆使用说明](reading-src/README.md)

v5.2 将 01–08 章训练组织为“拟合与诊断／模型与计算／样本与批次”。支持逐轮逐通道消息、完整特征分页、实际参数矩阵与梯度贡献、局部扫描、冻结对照和当前训练模型的对称性检查。详见[训练可视化说明](TRAINING-INSPECTOR.md)和[V5.2 验收报告](VALIDATION-V5.2.md)。

H₂ 的解析力、能量与力联合训练、外推对照和配置分享继续保留。计算约定见[能量与力说明](ENERGY_FORCE.md)，此前结果见[V5.1 验收报告](VALIDATION-V5.1.md)。阅读馆及原有模型资源沿用既有版本。

**English overview.** This offline course folder contains all 22 MolSSI notebooks in English and Chinese, seven book pages, 36 prerequisite lessons, six practice notebooks, five bilingual ML primers and nineteen individually addressable models in Parts III and IV, with worked examples and original research figures. Download and extract the whole offline ZIP. Open index.html to read the course or run the H₂ energy–force and multi-atom energy training experiments on your CPU. Each model includes an offline parameter sweep and an editable Python notebook with intermediate outputs and independent checks. The two original MolSSI notebook archives preserve the provenance of their saved outputs.

## 离线使用与分发

把离线教学 ZIP 完整解压，保留 index.html 与 fullbook、prep、reading 的相对位置，再双击入口。章节、搜索索引与三维资源按需从同一文件夹加载。教学网页和训练实验无需安装环境。19 本模型试算只需 Python 3 标准库；运行 MolSSI 原课时使用随书 PyTorch/e3nn 环境。

GitHub Pages 托管静态网页，GitHub Actions 构建与测试。**训练和数值计算使用访问者本地 CPU**；三维绘图通常使用本地图形硬件。没有 WebGL 时保留可操作的 SVG 投影、公式与数值。

## 从哪里开始

| 入口 | 原理与训练内容 |
| --- | --- |
| `#/prep` | 完整双语教材、公式定位、原始代码与两套保存输出 |
| `#/prep?view=handbook` | 先修实验与诊断练习 |
| [III 篇 · ACSF / BPNN](https://hang-999.github.io/h2-potential-lab/#/prep?chapter=model-acsf-bpnn)、[IV 篇 · PaiNN](https://hang-999.github.io/h2-potential-lab/#/prep?chapter=model-painn) | 从每篇的第一个模型开始；在目录也可直达其余模型 |
| `#/map` | 方法分支地图；表示与回归器分开理解 |
| `#/h2` | H₂ Morse 经验势拟合，保留网络设置、四阶段讲解与导出 |
| `#/reading` | Distill 中英文图神经网络文章与图示 |
| `#/symmetry` | 几何与变换；训练模式验证当前或新初始化模型，不自动训练 |
| `#/acsf?mode=train` | ACSF → 元素分支网络 → 原子贡献求和 |
| `#/soap?mode=train` | SOAP → 结构核 → 核岭回归系数求解 |
| `#/moments?mode=train` | 径向矩与不变量 → 线性系数学习 |
| `#/messages?mode=train` | 可学习标量消息、聚合与节点更新 |
| `#/vectors?mode=train` | PaiNN 思想：标量、向量和门控 |
| `#/harmonics?mode=train` | NequIP 思想：0e / 1o / 2e 张量消息 |
| `#/mace?mode=train` | MACE 思想：可学习密度与高阶关联 |

移除 `?mode=train` 可进入原理观察。相机旋转与输入坐标变换分开控制；原子标签避让，未显示标签的原子仍可从列表选择。窄窗口使用 A/B 切换代替两个过小的对照图。

建议先完成“准备下一次更新 → 前向 → 损失 → 梯度 → 提交”，再开始连续训练。前三阶段不改模型，提交仅更新一次；回放读取冻结记录。SOAP 使用核求解阶段与迭代计数，不套用神经网络的 Batch / Epoch。

## 三个训练案例

- **A：三原子伸缩与弯曲。** 水形几何、两个 Morse 伸缩项与角弯曲项。
- **B：四配位团簇。** 四面体 C＋4H 的随机伸缩与弯曲，参考为平滑 pair＋angle 势。
- **C：高阶角关联。** 在 B 上增加三个邻居方向内积的乘积项。

参考数据都是明确公式生成的**教学构造势，非 DFT 数据**。默认 160 个构型、128/32 训练／验证划分、种子 42；神经模型默认 Adam、学习率 0.003、Batch 8、300 Epoch。内部消息、嵌入、门控和读出参数参与真实优化，不只训练最后一层。SOAP 学习核系数，线性模型学习全部基系数。

能量切片固定其他自由度，不能代表整个多维势能面。全验证集散点图和 RMSE / MAE 另行显示；验证构型不参与梯度或标准化统计。图线允许局部变差，不使用预设下降曲线。

多原子案例只训练能量。其参考力来自解析梯度，按需计算的预测力来自能量中心差分。H₂ 可选择仅能量或能量＋力训练，其预测力直接由网络输入导数得到。潜在向量不是力，原子贡献是模型数学分解。小模型用于讲解，**不是完整工业 BPNN、SchNet、PaiNN、NequIP 或 MACE 实现**。

公式、范围、核目标及边界见 [TRAINING.md](TRAINING.md)、[SCIENCE.md](SCIENCE.md)、[NUMERICS.md](NUMERICS.md)。来源见 [REFERENCES.md](REFERENCES.md)；综述 PDF 不在分发包中。

## 配置和结果

编辑模型或数据设置后先暂停，点击“应用并重新初始化”生效。相机、探针、速度和布局不清除训练；切换章节暂停并保留页面会话中的模型，刷新网页不恢复权重。

训练配置为 `mlip-training-config` v1，原理配置仍为 `mlip-methods-config` v1，H₂ 配置为 `h2-lab-config` v2，并兼容 v1。配置与实验链接只保存设置，不保存训练权重或训练进度；原理页的可调示例系数属于实验设置。分享使用已应用配置；打开链接后先查看摘要，再应用，保持暂停。H₂ CSV 在原有能量列后增加参考力、预测力、力残差及模型 Step。

## 开发、测试与发布

构建使用 Node.js 24 与 npm。默认构建使用已经执行保存的模型 Notebook；修改模型课后先运行 `python tools/model_notebooks.py`，再构建网站。完整测试还需 Python 3，Windows 可通过 MLIP_PYTHON 指向实际 Python。用 `python tools/model_notebooks.py --check` 独立执行并比较两个引擎。

```sh
npm ci
npm run build
npm test
npm run serve
```

预览地址为 `http://127.0.0.1:4185`。端口占用时，可通过 `MLIP_PREVIEW_PORT` 指定其他本地端口。依赖由 lockfile 锁定，构建生成入口、按需加载的章节与三维资源。

`operators.js` 与 `methods-worker.js` 保留原理算子；`training-data.js`、`training-models.js`、`training-engine.js`、`training-worker.js` 实现真实训练；`training-ui.js` 组织工作区，`training-inspector.js` 展示方法专属记录，`training-diagnostics.js` 组织诊断数据，`scene.js` 绘制构型；`h2/` 保留独立 H₂ 引擎。接口见 [API.md](API.md)，三维约定见 [SCENE.md](SCENE.md)。

```mermaid
flowchart LR
  UI[交互与视图] --> P[原理算子 Worker]
  UI --> T[多原子训练 Worker]
  UI --> H[独立 H₂ Worker]
  P --> S[同一版本的数值快照]
  T --> S
  H --> S
  S --> V[结构、公式、曲线与讲解]
  C[配置校验与分享] --> UI
  B[构建脚本] --> O[可离线阅读的课程文件夹]
```

测试覆盖原有六组检查、新模型梯度与对称性、数据与事务、Worker 和默认收敛。实际结果与浏览器验收范围见 [VALIDATION.md](VALIDATION.md)。独立参考样例随源码保存；`generate-reference.py` 仅用于开发者重建 NumPy 参考，不是运行依赖。

main 推送后，Actions 通过测试与可复现构建才部署 Pages，部署静态网页、课程资源和下载包。旧 [v3.1 提交](https://github.com/hang-999/h2-potential-lab/tree/2597ffbc626e2b3c6dcf7a89e74bb39ee430e232)与 [v4 归档分支](https://github.com/hang-999/h2-potential-lab/tree/archive/v4-20261106)可继续查看。

本版修复详情与验证范围见 [本版修复与验收](本版修复与验收.md)。原理与训练共享连续 SOAP 归一化。
