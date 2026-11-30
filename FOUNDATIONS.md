# 基础自学 · 学生与教师使用说明

[课程地图](https://hang-999.github.io/h2-potential-lab/#/prep) · [基础诊断](https://hang-999.github.io/h2-potential-lab/#/prep?view=diagnostic) · [教师先修与放映页码表](TEACHER-FOUNDATIONS.md)

每模块含三节课和一个综合实验。建议先预测，再调整实验参数，在纸上复算读数，最后换条件作答。每课设计时长为 20–30 分钟，尚未进行学生计时研究。学生可按先修课或诊断结果单独学习某一主题。

- 想读懂讲稿公式，可在“公式与术语”输入 P47、张量积、球谐、英文术语或 Notebook 单元格编号。
- 想联系训练，完成数值求导和一次权重更新后进入 H₂，分别改变键长和模型参数。第 12 模块从同一原子构型出发检查能量、力和等变误差。
- 教师可复制单课地址分发。答题和进度仅保存在当前浏览器，本机网页与线上网址使用各自的浏览器存储。
- 解压分发包并打开 index.html 即可使用课程。在“推导与练习册”可离线下载六本原创练习和教师索引。运行 Notebook 使用已安装 PyTorch 和 e3nn 的本地 Python 环境。课程原典和拓展阅读链接通往外部网站。

## 源码与核对

三个内容文件 early.mjs、middle.mjs 和 late.mjs 各负责四个模块。每项活动从控件的数值计算图片、指标和解释。catalog.mjs 保存先修图、术语和专题。teacher.mjs 按课件真实放映顺序记录 50 页。course-sources.json 索引中英文对应的 Notebook 单元格和章节，教材出处链接在相应课程内。

```sh
npm ci
npm run test:foundations
npm test
npm run build
```

在本地课程环境中可执行 `python prep/check-notebooks.py` 运行六本练习的参考解，并复核 e3nn 0.6.0 双精度样例。使用 `python prep/make-exercises.py` 可从可编辑模板重建练习。球谐采用实基，网页用例注明分量顺序和归一化。MolSSI 教材的许可见 [原许可](prep/LICENSE-MolSSI.txt)。讲稿的物理页码、课名、适用例子和先修桥接见 [教师对照表](TEACHER-FOUNDATIONS.md)。

新增课程测试覆盖先修图无环、有效链接目标、引文的单元格、六个双精度方向的球谐、基变换、投影、梯度、张量分解、消息依赖与变换后的力。保留实验室原有数值和训练回归检查。

