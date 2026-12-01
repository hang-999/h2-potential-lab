# 如何使用这本书

## 阅读课程内容

本站按原始单元顺序显示正文、程序和已保存的输出。可切换中英文、复制代码、展开答案，或切换图形所用的运行记录。下载 Notebook 后可在本地 Jupyter 内核中修改并执行代码。下列结构是原作者的编写约定。

1. **标题**：课程编号和标题，包含“你将学到的内容”列表，以及先决条件；
2. **设置单元格**：导入依赖、设置随机种子、选择计算设备，并载入课程辅助函数。
3. **章节，先列出方程式**：首先是一个标注有数学公式的 markdown 单元格，然后是一个简短的代码单元格（$\leq$ 25行），用于实现理论概念。
4. **等变性检查**：每个新的等变操作都会立即通过数值测试；
5. **可视化**：每个主要概念至少包含一个图表；
6. **摘要**：已构建的内容，以及指向下一课内容的链接；
7. **练习**：难度以 🌶️ 到 🌶️🌶️🌶️ 标示（参见[下方](#exercise-difficulty)），解答隐藏在可折叠的方块后面。在展开解答之前，请先自己尝试完成练习。

### 右上角的按钮

**本表描述上游 Jupyter Book 界面。** 原站将前四项收在同一个 GitHub 菜单。本站读者可在教材工具栏切换语言和下载两套课程包，使用浏览器打印；编辑建议与问题反馈可通过原课仓库提交。

| 按钮 | 它的作用 |
|---|---|
| {fab}`github` **仓库** | 在 GitHub 上打开课程页面：这里是所有课程、辅助工具和图表的来源。 |
| {fas}`code` **显示源代码** | 在 GitHub 上打开此页面未渲染的源代码：以访问原始笔记本文件，而非已构建的页面。 |
| {fas}`pencil` **建议编辑** | 直接跳到 GitHub 上该页面的源代码。 |
| {fas}`lightbulb` **报告问题** | 在课程仓库中启动一个新问题，该页面的标题已经填充完毕。 |
| {fas}`download` **下载** | 下载原始 `.ipynb`；也可通过浏览器打印对话框将网页存为 PDF。 |
| {fas}`expand` **全屏** | 切换到全屏模式。 |
| {fas}`circle-half-stroke` **颜色模式** | 在跟随系统、浅色和深色之间切换。 |

:::{tip}
要运行一个课程，请下载它（或克隆仓库），然后从仓库的`notebooks/`目录打开它，这样设置单元格的`sys.path.insert(0, "..")`就会将`course_utils/`放在路径上。请参阅[搭建环境](setup.md)。
:::

### 交互式图形

使用Plotly渲染的图表支持**三维交互**：通过拖动可以旋转，通过滚动可以放大，通过双击可以重置。这些图表适用于那些3D方向具有实际意义的场景：球谐函数、原子图、截断球体，以及MD轨迹。而静态的Matplotlib图表则被刻意用于其他所有场景，便于打印，渲染开销也较低。

这些页面被设计成能够充分利用**屏幕的整个宽度**；在宽屏显示器上，3D图形和张量积表格能够获得更多的展示空间。如果需要更大的展示空间，可以使用全屏按钮。


<a id="exercise-difficulty"></a>

### 练习难度

每项练习的标题中都会标注辣度等级，因此你可以根据自己可用的时间来选择适合的练习。

| | 含义 | 通常 |
|---|---|---|
| 🌶️ | **很简单。**只需应用刚才提到的规则，或者直接运行并读取结果即可。通常，只需在笔记本中复制几行代码即可完成操作。 | 5-15分钟 |
| 🌶️🌶️ | **中等难度。**修改课程的代码，分析所做的更改，得出结果并通过数值验证其准确性，或者运行一个训练任务并解释其结果。 | 30-60分钟 |
| 🌶️🌶️🌶️ | **困难。**在纸上证明某个结论，设计一种不在课程中的组件，或者进行多次实验并比较它们的结果。期待的是开放式的推理过程，而不是一个正确的数值答案。 | 一小时或更长时间 |

辣椒数表示工作量和题目的开放程度。建议先尝试，再展开答案。刻意去掉截断包络、破坏对称性或破坏等变性的练习，适合用来对照公式、代码和数值检验。

这些是上游在课程环境下给出的参考时间。训练用时随硬件、模型和轮数变化，本机 CPU 用时见 [运行记录](../README.md)。

## 课程的建议学习路径

**完整课程（建议完成）。** 课程路线从 01a $\rightarrow$ 11。对于本地已发布课程，按 [课程概览](curriculum.md) 中列出的顺序学习。
每个笔记本大约需要15-30分钟的阅读时间，此外还有练习环节。

**“我只想构建MACE。”** 02a $\rightarrow$ 02b $\rightarrow$ 03a  
$\rightarrow$ 03b $\rightarrow$ 04 $\rightarrow$ 06a $\rightarrow$ 10a  
$\rightarrow$ 10b $\rightarrow$ 10c。这条路径集中讲解等变运算；10c 在本固定版本中为上游规划，可先完成 10b。

**“我熟悉 e3nn，希望学习原子间势。”** 略读第一部分，再依次学习 05a$\rightarrow$  
06a$\rightarrow$ 08a$\rightarrow$ 08b$\rightarrow$ 09a$\rightarrow$ 09b  
$\rightarrow$ 10b$\rightarrow$ 10c$\rightarrow$ 11

“我来这里是为了学习理论。”`*a`号笔记本主要聚焦于理论内容，但其他笔记本也可能包含额外的理论内容：01a、01b、02a、03a、08a、09a、10a、10b。

## 运行并修改代码

运行课程笔记需要一个安装了PyTorch的本地Python环境。详见[搭建环境](setup.md)。

### 更新已保存的输出

这本书将输出结果**直接存储在每个`.ipynb`中**，而不是在每次构建时重新执行。作者估计，在仅配备 CPU 的持续集成环境中逐课训练约需 45 分钟，任何一个单元中断都会延迟出版。存储输出意味着发布的图表都是在实际硬件上生成的。

代价是，输出结果可能会与代码有所不同。在编辑课程后，需要重新生成这些输出结果。

```bash
# Re-execute one notebook in place (uses the project .venv, so torch + GPU should be available).
python book/scripts/execute_notebooks.py notebooks/04_nonlinearities_and_gates.ipynb

# Re-execute every notebook that has at least one output-less code cell.
python book/scripts/execute_notebooks.py --missing-only

# Re-execute everything (slow: trains all the models).
python book/scripts/execute_notebooks.py --all
```

检查缺失的输出，再重建上游教材。

```bash
# Reports code cells with no stored output
python book/scripts/check_outputs.py

# Rebuilds the HTML book
make -C book html
```

`check_outputs.py`也以非阻塞报告的形式在CI中运行，因此，如果拉取请求中添加了一个未执行的单元格，该单元格会在构建日志中显示，而不是默默地发送一个没有结果的代码块。

## 贡献

[创作风格指南](style-guide)是每本笔记本都必须遵循的约定：结构、引用格式、共享的数学符号、代码规范以及图表规则。在发起拉取请求之前，请先阅读这些约定。

我们欢迎对内容进行修正、说明、提出新的练习和课程建议。在开始提交Pull Request之前，请先创建一个问题，这样我们可以讨论这些更改，避免重复工作。[贡献指南](https://github.com/molssi-ai/e3nn-course/blob/main/CONTRIBUTING.md)部分介绍了工作流程，而[问题模板](https://github.com/molssi-ai/e3nn-course/issues/new/choose)部分则涉及修正、笔记中的错误、练习建议和课程请求的相关内容。关于课程的疑问，请提交至[讨论区](https://github.com/molssi-ai/e3nn-course/discussions)。所有参与人员都应遵守[行为准则](https://github.com/molssi-ai/e3nn-course/blob/main/CODE_OF_CONDUCT.md)中的规定。
