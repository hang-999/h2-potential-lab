# Distill 图神经网络阅读馆

阅读馆提供 *A Gentle Introduction to Graph Neural Networks* 的英文原文和中文译文。两种语言共享作者的图表、引用与交互组件，链接在独立标签页打开。[Distill 原文](https://distill.pub/2021/gnn-intro/) · [作者代码与许可](https://github.com/distillpub/post--gnn-intro)

解压后可打开 `reading/gnn/index.html` 或 `reading/gnn/zh.html`。公式以 MathML 排印。阅读到架构性能图时，浏览器从分发目录载入 Vega、Vega-Lite 与 Vega-Embed，绘制作者的五份图表定义，保留原始坐标轴、图例、悬停信息与选择操作。五图共用作者的 3,000 条模型测量记录。指向站外论文、源码或作者服务的链接仍需联网。

英文底稿位于 `gnn-en.html`，中文正文和附录位于 `gnn-zh.txt` 与 `gnn-appendix-zh.html`。运行 `node build-reading.cjs` 生成两种语言的文章和按需载入的数据，再运行 `node test-reading.cjs` 核对公式、图表定义、原始数据、库版本和引文。库版本、发行包来源和校验值见 [绘图库清单](../reading/gnn/vendor/PROVENANCE.json)。
