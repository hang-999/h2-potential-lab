# MolSSI 原课完整双语阅读版

课程作者为 Mohammad Mostafanejad，出版机构为 The Molecular Sciences Software Institute。英文基准为 2026 年课程提交 c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf，署名及 MIT 许可证随两份源码包提供。[原课](https://molssi-ai.github.io/e3nn-course/book/intro.html) · [固定版本](https://github.com/molssi-ai/e3nn-course/tree/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf) · [课程 DOI](https://doi.org/10.34974/BDKQ-0J86)

catalog.json 提供章节和课内目录，data 目录保存全部 22 课的双语正文、完整代码和对应输出，另有 7 个随书页面。Markdown 转为 HTML 与原生 MathML。程序分别解析书目、首页导航卡、提示框、答案折叠和课程相对链接。没有执行 Notebook 中的 HTML 脚本。Plotly 图保存原始数据、布局和动画帧，PNG 图使用原始编码。每种图的原始 Notebook MIME 表示均可在英文源码包中查阅。

两个可下载的课程包采用不同权重与运行记录。

- resources/molssi-original-c7b8e1be.zip 是按固定提交下载的官方完整文件。保留原始英文代码、全部保存输出、教材构建材料、环境锁、课程辅助模块、两个模型权重以及小型 rMD17 缓存和划分。
- resources/molssi-zh-cpu.zip 收录与英文单元配对的中文 Notebook、前 21 课的本地保存输出、本地权重、辅助模块和环境信息。运行日志中的机器目录使用变量前缀。12a 保留上游 CUDA 输出。中文文章的必要勘误和译者注在页面单元内标注。

网页使用的输出来自对应源码包。源文件中同时保存图片、Plotly JSON 和前端专用 HTML 的同一输出，按一个输出计数。训练时间、图像和检查点随具体环境和运行改变。07c、08c 依赖随书缓存的 21 原子阿司匹林数据，来源为 Chmiela 等人的修订版 MD17。[rMD17 数据与许可](https://doi.org/10.6084/m9.figshare.12672038.v4)

## 构建与复核

日常网站构建使用已提交的排版数据。核对源码和网页可在仓库根目录使用 Python 3.10+ 运行：

    python fullbook/verify.py

若需从两个已分发的 ZIP 重新生成正文，安装生成器的锁定依赖后执行：

    npm ci --prefix fullbook/tools --ignore-scripts
    python fullbook/prepare.py
    python fullbook/verify.py --report

prepare.py 接受可选的 --tools 指向已安装 marked 15.0.12 与 mathjax-full 3.2.1 的 node_modules。需要更新或重建中文归档时，同时指定 --original 指向固定上游 ZIP，以及 --course 指向包含 zh-CN 与 requirements-locked.txt 的本地目录。打包过程排除缓存、字节码和本地环境，归档排序与时间戳固定。公式生成器复用 reader/markdown.cjs，中文勘误复用 reader/source-notes.cjs。

独立核查逐一比较单元顺序、源代码、两套输出、图形数据和展开答案，同时检查书内目标、公式编号、书目条数、下载包哈希和课程附件。COVERAGE.md 给出逐课结果，coverage.json 保存机器可读统计与下载包的 SHA-256。
