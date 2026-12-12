# MLIP 课程字体 · Offline typefaces

这六个 WOFF2 文件以 SIL Open Font License 1.1 随课程分发，共 1,722,996 字节。请在重新打包时保留同目录的四份许可与版权声明。浏览器按需加载本地字形。未收录字符继续使用系统回退字体，无需联网。

| 字体 | 版本与作者 | 用途 | 授权原文 |
|---|---|---|---|
| [Inter](https://github.com/google/fonts/tree/97b86ff6f36da243cc5de16185f9e82eebec2970/ofl/inter) | 4.001 · The Inter Project Authors | 拉丁文、数字及常用符号，正斜体，字重 100–900 | [OFL](OFL-inter.txt) |
| [Noto Sans SC](https://github.com/google/fonts/tree/97b86ff6f36da243cc5de16185f9e82eebec2970/ofl/notosanssc) | 2.004 · Adobe | 简体中文，字重 100–900 | [OFL](OFL-notosanssc.txt) |
| [JetBrains Mono](https://github.com/google/fonts/tree/97b86ff6f36da243cc5de16185f9e82eebec2970/ofl/jetbrainsmono) | 2.211 · The JetBrains Mono Project Authors | 代码，正斜体，字重 100–800 | [OFL](OFL-jetbrainsmono.txt) |
| [STIX Two Math](https://github.com/google/fonts/tree/97b86ff6f36da243cc5de16185f9e82eebec2970/ofl/stixtwomath) | 2.12 · The STIX Fonts Project Authors | MathML，含完整 OpenType MATH 表 | [OFL](OFL-stixtwomath.txt) |

## 来源和处理

从 [Google Fonts 固定提交](https://github.com/google/fonts/tree/97b86ff6f36da243cc5de16185f9e82eebec2970/ofl) 的各字体目录下载 TTF 和 OFL.txt。使用 fontTools 4.63.0 与 Brotli 1.2.0 转换为 WOFF2。Inter 保留拉丁扩展、希腊字母、组合符号、常用单位、箭头、上标与下标等字符。Noto Sans SC 按课程中文正文与界面生成子集，补齐常用标点和全角字符。保留字重轴、布局特性及字体归属记录。JetBrains Mono、STIX Two Math 仅转换容器，未裁减字符。

本次生成后重新打开每个 WOFF2，检查可变字体轴及数学表。48 份章节数据中的 1,308 个不同中日韩文字与标点均能在 Noto 子集中对应到字形。新增正文若超出当前字集，浏览器会逐字回退至系统字体。

The six local files are covered by their respective SIL OFL 1.1 notices. Inter and Noto Sans SC were subset for this course. JetBrains Mono and STIX Two Math retain their original character coverage. Keep the notices with distributed copies. The relative URLs in `fonts.css` are resolved from the course entry point when the stylesheet is inlined.

## 文件校验 · SHA-256

- [Inter[opsz,wght].ttf](https://github.com/google/fonts/blob/97b86ff6f36da243cc5de16185f9e82eebec2970/ofl/inter/Inter%5Bopsz%2Cwght%5D.ttf) · `29160a80ff49ddcab2c97711247e08b1fab27a484a329ce8b813d820dc559031`
  - `inter.woff2` · `dfd7a739fe5283df09a444c614005b5eb16524867e8d67e369768bdbf6f5b327`
- [Inter-Italic[opsz,wght].ttf](https://github.com/google/fonts/blob/97b86ff6f36da243cc5de16185f9e82eebec2970/ofl/inter/Inter-Italic%5Bopsz%2Cwght%5D.ttf) · `acd98e64795781b2058f07b18475e0ecee2a0fe2b42a49e2f9e37d0d6bf66ce6`
  - `inter-italic.woff2` · `e546bd0d874c60b05f5963d4d8d3d300c1a94e7207a5d1b024adf1863b7367c9`
- [JetBrainsMono[wght].ttf](https://github.com/google/fonts/blob/97b86ff6f36da243cc5de16185f9e82eebec2970/ofl/jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf) · `48715a42ec242c21e9f02692891e147d022299a52e48d5e413e1a942193ffeda`
  - `jetbrainsmono.woff2` · `7b7f3419196f675a973d30cb70078749120caddea86c8547ebf54a8db2ca13af`
- [JetBrainsMono-Italic[wght].ttf](https://github.com/google/fonts/blob/97b86ff6f36da243cc5de16185f9e82eebec2970/ofl/jetbrainsmono/JetBrainsMono-Italic%5Bwght%5D.ttf) · `85ae2a5cd3f56baf1ce1c21a851322c58e3d8fbe8e8ad4a4d090a820dd7fe558`
  - `jetbrainsmono-italic.woff2` · `84ef9a6d8b91d130a05c2b5697756d7b8d0d72ce5aef9ddffdd66881fac8e9f1`
- [STIXTwoMath-Regular.ttf](https://github.com/google/fonts/blob/97b86ff6f36da243cc5de16185f9e82eebec2970/ofl/stixtwomath/STIXTwoMath-Regular.ttf) · `562551b15b836e6e01d1b7350909baf3c8c8d83260c1190fbf4544333e6936de`
  - `stixtwomath.woff2` · `d18b6ab10cd6670ec5d4067f3ad2678a156b6b6642d9a0985243a1da729e6a95`
- [NotoSansSC[wght].ttf](https://github.com/google/fonts/blob/97b86ff6f36da243cc5de16185f9e82eebec2970/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf) · `a3041811a78c361b1de50f953c805e0244951c21c5bd412f7232ef0d899af0da`
  - `notosanssc.woff2` · `e19282ed4a59d90c81364d26964d7185474b5b788127c15119599e1c17ccd179`
