const channels = [
  { age: "0.0",  image: null },
  { age: "10.2", image: "images/ch-10-2.png" },
  { age: "28.5", image: "images/ch-28-5.png" },
  { age: "40.0", image: "images/ch-40-0.png" },
  { age: "68.1", image: "images/ch-68-1.png" },
  { age: "84.1", image: "images/ch-84-1.png" },
  { age: "END",  image: null, end: true },
];

const $ = id => document.getElementById(id);
const screen = $("screen"), staticCanvas = $("static"), picture = $("picture");
const endcard = $("endcard"), osd = $("osd");
const ctx = staticCanvas.getContext("2d");

let isOn = false, current = 0, busy = false, staticTimer = null;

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
  if (staticTimer) return;
  drawStatic();
  staticTimer = setInterval(drawStatic, 70);
}
function stopStatic() {
  clearInterval(staticTimer);
  staticTimer = null;
  staticCanvas.hidden = true;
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
  picture.hidden = true; endcard.hidden = true; osd.textContent = "";
  startStatic();
  setTimeout(() => { showChannel(current); busy = false; }, 300);
}

function togglePower() {
  isOn = !isOn;
  screen.classList.toggle("on", isOn);
  if (isOn) { current = 0; showChannel(0); }
  else { stopStatic(); picture.hidden = true; endcard.hidden = true; osd.textContent = ""; }
}

$("btn-power").addEventListener("click", togglePower);
$("btn-next").addEventListener("click", () => changeChannel(1));
$("btn-prev").addEventListener("click", () => changeChannel(-1));
document.addEventListener("keydown", e => {
  if (e.key === "ArrowRight") changeChannel(1);
  if (e.key === "ArrowLeft")  changeChannel(-1);
});