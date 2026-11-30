import json, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt, numpy as np
d = json.load(open("out/data.json"))
plt.rcParams.update({"font.size": 10, "axes.grid": True, "grid.alpha": .3})
def save(n): plt.tight_layout(); plt.savefig(f"out/{n}.png", dpi=160); plt.close()

a, r = zip(*d["fresnel"]); plt.figure(figsize=(6, 3.5)); plt.plot(a, r, lw=2)
plt.xlabel("Ângulo de incidência (graus)"); plt.ylabel("Refletância de Fresnel"); plt.title("Fresnel dielétrico, ar → vidro (n = 1,5)"); save("fig_fresnel")

l, n = zip(*d["dispersion"]); plt.figure(figsize=(6, 3.5)); plt.plot(l, n, lw=2, color="C3")
plt.xlabel("Comprimento de onda (nm)"); plt.ylabel("Índice de refração n(λ)"); plt.title("Dispersão de Cauchy (vidro tipo BK7)"); save("fig_dispersao")

fig, ax = plt.subplots(1, 3, figsize=(9.5, 3.2), sharey=True)
ds = [s["d"] for s in d["spectral"]]
for i, (k, t) in enumerate([("semBalanco", "Espectral (parcial)"), ("spectral", "Espectral + balanço de branco"), ("rgb3", "RGB de 3 canais")]):
    ax[i].imshow([[s[k] for s in d["spectral"]]], aspect="auto", extent=[0, len(ds), 0, 1])
    ax[i].set_title(t); ax[i].set_xticks(np.arange(len(ds)) + .5); ax[i].set_xticklabels([f"{x} cm" for x in ds]); ax[i].set_yticks([]); ax[i].grid(False)
save("fig_cor")

t, y, e = zip(*d["bounce"]); fig, ax = plt.subplots(2, 1, figsize=(6, 4.5), sharex=True)
ax[0].plot(t, y); ax[0].set_ylabel("Altura (m)"); ax[0].set_title("Esfera quicando (solver de impulsos sequenciais)")
ax[1].plot(t, e, color="C1"); ax[1].set_ylabel("Energia / massa (J/kg)"); ax[1].set_xlabel("Tempo (s)"); save("fig_quique")

it, pen = zip(*d["iters"]); plt.figure(figsize=(6, 3.5)); plt.plot(it, pen, "o-"); plt.xscale("log", base=2)
plt.xlabel("Iterações do solver"); plt.ylabel("Penetração máxima (m)"); plt.title("Pilha de 4 esferas: precisão × iterações"); save("fig_iteracoes")

fig = plt.figure(figsize=(6, 3.5)); ang = [x[0] for x in d["audioSweep"]]; G = np.array([x[1] for x in d["audioSweep"]])
for i in range(8): plt.plot(ang, G[:, i], label=f"S{i+1}")
plt.xlabel("Azimute da fonte (graus)"); plt.ylabel("Ganho"); plt.title("Áudio octa-direcional: ganho por alto-falante"); plt.legend(ncol=4, fontsize=7); save("fig_audio")

db = d["debounce"]; tt = np.arange(len(db["raw"])) * db["dt"]
fig, ax = plt.subplots(2, 1, figsize=(6, 3.8), sharex=True)
ax[0].step(tt, db["raw"], where="post", color="C3"); ax[0].set_ylabel("Contato"); ax[0].set_title("Sinal da tecla: bruto × com debounce")
ax[1].step(tt, db["deb"], where="post", color="C2"); ax[1].set_ylabel("Debounce"); ax[1].set_xlabel("Tempo (ms)")
for a in ax: a.set_yticks([0, 1]); a.set_yticklabels(["solta", "apertada"])
save("fig_debounce")
