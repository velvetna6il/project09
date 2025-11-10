const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById("startBtn");
const roundText = document.getElementById("roundNum");
const scoreText = document.getElementById("score");
const shootSound = document.getElementById("shootSound");
const glassSound = document.getElementById("glassSound");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let bottles = [];
let score = 0;
let round = 1;
let playing = false;

class Bottle {
  constructor(x, y, size, speed) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.speed = speed;
    this.hit = false;
  }

  draw() {
    if (!this.hit) {
      const grad = ctx.createLinearGradient(this.x, this.y, this.x + this.size, this.y + this.size);
      grad.addColorStop(0, "#7bdff2");
      grad.addColorStop(1, "#b2f7ef");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(this.x, this.y, this.size / 2.5, this.size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.closePath();

      // Shine
      ctx.beginPath();
      ctx.arc(this.x - this.size / 6, this.y - this.size / 3, this.size / 6, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.fill();
      ctx.closePath();
    }
  }

  update() {
    this.y -= this.speed;
    if (this.y + this.size < 0) {
      this.reset();
    }
  }

  reset() {
    this.y = canvas.height + Math.random() * 100;
    this.x = Math.random() * (canvas.width - 50) + 25;
    this.hit = false;
  }
}

function spawnBottles() {
  bottles = [];
  const num = 3 + round; // more bottles each round
  for (let i = 0; i < num; i++) {
    const size = 50 + Math.random() * 30;
    const x = Math.random() * (canvas.width - size * 2) + size;
    const y = Math.random() * (canvas.height / 2) + canvas.height / 2;
    const speed = 0.2 + Math.random() * 0.5;
    bottles.push(new Bottle(x, y, size, speed));
  }
}

function playShootSound() {
  shootSound.currentTime = 0;
  shootSound.play();
}

function playGlassSound() {
  glassSound.currentTime = 0;
  glassSound.play();
}

canvas.addEventListener("click", (e) => {
  if (!playing) return;
  playShootSound();
  const mx = e.clientX;
  const my = e.clientY;
  bottles.forEach(b => {
    const dx = b.x - mx;
    const dy = b.y - my;
    if (Math.sqrt(dx * dx + dy * dy) < b.size) {
      b.hit = true;
      playGlassSound();
      score += 10;
      scoreText.textContent = score;
    }
  });
});

function nextRound() {
  round++;
  roundText.textContent = round;
  spawnBottles();
}

function drawBackground() {
  const gradient = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 100, canvas.width / 2, canvas.height / 2, canvas.width / 1.2);
  gradient.addColorStop(0, "#0b132b");
  gradient.addColorStop(1, "#010409");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function animate() {
  if (!playing) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground();

  bottles.forEach(b => {
    b.update();
    b.draw();
  });

  // check if all bottles hit
  if (bottles.every(b => b.hit)) {
    setTimeout(() => nextRound(), 1000);
  }

  requestAnimationFrame(animate);
}

startBtn.addEventListener("click", () => {
  playing = true;
  startBtn.style.display = "none";
  score = 0;
  round = 1;
  scoreText.textContent = score;
  roundText.textContent = round;
  spawnBottles();
  animate();
});

window.addEventListener("resize", () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});
