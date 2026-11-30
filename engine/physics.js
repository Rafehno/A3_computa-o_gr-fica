// Camada 3 - Fisica: esferas e plano, solver de impulsos sequenciais (Catto, GDC 2006)
import { add, sub, mul, dot, norm, len } from "./vec3.js";

export class World {
  constructor({ gravity = [0, -9.81, 0], iterations = 10, floorY = 0 } = {}) {
    Object.assign(this, { gravity, iterations, floorY });
    this.bodies = [];
  }
  addSphere({ pos, vel = [0, 0, 0], r = 0.5, mass = 1, restitution = 0.6 }) {
    const b = { pos, vel, r, invMass: mass > 0 ? 1 / mass : 0, restitution };
    this.bodies.push(b); return b;
  }
  step(dt) {
    for (const b of this.bodies) if (b.invMass) b.vel = add(b.vel, mul(this.gravity, dt));
    // coleta contatos
    const contacts = [];
    const B = this.bodies;
    for (let i = 0; i < B.length; i++) {
      const a = B[i];
      const depth = a.r - (a.pos[1] - this.floorY);
      if (depth > 0) contacts.push({ a, b: null, n: [0, 1, 0], depth });
      for (let j = i + 1; j < B.length; j++) {
        const c = B[j], d = sub(c.pos, a.pos), dist = len(d);
        if (dist < a.r + c.r && dist > 1e-9) contacts.push({ a, b: c, n: mul(d, -1 / dist), depth: a.r + c.r - dist, flip: true });
      }
    }
    // normal sempre aponta de b para a (ou do chao para a)
    for (const c of contacts) {
      const vb = c.b ? c.b.vel : [0, 0, 0];
      const vn = dot(sub(c.a.vel, vb), c.n);
      c.bias = vn < -1 ? -c.a.restitution * vn : 0; // restituicao so em impactos relevantes
      c.accum = 0;
    }
    // iteracoes de impulsos sequenciais com acumulo e clamp (>= 0)
    for (let it = 0; it < this.iterations; it++) {
      for (const c of contacts) {
        const { a, b, n } = c;
        const vb = b ? b.vel : [0, 0, 0];
        const vn = dot(sub(a.vel, vb), n);
        const invSum = a.invMass + (b ? b.invMass : 0);
        let lam = (-vn + c.bias) / invSum;
        const old = c.accum;
        c.accum = Math.max(0, old + lam);
        lam = c.accum - old;
        a.vel = add(a.vel, mul(n, lam * a.invMass));
        if (b) b.vel = sub(b.vel, mul(n, lam * b.invMass));
      }
    }
    for (const b of this.bodies) if (b.invMass) b.pos = add(b.pos, mul(b.vel, dt));
    // correcao posicional (Baumgarte simples)
    for (const c of contacts) {
      const k = 0.2 * Math.max(0, c.depth - 0.001);
      const invSum = c.a.invMass + (c.b ? c.b.invMass : 0);
      c.a.pos = add(c.a.pos, mul(c.n, (k * c.a.invMass) / invSum));
      if (c.b) c.b.pos = sub(c.b.pos, mul(c.n, (k * c.b.invMass) / invSum));
    }
  }
  energy() {
    return this.bodies.reduce((e, b) => b.invMass
      ? e + (0.5 * dot(b.vel, b.vel) + 9.81 * (b.pos[1] - this.floorY)) / b.invMass : e, 0);
  }
}
