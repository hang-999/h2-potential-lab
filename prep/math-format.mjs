// Offline mathematical typography helpers and native MathML lead equations.

const SUB_MAP = {
  '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9',
  '₊':'+','₋':'−','₌':'=','₍':'(','₎':')',
  'ₐ':'a','ₑ':'e','ₕ':'h','ᵢ':'i','ⱼ':'j','ₖ':'k','ₗ':'l','ₘ':'m','ₙ':'n','ₒ':'o',
  'ₚ':'p','ᵣ':'r','ₛ':'s','ₜ':'t','ᵤ':'u','ᵥ':'v','ₓ':'x',
  'ᵦ':'β','ᵧ':'γ','ᵨ':'ρ','ᵩ':'φ','ᵪ':'χ'
};

const SUP_MAP = {
  '⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9',
  '⁺':'+','⁻':'−','⁼':'=','⁽':'(','⁾':')','ᵀ':'T','⊤':'⊤','ˡ':'l','ᶠ':'F','ᴱ':'E','ᴿ':'R'
};

const SUB_RE = new RegExp('[' + Object.keys(SUB_MAP).join('') + ']+', 'g');
const SUP_RE = new RegExp('[' + Object.keys(SUP_MAP).join('') + ']+', 'g');

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

export function stripFakeMathChars(value) {
  return String(value ?? '')
    .replace(/\uA700/g, '_c')
    .replace(/r\u{1D68C}/gu, 'r_c')
    .replace(/v\u1D67/g, 'v_y')
    .replace(/a\u1D67/g, 'a_y')
    .replace(/e\u1D67/g, 'e_y')
    .replace(/Jₐᵦ/g, 'J_{ab}')
    .replace(/xᵦ/g, 'x_b')
    .replace(/Σᵦ/g, 'Σ_b')
    .replace(/Êᵦ/g, 'Ê_b')
    .replace(/Eᵦ/g, 'E_b')
    .replace(/F̂ᵦᵢα/g, 'F̂_{biα}')
    .replace(/Fᵦᵢα/g, 'F_{biα}')
    .replace(/\u141F/g, '/');
}

export function cleanSourceTitle(raw) {
  return stripFakeMathChars(raw)
    .replace(/\$([^$]+)\$/g, (_, tex) => tex
      .replace(/\\(?:mathrm|mathcal|mathbf|text)\{([^}]+)\}/g, '$1')
      .replace(/\\hat\s*\{?([a-zA-Z])\}?/g, '$1\u0302')
      .replace(/\\otimes_w/g, '⊗_w')
      .replace(/\\otimes/g, '⊗')
      .replace(/\\oplus/g, '⊕')
      .replace(/\\to\b|\\rightarrow\b/g, '→')
      .replace(/\\leq\b|\\le\b/g, '≤')
      .replace(/\\geq\b|\\ge\b/g, '≥')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\phi/g, 'φ')
      .replace(/\\nu/g, 'ν')
      .replace(/\\ell/g, 'ℓ')
      .replace(/\\;/g, ' ')
      .replace(/[{}]/g, '')
      .trim()
    )
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

const CODE_IDENTIFIERS = new Set([
  'create_graph', 'requires_grad', 'edge_shift', 'index_add_', 'index_add',
  'scatter_add', 'mul_ir', 'ir_mul', 'l_max', 'n_ang', 'w_path', 'tp_out',
  'scalar_slices', 'schnet_07a', 'course_utils', 'load_rmd17', 'radius_graph',
  'wigner_D', 'wigner_3j', 'spherical_harmonics', 'D_from_matrix', 'model_equivariance_error',
  'assert_equivariant'
]);

export function formatMathText(raw) {
  let s = escapeHtml(stripFakeMathChars(raw));
  // Protect known code identifiers containing underscores
  const protectedTokens = [];
  s = s.replace(/\b[a-zA-Z_][a-zA-Z0-9_]*_[a-zA-Z0-9_]*\b/g, match => {
    if (CODE_IDENTIFIERS.has(match) || /^[a-z]{2,}_/.test(match)) {
      const idx = protectedTokens.push('<code>' + match + '</code>') - 1;
      return `\uE000CODE${idx}\uE001`;
    }
    return match;
  });
  // Explicit braced subscripts and superscripts: _{...} and ^{...}
  s = s.replace(/_\{([^{}]+)\}/g, '<sub>$1</sub>')
       .replace(/\^\{([^{}]+)\}/g, '<sup>$1</sup>');
  // Integral bounds like ∫_0^{2π} or ∫₀²π
  s = s.replace(/∫₀²π/g, '∫<sub>0</sub><sup>2π</sup>')
       .replace(/∫₋₁¹/g, '∫<sub>−1</sub><sup>1</sup>')
       .replace(/\(−1\)ℓ/g, '(−1)<sup>ℓ</sup>')
       .replace(/\(-1\)ℓ/g, '(−1)<sup>ℓ</sup>');
  // Single-symbol math subscripts like r_c, f_c, e_z, P_yz, ε_abs
  s = s.replace(/(?<![A-Za-z0-9])([A-Za-zα-ωΑ-Ω∇ℓ])_([A-Za-z0-9α-ωΑ-Ωℓ+-]{1,4})(?![A-Za-z0-9_])/g, '$1<sub>$2</sub>');
  // Single-symbol math superscripts like r^ℓ, N^2
  s = s.replace(/(?<![A-Za-z0-9])([A-Za-z0-9α-ωΑ-Ωℓ)\]])\^([A-Za-z0-9α-ωΑ-Ωℓ+-]{1,4})(?![A-Za-z0-9])/g, '$1<sup>$2</sup>');
  // Convert Unicode subscript & superscript runs to clean HTML <sub>/<sup>
  s = s.replace(SUB_RE, run => '<sub>' + [...run].map(ch => SUB_MAP[ch] ?? ch).join('') + '</sub>');
  s = s.replace(SUP_RE, run => '<sup>' + [...run].map(ch => SUP_MAP[ch] ?? ch).join('') + '</sup>');
  // Merge adjacent <sub>a</sub><sub>b</sub> or <sup>a</sup><sup>b</sup>
  s = s.replace(/<\/sub><sub>/g, '').replace(/<\/sup><sup>/g, '');
  // Restore code tokens
  s = s.replace(/\uE000CODE(\d+)\uE001/g, (_, idx) => protectedTokens[Number(idx)]);
  return s;
}

export const leadMathML = {
  '01a': '<mrow><msubsup><mi mathvariant="bold">r</mi><mi>i</mi><mo>′</mo></msubsup><mo>=</mo><mi>R</mi><msub><mi mathvariant="bold">r</mi><mi>i</mi></msub><mo>+</mo><mi mathvariant="bold">t</mi><mspace width="1.1em"/><mi>E</mi><mo>(</mo><msup><mi>X</mi><mo>′</mo></msup><mo>)</mo><mo>=</mo><mi>E</mi><mo>(</mo><mi>X</mi><mo>)</mo><mspace width="1.1em"/><mi mathvariant="bold">μ</mi><mo>(</mo><msup><mi>X</mi><mo>′</mo></msup><mo>)</mo><mo>=</mo><mi>R</mi><mi mathvariant="bold">μ</mi><mo>(</mo><mi>X</mi><mo>)</mo><mo>+</mo><mi mathvariant="bold">t</mi><munder><mo>∑</mo><mi>i</mi></munder><msub><mi>q</mi><mi>i</mi></msub></mrow>',
  '01b': '<mrow><mi>D</mi><mo>(</mo><msub><mi>g</mi><mn>1</mn></msub><msub><mi>g</mi><mn>2</mn></msub><mo>)</mo><mo>=</mo><mi>D</mi><mo>(</mo><msub><mi>g</mi><mn>1</mn></msub><mo>)</mo><mi>D</mi><mo>(</mo><msub><mi>g</mi><mn>2</mn></msub><mo>)</mo><mspace width="1.1em"/><msup><mi>T</mi><mo>′</mo></msup><mo>=</mo><mi>R</mi><mi>T</mi><msup><mi>R</mi><mi mathvariant="normal">⊤</mi></msup><mspace width="1.1em"/><mi>D</mi><mo>(</mo><mi>P</mi><mo>)</mo><mo>=</mo><mi>p</mi><mi>I</mi></mrow>',
  '02a': '<mrow><mi>dim</mi><mo>=</mo><munder><mo>∑</mo><mi>t</mi></munder><msub><mi>μ</mi><mi>t</mi></msub><mo>(</mo><mn>2</mn><msub><mi>ℓ</mi><mi>t</mi></msub><mo>+</mo><mn>1</mn><mo>)</mo><mspace width="1.2em"/><msub><mi>h</mi><mi>t</mi></msub><mo>∈</mo><msup><mi mathvariant="normal">ℝ</mi><mrow><mi>B</mi><mo>×</mo><msub><mi>μ</mi><mi>t</mi></msub><mo>×</mo><mo>(</mo><mn>2</mn><msub><mi>ℓ</mi><mi>t</mi></msub><mo>+</mo><mn>1</mn><mo>)</mo></mrow></msup></mrow>',
  '02b': '<mrow><msup><mi>Y</mi><mrow><mo>(</mo><mi>ℓ</mi><mo>)</mo></mrow></msup><mo>(</mo><mi>R</mi><mover><mi mathvariant="bold">r</mi><mo>^</mo></mover><mo>)</mo><mo>=</mo><msup><mi>D</mi><mrow><mo>(</mo><mi>ℓ</mi><mo>)</mo></mrow></msup><mo>(</mo><mi>R</mi><mo>)</mo><msup><mi>Y</mi><mrow><mo>(</mo><mi>ℓ</mi><mo>)</mo></mrow></msup><mo>(</mo><mover><mi mathvariant="bold">r</mi><mo>^</mo></mover><mo>)</mo><mspace width="1.1em"/><msup><mi>Y</mi><mrow><mo>(</mo><mi>ℓ</mi><mo>)</mo></mrow></msup><mo>(</mo><mo>−</mo><mover><mi mathvariant="bold">r</mi><mo>^</mo></mover><mo>)</mo><mo>=</mo><msup><mrow><mo>(</mo><mo>−</mo><mn>1</mn><mo>)</mo></mrow><mi>ℓ</mi></msup><msup><mi>Y</mi><mrow><mo>(</mo><mi>ℓ</mi><mo>)</mo></mrow></msup><mo>(</mo><mover><mi mathvariant="bold">r</mi><mo>^</mo></mover><mo>)</mo></mrow>',
  '03a': '<mrow><msup><mi>Q</mi><mi mathvariant="normal">⊤</mi></msup><mo>(</mo><msup><mi>D</mi><mrow><mo>(</mo><mn>1</mn><mo>)</mo></mrow></msup><mo>⊗</mo><msup><mi>D</mi><mrow><mo>(</mo><mn>1</mn><mo>)</mo></mrow></msup><mo>)</mo><mi>Q</mi><mo>=</mo><msup><mi>D</mi><mrow><mo>(</mo><mn>0</mn><mo>)</mo></mrow></msup><mo>⊕</mo><msup><mi>D</mi><mrow><mo>(</mo><mn>1</mn><mo>)</mo></mrow></msup><mo>⊕</mo><msup><mi>D</mi><mrow><mo>(</mo><mn>2</mn><mo>)</mo></mrow></msup><mspace width="1.1em"/><mn>1</mn><mi>o</mi><mo>⊗</mo><mn>1</mn><mi>o</mi><mo>=</mo><mn>0</mn><mi>e</mi><mo>⊕</mo><mn>1</mn><mi>e</mi><mo>⊕</mo><mn>2</mn><mi>e</mi></mrow>',
  '03b': '<mrow><msubsup><mi>z</mi><mi>k</mi><mi>w</mi></msubsup><mo>=</mo><munder><mo>∑</mo><mrow><mi>u</mi><mo>,</mo><mi>v</mi><mo>,</mo><mi>i</mi><mo>,</mo><mi>j</mi></mrow></munder><mi>η</mi><mspace width="0.16em"/><msubsup><mi>W</mi><mrow><mi>u</mi><mi>v</mi></mrow><mi>w</mi></msubsup><mspace width="0.16em"/><msub><mi>C</mi><mrow><mi>i</mi><mi>j</mi><mi>k</mi></mrow></msub><mspace width="0.16em"/><msubsup><mi>x</mi><mi>i</mi><mi>u</mi></msubsup><msubsup><mi>y</mi><mi>j</mi><mi>v</mi></msubsup></mrow>',
  '04': '<mrow><msup><mi mathvariant="bold">h</mi><mo>′</mo></msup><mo>=</mo><mi>g</mi><mo>(</mo><mi>s</mi><mo>)</mo><mi mathvariant="bold">h</mi><mspace width="1.1em"/><mi>D</mi><mo>(</mo><mi>R</mi><mo>)</mo><mo>[</mo><mi>g</mi><mo>(</mo><mi>s</mi><mo>)</mo><mi mathvariant="bold">h</mi><mo>]</mo><mo>=</mo><mi>g</mi><mo>(</mo><mi>s</mi><mo>)</mo><mi>D</mi><mo>(</mo><mi>R</mi><mo>)</mo><mi mathvariant="bold">h</mi><mspace width="0.8em"/><mo>(</mo><mi>s</mi><mo>∈</mo><mn>0</mn><mi>e</mi><mo>)</mo></mrow>',
  '05a': '<mrow><msub><mi mathvariant="bold">r</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>=</mo><msub><mi mathvariant="bold">R</mi><mi>j</mi></msub><mo>+</mo><msub><mi mathvariant="bold">S</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mi>A</mi><mo>−</mo><msub><mi mathvariant="bold">R</mi><mi>i</mi></msub><mspace width="1.2em"/><mn>0</mn><mo>&lt;</mo><mo>‖</mo><msub><mi mathvariant="bold">r</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>‖</mo><mo>&lt;</mo><msub><mi>r</mi><mi mathvariant="normal">c</mi></msub></mrow>',
  '05b': '<mrow><msub><mi>f</mi><mi mathvariant="normal">c</mi></msub><mo>(</mo><mi>r</mi><mo>)</mo><mo>=</mo><mfrac><mn>1</mn><mn>2</mn></mfrac><mrow><mo>[</mo><mn>1</mn><mo>+</mo><mi>cos</mi><mrow><mo>(</mo><mfrac><mrow><mi>π</mi><mi>r</mi></mrow><msub><mi>r</mi><mi mathvariant="normal">c</mi></msub></mfrac><mo>)</mo></mrow><mo>]</mo></mrow><mspace width="1.1em"/><msub><mi>F</mi><mi>r</mi></msub><mo>=</mo><mo>−</mo><msubsup><mi>f</mi><mi mathvariant="normal">c</mi><mo>′</mo></msubsup><mi>g</mi><mo>−</mo><msub><mi>f</mi><mi mathvariant="normal">c</mi></msub><msup><mi>g</mi><mo>′</mo></msup></mrow>',
  '06a': '<mrow><msub><mi mathvariant="bold">a</mi><mi>i</mi></msub><mo>=</mo><mfrac><mn>1</mn><msqrt><mrow><mo>⟨</mo><mi>k</mi><mo>⟩</mo></mrow></msqrt></mfrac><munder><mo>∑</mo><mrow><mi>j</mi><mo>∈</mo><mi>𝒩</mi><mo>(</mo><mi>i</mi><mo>)</mo></mrow></munder><mi>u</mi><mo>(</mo><msub><mi>d</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>)</mo><mspace width="0.16em"/><mrow><mo>(</mo><msub><mi mathvariant="bold">h</mi><mi>j</mi></msub><msub><mo>⊗</mo><mrow><mi>W</mi><mo>(</mo><msub><mi>d</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>)</mo></mrow></msub><mi>Y</mi><mo>(</mo><msub><mover><mi mathvariant="bold">r</mi><mo>^</mo></mover><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>)</mo><mo>)</mo></mrow></mrow>',
  '06b': '<mrow><mi>χ</mi><mo>=</mo><mi mathvariant="bold">u</mi><mo>⋅</mo><mo>(</mo><mi mathvariant="bold">v</mi><mo>×</mo><mi mathvariant="bold">w</mi><mo>)</mo><mspace width="1.2em"/><mi>χ</mi><mo>(</mo><mi>Q</mi><mi mathvariant="bold">u</mi><mo>,</mo><mi>Q</mi><mi mathvariant="bold">v</mi><mo>,</mo><mi>Q</mi><mi mathvariant="bold">w</mi><mo>)</mo><mo>=</mo><mi>det</mi><mo>(</mo><mi>Q</mi><mo>)</mo><mspace width="0.15em"/><mi>χ</mi><mo>(</mo><mi mathvariant="bold">u</mi><mo>,</mo><mi mathvariant="bold">v</mi><mo>,</mo><mi mathvariant="bold">w</mi><mo>)</mo></mrow>',
  '07a': '<mrow><msub><mi mathvariant="bold">m</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>=</mo><mo>(</mo><mi>A</mi><msub><mi mathvariant="bold">h</mi><mi>j</mi></msub><mo>)</mo><mo>⊙</mo><mi>W</mi><mo>(</mo><msub><mi>d</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>)</mo><mspace width="1.1em"/><mi>E</mi><mo>=</mo><munder><mo>∑</mo><mi>i</mi></munder><mi>ε</mi><mo>(</mo><msub><mi mathvariant="bold">h</mi><mi>i</mi></msub><mo>)</mo><mspace width="1.1em"/><msub><mi mathvariant="bold">F</mi><mi>i</mi></msub><mo>=</mo><mo>−</mo><mfrac><mrow><mo>∂</mo><mi>E</mi></mrow><mrow><mo>∂</mo><msub><mi mathvariant="bold">R</mi><mi>i</mi></msub></mrow></mfrac></mrow>',
  '07b': '<mrow><mi>cos</mi><msub><mi>α</mi><mrow><mi>k</mi><mi>j</mi><mi>i</mi></mrow></msub><mo>=</mo><mfrac><mrow><mo>(</mo><msub><mi mathvariant="bold">R</mi><mi>k</mi></msub><mo>−</mo><msub><mi mathvariant="bold">R</mi><mi>j</mi></msub><mo>)</mo><mo>⋅</mo><mo>(</mo><msub><mi mathvariant="bold">R</mi><mi>i</mi></msub><mo>−</mo><msub><mi mathvariant="bold">R</mi><mi>j</mi></msub><mo>)</mo></mrow><mrow><msub><mi>d</mi><mrow><mi>j</mi><mi>k</mi></mrow></msub><msub><mi>d</mi><mrow><mi>j</mi><mi>i</mi></mrow></msub></mrow></mfrac><mspace width="1.2em"/><msub><mi>T</mi><mn>2</mn></msub><mo>(</mo><mi>c</mi><mo>)</mo><mo>=</mo><mn>2</mn><msup><mi>c</mi><mn>2</mn></msup><mo>−</mo><mn>1</mn></mrow>',
  '07c': '<mrow><mi>MAE</mi><mo>(</mo><mi>E</mi><mo>/</mo><mtext>atom</mtext><mo>)</mo><mo>=</mo><mfrac><mn>1</mn><mrow><mi>B</mi><mi>N</mi></mrow></mfrac><munder><mo>∑</mo><mi>b</mi></munder><mo>|</mo><msub><mover><mi>E</mi><mo>^</mo></mover><mi>b</mi></msub><mo>−</mo><msub><mi>E</mi><mi>b</mi></msub><mo>|</mo><mspace width="1.1em"/><mi>MAE</mi><mo>(</mo><mi mathvariant="bold">F</mi><mo>)</mo><mo>=</mo><mfrac><mn>1</mn><mrow><mn>3</mn><mi>B</mi><mi>N</mi></mrow></mfrac><munder><mo>∑</mo><mrow><mi>b</mi><mo>,</mo><mi>i</mi><mo>,</mo><mi>α</mi></mrow></munder><mo>|</mo><msub><mover><mi>F</mi><mo>^</mo></mover><mrow><mi>b</mi><mi>i</mi><mi>α</mi></mrow></msub><mo>−</mo><msub><mi>F</mi><mrow><mi>b</mi><mi>i</mi><mi>α</mi></mrow></msub><mo>|</mo></mrow>',
  '08a': '<mrow><mo>(</mo><msub><mi>ℓ</mi><mi>i</mi></msub><mo>,</mo><msub><mi>p</mi><mi>i</mi></msub><mo>)</mo><mo>⊗</mo><mrow><mo>(</mo><msub><mi>ℓ</mi><mi>f</mi></msub><mo>,</mo><msup><mrow><mo>(</mo><mo>−</mo><mn>1</mn><mo>)</mo></mrow><msub><mi>ℓ</mi><mi>f</mi></msub></msup><mo>)</mo></mrow><mo>→</mo><mrow><mo>(</mo><mi>L</mi><mo>,</mo><msub><mi>p</mi><mi>i</mi></msub><msup><mrow><mo>(</mo><mo>−</mo><mn>1</mn><mo>)</mo></mrow><msub><mi>ℓ</mi><mi>f</mi></msub></msup><mo>)</mo></mrow><mspace width="1.1em"/><mo>|</mo><msub><mi>ℓ</mi><mi>i</mi></msub><mo>−</mo><msub><mi>ℓ</mi><mi>f</mi></msub><mo>|</mo><mo>≤</mo><mi>L</mi><mo>≤</mo><msub><mi>ℓ</mi><mi>i</mi></msub><mo>+</mo><msub><mi>ℓ</mi><mi>f</mi></msub></mrow>',
  '08b': '<mrow><mi>E</mi><mo>=</mo><munder><mo>∑</mo><mi>i</mi></munder><mo>(</mo><msub><mi>σ</mi><msub><mi>Z</mi><mi>i</mi></msub></msub><msub><mi>ε</mi><mi>i</mi></msub><mo>+</mo><msub><mi>μ</mi><msub><mi>Z</mi><mi>i</mi></msub></msub><mo>)</mo><mspace width="1.1em"/><msub><mi mathvariant="bold">F</mi><mi>i</mi></msub><mo>=</mo><mo>−</mo><mfrac><mrow><mo>∂</mo><mi>E</mi></mrow><mrow><mo>∂</mo><msub><mi mathvariant="bold">R</mi><mi>i</mi></msub></mrow></mfrac><mspace width="1.1em"/><msub><mi mathvariant="bold">F</mi><mi>i</mi></msub><mo>(</mo><mi>R</mi><mi>X</mi><mo>+</mo><mi mathvariant="bold">t</mi><mo>)</mo><mo>=</mo><mi>R</mi><msub><mi mathvariant="bold">F</mi><mi>i</mi></msub><mo>(</mo><mi>X</mi><mo>)</mo></mrow>',
  '08c': '<mrow><mover><mi mathvariant="bold">F</mi><mo>^</mo></mover><mo>=</mo><mo>−</mo><msub><mi>∇</mi><mi mathvariant="bold">R</mi></msub><msub><mi>E</mi><mi>θ</mi></msub><mspace width="1.1em"/><mi>ℒ</mi><mo>=</mo><msub><mi>λ</mi><mi>E</mi></msub><mspace width="0.15em"/><mi>mean</mi><mo>[</mo><msup><mrow><mo>(</mo><mover><mi>E</mi><mo>^</mo></mover><mo>−</mo><mi>E</mi><mo>)</mo></mrow><mn>2</mn></msup><mo>]</mo><mo>+</mo><msub><mi>λ</mi><mi>F</mi></msub><mspace width="0.15em"/><mi>mean</mi><mo>[</mo><msup><mrow><mo>(</mo><mover><mi mathvariant="bold">F</mi><mo>^</mo></mover><mo>−</mo><mi mathvariant="bold">F</mi><mo>)</mo></mrow><mn>2</mn></msup><mo>]</mo></mrow>',
  '09a': '<mrow><msub><mi mathvariant="bold">A</mi><mi>i</mi></msub><mo>=</mo><munder><mo>∑</mo><mrow><mi>k</mi><mo>∈</mo><mi>𝒩</mi><mo>(</mo><mi>i</mi><mo>)</mo></mrow></munder><msub><mi>w</mi><mrow><mi>i</mi><mi>k</mi></mrow></msub><mi>Y</mi><mo>(</mo><msub><mover><mi mathvariant="bold">r</mi><mo>^</mo></mover><mrow><mi>i</mi><mi>k</mi></mrow></msub><mo>)</mo><mspace width="1.1em"/><msubsup><mi mathvariant="bold">V</mi><mrow><mi>i</mi><mi>j</mi></mrow><mo>′</mo></msubsup><mo>=</mo><mi>Linear</mi><mo>(</mo><msub><mi mathvariant="bold">V</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>⊗</mo><msub><mi mathvariant="bold">A</mi><mi>i</mi></msub><mo>)</mo><mspace width="1.1em"/><msub><mi>E</mi><mi>i</mi></msub><mo>=</mo><munder><mo>∑</mo><mrow><mi>j</mi><mo>∈</mo><mi>𝒩</mi><mo>(</mo><mi>i</mi><mo>)</mo></mrow></munder><msub><mi>ε</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub></mrow>',
  '09b': '<mrow><msub><mi>ε</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>=</mo><mi>u</mi><mo>(</mo><msub><mi>r</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>)</mo><mspace width="0.15em"/><mi>MLP</mi><mo>(</mo><msub><mi mathvariant="bold">x</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>)</mo><mspace width="1.2em"/><mi>E</mi><mo>=</mo><munder><mo>∑</mo><mi>i</mi></munder><mrow><mo>(</mo><msub><mi>μ</mi><msub><mi>Z</mi><mi>i</mi></msub></msub><mo>+</mo><msub><mi>σ</mi><msub><mi>Z</mi><mi>i</mi></msub></msub><munder><mo>∑</mo><mrow><mi>j</mi><mo>∈</mo><mi>𝒩</mi><mo>(</mo><mi>i</mi><mo>)</mo></mrow></munder><msub><mi>ε</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>)</mo></mrow></mrow>',
  '10a': '<mrow><msub><mi>A</mi><mrow><mi>i</mi><mo>,</mo><mi>n</mi><mi>ℓ</mi><mi>m</mi></mrow></msub><mo>=</mo><munder><mo>∑</mo><mrow><mi>j</mi><mo>∈</mo><mi>𝒩</mi><mo>(</mo><mi>i</mi><mo>)</mo></mrow></munder><msub><mi>R</mi><mi>n</mi></msub><mo>(</mo><msub><mi>d</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>)</mo><msubsup><mi>Y</mi><mi>m</mi><mrow><mo>(</mo><mi>ℓ</mi><mo>)</mo></mrow></msubsup><mo>(</mo><msub><mover><mi mathvariant="bold">r</mi><mo>^</mo></mover><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>)</mo><mspace width="1.2em"/><msub><mi>E</mi><mi>i</mi></msub><mo>=</mo><munder><mo>∑</mo><mi>p</mi></munder><msub><mi>c</mi><mi>p</mi></msub><msub><mi>B</mi><mrow><mi>i</mi><mo>,</mo><mi>p</mi></mrow></msub></mrow>',
  '10b': '<mrow><msubsup><mi mathvariant="bold">B</mi><mi>i</mi><mrow><mo>(</mo><mi>ν</mi><mo>)</mo></mrow></msubsup><mo>=</mo><mi>CG</mi><mo>(</mo><munder><munder><mrow><msub><mi mathvariant="bold">A</mi><mi>i</mi></msub><mo>⊗</mo><mo>⋯</mo><mo>⊗</mo><msub><mi mathvariant="bold">A</mi><mi>i</mi></msub></mrow><mo>⏟</mo></munder><mrow><mi>ν</mi><mtext> 个因子</mtext></mrow></munder><mo>)</mo><mspace width="1.2em"/><msub><mi>b</mi><mn>0</mn></msub><mo>=</mo><mn>1</mn><mo>,</mo><mspace width="0.4em"/><msub><mi>b</mi><mi>t</mi></msub><mo>≤</mo><mn>1</mn><mo>+</mo><mi>ν</mi><msub><mi>b</mi><mrow><mi>t</mi><mo>−</mo><mn>1</mn></mrow></msub></mrow>',
  '12a': '<mrow><mi>h</mi><mo>[</mo><mi>m</mi><mo>,</mo><mi>q</mi><mo>]</mo><mo>↔</mo><msup><mi>h</mi><mo>′</mo></msup><mo>[</mo><mi>q</mi><mo>,</mo><mi>m</mi><mo>]</mo><mspace width="1.2em"/><mi>dim</mi><mo>(</mo><mn>32</mn><mo>×</mo><mn>0</mn><mi>e</mi><mo>+</mo><mn>32</mn><mo>×</mo><mn>1</mn><mi>o</mi><mo>)</mo><mo>=</mo><mn>32</mn><mo>+</mo><mn>32</mn><mo>⋅</mo><mn>3</mn><mo>=</mo><mn>128</mn></mrow>',
  'capstone': '<mrow><msub><mi mathvariant="bold">F</mi><mi>i</mi></msub><mo>=</mo><mo>−</mo><msub><mi>∇</mi><msub><mi mathvariant="bold">R</mi><mi>i</mi></msub></msub><mi>E</mi><mo>(</mo><mi mathvariant="bold">R</mi><mo>,</mo><mi mathvariant="bold">Z</mi><mo>)</mo></mrow>'
};
