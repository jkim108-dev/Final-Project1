const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

let mouseX = 0;
let mouseY = 0;
let mouseDown = false;

window.addEventListener("mousemove", e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});
window.addEventListener("mousedown", () => mouseDown = true);
window.addEventListener("mouseup", () => mouseDown = false);

const BOX_W = 420;
const BOX_H = 200;
const GAP = 60;

let transitioning = false;    
let transitionAlpha = 1;     
let showFinalChoice = false;  
let finalAlpha = 0;            
let commitClicked = false;

const dist = (x1,y1,x2,y2) => Math.hypot(x1-x2, y1-y2);

const control = {
  text: "control",
  x: 0,
  y: 0,
  vy: 0,
  falling: false
};

const freedom = {
  text: "freedom",
  x: 0,
  y: 0
};

const accept = { text:"accept", x:0, y:0 };
const resist = {
  text:"resist",
  x:0, y:0,
  vx:0, vy:0,
  alpha:1
};

let accepted = false;
let resolved = false;
const predictable = { scale:1 };

function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.font = "26px serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if(showFinalChoice){

    if(commitClicked){
      finalAlpha -= 0.02;
      if(finalAlpha <= 0){
        window.location.href = "bridge.html";
        return;
      }
    } else {
      finalAlpha += 0.02;
      finalAlpha = Math.min(1, finalAlpha);
    }

    ctx.globalAlpha = finalAlpha;

    const cx = canvas.width/2;
    const cy = canvas.height/2;

    ctx.strokeRect(cx-220, cy-90, 440, 180);
    ctx.fillText("commit", cx-90, cy);
    ctx.fillText("withdraw", cx+90, cy);

    if(mouseDown){
      if(dist(cx-90,cy,mouseX,mouseY) < 40){
        commitClicked = true;
      }
      if(dist(cx+90,cy,mouseX,mouseY) < 40){
        window.location.href = "withdraw.html";
      }
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
    return;
  }

  if(transitioning){
    transitionAlpha -= 0.02;
    if(transitionAlpha <= 0){
      transitionAlpha = 0;
      showFinalChoice = true;
    }
  }

  ctx.globalAlpha = transitionAlpha;

  const startX = canvas.width/2 - BOX_W - GAP/2;
  const startY = canvas.height/2 - BOX_H - GAP/2;

  const bx1 = startX;
  const by1 = startY;

  ctx.strokeRect(bx1,by1,BOX_W,BOX_H);

  if(control.x === 0){
    control.x = bx1 + 140;
    control.y = by1 + BOX_H/2;
    freedom.x = bx1 + BOX_W - 140;
    freedom.y = by1 + BOX_H/2;
  }

  if(mouseDown && dist(freedom.x,freedom.y,mouseX,mouseY) < 25 && !control.falling){
    control.falling = true;
    control.vy = 2;
  }

  if(control.falling){
    control.vy += 0.8;
    control.y += control.vy;
    if(control.y > canvas.height - 30){
      control.y = canvas.height - 30;
      control.falling = false;
    }
  }

  ctx.fillText(control.text, control.x, control.y);
  ctx.fillText(freedom.text, freedom.x, freedom.y);

  const bx2 = startX + BOX_W + GAP;
  const by2 = startY;

  if(!resolved) ctx.strokeRect(bx2,by2,BOX_W,BOX_H);

  if(accept.x === 0){
    accept.x = bx2 + 140;
    accept.y = by2 + BOX_H/2;
    resist.x = bx2 + BOX_W - 140;
    resist.y = by2 + BOX_H/2;
  }

  const dA = dist(accept.x,accept.y,mouseX,mouseY);
  const dR = dist(resist.x,resist.y,mouseX,mouseY);

  if(dA < 120 && !accepted){
    resist.alpha -= 0.01;
  }

  if(mouseDown && dA < 25){
    accepted = true;
  }

  if(accepted){
    resist.alpha -= 0.02;
  }

  resist.alpha = Math.max(0, resist.alpha);

  if(!accepted && dR < 200){
    resist.vx += (Math.random()-0.5) * 9;
    resist.vy += (Math.random()-0.5) * 9;
  }

  resist.vx *= 0.95;
  resist.vy *= 0.95;
  resist.x += resist.vx;
  resist.y += resist.vy;

  if(!resolved){
    ctx.fillText("accept", accept.x, accept.y);
  }

  ctx.globalAlpha = resist.alpha;
  ctx.fillText(resist.text, resist.x, resist.y);
  ctx.globalAlpha = 1;

  if(mouseDown && dR < 25 && !accepted){
    resolved = true;
    resist.text = "responsibility";
    resist.alpha = 1;
  }

  const bx3 = startX;
  const by3 = startY + BOX_H + GAP;

  ctx.strokeRect(bx3,by3,BOX_W*2 + GAP, BOX_H);

  const px = canvas.width/2 - 120;
  const ux = canvas.width/2 + 120;
  const py = by3 + BOX_H/2;

  const dP = dist(px,py,mouseX,mouseY);
  const dU = dist(ux,py,mouseX,mouseY);

  predictable.scale += dP < 120 ? 0.02 : -0.02;
  predictable.scale = Math.max(1, Math.min(1.3, predictable.scale));

  ctx.save();
  ctx.translate(px,py);
  ctx.scale(predictable.scale, predictable.scale);
  ctx.fillText("predictable", 0, 0);
  ctx.restore();

  ctx.fillText("unpredictable", ux, py);

  if(mouseDown && dU < 40){
    transitioning = true;
  }

  ctx.globalAlpha = 1;
  requestAnimationFrame(draw);
}

draw();

