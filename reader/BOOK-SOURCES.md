# 完整课程与中文导读

统一阅读器采用 22 本 MolSSI Notebook 和 7 篇随书文章。原作者、许可、固定提交、源包、模型和保存输出的核对方法见[完整课程来源说明](../fullbook/README.md)。[逐课清单](../fullbook/COVERAGE.md)将正文与代码单元、习题、图形和保存结果对应到各章。

`guide.mjs` 描述各章的中文导读、手算题、校注及先修关系。对应原课的内容使用原始 cell ID，三个交互算例与综合实验的数值来自浏览器计算。`make-example-reference.py` 生成 e3nn 0.6.0 对照值。`markdown.cjs` 和 `source-notes.cjs` 参与完整正文的生成。

历史分享链接中的 178 个公式编号由 `legacy-anchors.json` 映射到原单元及单元内的公式序号。原课与导读共用当前章节的同一份正文。运行 `npm run test:reader` 核对链接和教学算例，运行 `npm run test:fullbook` 比较按需加载的中英文章节、上游和本地输出，核对全文索引及绘图资源。

网站构建使用 `npm ci` 和 `npm run build`。分发时将 `index.html`、`fullbook/assets/`、`fullbook/resources/`、`fullbook/COVERAGE.md` 和教师打印版一起保留。章节资源采用普通脚本加载，在本地解压并双击入口即可阅读。
