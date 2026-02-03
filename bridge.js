const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const dropSound = document.getElementById("dropSound");

dropSound.volume = 0.92;

window.addEventListener("click", () => {
  dropSound.play().then(() => {
    dropSound.pause();
    dropSound.currentTime = 0;
  });
}, { once: true });

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

const maskCanvas = document.createElement("canvas");
const maskCtx = maskCanvas.getContext("2d");
const maskImg = new Image();
maskImg.src = "bridge-mask.png";

let maskData = null;
let maskReady = false;

maskImg.onload = () => {
  maskCanvas.width = canvas.width;
  maskCanvas.height = canvas.height;

  const scale = canvas.width / maskImg.width;
  const imgH = maskImg.height * scale;
  const offsetY = canvas.height - imgH;

  maskCtx.clearRect(0, 0, canvas.width, canvas.height);
  maskCtx.drawImage(maskImg, 0, offsetY, canvas.width, imgH);

  maskData = maskCtx.getImageData(
    0, 0, canvas.width, canvas.height
  ).data;

  maskReady = true;
};

function isBridge(x, y) {
  if (!maskReady) return false;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  if (ix < 0 || iy < 0 || ix >= canvas.width || iy >= canvas.height) return false;
  const idx = (iy * canvas.width + ix) * 4;
  return maskData[idx] < 50;
}

function getBridgeSpan(y) {
  if (!maskReady) return null;
  let left = null;
  let right = null;

  for (let x = 0; x < canvas.width; x++) {
    if (isBridge(x, y)) {
      left = x;
      break;
    }
  }
  for (let x = canvas.width - 1; x >= 0; x--) {
    if (isBridge(x, y)) {
      right = x;
      break;
    }
  }
  if (left === null || right === null) return null;
  return { left, right };
}

function getBridgeBottomY() {
  if (!maskReady) return null;
  for (let y = canvas.height - 1; y >= 0; y--) {
    for (let x = 0; x < canvas.width; x++) {
      if (isBridge(x, y)) return y;
    }
  }
  return null;
}

function getBottomBridgeSpan() {
  const y = getBridgeBottomY();
  if (y === null) return null;
  return getBridgeSpan(y);
}

const settled = new Set();
const key = (x, y) => `${Math.floor(x)}:${Math.floor(y)}`;

function markSettled(x, y) {
  settled.add(key(x, y));
}
function isOccupied(x, y) {
  return settled.has(key(x, y));
}

class Letter {
  constructor(char, x, y, stuck = false) {
    this.char = char;

    if (x !== undefined) {
      this.x = x;
    } else {
      const span = getBottomBridgeSpan();
      this.x = span
        ? span.left + Math.random() * (span.right - span.left)
        : canvas.width / 2 + (Math.random() - 0.5) * 300;
    }

    this.y = y ?? 0;

    this.vy = Math.random() * 1.2 + 1.6;
    this.vx = (Math.random() - 0.5) * 0.15;

    this.stuck = stuck;
    this.rotation = (Math.random() - 0.5) * 0.4;

    if (stuck) markSettled(this.x, this.y);
  }

  landSound() {
    if (Math.random() < 0.25) {   
      dropSound.currentTime = 0;
      dropSound.playbackRate = 0.8 + Math.random() * 0.4;
      dropSound.play().catch(() => {});
    }
  }

  update() {
    if (this.stuck) return;

    this.y += this.vy;
    this.x += this.vx;

    const belowY = this.y + 1;
    const groundY = canvas.height - 20;

    if (belowY >= groundY) {
      this.y = groundY;
      this.stuck = true;
      markSettled(this.x, this.y);
      this.landSound();          // 🔊
      return;
    }

    if (isOccupied(this.x, belowY)) {
      this.stuck = true;
      markSettled(this.x, this.y);
      this.landSound();          // 🔊
      return;
    }

    if (!isBridge(this.x, this.y) && isBridge(this.x, belowY)) {
      this.stuck = true;
      markSettled(this.x, this.y);
      this.landSound();          // 🔊
    }
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.font = "18px serif";
    ctx.fillStyle = "#111";
    ctx.textAlign = "center";
    ctx.fillText(this.char, 0, 0);
    ctx.restore();
  }

  serialize() {
    return { char: this.char, x: this.x, y: this.y };
  }
}

const STORAGE_KEY = "life-bridge-letters";
let letters = [];

const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
saved.forEach(l => {
  letters.push(new Letter(l.char, l.x, l.y, true));
});

function saveLetters() {
  const data = letters.filter(l => l.stuck).map(l => l.serialize());
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
setInterval(saveLetters, 2000);

function dropName(name) {
  if (!maskReady) return;

  for (let i = 0; i < name.length; i++) {
    setTimeout(() => {
      letters.push(new Letter(name[i]));
    }, i * 120);
  }
}

const input = document.getElementById("nameInput");
input.addEventListener("keydown", e => {
  if (e.key === "Enter") {
    if (!maskReady) return;
    const v = input.value.trim();
    if (!v) return;
    dropName(v);
    input.value = "";
    input.blur();
  }
});

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  letters.forEach(l => {
    l.update();
    l.draw();
  });
  requestAnimationFrame(animate);
}
animate();
