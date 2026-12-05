const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const levelText = document.getElementById("level");
const scoreText = document.getElementById("score");
const timerText = document.getElementById("timer");
const message = document.getElementById("message");

let level = 1;
let score = 0;
let timeLeft = 60;
let gameOver = false;
let gameWon = false;
let levelChanging = false;
let lastTime = 0;

const player = { x: 60, y: 60, size: 22, speed: 4 };
let keys = {};
let points = [];
let animals = [];
let obstacles = [];

function setupLevel() {
  player.x = 60;
  player.y = 60;

  points = [
    { x: 160, y: 390, done: false },
    { x: 700, y: 90, done: false }
  ];

  animals = [
    { x: 250, y: 220, dx: 1.5, dy: 0.9 },
    { x: 620, y: 340, dx: -1, dy: 0.8 }
  ];

  obstacles = level === 2
    ? [{ x: 380, y: 200, w: 65, h: 65, dx: 2 }]
    : [];

  levelText.textContent = level;
  scoreText.textContent = score;
  timerText.textContent = level === 1 ? "No limit" : timeLeft + "s";

  message.textContent = level === 1
    ? "Level 1: Reach both observation points!"
    : "Level 2: Hurry! You have 60 seconds!";
}

document.addEventListener("keydown", function(e) {
keys[e.key.startsWith("Arrow") ? e.key : e.key.toLowerCase()] = true;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
  }
});

document.addEventListener("keyup", function(e) {
  keys[e.key.startsWith("Arrow") ? e.key : e.key.toLowerCase()] = false;
});

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function update(dt) {
  if (gameOver || levelChanging) return;

  if (level === 2) {
    timeLeft -= dt;
    timerText.textContent = Math.max(0, Math.ceil(timeLeft)) + "s";
    if (timeLeft <= 10 && timeLeft > 0) {
  message.textContent = "Hurry! Only " + Math.ceil(timeLeft) + " seconds left!";
}

    if (timeLeft <= 0) {
      endGame(false);
      return;
    }
  }

  const moveAmount = player.speed * dt * 60;

if (keys.ArrowUp || keys.w) player.y -= moveAmount;
if (keys.ArrowDown || keys.s) player.y += moveAmount;
if (keys.ArrowLeft || keys.a) player.x -= moveAmount;
if (keys.ArrowRight || keys.d) player.x += moveAmount;

player.x = Math.max(player.size / 2, Math.min(canvas.width - player.size / 2, player.x));
  player.y = Math.max(player.size / 2, Math.min(canvas.height - player.size / 2, player.y));
  animals.forEach(animal => {
animal.x += animal.dx * dt * 60;
animal.y += animal.dy * dt * 60;
    if (animal.x < 20 || animal.x > canvas.width - 20) animal.dx *= -1;
    if (animal.y < 20 || animal.y > canvas.height - 20) animal.dy *= -1;
    animal.x = Math.max(20, Math.min(canvas.width - 20, animal.x));
animal.y = Math.max(20, Math.min(canvas.height - 20, animal.y));

    if (distance(player, animal) < 35) {
      endGame(false);
    }
  });

  obstacles.forEach(o => {
    o.x += o.dx;

    if (o.x < 100 || o.x + o.w > canvas.width - 20) {
      o.dx *= -1;
    }

    if (
      player.x > o.x - 12 &&
      player.x < o.x + o.w + 12 &&
      player.y > o.y - 12 &&
      player.y < o.y + o.h + 12
    ) {
      player.x -= o.dx;
    }
  });

  points.forEach(point => {
    if (!point.done && distance(player, point) < 25) {
      point.done = true;
      score += 100;
      scoreText.textContent = score;
      const remaining = points.filter(p => !p.done).length;
message.textContent = "Great shot! +100 points | " + remaining + " spots left";
      
    }
  });

  if (points.every(p => p.done)) {
    if (level === 1) {
      levelChanging = true;
      message.textContent = "LEVEL 1 COMPLETE! Starting Level 2...";

      setTimeout(() => {
        level = 2;
        timeLeft = 60;
        levelChanging = false;
        setupLevel();
      }, 1500);
    } else {
      endGame(true);
    }
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#a8e6a3";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Trees
  for (let x = 30; x < canvas.width; x += 110) {
    ctx.fillStyle = "#70452b";
    ctx.fillRect(x, 15, 10, 25);
    ctx.fillStyle = "#287a3c";
    ctx.beginPath();
    ctx.arc(x + 5, 15, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // Observation points
  points.forEach(p => {
    ctx.fillStyle = p.done ? "#16a34a" : "#ffca28";
    ctx.beginPath();
    ctx.arc(p.x, p.y, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e65b38";
    ctx.beginPath();
    ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Moving obstacles
  obstacles.forEach(o => {
    ctx.fillStyle = "#795548";
    ctx.fillRect(o.x, o.y, o.w, o.h);
  });

  // Animals
  animals.forEach(a => {
    ctx.font = "25px Arial";
    ctx.fillText("🦌", a.x - 12, a.y + 10);
  });

  // Player
  ctx.font = "27px Arial";
  ctx.fillText("📸", player.x - 13, player.y + 10);
}

function endGame(won) {
  gameOver = true;
  gameWon = won;

  message.textContent = won
    ? "🏆 Congratulations! You completed both levels! Final Score: " + score
    : "GAME OVER! Try again!";
  
  draw();

  ctx.fillStyle = "rgba(0,0,0,0.65)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "white";
  ctx.font = "bold 38px Arial";
  ctx.textAlign = "center";
  ctx.fillText(won ? "YOU WIN!" : "GAME OVER", canvas.width / 2, canvas.height / 2);
  ctx.textAlign = "start";
}

function gameLoop(timestamp) {
  const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.05) : 0;
  lastTime = timestamp;

  update(dt);
  draw();

  if (!gameOver) {
    requestAnimationFrame(gameLoop);
  }
}

function restartGame() {
  level = 1;
  score = 0;
  timeLeft = 60;
  gameOver = false;
  gameWon = false;
  levelChanging = false;
  lastTime = 0;

  setupLevel();
  requestAnimationFrame(gameLoop);
}

setupLevel();
requestAnimationFrame(gameLoop);
console.log("📸 Nature Photographer game started!");