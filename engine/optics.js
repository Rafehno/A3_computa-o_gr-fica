// Camada 1/4 - Optica: refracao (Snell), Fresnel, absorcao (Beer-Lambert)
// e dispersao espectral (Cauchy) em vez de RGB linear.
import { dot, mul, add, sub, norm } from "./vec3.js";

// Refracao de d (unitario) numa superficie de normal n, indo de n1 para n2.
// Retorna null em reflexao interna total.
export function refract(d, n, n1, n2) {
  let cosi = -dot(d, n);
  let nn = n;
  if (cosi < 0) { cosi = -cosi; nn = mul(n, -1); [n1, n2] = [n2, n1]; }
  const eta = n1 / n2;
  const k = 1 - eta * eta * (1 - cosi * cosi);
  if (k < 0) return null;
  return norm(add(mul(d, eta), mul(nn, eta * cosi - Math.sqrt(k))));
}

export const reflect = (d, n) => sub(d, mul(n, 2 * dot(d, n)));

// Fresnel dieletrico exato (media das polarizacoes s e p)
export function fresnel(cosi, n1, n2) {
  cosi = Math.abs(cosi);
  const sint = (n1 / n2) * Math.sqrt(Math.max(0, 1 - cosi * cosi));
  if (sint >= 1) return 1;
  const cost = Math.sqrt(1 - sint * sint);
  const rs = ((n1 * cosi - n2 * cost) / (n1 * cosi + n2 * cost)) ** 2;
  const rp = ((n1 * cost - n2 * cosi) / (n1 * cost + n2 * cosi)) ** 2;
  return (rs + rp) / 2;
}

// Beer-Lambert: transmitancia por comprimento de onda apos percorrer 'dist'
export const transmittance = (sigma, dist) => Math.exp(-sigma * dist);

// Dispersao de Cauchy: n(lambda) = A + B / lambda^2   (lambda em micrometros)
export const cauchy = (A, B, lambdaNm) => A + B / (lambdaNm / 1000) ** 2;

// Aproximacao analitica (Wyman et al. 2013) das curvas CIE 1931 -> XYZ
export function cieXYZ(l) {
  const g = (x, mu, s1, s2) => { const t = (x - mu) / (x < mu ? s1 : s2); return Math.exp(-0.5 * t * t); };
  return [
    1.056 * g(l, 599.8, 37.9, 31.0) + 0.362 * g(l, 442.0, 16.0, 26.7) - 0.065 * g(l, 501.1, 20.4, 26.2),
    0.821 * g(l, 568.8, 46.9, 40.5) + 0.286 * g(l, 530.9, 16.3, 31.1),
    1.217 * g(l, 437.0, 11.8, 36.0) + 0.681 * g(l, 459.0, 26.0, 13.8),
  ];
}
// XYZ -> sRGB linear
export const xyzToRGB = ([X, Y, Z]) => [
  3.2406 * X - 1.5372 * Y - 0.4986 * Z,
  -0.9689 * X + 1.8758 * Y + 0.0415 * Z,
  0.0557 * X - 0.2040 * Y + 1.0570 * Z,
];

function rawRGB(fn) {
  let X = 0, Y = 0, Z = 0, Yw = 0;
  for (let l = 380; l <= 700; l += 5) {
    const c = cieXYZ(l), s = fn(l);
    X += c[0] * s; Y += c[1] * s; Z += c[2] * s; Yw += c[1];
  }
  return xyzToRGB([X / Yw, Y / Yw, Z / Yw]);
}
// Branco de referencia: a luz sem nenhum filtro. Dividir por ele e uma adaptacao
// cromatica do tipo von Kries (o "balanco de branco" do olho/camera): a luz que
// nao passou por nada vira branco puro, em vez do laranja do iluminante de energia igual.
const WHITE = rawRGB(() => 1);

// Cor final de um espectro (funcao lambda->intensidade), integrando 380..700nm
export function spectrumToRGB(fn, { whiteBalance = true } = {}) {
  const raw = rawRGB(fn);
  return raw.map((v, i) => Math.min(1, Math.max(0, whiteBalance ? v / WHITE[i] : v)));
}
