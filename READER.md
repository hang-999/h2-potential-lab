# e3nn 与机器学习势 · 中文精读讲义

[进入讲义](https://hang-999.github.io/h2-potential-lab/#/prep) · [球谐](https://hang-999.github.io/h2-potential-lab/#/prep?chapter=02b) · [张量积](https://hang-999.github.io/h2-potential-lab/#/prep?chapter=03a) · [点卷积](https://hang-999.github.io/h2-potential-lab/#/prep?chapter=06a) · [毕业实验](https://hang-999.github.io/h2-potential-lab/#/prep?chapter=capstone)

## 如何阅读

前十一章从空间对称性、不可约表示和球谐开始，经过张量积与门控，最后组装等变点卷积。后十一章选读 SchNet、DimeNet、NequIP、Allegro、ACE、MACE 和 cuEquivariance 中的算子、实现与结果。左侧选择章，右侧选择小节，公式编号和小节标题旁的 § 可用于分享。本机保存最近阅读的章节和已读状态。选择“先修手册”可查阅原有的 36 节基础课，原单课地址与原有学习记录仍可使用。

键盘按 Ctrl+K（macOS 可用 ⌘K）检索章节、公式、代码及单元格 ID。窗宽较小时使用“目录”；宽矩阵、公式和代码块可在各自的区域内横向阅读。下载离线包后，双击 index.html 并进入“基础自学”。课程正文、MathML 公式和数值实验都内嵌于该文件。在“Notebook 与教师索引”下载第六本练习，使用安装了 PyTorch 和 e3nn 的本地环境运行毕业实现。

## 数学与数据来源

课程原著为 Mohammad Mostafanejad 的 *Equivariant Graph Neural Networks with e3nn*，由 MolSSI 发布，许可随站内嵌。正文源自本地中英文 Notebook 配对校读的版本，保留原典单元格 ID、代码和所选输出。中国读者使用的新增内容包括章导读、算例、编者校注、练习和浏览器互动。原典的运行输出与页面实时计算在显示时分别标注。cuEquivariance 章的 CUDA 记录来自上游；浏览器端使用本地 CPU 计算教学算子。[上游课程](https://molssi-ai.github.io/e3nn-course/book/intro.html) · [固定版本](https://github.com/molssi-ai/e3nn-course/tree/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf) · [许可](prep/LICENSE-MolSSI.txt)

## 复现

```sh
npm ci
npm run test:reader
npm test
npm run build
```

reader/book.json 保存已排版的小节和标记来源的代码输出。常规网页构建使用提交的内容，可在没有原课和 Python 的机器上重建。需要重新编选材料时，使用 reader/build-book.cjs 并提供成对的 en/zh-CN 原课程目录及 MathJax-full 的模块目录。reader/guide.mjs 保存原创导读、原典校注和迁移练习。reader/make-example-reference.py 用 e3nn 生成数值参考；reader/test-examples.mjs 用独立的浏览器算子与这些参考逐项比较。prep/check-notebooks.py 可执行六本配套练习。

