# 完整课程与教师材料验收

课程采用 MolSSI 发布的固定提交 `c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf`。上游 ZIP 的 SHA-256 为 `cc1fdf0ceeee9a66e8c42a2af1ea5bb08b4353ca184fb68181d3f1c8af9a398a`。[原著及作者](https://molssi-ai.github.io/e3nn-course/book/intro.html) · [逐章对照](fullbook/COVERAGE.md)

| 检查 | 核对结果与复核入口 |
|---|---|
| 原始单元与输出 | 22 本、460 个 Markdown 单元、260 个完整代码单元、258 条上游保存输出。两个来源的代码、图形和文本输出可用 `python fullbook/verify.py` 与 Notebook 包逐条核对。 |
| 附解答练习与附页 | 66 道题有对应的可展开解答。另含 7 个随书页面，包含环境配置、课程总览、参考文献及写作指南。 |
| 离线图形 | 46 个 PNG、9 个 Plotly 图形单元。Chrome 内核浏览器断网实测 02b 原始球面图可旋转，拖动后相机三维坐标改变；06b 的方块面板有实际数据轨迹。 |
| 训练与读数 | 06b 单元 `d870ab93` 可读到完整训练循环和 `loss.backward()`；08c 可搜索到模型保存和加载；12a 明示 CUDA 数值取自上游。141 个单元的本地输出与上游有差异，读者可切换查看。 |
| 阅读状态 | 中英文切换后保持同一单元，旧公式锚点和已读状态可恢复。实测 320、390、1024、1440 像素宽度均无整页横向溢出。两个 Notebook 下载包在离线页面获取后与源文件哈希一致。 |
| 教师建议 | 按真实放映顺序审阅 50 页及备注，7 页优先校订、28 页原页增补、4 页转为课前阅读、11 页保留现状。教师网页支持筛选、离线查看和打印。[逐页阅读](TEACHING-ML10.html) |

## 重复检查

1. 解压离线教学 ZIP，双击 `index.html` 进入基础自学，断网后打开 02b。拖动球面密度图，切换中英文与结果来源，通过单元链接重新进入同一段。
2. 在 06b 搜索 `loss.backward`，复制完整单元、打开解答；在 08c 搜索 `torch.save` 与 `torch.load`。若要重新计算，使用同一版 Notebook 包所带的模型定义、权重及环境说明。
3. 解压源码 ZIP，运行 `npm ci`、`npm run build`、`npm test` 和 `python fullbook/verify.py`。`npm test` 同时覆盖 H₂ 能量—力、七类多原子训练、原理算子、训练事务、先修手册、旧书签与按需加载的完整课程。
4. 运行 `python tools/package_course.py _site --pages`。该步骤生成两个 ZIP，解压读取并逐文件比对。每个构建对应的实际 ZIP 哈希放在 `downloads/SHA256SUMS.txt`。Pages 部署记录可在[项目 Actions](https://github.com/hang-999/h2-potential-lab/actions)按提交版本查询。
