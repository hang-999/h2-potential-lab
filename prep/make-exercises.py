"""Rebuild the six small teaching notebooks using only Python's standard library."""
from pathlib import Path
from textwrap import dedent
import json

OUT = Path(__file__).parent / "notebooks"
OUT.mkdir(exist_ok=True)

def lesson(slug, title, prerequisite, steps, starter, solution, check, extension):
    def cell(kind, text, ix):
        item = dict(cell_type=kind, metadata={}, id=f"course-{ix:02d}",
                    source=dedent(text).strip().splitlines(keepends=True))
        if kind == "code":
            item.update(outputs=[], execution_count=None)
        return item
    cells = [
        cell("markdown", f"# {title}\n\n先修课 {prerequisite}。在已有 e3nn 课程内核中，从上到下运行。先抄下预测值，再执行代码。", 1),
        cell("code", "import torch\nfrom e3nn import o3\nfrom math import sqrt, pi\ntorch.set_default_dtype(torch.float64)\ntorch.manual_seed(42)", 2),
        cell("markdown", steps, 3), cell("code", starter, 4),
        cell("markdown", "## 参考解与解释\n把你写的表达式与下方实现逐项比较。", 5),
        cell("code", solution, 6), cell("markdown", "## 用独立条件核验", 7),
        cell("code", check, 8), cell("markdown", extension, 9)]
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
# TODO 计算一阶分量在课件 (y,z,x) 基中的值
student_yzx=None""",
"""for l in [0,1,2]:
    value=Y(l,u)
    D=o3.Irrep(l,(-1)**l).D_from_matrix(R)
    print(l,value.tolist(),value.square().sum().item(),
          (Y(l,R@u)-D@value).abs().max().item())
P=torch.eye(3)[[1,2,0]]
slide_p=P@Y(1,u)/sqrt(3)
print('三个方向余弦，按 y,z,x 排列',slide_p)""",
"""assert torch.allclose(slide_p, u[[1,2,0]],atol=1e-12)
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

