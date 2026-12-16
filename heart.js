const heart = (() => {
  const canvas = document.getElementById("heart");
  const ctx = canvas.getContext("2d");
  const stage = document.getElementById("stage");

  const SHAPE = [[0,0],[.10,0],[.14,.12],[.18,0],[.30,0],[.34,-.25],[.40,1],
                 [.46,-.45],[.52,0],[.65,0],[.72,.22],[.80,0],[1,0]];
  function shape(p) {
    for (let i = 1; i < SHAPE.length; i++) {
      if (p <= SHAPE[i][0]) {
        const [x0, y0] = SHAPE[i - 1], [x1, y1] = SHAPE[i];
        return y0 + (y1 - y0) * ((p - x0) / (x1 - x0));
      }
    }
    return 0;
  }

  const STEP = 3, SPEED = 280;
  let samples = [], w = 0, h = 0, dpr = 1;
  let targetBpm = 0, bpm = 0, phase = 0, acc = 0;
  let last = performance.now();
  let burstUntil = 0, nextBurst = last + 6000;

  function resize() {
    dpr = window.devicePixelRatio || 1;
    w = innerWidth; h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    samples = new Array(Math.ceil(w / STEP) + 2).fill(0);
  }
  addEventListener("resize", resize);
  resize();

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (now > nextBurst) {
      burstUntil = now + 2500 + Math.random() * 2500;
      nextBurst = burstUntil + 5000 + Math.random() * 5000;
    }
    const canBurst = targetBpm > 0 && targetBpm < 100;
const goal = (canBurst && now < burstUntil) ? 155 : targetBpm;
    bpm += (goal - bpm) * Math.min(1, dt * 1.5);
    const alive = Math.min(1, bpm / 15);

    acc += SPEED * dt / STEP;
    while (acc >= 1) {
      acc -= 1;
      const prev = phase;
      phase = (phase + STEP * bpm / (60 * SPEED)) % 1;
      if (prev < 0.40 && phase >= 0.40 && bpm > 15 && api.onBeat) api.onBeat();
      samples.push(shape(phase) * alive);
      samples.shift();
    }

    ctx.clearRect(0, 0, w, h);
    const r = stage.getBoundingClientRect();
    const baseY = r.top + r.height * 0.4815;
    const amp = r.height * (0.12 + 0.14 * Math.min(1, bpm / 150));
    ctx.strokeStyle = "#e01b1b"; ctx.lineWidth = 3; ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(255,0,0,.6)"; ctx.shadowBlur = 10;
    ctx.beginPath();
    samples.forEach((v, i) => {
      const x = w - (samples.length - 1 - i) * STEP;
      const y = baseY - v * amp;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.stroke();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  const api = { onBeat: null, setBpm: v => { targetBpm = v; } };
  return api;
})();