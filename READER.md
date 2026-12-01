# MolSSI e3nn 完整双语课程

在[基础自学入口](https://hang-999.github.io/h2-potential-lab/#/prep)打开任一课，按原课的推导、实现、数值检查、练习顺序阅读。中文和英文共用 Notebook 单元格标识，切换语言可对照相同的公式或程序。完整资源覆盖 22 本 Notebook 和 7 个随书页面。原课按已发布目录编号，ASE 分子动力学一章在本次固定版本中仍属上游规划。

## 阅读与练习入口

- **学生**可从 02b 查看球谐截断怎样改变邻居密度，从 06b 跟踪手性分类的训练和消融，从 08c 追踪能量—力训练、模型保存和加载。离线分发包请完整解压，再双击 `index.html`。练习代码可在配套 Python 环境中执行。
- III 篇从 [ACSF / BPNN](https://hang-999.github.io/h2-potential-lab/#/prep?chapter=model-acsf-bpnn) 讲到 M3GNet；IV 篇从 [PaiNN](https://hang-999.github.io/h2-potential-lab/#/prep?chapter=model-painn) 讲到 UMA。07c 是独立的数据比较实验，10a 给出通往 MACE 的 ACE 数学基础。原课补充块有独立双语标签。
- **课程维护者**可用[逐章清单](fullbook/COVERAGE.md)核对单元数、代码、图形和练习，按[验收说明](COURSE-ACCEPTANCE.md)复查发布内容。

## 版本与结果归属

原著为 Mohammad Mostafanejad 编写的 *Equivariant Graph Neural Networks with e3nn*，由 The Molecular Sciences Software Institute 发布。英文正文、代码、上游保存输出和随书训练文件取自固定提交 `c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf`。原课程代码与文档采用 MIT 许可，保留作者署名、引用信息及随书文件。中文对应本站采用的本地翻译，精读导读、校注和先修实验标示为教学补充。[官方课程](https://molssi-ai.github.io/e3nn-course/book/intro.html) · [固定上游版本](https://github.com/molssi-ai/e3nn-course/tree/c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf) · [许可](prep/LICENSE-MolSSI.txt)

课程区分上游保存结果与本地 CPU 复算记录。前 21 课中共有 141 个代码单元的保存输出与上游不同。12a 的 CUDA 数值来自上游运行。使用 08c 权重重现实验时应配套使用同一个下载包中的模型定义和权重。随书 rMD17 样本子集保留原数据划分。完整数据由原作者提供。[rMD17 数据记录与许可](https://doi.org/10.6084/m9.figshare.12672038.v4)

## 重建、验收与分发

```sh
npm ci
npm run build
npm test
python tools/package_course.py _site --pages
```

常规构建直接使用源码中随附的课程数据。运行 Python 打包命令需 Python 3.9 或更新版本。它生成可发布的静态站、完整源码 ZIP、离线教学 ZIP 及校验和，并把每个压缩条目与输入文件逐字节对照。仅需本地 ZIP 时可运行 `python tools/package_course.py dist`。站点面向学生的入口是 `index.html`；Distill 阅读馆的运行条件见[独立说明](reading-src/README.md)。
