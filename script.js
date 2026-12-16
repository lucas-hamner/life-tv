const channels = [
  { age: "0.0",  image: null,                 bpm: 0   },
  { age: "10.2", image: "images/ch-10-2.png", bpm: 170 },
  { age: "18.0", image: "images/ch-18-0.png", bpm: 140 },
  { age: "28.5", image: "images/ch-28-5.png", bpm: 120 },
  { age: "40.0", image: "images/ch-40-0.png", bpm: 90  },
  { age: "55.3", image: "images/ch-55-3.png", bpm: 78  },
  { age: "68.1", image: "images/ch-68-1.png", bpm: 65  },
  { age: "84.1", image: "images/ch-84-1.png", bpm: 45  },
  { age: "END",  image: null, end: true,      bpm: 0   },
];

const $ = id => document.getElementById(id);
const screen = $("screen"), staticCanvas = $("static"), picture = $("picture");
const endcard = $("endcard"), osd = $("osd"), vol = $("vol");
const ctx = staticCanvas.getContext("2d");

let isOn = false, current = 0, busy = false, staticTimer = null;
let audioCtx = null, noiseGain = null, volume = 0.5, volTimer = null;

/* static noise */
function initAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const buf = audioCtx.createBuffer(1, audioCtx.sampleRate * 2, audioCtx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = audioCtx.createBufferSource();
  src.buffer = buf; src.loop = true;
  noiseGain = audioCtx.createGain(); noiseGain.gain.value = 0;
  src.connect(noiseGain).connect(audioCtx.destination);
  src.start();
}
function updateNoise() {
  if (!noiseGain) return;
  const level = (isOn && staticTimer) ? volume * 0.15 : 0;
  noiseGain.gain.setTargetAtTime(level, audioCtx.currentTime, 0.03);
}

function playBeat() {
  if (!isOn || !audioCtx || volume === 0) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.value = 880;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(volume * 0.12, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  osc.connect(g).connect(audioCtx.destination);
  osc.start(t); osc.stop(t + 0.13);
}
heart.onBeat = playBeat;

/* tv static */
function drawStatic() {
  const { width: w, height: h } = staticCanvas;
  const img = ctx.createImageData(w, h);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}
function startStatic() {
  staticCanvas.hidden = false;
  if (!staticTimer) { drawStatic(); staticTimer = setInterval(drawStatic, 70); }
  updateNoise();
}
function stopStatic() {
  clearInterval(staticTimer); staticTimer = null;
  staticCanvas.hidden = true;
  updateNoise();
}

/* channels */
picture.addEventListener("error", () => { picture.hidden = true; });

function showChannel(i) {
  const ch = channels[i];
  endcard.hidden = !ch.end;
  picture.hidden = !ch.image;
  if (ch.image) { picture.src = ch.image; picture.alt = "Age " + ch.age; }
  osd.textContent = ch.age;
  if (ch.image || ch.end) stopStatic(); else startStatic();
}

function changeChannel(dir) {
  if (!isOn || busy) return;
  const next = current + dir;
  if (next < 0 || next >= channels.length) return;
  busy = true;
  current = next;
  heart.setBpm(channels[current].bpm);
  picture.hidden = true; endcard.hidden = true; osd.textContent = "";
  startStatic();
  setTimeout(() => { showChannel(current); busy = false; }, 300);
}

function togglePower() {
  isOn = !isOn;
  initAudio();
  if (audioCtx.state === "suspended") audioCtx.resume();
  screen.classList.toggle("on", isOn);
  if (isOn) {
    current = 0; showChannel(0); heart.setBpm(channels[0].bpm);
  } else {
    stopStatic(); picture.hidden = true; endcard.hidden = true;
    osd.textContent = ""; heart.setBpm(0);
  }
  updateNoise();
}

/* volume */
function changeVolume(d) {
  if (!isOn) return;
  volume = Math.min(1, Math.max(0, Math.round((volume + d) * 10) / 10));
  const n = Math.round(volume * 10);
  vol.textContent = "VOL " + "▮".repeat(n) + "▯".repeat(10 - n);
  vol.hidden = false;
  clearTimeout(volTimer);
  volTimer = setTimeout(() => { vol.hidden = true; }, 1200);
  updateNoise();
}

/* controls */
$("btn-power").addEventListener("click", togglePower);
$("btn-next").addEventListener("click", () => changeChannel(1));
$("btn-prev").addEventListener("click", () => changeChannel(-1));
$("btn-vup").addEventListener("click", () => changeVolume(0.1));
$("btn-vdown").addEventListener("click", () => changeVolume(-0.1));
document.addEventListener("keydown", e => {
  if (e.key === "ArrowRight") changeChannel(1);
  if (e.key === "ArrowLeft")  changeChannel(-1);
  if (e.key === "ArrowUp")    changeVolume(0.1);
  if (e.key === "ArrowDown")  changeVolume(-0.1);
});