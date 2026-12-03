const labels=new Map([
 [
  "旋转一条边，跟踪整组球谐分量",
  "Rotate a bond and track its harmonic block"
 ],
 [
  "先固定键长并转动边，再把键长从 1 调到 2。两种操作分别改变哪些读数？",
  "First rotate at fixed length, then change the length from 1 to 2. Which readings respond to each operation?"
 ],
 [
  "键长 r / Å",
  "Bond length r / Å"
 ],
 [
  "绕 (1,2,3) 旋转 / °",
  "Rotation about (1,2,3) / °"
 ],
 [
  "角阶 ℓ",
  "Angular degree ℓ"
 ],
 [
  "输入",
  "Input"
 ],
 [
  "单位方向",
  "Unit direction"
 ],
 [
  "原始边向量",
  "Raw edge vector"
 ],
 [
  "输出归一化",
  "Output normalization"
 ],
 [
  "在同一组九维坐标中查看旋转与反演",
  "Rotate or invert nine product components"
 ],
 [
  "转动两个极向量后，九个乘积怎样混合？点选反演，看看三维块的符号。",
  "How do nine products mix when two polar vectors rotate? Invert both inputs and inspect the three-dimensional block."
 ],
 [
  "旋转角 / °",
  "Rotation angle / °"
 ],
 [
  "空间操作",
  "Operation"
 ],
 [
  "旋转",
  "Rotation"
 ],
 [
  "反演",
  "Inversion"
 ],
 [
  "左图矩阵",
  "Left matrix"
 ],
 [
  "换基 Q",
  "Basis change Q"
 ],
 [
  "读取行",
  "Read row"
 ],
 [
  "读取列",
  "Read column"
 ],
 [
  "从发送原子到接收原子，逐项算一条边",
  "Calculate a message from sender to receiver"
 ],
 [
  "选择一条入边，先预测它在三个通道的符号，再收紧截断半径，核对实际进入求和的边。",
  "Choose an incoming edge and predict its signs in three channels. Reduce the cutoff and check which edges enter the sum."
 ],
 [
  "原子 1 的 x / Å",
  "Atom 1, x / Å"
 ],
 [
  "截断半径 rc / Å",
  "Cutoff rc / Å"
 ],
 [
  "发送 j → 接收 i",
  "Sender j → receiver i"
 ],
 [
  "输出通道",
  "Output channel"
 ]
]);
export const exampleLabel=(value,lang)=>lang==='en'?(labels.get(value)||value):value;
