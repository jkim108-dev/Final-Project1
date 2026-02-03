const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let mouseX = null;
let mouseY = null;

window.addEventListener("mousemove", e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

const letters = [];

const seedWords = [
  "innocence", "memory", "people", "time", "self",
  "noise", "chance", "fear", "growth", "pressure",
  "others", "weight", "trace", "space", "dream",
  "change", "loss", "hope", "desire", "truth"
];

const density = 5;

for (let i = 0; i < density; i++) {
  seedWords.forEach(word => {
    for (let char of word) {
      letters.push({
        char: char,

        x: Math.random() * canvas.width,
        y: canvas.height - Math.random() * 150,

        rot: (Math.random() - 0.5) * 1.4,
        size: 14 + Math.random() * 16,    
        alpha: 0.25 + Math.random() * 0.6, 

        vx: 0,
        vy: 0
      });
    }
  });
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  letters.forEach(l => {

    if (mouseX !== null) {
      const dx = l.x - mouseX;
      const dy = l.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const radius = 50;

      if (dist > 0 && dist < radius) {
        const force = (radius - dist) / radius;
        l.vx += (dx / dist) * force * 0.5;
        l.vy += (dy / dist) * force * 0.5;
      }
    }

    l.vx *= 0.9;
    l.vy *= 0.9;
    l.x += l.vx;
    l.y += l.vy;

    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.rot);
    ctx.font = `${l.size}px cormorant garamond`;
    ctx.globalAlpha = l.alpha;
    ctx.fillStyle = "black";
    ctx.fillText(l.char, 0, 0);
    ctx.restore();
  });

  requestAnimationFrame(draw);
}

draw();

const aboutBtn = document.getElementById("aboutBtn");
const overlay = document.getElementById("aboutOverlay");

aboutBtn.addEventListener("click", () => {
  overlay.classList.remove("hidden");
});

overlay.addEventListener("click", () => {
  overlay.classList.add("hidden");
});

window.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    overlay.classList.add("hidden");
  }
});

