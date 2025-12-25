export class FpsMeter {
  constructor(el) {
    this.el = el;
    this._frames = 0;
    this._lastUpdate = performance.now();
    this._fps = 0;
    this._visible = true;
    this._lastText = "";
  }

  tick(now = performance.now()) {
    this._frames += 1;
    const elapsed = now - this._lastUpdate;
    if (elapsed < 750) return;

    this._fps = (this._frames * 1000) / elapsed;
    this._frames = 0;
    this._lastUpdate = now;

    this._lastText = `${this._fps.toFixed(1)} fps`;
    if (this.el && this._visible) this.el.textContent = this._lastText;
  }

  setText(text) {
    this._lastText = text || "";
    if (!this.el || !this._visible) return;
    this.el.textContent = this._lastText;
  }

  setVisible(visible) {
    this._visible = !!visible;
    if (!this.el) return;
    this.el.hidden = !this._visible;
    if (this._visible && this._lastText) this.el.textContent = this._lastText;
  }
}
