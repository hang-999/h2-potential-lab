# MLIP双语交互课程

**v6.3** · [界面与验收说明](VALIDATION-V6.3.md) · [逐章内容核查表](COURSE-AUDIT-V6.2.md) · [本地字体与许可](fonts/README.md)

首页从原子构型、几何表示讲到能量梯度。讲义的目录与正文联动，代码行号可开关。打开实验台可以在同一页对照构型、参考数据、预测值和残差。下载离线版后请解压整个文件夹，保留 `fonts/` 和课程资源目录，双击 `index.html` 开始阅读。

[在线课程](https://hang-999.github.io/h2-potential-lab/) · [学生离线包](https://hang-999.github.io/h2-potential-lab/downloads/mlip-course-offline.zip) · [完整源码包](https://hang-999.github.io/h2-potential-lab/downloads/mlip-course-source.zip)

**[快速入门](https://hang-999.github.io/h2-potential-lab/#/quickstart)** 面向已学微积分和线性代数的大学生。七节中英文概念教程从 H₂ 势能曲线出发，用同一个三原子构型串起几何约束、局域特征、消息与等变性，最后回到模型的误差和适用范围。每节配静态示意图、公式、带结果的短算例和延伸阅读。

**[系统讲义](https://hang-999.github.io/h2-potential-lab/#/prep)** 有 48 个目录条目，每个章名下都有双语简介，含机器学习基础五讲、不变与等变模型专章、完整 Notebook 代码、图形和已保存的运行结果。可搜索概念、源码和带括号的公式编号。切换中英文可对照同一单元。[19 本模型 Notebook](fullbook/resources/model-notebooks.zip) · [逐章覆盖清单](fullbook/COVERAGE.md)

**[交互实验](https://hang-999.github.io/h2-potential-lab/#/map)** 提供 H₂ 能量与力拟合及七类多原子教学模型。训练使用访问者本地 CPU，模型按实际预测、梯度和参数更新生成读数。

**[练习与资源](https://hang-999.github.io/h2-potential-lab/#/prep?view=resources)** 提供六本练习 Notebook、术语、延伸阅读和文献资料。[文献与说明](https://hang-999.github.io/h2-potential-lab/#/prep?chapter=bibliography)

**English overview.** The illustrated learning path, chapter navigation, optional line numbers, lab controls and offline fonts share a common visual system. Extract the full archive before opening `index.html`. Quick start is a seven-lesson conceptual introduction. Read the bilingual explanations, static diagrams and worked examples in sequence. The systematic lectures develop individual methods in detail. Open the interactive labs separately for energy fitting, model inspection and training. To study offline, extract the complete student ZIP and open index.html.

## 离线使用与分发

把离线教学 ZIP 完整解压，保留 index.html 与 fullbook、prep、reading 的相对位置，再双击入口。章节、搜索索引与三维资源按需从同一文件夹加载。教学网页和训练实验无需安装环境。19 本模型试算只需 Python 3 标准库；运行 MolSSI 原课时使用随书 PyTorch/e3nn 环境。

GitHub Pages 托管静态网页，GitHub Actions 构建与测试。**训练和数值计算使用访问者本地 CPU**；三维绘图通常使用本地图形硬件。没有 WebGL 时保留可操作的 SVG 投影、公式与数值。

## 从哪里开始

| 入口 | 原理与训练内容 |
| --- | --- |
| `#/prep` | 完整双语教材、公式定位、原始代码与两套保存输出 |
| `#/quickstart` | 七节连续双语概念教程与静态示意图 |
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

测试覆盖原有六组检查、新模型梯度与对称性、数据与事务、Worker 和默认收敛。实际结果与浏览器验收范围见 [本版验收说明](VALIDATION-V6.3.md)。独立参考样例随源码保存；`generate-reference.py` 仅用于开发者重建 NumPy 参考，不是运行依赖。

main 推送后，Actions 通过测试与可复现构建才部署 Pages，部署静态网页、课程资源和下载包。旧 [v3.1 提交](https://github.com/hang-999/h2-potential-lab/tree/2597ffbc626e2b3c6dcf7a89e74bb39ee430e232)与 [v4 归档分支](https://github.com/hang-999/h2-potential-lab/tree/archive/v4-20261106)可继续查看。


全站右上角可直接切换语言和主题。七讲快速入门、机器学习五讲图例与实验工作台均支持离线中英文。运行 `npm test` 验证内容与数值，见 [验收说明](VALIDATION-V6.3.md)。
