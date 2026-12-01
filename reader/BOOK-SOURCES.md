# 课程正文的来源与离线重建

本目录的 `book.json` 是已预排版的离线讲义。`index.html` 的日常构建读取这份文件，在 Windows、Linux 与 GitHub Actions 上均可进行。阅读已打包网页时，浏览器以原生 MathML 显示分式、矩阵、上下标、求和与积分；每个公式的 `application/x-tex` 注解保存对应的 TeX。

## 教材与输出

教材作者为 Mohammad Mostafanejad，发布机构为 The Molecular Sciences Software Institute。使用本地 `en/notebooks` 与 `zh-CN/notebooks` 两套课件，对应上游提交 `c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf`。授权与署名同时见项目内 `prep/LICENSE-MolSSI.txt`。[课程来源](https://github.com/molssi-ai/e3nn-course/tree/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf) · [DOI](https://doi.org/10.34974/BDKQ-0J86)

- **01a–06b** 收录每个正文章节，穿插原始代码及所选单元格保存的实际数值。标号 04 为独立一本。**07a–12a** 查阅来源后选择与模型结构、数据、对称检查与求解相关的章节。
- 01a–10b 的数值摘自本地中文版已保存的 CPU 运行记录。12a 在本机跳过执行，保留上游 CUDA 环境保存的示例输出。比较表如含硬编码对照，输出来源标签与编者校注说明各行的意义。日志中出现的省略号表示仅摘取首尾；显示的代码行号为原始 Notebook 单元格内的行号。
- 每个章节、正文单元、代码与输出都有原始 cell ID。书目页给出对应文件和上游版本。编者校订若补足求和范围、纠正术语或恢复原意，均以对应英文章节、代码及保存的输出核对。网站内原创互动的读数由浏览器重新计算。
- 教学图片、绘图代码生成的资源、模型权重及数据集不进入正文 JSON。代码使用 UTF-8 纯文本节选，部分片段依赖同一本 Notebook 的前序定义。完整的运行环境与步骤请看原课。

## 从两套原始 Notebook 再生正文

重建课程正文需要 Node.js 22.12 或更新版本、可读取的中英文原课目录，以及构建用 MathJax 3.2.1。将 MathJax 安装在单独的工具目录，传入 `mathjax-full` 的实际路径。项目自身的依赖和浏览器端均无需 MathJax。

```sh
npm install --prefix ./book-tools mathjax-full@3.2.1
node reader/build-book.cjs "/path/to/e3nn-course" "./book-tools/node_modules/mathjax-full"
node reader/test-reader.mjs
npm run build
```

目录形状应为 `e3nn-course/en/notebooks/*.ipynb` 和 `e3nn-course/zh-CN/notebooks/*.ipynb`。生成器核对同名文件和 cell ID、对照中英文独立公式的源 TeX，拒绝包含解析错误的公式。构建只提取 Markdown、代码源码和文本输出中的实际选段，不执行 Notebook。

`book-selection.cjs` 设定章名与节选范围，`source-notes.cjs` 记录经核对的校订与固定行段，`guide.mjs` 引用的单元也会进入节选。`markdown.cjs` 将教材使用的段落、列表、代码块、表格和行内公式转成安全的静态片段。重新生成后，先对照原课再抽查浏览器的表格和公式显示。
