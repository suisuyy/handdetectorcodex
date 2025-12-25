export class FpsMeter {
  constructor(el) {
    this.el = el;
    this._frames = 0;
    this._lastUpdate = performance.now();
    this._fps = 0;
  }

  tick(now = performance.now()) {
    this._frames += 1;
    const elapsed = now - this._lastUpdate;
    if (elapsed < 750) return;

    this._fps = (this._frames * 1000) / elapsed;
    this._frames = 0;
    this._lastUpdate = now;

    if (this.el) this.el.textContent = `${this._fps.toFixed(1)} fps`;
  }

  setText(text) {
    if (!this.el) return;
    this.el.textContent = text;
  }
}

