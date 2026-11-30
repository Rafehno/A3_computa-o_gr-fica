// Audio octa-direcional: 8 alto-falantes virtuais nos vertices de um cubo.
// Ganho = max(0, cos(angulo))^p, normalizado para potencia constante.
import { dot, norm, sub, len } from "./vec3.js";

export const SPEAKERS = [];
for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) SPEAKERS.push(norm([x, y, z]));

export function octaGains(listenerPos, sourcePos, { p = 2, refDist = 1 } = {}) {
  const d = sub(sourcePos, listenerPos), dist = len(d), dir = norm(d);
  const raw = SPEAKERS.map((s) => Math.max(0, dot(s, dir)) ** p);
  const e = Math.sqrt(raw.reduce((a, g) => a + g * g, 0)) || 1;
  const att = refDist / Math.max(refDist, dist); // atenuacao 1/r
  return raw.map((g) => (g / e) * att);
}
