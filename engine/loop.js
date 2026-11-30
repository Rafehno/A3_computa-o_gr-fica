// Camada 2 - Gameloop com passo fixo (modelo Update/FixedUpdate da Unity)
export class GameLoop {
  constructor({ fixedDt = 1 / 60, update, fixedUpdate, render }) {
    Object.assign(this, { fixedDt, update, fixedUpdate, render });
    this.acc = 0; this.steps = 0;
  }
  // frameDt em segundos; limita a 0.25s para evitar espiral da morte
  tick(frameDt) {
    frameDt = Math.min(frameDt, 0.25);
    this.update?.(frameDt);
    this.acc += frameDt;
    while (this.acc >= this.fixedDt) {
      this.fixedUpdate?.(this.fixedDt);
      this.acc -= this.fixedDt; this.steps++;
    }
    this.render?.(this.acc / this.fixedDt);
  }
}
