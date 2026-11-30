import fs from "node:fs";
import assert from "node:assert";
import { refract, fresnel, cauchy, transmittance, spectrumToRGB } from "../engine/optics.js";
import { GameLoop } from "../engine/loop.js";
import { World } from "../engine/physics.js";
import { octaGains } from "../engine/audio.js";
import { norm } from "../engine/vec3.js";
import { KeyMatrix, bounceSignal, debounce, presses } from "../engine/keyboard.js";

const out = {}; const log = [];
const ok = (name, cond, info = "") => { assert(cond, name); log.push(`PASS ${name} ${info}`); };

// 1. Snell: ar -> vidro (1.5) a 30 graus => 19.47 graus
{
  const th = 30 * Math.PI / 180;
  const t = refract(norm([Math.sin(th), -Math.cos(th), 0]), [0, 1, 0], 1, 1.5);
  const ang = Math.asin(Math.abs(t[0])) * 180 / Math.PI;
  ok("Snell 30deg ar->vidro", Math.abs(ang - 19.471) < 0.01, `theta_t=${ang.toFixed(3)}`);
  // reflexao interna total vidro->ar a 60 graus (critico = 41.8)
  const th2 = 60 * Math.PI / 180;
  ok("Reflexao interna total", refract(norm([Math.sin(th2), -Math.cos(th2), 0]), [0, 1, 0], 1.5, 1) === null);
  ok("Fresnel normal ~4%", Math.abs(fresnel(1, 1, 1.5) - 0.04) < 1e-3, `R=${fresnel(1,1,1.5).toFixed(4)}`);
  out.fresnel = Array.from({ length: 91 }, (_, a) => [a, fresnel(Math.cos(a * Math.PI / 180), 1, 1.5)]);
}
// 2. Dispersao (vidro BK7 aprox.) e cor espectral vs RGB linear
{
  out.dispersion = [];
  for (let l = 400; l <= 700; l += 10) out.dispersion.push([l, cauchy(1.5046, 0.00420, l)]);
  ok("Dispersao: n(violeta) > n(vermelho)", out.dispersion[0][1] > out.dispersion.at(-1)[1]);
  // vidro verde-azulado: sigma maior no vermelho. Espectro de luz branca atravessando 5 cm
  const sigma = (l) => 0.02 + 0.10 * Math.max(0, (l - 520) / 180);
  out.spectral = [];
  for (const d of [0, 2, 5, 10, 20]) {
    const rgb = spectrumToRGB((l) => transmittance(sigma(l), d));
    // aproximacao RGB "linear" (3 canais, lambda fixo 610/550/465)
    const lin = [transmittance(sigma(610), d), transmittance(sigma(550), d), transmittance(sigma(465), d)];
    const semBalanco = spectrumToRGB((l) => transmittance(sigma(l), d), { whiteBalance: false });
    out.spectral.push({ d, spectral: rgb, rgb3: lin, semBalanco });
  }
  const branco = out.spectral[0].spectral, antes = out.spectral[0].semBalanco;
  ok("Balanco de branco: luz sem filtro vira branco", branco.every((v) => Math.abs(v - 1) < 0.01),
    `antes=[${antes.map((v) => v.toFixed(2))}] depois=[${branco.map((v) => v.toFixed(2))}]`);
  ok("Cor espectral difere do RGB de 3 canais", out.spectral[3].spectral.some((v, i) => Math.abs(v - out.spectral[3].rgb3[i]) > 0.02));
}
// 3. Gameloop de passo fixo
{
  let fixed = 0;
  const g = new GameLoop({ fixedDt: 1 / 60, fixedUpdate: () => fixed++ });
  for (let i = 0; i < 144; i++) g.tick(1 / 144); // monitor 144 Hz por 1 s
  ok("Gameloop: 144 frames -> ~60 passos fixos", Math.abs(fixed - 60) <= 1, `passos=${fixed}`);
  fixed = 0; const g2 = new GameLoop({ fixedDt: 1 / 60, fixedUpdate: () => fixed++ });
  g2.tick(5); ok("Gameloop: limite de 0.25s", fixed <= 15, `passos=${fixed}`);
}
// 4. Fisica: queda livre e quique
{
  const w = new World({ iterations: 10 });
  const b = w.addSphere({ pos: [0, 5, 0], r: 0.5, restitution: 0.7 });
  const traj = []; let t = 0, hits = 0, prevVy = 0;
  for (let i = 0; i < 60 * 6; i++) {
    w.step(1 / 60); t += 1 / 60; traj.push([t, b.pos[1], w.energy()]);
    if (prevVy < 0 && b.vel[1] > 0) hits++;
    prevVy = b.vel[1];
  }
  out.bounce = traj;
  const peak2 = Math.max(...traj.filter(p => p[0] > 1.3 && p[0] < 2.6).map(p => p[1]));
  ok("Fisica: bola quica e perde energia", hits >= 2 && peak2 < 5, `quiques=${hits}`);
  ok("Fisica: bola nao atravessa o chao", Math.min(...traj.map(p => p[1])) > 0.4);
  // pilha de esferas
  const w2 = new World({ iterations: 10 });
  const s = [0, 1, 2].map((i) => w2.addSphere({ pos: [0, 0.5 + i * 1.0, 0], r: 0.5, restitution: 0 }));
  for (let i = 0; i < 600; i++) w2.step(1 / 60);
  const drift = Math.max(...s.map((q) => Math.hypot(...q.vel)));
  ok("Fisica: pilha de 3 esferas estabiliza", drift < 0.1, `vel_max=${drift.toFixed(4)}`);
  // convergencia vs numero de iteracoes
  out.iters = [];
  for (const it of [1, 2, 4, 8, 16]) {
    const w3 = new World({ iterations: it });
    const q = [0, 1, 2, 3].map((i) => w3.addSphere({ pos: [0, 0.5 + i * 0.98, 0], r: 0.5, restitution: 0 }));
    let pen = 0;
    for (let i = 0; i < 300; i++) { w3.step(1 / 60); for (let k = 1; k < q.length; k++) pen = Math.max(pen, 1 - (q[k].pos[1] - q[k-1].pos[1])); }
    out.iters.push([it, pen]);
  }
}
// 5. Audio octa-direcional
{
  const g = octaGains([0, 0, 0], [3, 0, 0]);
  const pw = Math.sqrt(g.reduce((a, v) => a + v * v, 0));
  ok("Audio: potencia total = 1/r", Math.abs(pw - 1 / 3) < 1e-6, `P=${pw.toFixed(4)}`);
  out.audioSweep = [];
  for (let a = 0; a <= 360; a += 15) {
    const r = a * Math.PI / 180;
    out.audioSweep.push([a, octaGains([0, 0, 0], [Math.cos(r), 0, Math.sin(r)])]);
  }
}
// 6. Teclado: matriz, ghosting e debounce
{
  const sem = new KeyMatrix(6, 15), com = new KeyMatrix(6, 15, { diodes: true });
  const ret = [[1, 1], [1, 4], [3, 1]]; // tres cantos de um retangulo
  const g = sem.scan(ret);
  ok("Teclado: ghosting sem diodos", g.size === 4 && g.has("3,4"), `detectadas=${g.size} (fantasma 3,4)`);
  ok("Teclado: diodos eliminam o fantasma", com.scan(ret).size === 3);
  const raw = bounceSignal({ seed: 7 }), deb = debounce(raw);
  out.debounce = { dt: 0.25, raw, deb };
  ok("Teclado: debounce gera 1 toque", presses(raw) > 1 && presses(deb) === 1, `bruto=${presses(raw)} filtrado=${presses(deb)}`);
}
fs.writeFileSync("out/data.json", JSON.stringify(out));
fs.writeFileSync("out/test-log.txt", log.join("\n") + `\n${log.length} testes passaram\n`);
console.log(log.join("\n")); console.log(`${log.length} testes passaram`);
