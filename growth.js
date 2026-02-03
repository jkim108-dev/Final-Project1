const stack = document.getElementById("stack");
const currentLine = document.getElementById("currentLine");

let currentText = createCurrentText();
let lastDropped = "";
let isDropping = false;

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

if (!SR) {
  currentLine.textContent = "Speech recognition is not supported.";
} else {
  const rec = new SR();
  rec.lang = "en-US";
  rec.continuous = true;
  rec.interimResults = true;

  rec.onresult = e => {
    let interim = "";
    let finalText = "";

    for (let i = e.resultIndex; i < e.results.length; i++) {
      const t = e.results[i][0].transcript;
      e.results[i].isFinal ? (finalText += t) : (interim += t);
    }

    if (!isDropping) {
      currentText.textContent = interim || finalText;
    }

    if (finalText && finalText !== lastDropped && !isDropping) {
      lastDropped = finalText;
      dropCurrentText();
    }
  };

  rec.onerror = () => {
    rec.stop();
    setTimeout(() => rec.start(), 300);
  };
  rec.onend = () => rec.start();
  rec.start();
}

function createCurrentText() {
  currentLine.innerHTML = "";
  const span = document.createElement("span");
  span.id = "currentText";
  currentLine.appendChild(span);
  return span;
}

function dropCurrentText() {
  if (!currentText.textContent.trim()) return;

  isDropping = true;

  const el = currentText;
  const rect = el.getBoundingClientRect();

  el.style.position = "fixed";
  el.style.left = rect.left + "px";
  el.style.top = rect.top + "px";
  el.style.width = rect.width + "px";
  el.style.opacity = "0.9";
  el.style.transform = "translateY(0) scaleY(1)";
  el.style.pointerEvents = "none";

  document.body.appendChild(el);

  el.getBoundingClientRect();

  el.style.transition =
    "transform 1s cubic-bezier(.22,.61,.36,1), opacity 1s ease";
  el.style.transform =
    "translateY(70vh) scaleY(0.9)";
  el.style.opacity = "0.5";

  setTimeout(() => {

    stack.prepend(el);

    el.style.position = "relative";
    el.style.left = "";
    el.style.top = "";
    el.style.width = "";
    el.style.transition = "";
    el.style.pointerEvents = "";

    el.className = "line";

    applyDepth();

    currentText = createCurrentText();
    isDropping = false;
  }, 1000);
}

function applyDepth() {
  const lines = [...stack.querySelectorAll(".line")];
  const total = lines.length;

  lines.forEach((line, i) => {

    const depth = (total - i - 1) * 0.08;

    line.style.opacity = Math.max(0.15, 0.6 - depth);
    line.style.transform = `scaleY(${1 - depth * 0.15})`;
  });
}
