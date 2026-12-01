# MolSSI 原课完整双语阅读版

课程作者为 Mohammad Mostafanejad，出版机构为 The Molecular Sciences Software Institute。英文基准为 2026 年课程提交 c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf，署名及 MIT 许可证随两份源码包提供。[原课](https://molssi-ai.github.io/e3nn-course/book/intro.html) · [固定版本](https://github.com/molssi-ai/e3nn-course/tree/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf) · [课程 DOI](https://doi.org/10.34974/BDKQ-0J86)

catalog.json 提供章节和课内目录，data 目录保存全部 22 课的双语正文、完整代码和对应输出，另有 7 个随书页面。Markdown 转为 HTML 与原生 MathML。程序分别解析书目、首页导航卡、提示框、答案折叠和课程相对链接。没有执行 Notebook 中的 HTML 脚本。Plotly 图保存原始数据、布局和动画帧，PNG 图使用原始编码。每种图的原始 Notebook MIME 表示均可在英文源码包中查阅。

两个可下载的课程包采用不同权重与运行记录。

- resources/molssi-original-c7b8e1be.zip 是按固定提交下载的官方完整文件。保留原始英文代码、全部保存输出、教材构建材料、环境锁、课程辅助模块、两个模型权重以及小型 rMD17 缓存和划分。
- resources/molssi-zh-cpu.zip 收录与英文单元配对的中文 Notebook、前 21 课的本地保存输出、本地权重、辅助模块和环境信息。运行日志中的机器目录使用变量前缀。12a 保留上游 CUDA 输出。中文文章的必要勘误和译者注在页面单元内标注。

网页使用的输出来自对应源码包。源文件中同时保存图片、Plotly JSON 和前端专用 HTML 的同一输出，按一个输出计数。训练时间、图像和检查点随具体环境和运行改变。07c、08c、09b 使用随书缓存的 21 原子阿司匹林数据，来源为 Chmiela 等人的修订版 MD17。[rMD17 数据与许可](https://doi.org/10.6084/m9.figshare.12672038.v4)

## 修改中文教材

编辑 `edition/lessons/<课号>.json` 中对应原始单元 ID 的 Markdown。22 个文件覆盖 460 个正文单元，含全部 66 道练习和解答。七个随书页面位于 `edition/book/`，写作指南正文位于 `edition/STYLE_GUIDE.md`。网页正文和中文 Notebook 均从这些文件生成。英文原课保留固定提交的文本；01b 对两个极向量耦合所得反对称部分的宇称另有编者校注，09a 的中文预告注明 09b 实际使用的数据。独立环境与 CPU/GPU 运行造成的读数差异见相应单元的两套保存输出。

部分校注可由课号和单元 ID 查阅。

| 单元 | 校订内容 |
|---|---|
| 01b · 1a672311 | 两个极向量外积的反对称块在反演下具有偶宇称，标为 1e。 |
| 04 · f10c4c20 | 区分一次优化观察到的损失平台与可证明的表达能力下界。 |
| 05a · b3bbcdbf；05b · e3e283e1 | 区分邻居数阶跃、截断处能量值、截断处导数。多项式包络在原点取 1 需要正整数 p。 |
| 06b · 56bbf479、e8647778 | 手性消融实验中观测到的 75% 分类准确率、单对镜像给出的 7/8 准确率上界和输出 MSE 下界使用不同的计数依据。 |
| 07a · 0ae5c3df、e6ec368a | 截断使消失的边贡献平滑归零；隔离二聚体保留单原子读出。ReLU 下是否得到分段常力取决于整个能量对坐标的函数关系。 |
| 08a · c6dbfc84 | 同时限制输入和滤波器的角阶，与只限制输出角阶，会保留不同数目的标量耦合路径。 |
| 09a · e5b7375d；09b · cfab346d | 说明 09b 训练所用的 rMD17 阿司匹林数据，区分严格局域的能量项和总能量的坐标导数。 |

## 构建与复核

日常网站构建使用已提交的排版数据。核对源码和网页可在仓库根目录使用 Python 3.10+ 运行：

    python fullbook/verify.py

若需从两个已分发的 ZIP 重新生成正文，安装生成器的锁定依赖后执行：

    npm ci --prefix fullbook/tools --ignore-scripts
    python fullbook/prepare.py
    python fullbook/verify.py --report

prepare.py 默认将本仓库的中文校订稿写入课程归档，再从英文原包和更新的中文包生成正文。可选的 --tools 指向已安装 marked 15.0.12 与 mathjax-full 3.2.1 的 node_modules。若需从已运行的原始本地中文课件重建，同时指定 --original 指向固定上游 ZIP，以及 --course 指向包含 zh-CN 与 requirements-locked.txt 的本地目录。打包过程排除缓存、字节码和本地环境，归档排序与时间戳固定。公式排版使用 reader/markdown.cjs。

独立核查逐一比较单元顺序、源代码、两套输出、图形数据和展开答案，同时检查书内目标、公式编号、书目条数、下载包哈希和课程附件。COVERAGE.md 给出逐课结果，coverage.json 保存机器可读统计与下载包的 SHA-256。

## 机器学习势补充讲义 · MLIP supplements

五节基础讲义的编辑源为 ml-primer.txt，编译后的课文在 supplements/。model-catalog.json 定义 III、IV 篇的 19 个模型入口、论文图号及原课插入位置；model-lessons/ 按模型保存双语课文和 MathML。III 篇的可编辑推导另存于 model-manuscripts/invariant.txt，安装 fullbook/tools 的依赖后，以 node fullbook/model-manuscripts/compile-invariant.cjs 重新排出数学式。IV 篇直接编辑相应的 JSON 课文。14 篇独立成课，另 5 篇补充到 07a、07b、08a、09a、10b 的相应单元。data/ 和原始 Notebook 归档保留 MolSSI 的单元与输出。旧版模型书签可定位到新版对应内容。

模型讲义的原论文、作者代码和相关课程或实验入口列在各课正文中。8 张原图的版本、图号和许可保存在 figures/credits.json。示例权重和单位在每一项计算中说明。

## v5.8 模型课

19 课的双语推导、输入、题解和论文位置来自 studios 中同名 JSON，JS/Python 分别实现可独立检验的算子。编辑后从仓库根目录运行 `python tools/model_notebooks.py`、`npm run build` 和 `python tools/model_notebooks.py --check`。本课 Notebook 位于 resources/model-notebooks，各课也可从 [模型 Notebook 合集](resources/model-notebooks.zip) 解压。原始档案仍分别提供两套保存输出。
