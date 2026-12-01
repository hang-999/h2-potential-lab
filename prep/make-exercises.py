"""Rebuild the six small teaching notebooks using only Python's standard library."""
from pathlib import Path
from textwrap import dedent
import json
import sys

OUT = Path(__file__).parent / "notebooks"
OUT.mkdir(exist_ok=True)

def graduation_cells():
    """Worked e3nn model shared with the reader's 06a and graduation experiments."""
    return [
        ("markdown", """## 毕业实验 · 独立实现一个能验算的点卷积势
        单元格中的 R 以 Å 计，输出 E 以 eV 计。教学构型含一个中心和两个等价邻居。沿用 06a 的边约定，i 接收、j 发送，方向 dᵢⱼ 从 i 指向 j。第一步先手写邻接表，在 1.65 Å 截断下数出有向边及图平均度。随后用 e3nn 0.6.0 和 PyTorch 复核三个阶段。

        原书锚点：02b / 58191ec3（单位方向与实心谐多项式），03a / 5b1169e6（正交换基），06a / 3c56f9c9、d8b0c8ab（路径权重与向接收端求和）。书中的 Bessel 基与径向网络在本题中简化为三条显式径向函数。"""),
        ("code", """import math
        import e3nn
        print('运行环境 e3nn', e3nn.__version__, '；双精度对照记录采用 0.6.0')
        torch.set_default_dtype(torch.float64)
        positions = torch.tensor([[0., 0., 0.], [1.25, 0., 0.], [-.24, .98, .3]])
        h_atom = torch.tensor([1., .8, .8])
        cutoff = 1.65
        irreps = '0e + 1o + 2e'
        tp = o3.FullyConnectedTensorProduct(
            '0e', irreps, irreps, internal_weights=False, shared_weights=False
        ).double()
        assert tp.weight_numel == 3
        # 练习：用一条边预测三个输出块的宽度、奇偶性和截断因子。
        print('输入 0e × 方向块 → 输出', tp.irreps_out, '；每条边的权重数', tp.weight_numel)"""),
        ("markdown", """### 第一关 · 追踪一条边
        权重 wℓ(d) = cℓ exp(−d/Å)，c = (0.75, 1, −0.5)。包络 u(d) = [1 + cos(πd/r_c)]/2，在邻域外为零。每条消息的形状为 1 + 3 + 5。对 1 → 0 这条边，先单独算出一阶消息的 x 分量，再与打印值比对。"""),
        ("code", """def point_convolution(pos, features, rc, reference_degree=None):
            i, j = torch.where(~torch.eye(len(pos), dtype=torch.bool, device=pos.device))
            potential_edges = pos[j] - pos[i]
            keep = potential_edges.norm(dim=-1) < rc
            i, j = i[keep], j[keep]
            delta = pos[j] - pos[i]
            distance = delta.norm(dim=1)
            if torch.any(distance < 1e-12):
                raise ValueError('重合原子没有唯一边方向')
            harmonics = o3.spherical_harmonics([0, 1, 2], delta, normalize=True,
                                               normalization='component')
            radial_weights = torch.exp(-distance[:, None]) * pos.new_tensor([.75, 1., -.5])
            envelope = (1 + torch.cos(torch.pi * distance / rc)) / 2
            product = tp(features[j, None], harmonics, radial_weights)
            messages = product * envelope[:, None]
            summed = pos.new_zeros((len(pos), 9)).index_add(0, i, messages)
            degree = len(i) / len(pos) if reference_degree is None else reference_degree
            return summed / math.sqrt(degree or 1), (i, j, distance, harmonics, radial_weights, messages)

        aggregate, (i, j, distance, harmonics, weights, messages) = point_convolution(positions, h_atom, cutoff)
        edge = torch.where((i == 0) & (j == 1))[0].item()
        expected_x = .8 * math.sqrt(3) * math.exp(-1.25) * (1 + math.cos(math.pi*1.25/cutoff)) / 2
        print('发送→接收', list(zip(j.tolist(), i.tolist())), '；特征数组形状', tuple(aggregate.shape))
        print('方向分块', harmonics[edge], '；径向权重', weights[edge], '；消息', messages[edge])
        assert abs(messages[edge, 1] - expected_x) < 2e-12
        assert torch.allclose(aggregate[0], messages[i == 0].sum(0) / math.sqrt(len(i) / len(positions)))
        """),
        ("markdown", """### 第二关 · 从偶标量求三原子的力
        固定训练参考图平均度为 2，以相同尺度处理所有新构型。取聚合的 1o 向量 vᵢ，收缩得到教学能量 E = (1 eV) Σᵢ vᵢ · vᵢ。对全部坐标求导，输出的力有 3 × 3 个分量。用能量差分别检验每个分量，比较两种步长的误差。
        """),
        ("code", """def potential(pos, features):
            aggregate, _ = point_convolution(pos, features, cutoff, reference_degree=2.)
            vectors = aggregate[:, 1:4]
            return vectors.square().sum(), vectors

        def energy_force(pos, features):
            x = pos.detach().clone().requires_grad_(True)
            energy, vectors = potential(x, features)
            force = -torch.autograd.grad(energy, x)[0]
            return energy.detach(), force.detach(), vectors.detach()

        def central_difference(pos, step):
            result = torch.zeros_like(pos)
            for atom in range(len(pos)):
                for axis in range(3):
                    shift = torch.zeros_like(pos)
                    shift[atom, axis] = step
                    e_plus = potential(pos + shift, h_atom)[0]
                    e_minus = potential(pos - shift, h_atom)[0]
                    result[atom, axis] = -(e_plus - e_minus) / (2*step)
            return result

        e0, f0, v0 = energy_force(positions, h_atom)
        print('E / eV', e0.item(), '；F / (eV/Å)', f0)
        for step in (1e-3, 1e-5):
            error = (central_difference(positions, step) - f0).abs().max().item()
            print('h / Å', step, '；九分量最大误差 / (eV/Å)', error)
        assert error < 2e-8
        assert f0.sum(0).abs().max() < 2e-12"""),
        ("markdown", """### 第三关 · 独立检验四种变换
        逐项预测变换后的 E、vᵢ、Fᵢ。PyTorch 中的行坐标需右乘 Rᵀ；同元素置换同时更换索引。半径图在每次变换后重新构造。"""),
        ("code", """eye = torch.eye(3)
        order = torch.arange(3)
        axis = torch.tensor([1., 2., 3.])
        rot = o3.axis_angle_to_matrix(axis/axis.norm(), torch.tensor(.73))
        transformations = [
            ('平移', eye, positions.new_tensor([2., -1., .3]), order),
            ('旋转', rot, torch.zeros(3), order),
            ('反演', -eye, torch.zeros(3), order),
            ('同元素置换', eye, torch.zeros(3), torch.tensor([0, 2, 1])),
        ]
        for name, matrix, shift, order in transformations:
            e, force, vec = energy_force(positions[order] @ matrix.T + shift, h_atom[order])
            residuals = [(e-e0).abs().item(),
                         (vec - v0[order] @ matrix.T).abs().max().item(),
                         (force - f0[order] @ matrix.T).abs().max().item()]
            print(name, '能量、向量、力的最大分量误差', residuals)
            assert max(residuals) < 2e-12"""),
        ("markdown", """### 反例与迁移
        把所有边方向同时反过来，此处向量整体变号，平方读出能量仍相同。根据输出能量相等，能否断言边方向实现正确？请重跑第一关的单边分量检查。再在向量求模前逐分量使用 ReLU，找出使能量旋转检验失败的构型。"""),
        ("code", """# 刻意破坏等变性的读出，作为诊断的阳性对照。
        bad_original = torch.relu(v0).square().sum()
        bad_rotated = torch.relu(v0 @ rot.T).square().sum()
        gap = (bad_original - bad_rotated).abs().item()
        print('逐分量 ReLU 后，同构型转动导致的能量差', gap)
        assert gap > 1e-5"""),
    ]

def lesson(slug, title, prerequisite, steps, starter, solution, check, extension):
    if len(sys.argv) > 1 and slug != sys.argv[1]:
        return
    def cell(kind, text, ix):
        item = dict(cell_type=kind, metadata={}, id=f"course-{ix:02d}",
                    source=dedent(text).strip().splitlines(keepends=True))
        if kind == "code":
            item.update(outputs=[], execution_count=None)
        return item
    cells = [
        cell("markdown", f"# {title}\n\n先修课 {prerequisite}。在已有 e3nn 课程内核中，从上到下运行。先抄下预测值，再执行代码。", 1),
        cell("code", "import torch\n"+("from e3nn import o3\n" if slug[:2] in {"04","05","06"} else "")+"from math import sqrt, pi\ntorch.set_default_dtype(torch.float64)\ntorch.manual_seed(42)", 2),
        cell("markdown", steps, 3), cell("code", starter, 4),
        cell("markdown", "## 参考解与解释\n把你写的表达式与下方实现逐项比较。", 5),
        cell("code", solution, 6), cell("markdown", "## 用独立条件核验", 7),
        cell("code", check, 8), cell("markdown", extension, 9)]
    # Collapsed code cells remain executable when students run all cells.
    cells[5]["metadata"] = {"jupyter": {"source_hidden": True}, "tags": ["hide-input", "reference-solution"]}
    if slug == "06-message":
        for ix, (kind, text) in enumerate(graduation_cells(), start=len(cells)+1):
            # The first line starts immediately after the quotes. Strip the common
            # indent from subsequent lines while preserving Python block offsets.
            first, _, tail = text.partition("\n")
            rest = "\n".join(line[8:] if line.startswith("        ") else line
                             for line in tail.splitlines())
            cells.append(cell(kind, first+"\n"+rest, ix))
    pending = {
        "01-geometry": "student_edges(R,receiver,sender)", "02-force": "student_force(r,1e-5)",
        "03-training": "student_loss(torch.zeros(2),target)", "04-harmonics": "student_yzx",
        "05-product": "student_skew(T)", "06-message": "student_edges(R,i,j)"
    }
    guard = pending[slug]
    # Existing check cells also validate invariants independently of the answer.
    cells[7]["source"].append("\n"+f'print("待完成：请返回 TODO 填好答案并重新运行自检。" if {guard} is None else "练习数值自检通过。")\n')
    if slug == "03-training":
        cells[2]["source"].append("\n另用 student_step 重建一次完整优化，包括清空梯度、前向、反传和提交；返回更新前损失。")
        cells[3]["source"].append("\ndef student_step(net, optimizer, inputs, labels):\n    # TODO 按顺序执行一次参数更新，并返回更新前损失。\n    pass")
        cells[7]["source"].append(dedent("""
            candidate = torch.nn.Linear(1,1)
            with torch.no_grad():
                candidate.weight.zero_()
                candidate.bias.zero_()
            loss_before = student_step(candidate,torch.optim.SGD(candidate.parameters(),lr=.1),batch,target)
            if loss_before is None:
                print("待完成：完整训练步 student_step。")
            else:
                assert abs(float(loss_before)-5.)<1e-12
                assert abs(candidate.weight.item()-.3)<1e-12 and abs(candidate.bias.item()-.4)<1e-12
                print("独立训练步与手算一致。")
        """))
    if slug == "06-message":
        start = """def student_convolution(pos, feature, rc, tp):
    # TODO 构建截断内的有向边，计算 component 球谐和三条径向权重。
    # 用 tp 混合，乘余弦包络，按 i 求和，除以平均度的平方根。
    pass
"""
        cells.insert(12,cell("code",start,30))
        cells.insert(13,cell("markdown","请先完成 student_convolution，再展开并运行后面的参考实现。用多种构型核对节点 × 九个通道。",31))
        ref=next(c for c in cells if c["cell_type"]=="code" and "def point_convolution" in "".join(c["source"]))
        ref["metadata"]={"jupyter":{"source_hidden":True},"tags":["hide-input","reference-solution"]}
        cells.append(cell("code",dedent("""
            for probe in (positions, positions @ rot.T, positions[[2,1,0]]):
                features = torch.tensor([1.,.8,.8])
                answer = student_convolution(probe,features,cutoff,tp)
                if answer is None:
                    print("待完成：e3nn 截断、张量积和接收端聚合。")
                    break
                reference = point_convolution(probe,features,cutoff)[0]
                assert answer.shape==reference.shape and torch.allclose(answer,reference,atol=2e-11,rtol=2e-11)
            else:
                print("三种构型的 e3nn 消息层全部通过。")
        """),32))
    data = dict(nbformat=4, nbformat_minor=5, metadata=dict(
        kernelspec=dict(name="python3", display_name="Python (e3nn course)", language="python"),
        language_info=dict(name="python")), cells=cells)
    (OUT / f"{slug}.ipynb").write_text(json.dumps(data, ensure_ascii=False, indent=1)+"\n",encoding="utf-8")

lesson("01-geometry","数组怎样描述一个三原子构型","1.2、1.3、2.1、7.1",
"""**预测** 两条中心键分别长多少？交换两个邻居的记录顺序会不会改变中心夹角？
写出 R、sender、edge 的形状。补全下方的 student_edges，令每行沿中心指向邻居，长度单位 Å。""",
"""R = torch.tensor([[0.,0.,0.],[3.,4.,0.],[-2.,0.,0.]])
receiver, sender = torch.tensor([0,0]), torch.tensor([1,2])
def student_edges(R, receiver, sender):
    # TODO 按发送/接收索引取行并作差
    pass
print(R.shape, sender.shape)""",
"""def geometry(R, i, j):
    edge = R[j] - R[i]
    lengths = torch.linalg.vector_norm(edge, dim=-1)
    directions = edge / lengths[:, None]
    angle = torch.acos(torch.dot(*directions).clamp(-1,1)).rad2deg()
    return edge, lengths, angle
edge, lengths, angle = geometry(R, receiver, sender)
print(edge, lengths, angle)""",
"""assert torch.allclose(lengths, torch.tensor([5.,2.]))
assert torch.allclose(torch.cos(angle.deg2rad()), torch.tensor(-.6))
if student_edges(R,receiver,sender) is not None:
    assert torch.allclose(student_edges(R,receiver,sender),edge)
assert torch.allclose(geometry(R+7,receiver,sender.flip(0))[2],angle)""",
"把两个邻居放在同一条直线上。用不同距离得到同一夹角，再解释单独保留夹角会丢失什么。")
lesson("02-force","有限差分、解析导数与力","3.1–3.3、4.3、7.3",
"""设 E(r)=D(1−exp(−a(r−r₀)))²−D。沿 r 增大的方向定义径向力。先判断在 r₀ 两侧的符号。补全中心差分，并将步长从 0.1 Å 减小到 10⁻¹² Å。""",
"""D,a,r0 = 2.,1.7,1.1
def E(r):
    return D*(1-torch.exp(-a*(r-r0)))**2-D
def student_force(r,h):
    # TODO 使用 r+h 和 r-h，注意力的符号
    pass
r=torch.tensor(1.3,requires_grad=True)""",
"""q=torch.exp(-a*(r-r0))
exact=-2*D*a*q*(1-q)
force=-torch.autograd.grad(E(r),r)[0]
def difference(r,h):
    return -(E(r+h)-E(r-h))/(2*h)
for h in [1e-1,1e-3,1e-5,1e-7,1e-10,1e-12]:
    print(h, float((difference(r.detach(),h)-force).abs()))""",
"""assert torch.allclose(force,exact)
assert abs(difference(r.detach(),1e-5)-force)<1e-8
assert abs(difference(torch.tensor(r0),1e-5))<1e-8
if student_force(r,1e-5) is not None:
    assert torch.allclose(student_force(r,1e-5),force)""",
"给 E 加 3 eV，预测并验证力。把计算改成 float32，记录误差最小的步长是否移动。")
lesson("03-training","从一个小批次到一次参数更新","5.2、6.1–6.3、7.3",
"""样本的无量纲目标为 y=2x+1。先用两个样本手算初始预测、残差和权重梯度。补全 student_loss，逐步追踪学习率 0.1 的一次 SGD 更新。""",
"""x=torch.tensor([0.,1.,2.,3.]); y=2*x+1
model=torch.nn.Linear(1,1)
with torch.no_grad():
    model.weight.zero_(); model.bias.zero_()
def student_loss(pred,target):
    # TODO 返回一个标量
    pass""",
"""opt=torch.optim.SGD(model.parameters(),lr=.1)
batch=x[:2,None]; target=y[:2]
def update(batch,target):
    opt.zero_grad()
    pred=model(batch).squeeze(-1)
    loss=(pred-target).square().mean()
    loss.backward()
    grads=(model.weight.grad.item(),model.bias.grad.item())
    opt.step()
    return loss.item(),grads
loss, grads=update(batch,target)
print(loss,grads,model.weight.item(),model.bias.item())""",
"""assert loss==5 and grads==(-3.,-4.)
assert abs(model.weight.item()-.3)<1e-12
if student_loss(torch.zeros(2),target) is not None:
    assert student_loss(torch.zeros(2),target).item()==5
for _ in range(250):
    update(x[:3,None],y[:3])
with torch.no_grad():
    print('独立验证样本预测', model(x[3:].reshape(-1,1)).item())
    assert abs(model(x[3:].reshape(-1,1)).item()-7)<1e-4""",
"仅用前两个样本训练，修改第四个样本的标签。哪些数值会改变？将 SGD 换成 Adam，再检查相同梯度是否给出相同的第一步。")
lesson("04-harmonics","旋转方向、函数投影与球谐基","2.3、8.3、9.1–9.3",
"""e3nn 0.6.0 使用实基。用单位向量 (1,2,3)/√14，在 component 归一化下预测 ℓ=0,1,2 三组分量的形状和平方范数。比较主动旋转与行向量数组的右乘转置。""",
"""u=torch.tensor([1.,2.,3.]); u=u/u.norm()
R=o3.angles_to_matrix(torch.tensor(.41),torch.tensor(-.72),torch.tensor(.37))
def Y(l,u):
    return o3.spherical_harmonics(l,u,normalize=True,normalization='component')
# TODO 计算一阶分量换为 (y,z,x) 后的 component 值，保留原归一化
student_yzx=None""",
"""for l in [0,1,2]:
    value=Y(l,u)
    D=o3.Irrep(l,(-1)**l).D_from_matrix(R)
    print(l,value.tolist(),value.square().sum().item(),
          (Y(l,R@u)-D@value).abs().max().item())
P=torch.eye(3)[[1,2,0]]
slide_p=P@Y(1,u)
integral_p=slide_p/sqrt(4*pi)
print('一阶 component，按 y,z,x 排列',slide_p,'；integral',integral_p)""",
"""assert torch.allclose(slide_p, sqrt(3)*u[[1,2,0]],atol=1e-12)
assert torch.allclose(integral_p, sqrt(3/(4*pi))*u[[1,2,0]],atol=1e-12)
if student_yzx is not None: assert torch.allclose(student_yzx, slide_p)
for l in [0,1,2]:
    D=o3.Irrep(l,(-1)**l).D_from_matrix(R)
    assert torch.allclose(Y(l,R@u),D@Y(l,u),atol=2e-6)
    assert abs(Y(l,u).square().sum()-(2*l+1))<1e-11
    assert torch.allclose(Y(l,-u),(-1)**l*Y(l,u))""",
"将归一化换为 integral 后比较绝对值及变换关系。P 是一阶空间的换基矩阵；对二阶分量应另行求五维换基。对应本地 02b 单元格 cdf4e5b9、31295e8e。")
lesson("05-product","从九个乘积到三类表示和标量门控","8.3、10.1–10.3",
"""把两个向量 u、v 的外积拆成迹、反对称与对称无迹三个部分。思考交换输入后哪些部分变号。用 componentwise ReLU 和一个只依赖范数的门控比较旋转残差。""",
"""u=torch.tensor([1.,0.,0.]); v=torch.tensor([1.,1.,0.])
T=torch.outer(u,v)
def student_skew(T):
    # TODO 取反对称部分
    pass""",
"""scalar=torch.trace(T)/sqrt(3)
skew=(T-T.T)/2
Q=(T+T.T)/2-torch.eye(3)*torch.trace(T)/3
R=torch.tensor([[0.,-1.,0.],[1.,0.,0.],[0.,0.,1.]])
def gate(w): return torch.sigmoid(w.square().sum())*w
print(scalar,skew,Q)
print('合法输出类型',list(o3.Irrep('1o')*o3.Irrep('1o')))
w=torch.tensor([1.,2.,-1.])
print('逐分量ReLU误差',(torch.relu(R@w)-R@torch.relu(w)).norm())""",
"""assert torch.allclose(scalar*torch.eye(3)/sqrt(3)+skew+Q,T)
assert abs(torch.trace(Q))<1e-12
assert torch.allclose(gate(R@w),R@gate(w))
assert (torch.relu(R@w)-R@torch.relu(w)).norm()>1
if student_skew(T) is not None: assert torch.allclose(student_skew(T),skew)""",
"用负单位阵检查极向量与轴向量的宇称。将 v 设为 u 后重算，解释自外积中消失的块。对应本地 03a 单元格 e5250152 和 04 单元格 b978743a。")
lesson("06-message","构造一个能验算的等变消息层","7.2、8.3、10.3、11.1–11.3、12.3",
"""对三原子完全有向图，rᵢⱼ=Rⱼ−Rᵢ。边发出消息 exp(−r²) rᵢⱼ，在接收原子处求和得向量 vᵢ。定义教学能量 Σᵢ‖vᵢ‖²。坐标取无量纲。先写出六条边的发送与接收索引，再检查能量、力与平移、旋转和重编号的关系。""",
"""R=torch.tensor([[0.,0.,0.],[1.,.2,0.],[-.3,.8,.1]])
def student_edges(pos,i,j):
    # TODO 给出 E×3 的边消息
    pass""",
"""def layer(pos):
    i,j=torch.where(~torch.eye(len(pos),dtype=torch.bool))
    d=pos[j]-pos[i]
    m=torch.exp(-d.square().sum(1,keepdim=True))*d
    return torch.zeros_like(pos).index_add(0,i,m)
def output(pos):
    x=pos.clone().detach().requires_grad_(True)
    v=layer(x); energy=v.square().sum()
    return energy.detach(), -torch.autograd.grad(energy,x)[0]
energy,force=output(R)
print(layer(R),energy,force)""",
"""Q=torch.tensor([[0.,1.,0.],[1.,0.,0.],[0.,0.,1.]])
perm=torch.tensor([2,0,1])
e2,f2=output(R[perm]@Q.T+3)
assert torch.allclose(e2,energy,atol=1e-12)
assert torch.allclose(f2,force[perm]@Q.T,atol=1e-12)
assert torch.allclose(layer(R@Q.T),layer(R)@Q.T,atol=1e-12)
assert force.sum(0).norm()<1e-12
h=1e-5
dr=torch.zeros_like(R); dr[1,0]=h
assert abs(force[1,0]+(output(R+dr)[0]-output(R-dr)[0])/(2*h))<1e-8
i,j=torch.where(~torch.eye(3,dtype=torch.bool))
if student_edges(R,i,j) is not None:
    assert torch.allclose(torch.zeros_like(R).index_add(0,i,student_edges(R,i,j)),layer(R))""",
"将每条边消息先做逐分量 ReLU，重做验证。此例只选取一条向量路径；阅读本地 06a 单元格 0d3cf0b6，找出课程完整卷积如何生成径向权重、执行张量积并归一化。")

