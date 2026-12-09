/* Al-Furqan: запись с микрофона в отдельном звуковом потоке (без потерь, даже когда страница занята) */
class AFRec extends AudioWorkletProcessor {
  constructor() { super(); this.buf = new Float32Array(4096); this.n = 0; }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (ch) for (let i = 0; i < ch.length; i++) { this.buf[this.n++] = ch[i]; if (this.n === 4096) { this.port.postMessage(this.buf); this.buf = new Float32Array(4096); this.n = 0; } }
    return true;
  }
}
registerProcessor('af-rec', AFRec);
