// Editorial pairs for expressions actually used in the printed prose.
// Longest source wins. These are literal mathematics, never code substitutions.
const pairs=String.raw`
Z=[8,1,1] => Z=[8,1,1]
Z:[3] => Z:[3]
R:[3,3] => R:[3,3]
F:[3,3] => F:[3,3]
[B,3,3] => [B,3,3]
[ΣNᵦ,3] => [\textstyle\sum_b N_b,3]
F₀=−(F₁+F₂) => \mathbf F_0=-(\mathbf F_1+\mathbf F_2)
X=[−1,+1]ᵀ => X=[-1,+1]^{\mathsf T}
W₁=[1,−1] => W_1=[1,-1]
Z=XW₁ => Z=XW_1
B₁+B₂=0.48045803 => B_1+B_2=0.48045803
sigmoid(0)−sigmoid(0)=0 => \operatorname{sigmoid}(0)-\operatorname{sigmoid}(0)=0
dⱼ→ᵢ => \mathbf d_{j\to i}
Rᵢ−Rⱼ => \mathbf R_i-\mathbf R_j
θΦ(hᴼ+hᴴ)=3θΦ => \theta\Phi(h^{\mathrm O}+h^{\mathrm H})=3\theta\Phi
2×(0.22²+0.46²)=0.52 => 2(0.22^2+0.46^2)=0.52
√(0.52/9)=0.240370 => \sqrt{0.52/9}=0.240370
0.060²=0.0036 => 0.060^2=0.0036
E(θ)=0.08+0.6θ => E(\theta)=0.08+0.6\theta
E预测 => E_{\mathrm{pred}}
E参考 => E_{\mathrm{ref}}
F预测 => \mathbf F_{\mathrm{pred}}
F参考 => \mathbf F_{\mathrm{ref}}
E* => E_\ast
F* => F_\ast
Hₐ => \mathrm H_a
Hᵦ => \mathrm H_b
Nᵦ => N_b
ûₓ => \hat u_x
ûᵧ => \hat u_y
û𝓏 => \hat u_z
G_axis => G_{\mathrm{axis}}
N_c => N_c
N_c×M => N_c\times M
N_c×4 => N_c\times 4
R̃ => \widetilde R
s(r)(1,ûₓ,ûᵧ,û𝓏) => s(r)(1,\hat u_x,\hat u_y,\hat u_z)
Y¹=√3u => Y^{1}=\sqrt{3}\,\mathbf u
m_f=0 => m_f=0
1−r/r_c => 1-r/r_{\mathrm c}
r/R_c=1/2 => r/R_{\mathrm c}=1/2
u=r/R_c−1 => u=r/R_{\mathrm c}-1
Uv=v => U\mathbf v=\mathbf v
Vv=2v => V\mathbf v=2\mathbf v
‖Vv‖ => \lVert V\mathbf v\rVert
(Uv)·(Vv) => (U\mathbf v)\cdot(V\mathbf v)
aₛₛ=‖Vv‖/2 => a_{ss}=\lVert V\mathbf v\rVert/2
a_ss=‖Vv‖/2 => a_{ss}=\lVert V\mathbf v\rVert/2
aₛᵥ=1/4 => a_{sv}=1/4
a_sv=1/4 => a_{sv}=1/4
aᵥᵥ=−1/4 => a_{vv}=-1/4
a_vv=−1/4 => a_{vv}=-1/4
1.5+aₛₛ+aₛᵥ(Uv·Vv) => 1.5+a_{ss}+a_{sv}\langle U\mathbf v,V\mathbf v\rangle
1.5+a_ss+a_sv(Uv·Vv) => 1.5+a_{ss}+a_{sv}\langle U\mathbf v,V\mathbf v\rangle
v+aᵥᵥUv => \mathbf v+a_{vv}U\mathbf v
v+a_vv Uv => \mathbf v+a_{vv}U\mathbf v
B=GᵀR => B=G^{\mathsf T}R
Gⱼ=(1,sⱼ) => G_j=(1,s_j)
sⱼ(1, ûₓ, ûᵧ, û𝓏) => s_j(1,\hat u_x,\hat u_y,\hat u_z)
s₁=s₂=1 => s_1=s_2=1
ε_O=(D₀₀+0.5D₁₀) => \varepsilon_{\mathrm O}=(D_{00}+0.5D_{10})
D₀₀=D₁₀=1.5+0.5cos θ => D_{00}=D_{10}=1.5+0.5\cos\theta
û₁·û₂ => \hat{\mathbf u}_1\cdot\hat{\mathbf u}_2
4D₁₀=2+2b³+(b+b²)q => 4D_{10}=2+2b^3+(b+b^2)q
−dε_O/dr => -\mathrm d\varepsilon_{\mathrm O}/\mathrm dr
B₀=(2,1.5,√3/2,0) => B_0=(2,1.5,\sqrt 3/2,0)
v=g(û₁+û₂) => \mathbf v=g(\hat{\mathbf u}_1+\hat{\mathbf u}_2)
Uv=(1,1,0) => U\mathbf v=(1,1,0)
Vv=(2,2,0) => V\mathbf v=(2,2,0)
Uv·Vv=4 => (U\mathbf v)\cdot(V\mathbf v)=4
(K+λI)α=y => (K+\lambda I)\boldsymbol\alpha=\mathbf y
y−Kα=λα => \mathbf y-K\boldsymbol\alpha=\lambda\boldsymbol\alpha
A=Σu => \mathbf A=\sum_j\hat{\mathbf u}_j
B=A·A => B=\mathbf A\cdot\mathbf A
b=c₁+2c₂ => b=c_1+2c_2
b=0.1/(0.5+λ/5) => b=0.1/(0.5+\lambda/5)
L=(ε−y)² => L=(\varepsilon-y)^2
ε_O=0.1ρ₁ => \varepsilon_{\mathrm O}=0.1\rho_1
ρ₀=(1+w)² => \rho_0=(1+w)^2
ρ₁=1+w²+2w cosθ => \rho_1=1+w^2+2w\cos\theta
ρ₂=1+w²+2w cos²θ => \rho_2=1+w^2+2w\cos^2\theta
M′=QMQᵀ => M'=QMQ^{\mathsf T}
M:M=16/3 => M\!:\!M=16/3
M:M=8 => M\!:\!M=8
M=(4/3)I => M=(4/3)I
M′xx => M'_{xx}
M′xz => M'_{xz}
g_R=f₀+cᴿf₁ => g_{\mathrm R}=f_0+c^{\mathrm R}f_1
g_A=f₀+cᴬf₁ => g_{\mathrm A}=f_0+c^{\mathrm A}f_1
f_c(r) => f_{\mathrm c}(r)
f_c=(1+cos(πr/R_c))/2 => f_{\mathrm c}=(1+\cos(\pi r/R_{\mathrm c}))/2
t_AB => t_{\mathrm{AB}}
t_BA => t_{\mathrm{BA}}
E_AB => E_{\mathrm{AB}}
h_crystal => h_{\mathrm{crystal}}
hᵢᵗ+Σⱼwᵢⱼhⱼᵗ => h_i^{t}+\sum_j w_{ij}h_j^{t}
E=0.1Σᵢhᵢ² => E=0.1\sum_i h_i^2
H₁→O→H₂ => \mathrm H_1\to\mathrm O\to\mathrm H_2
s=Σₐtₐᵦ => s=\sum_a t_{ab}
tₐᵦ=2 cos∠kji·SiLU(mₐ) => t_{ab}=2\cos(\angle kji)\operatorname{SiLU}(m_a)
m′ᵦ=0.2+SiLU(SiLU(s)) => m'_b=0.2+\operatorname{SiLU}(\operatorname{SiLU}(s))
f₁=(T₁(x)+1)f_c/2=u²f_c => f_1=(T_1(x)+1)f_{\mathrm c}/2=u^2 f_{\mathrm c}
u²f_c => u^2 f_{\mathrm c}
hⱼhₖ => h_jh_k
0e => 0\mathrm e
0o => 0\mathrm o
1e => 1\mathrm e
1o => 1\mathrm o
2e => 2\mathrm e
2o => 2\mathrm o
2×1o => 2\times1\mathrm o
(1o⊗1o)→0e => (1\mathrm o\otimes1\mathrm o)\to0\mathrm e
d=−û₁ => \mathbf d=-\hat{\mathbf u}_1
A₀=Σⱼhⱼ => A_0=\sum_j h_j
A₁=Σⱼhⱼûᵢⱼ => \mathbf A_1=\sum_j h_j\hat{\mathbf u}_{ij}
B₂=A₁·A₁ => B_2=\mathbf A_1\cdot\mathbf A_1
B₃=A₀(A₁·A₁) => B_3=A_0(\mathbf A_1\cdot\mathbf A_1)
ûⱼ·ûₖ => \hat{\mathbf u}_j\cdot\hat{\mathbf u}_k
Q=R_y(ψ)R_z(90°) => Q=R_y(\psi)R_z(90^\circ)
m=QᵀKQh => \mathbf m=Q^{\mathsf T}KQ\mathbf h
h_loc => \mathbf h_{\mathrm{loc}}
αⱼ=exp(zⱼ)/Σₖexp(zₖ) => \alpha_j=\exp(z_j)\Big/\sum_k\exp(z_k)
m=α₁u₁+α₂u₂ => \mathbf m=\alpha_1\mathbf u_1+\alpha_2\mathbf u_2
f_c=(1−r/r_c)² => f_{\mathrm c}=(1-r/r_{\mathrm c})^2
E=g·sᵖ => E=g\,s^p
E″(r꜀⁻)=1 => E''(r_{\mathrm c}^-)=1
M=2S+1 => M=2S+1
α₁=α₂=1/2 => \alpha_1=\alpha_2=1/2
y=α₁W₁x+α₂W₂x => \mathbf y=\alpha_1W_1\mathbf x+\alpha_2W_2\mathbf x
Y_lm => Y_{\ell m}
Y_ℓm => Y_{\ell m}
SO(3) => \mathrm{SO}(3)
SE(3) => \mathrm{SE}(3)
O(3) => \mathrm{O}(3)
E(3) => \mathrm{E}(3)
SO(2) => \mathrm{SO}(2)
`.trim().split('\n').map(line=>line.split(' => '));
module.exports=new Map(pairs);
