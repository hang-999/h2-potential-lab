# 搭建环境

> **本地 Windows 环境。** 中文包附有本地 CPU 复算记录。分发给新电脑时，请从下载包根目录的环境文件安装依赖，再从该环境启动 JupyterLab。以下命令对应上游源码布局。

阅读这本书并不需要本地安装：每一页都展示了存储的输出结果、图表和训练曲线。只有当你想要在自己的机器上*运行*并修改代码时，才需要特定的环境。

## 本地安装

原课使用 [uv](https://docs.astral.sh/uv/) 管理 Python 和项目依赖。以下是 macOS 或 Linux 的安装命令；Windows 可按 uv 官方的 PowerShell 安装说明操作。

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

进入项目目录并从锁文件安装依赖。

```bash
git clone https://github.com/molssi-ai/e3nn-course.git  # Clone the repository
cd e3nn-course                # Change directory into the repository root

uv sync                       # Create .venv from pyproject.toml + uv.lock
source .venv/bin/activate     # Activate it

uv run jupyter lab            # Launch JupyterLab
```

上游的 Notebook 默认使用 `python3` 内核。`uv run jupyter lab` 在项目的 `.venv` 中启动时，默认内核会使用该环境。
若希望在 Jupyter 的内核选择器中按名称选择该环境（在同时管理多个项目时非常有用），您可以明确对其进行注册：

```bash
.venv/bin/python -m ipykernel install --user --name e3nn-course \
                 --display-name "Python (e3nn-course)"
```

要求 **Python ≥ 3.13** 和 **PyTorch 2.7.1**。上游把 GPU $\leq$ 2 分钟、CPU $\leq$ 10 分钟作为教学规模的参考。本地训练的耗时以 [本机运行记录](../README.md) 为准。

### 验证安装情况

在新的笔记本单元格中或使用`python -c`运行以下代码块。它构建了一个等变张量积，并通过随机旋转进行数值验证。

```python
# From the repository root
import sys; sys.path.insert(0, ".")      
import torch
from e3nn import o3
from course_utils.equivariance import model_equivariance_error

torch.set_default_dtype(torch.float64)

tp = o3.FullyConnectedTensorProduct("1o", "1o", "0e + 1o + 2e")
err = model_equivariance_error(tp, [o3.Irreps("1o"), o3.Irreps("1o")], o3.Irreps("0e + 1o + 2e"))
print(f"torch {torch.__version__} | equivariance error: {err:.2e}")
```

双精度下，正确实现的两条计算路径通常只差约 `1e-15`，具体数值随输入而变。若残差约为 `1e-6`，先检查参数和输入的 dtype，再检查表示类型与旋转约定。可把最小复现实例提交至[课程问题列表](https://github.com/molssi-ai/e3nn-course/issues)。

**中文校注。** 原示例给输出预留了 `1o`。两个极向量的宇称乘积为偶，因此 `1o` 块没有耦合路径，数值恒为零。要同时测试三个非零通道，请将示例两处输出规格都改成 `0e + 1e + 2e`。其中 `1e` 对应轴向量。

## 环境中包含的内容

| 软件包 | 用于 |
|---|---|
| `torch` 2.7.1 | 张量、自动微分、训练 |
| `e3nn` | 不可约表示、球谐函数、张量积、门控 |
| `torch-geometric` | 图批处理与按索引聚合（scatter） |
| `ase` | 原子结构、邻居列表、MD积分器（课程11） |
| `matplotlib` | 静态绘图 |
| `plotly` | 可旋转的3D图形（球谐函数、原子图、轨迹） |
| `sympy` | Clebsch–Gordan 系数与 Wigner 符号的代数运算 |

共享的辅助工具位于`course_utils/`中，并且被每个课程导入：

- `course_utils.equivariance`: 数值等变性测试工具
- `course_utils.plotting`: 球谐函数, 不可约表示, 点云, 训练曲线
- `course_utils.data`: 小型数据集、邻居列表、训练集与验证集划分


## 本地构建 HTML 教材

以下步骤构建**上游 Jupyter Book 1 教材**。文档环境只负责渲染 Notebook 已保存的输出，可以独立安装。本站双语版的重建方法见源码根目录的 README。

```bash
uv venv --python 3.13 .venv-docs # Create a separate environment for the docs
uv pip install --python .venv-docs/bin/python -r book/requirements-docs.txt # Install Jupyter Book
```

在上游仓库根目录执行以下命令。

```bash
make -C book html      # Build the HTML book at book/_build/html
make -C book serve     # Serve at http://localhost:8000
```

请参阅[如何使用这本书](how-to-use.md)，了解更新 Notebook 中保存的输出的笔记本执行工作流程。
