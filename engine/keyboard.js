// Teclado por dentro: matriz de teclas (com e sem diodos) e debounce.
// Usado pela Fase 2 para mostrar ao jogador o que o controlador do teclado faz.

// Um teclado nao tem um fio por tecla: as teclas ficam no cruzamento de linhas e colunas.
// O controlador energiza uma linha por vez e le as colunas (varredura).
// Sem diodos, a corrente pode "dar a volta" por tres teclas apertadas em retangulo
// e acender uma quarta que ninguem apertou (ghosting).
export class KeyMatrix {
  constructor(rows, cols, { diodes = false } = {}) {
    Object.assign(this, { rows, cols, diodes });
  }
  // pressed: lista de [linha, coluna]. Retorna o que o controlador detecta, como chaves "l,c".
  scan(pressed) {
    const key = (r, c) => `${r},${c}`;
    if (this.diodes) return new Set(pressed.map(([r, c]) => key(r, c)));
    // Sem diodos: linha energizada alcanca toda coluna ligada a ela por um caminho de teclas apertadas.
    const adjR = new Map(), adjC = new Map();
    for (const [r, c] of pressed) {
      if (!adjR.has(r)) adjR.set(r, new Set()); adjR.get(r).add(c);
      if (!adjC.has(c)) adjC.set(c, new Set()); adjC.get(c).add(r);
    }
    const out = new Set();
    for (const r0 of adjR.keys()) {
      const seenR = new Set([r0]), seenC = new Set(), fila = [["r", r0]];
      while (fila.length) {
        const [t, v] = fila.pop();
        const viz = t === "r" ? adjR.get(v) : adjC.get(v);
        for (const w of viz || []) {
          const seen = t === "r" ? seenC : seenR;
          if (!seen.has(w)) { seen.add(w); fila.push([t === "r" ? "c" : "r", w]); }
        }
      }
      for (const c of seenC) out.add(key(r0, c));
    }
    return out;
  }
}

// Gera o sinal bruto de um contato mecanico: ao fechar e ao abrir, a lamina vibra
// e o sinal oscila algumas vezes antes de estabilizar (bounce).
export function bounceSignal({ totalMs = 40, dtMs = 0.25, pressAt = 5, releaseAt = 25, bounceMs = 3, seed = 1 } = {}) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const n = Math.round(totalMs / dtMs), out = [];
  for (let i = 0; i < n; i++) {
    const t = i * dtMs;
    let v = t >= pressAt && t < releaseAt ? 1 : 0;
    const perto = (t >= pressAt && t < pressAt + bounceMs) || (t >= releaseAt && t < releaseAt + bounceMs);
    if (perto && rnd() < 0.45) v = 1 - v;
    out.push(v);
  }
  return out;
}

// Debounce: so aceita uma mudanca depois que o sinal fica estavel por 'stableMs'.
export function debounce(raw, { dtMs = 0.25, stableMs = 5 } = {}) {
  const need = Math.round(stableMs / dtMs);
  let state = raw[0], cand = raw[0], cont = 0;
  return raw.map((v) => {
    if (v === state) { cont = 0; cand = state; }
    else { cont = v === cand ? cont + 1 : 1; cand = v; if (cont >= need) { state = v; cont = 0; } }
    return state;
  });
}

// Numero de bordas de subida (quantas vezes o computador "veria" a tecla ser apertada).
export const presses = (sig) => sig.reduce((n, v, i) => n + (i > 0 && v === 1 && sig[i - 1] === 0 ? 1 : 0), 0);
