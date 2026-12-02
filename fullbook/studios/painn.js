function calculate(p) {
  const theta = p.angle*Math.PI/180, phi = p.rotation*Math.PI/180;
  const edge1x = p.gate*Math.cos(phi), edge1y = p.gate*Math.sin(phi);
  const edge2x = p.gate*Math.cos(phi+theta), edge2y = p.gate*Math.sin(phi+theta);
  const vx = edge1x + edge2x, vy = edge1y + edge2y;
  const vnorm = 2*Math.hypot(vx,vy), inner = 2*(vx*vx + vy*vy);
  const scalar = 1.5 + vnorm/2 + inner/4;
  const x0 = p.gate*(1 + Math.cos(theta)), y0 = p.gate*Math.sin(theta);
  const rx = Math.cos(phi)*x0 - Math.sin(phi)*y0;
  const ry = Math.sin(phi)*x0 + Math.cos(phi)*y0;
  return {edge1x, edge1y, edge2x, edge2y, vx, vy, vnorm, inner, updatedX:0.75*vx,
          updatedY:0.75*vy, scalar, energy:0.2*scalar, residual:Math.hypot(vx-rx,vy-ry)};
}
