# v5.8 双语模型教材与复算说明

## 从讲义进入计算

从 [III.4 DeepPot-SE](https://hang-999.github.io/h2-potential-lab/#/prep?chapter=model-deeppot&cell=deeppot-experiment) 进入第二条键的扫描。固定 r = 1 Å，将夹角从 90° 调到 60°，两个收缩通道由 1.5 增至 1.75，中心能量项由 2.25 增至 2.625 eV。改变键长后两个通道分开。下方 Python 代码使用本课相同的两通道嵌入和局域读出。

从 [IV.1 PaiNN](https://hang-999.github.io/h2-potential-lab/#/prep?chapter=model-painn&cell=painn-experiment) 先转动整个构型，再单独改变键角。默认两条垂直的单位键产生 (1,1,0) 的向量和，中心能量项为 0.78284271 eV。转动整个构型时分量改变，标量保留。链接到向量训练实验后可执行真实的单步更新。

## 内容与计算

- III 篇 11 项、IV 篇 8 项均有双语推导、论文定位、可改输入的网页算例、响应曲线、带解答练习和一份独立的双语 Python Notebook。既有 5 个 MolSSI 模型课保留原文与代码，就地加入本站计算。8 张作者原图可断网查看。
- Notebook 与网页分别以 Python 标准库和 JavaScript 实现。每次发布从头运行 19 本 Notebook；263 组默认及扰动构型在两种实现中核对全部输出，检查每课独立给定的解析参考值。代码和题解使用教学权重，原文研究结果保留独立的来源标签。
- GM-NN 复核等半径四面体与正方形，NEP3 分别调径向及角向系数，CGCNN 复制晶胞，Allegro 移动中心截断外原子，eSCN 改变边横轴，eSEN 比较解析力与中心差分，UMA 改变自旋和任务后重算专家混合。
- 原课归档核对 22 本 Notebook、7 个随书页、720 个原始单元、258 个上游保存输出和 66 道附解练习。原始输出含 46 个 PNG、9 个 Plotly 图形。上游与本地复算的不同结果分别保留。模型试算的输出另列为本站 Python 复算。

## 阅读与分发

读取顺序、显示课号和稳定链接各自有记录。III.9 的网址仍使用 07a，其原始 Notebook 及旧单元、公式、原图书签均可定位。书内自编讲义、V 篇综合实践和 VI.1 使用新的展示编号。ASE 原课规划在 V 篇目录说明中标出。

从目录对 19 个模型分别检查中文与 English、浏览器控件变更、经典书签和 Notebook 入口。排版检验覆盖桌面、平板、390/320 px 窄屏、125% 和 200% 的有效阅读宽度与明暗主题。解压课程后双击 index.html，按章从本地读取试算脚本、公式和图像。浏览器运行教学算例无需 Python。Notebook 在带 Python 内核的 Jupyter 中打开，19 本模型课只使用标准库。

使用 `npm ci`、`npm run build` 和 `npm test` 复核实现；`python fullbook/verify.py` 核对原课；`python tools/model_notebooks.py --check` 独立核对网页和模型 Notebook。修改模型代码或文字时先运行 `python tools/model_notebooks.py`。发布版在 downloads 中给出网站与源码 ZIP 的 SHA-256 校验表。[模型 Notebook 合集](fullbook/resources/model-notebooks.zip) · [课程发布记录](https://github.com/hang-999/h2-potential-lab/actions)
