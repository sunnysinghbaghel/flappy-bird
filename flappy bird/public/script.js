// Canvas setup
let canvas = document.getElementById("gameCanvas");
let ctx = canvas.getContext("2d");

// Fullscreen
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// Sounds (LOCAL FILES)
let jumpSound = new Audio("tone1.mp3");
let scoreSound = new Audio("tone2.mp3");
let gameOverSound = new Audio("tone3.mp3");

// Bird
let bird = {
  x: 800,
  y: 800,
  size: 50,
  gravity: 1.5,
  lift: -3,
  velocity: 0
};

// Game states
let isFlying = false;
let isPressing = false;
let gameOverState = false;

// Pipes
let pipes = [];
let speed = 50;

// Score
let score = 0;
let highScore = localStorage.getItem("highScore") || 0;

// Create pipe
function createPipe() {
  if (gameOverState) return;

  let gap = 550;
  let top = Math.random() * (canvas.height - gap - 100);

  pipes.push({
    x: canvas.width,
    width: 160,
    top: top,
    gap: gap,
    passed: false
  });
}

// ===== CONTROLS =====

// PC
document.addEventListener("keydown", e => {
  if (e.code === "Space" && !isPressing) {
    isFlying = true;
    isPressing = true;

    jumpSound.currentTime = 0;
    jumpSound.play();
  }
});

document.addEventListener("keyup", e => {
  if (e.code === "Space") {
    isFlying = false;
    isPressing = false;
  }
});

// Mobile
canvas.addEventListener("touchstart", () => {
  if (gameOverState) {
    restartGame();
    return;
  }

  if (!isPressing) {
    isFlying = true;
    isPressing = true;

    jumpSound.currentTime = 0;
    jumpSound.play();
  }
});

canvas.addEventListener("touchend", () => {
  isFlying = false;
  isPressing = false;
});

// Click restart
canvas.addEventListener("click", () => {
  if (gameOverState) restartGame();
});

// ===== GAME LOOP =====
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Bird physics
  if (!gameOverState) {
    if (isFlying) bird.velocity += bird.lift;

    bird.velocity += bird.gravity;
    bird.velocity *= 0.9;
    bird.y += bird.velocity;
  }

  // Draw bird
  ctx.fillStyle = "yellow";
  ctx.beginPath();
  ctx.arc(bird.x, bird.y, bird.size, 0, Math.PI * 2);
  ctx.fill();

  // Pipes
  pipes.forEach(pipe => {
    if (!gameOverState) pipe.x -= speed;

    ctx.fillStyle = "green";

    ctx.fillRect(pipe.x, 0, pipe.width, pipe.top);
    ctx.fillRect(pipe.x, pipe.top + pipe.gap, pipe.width, canvas.height);

    // Score
    if (!pipe.passed && pipe.x + pipe.width < bird.x) {
      pipe.passed = true;
      score++;

      scoreSound.currentTime = 0;
      scoreSound.play();
    }

    // Collision
    if (
      bird.x + bird.size > pipe.x &&
      bird.x - bird.size < pipe.x + pipe.width &&
      (bird.y - bird.size < pipe.top ||
       bird.y + bird.size > pipe.top + pipe.gap)
    ) {
      gameOver();
    }
  });

  // Difficulty
  speed = 3 + score * 0.25;

  // Boundary
  if (bird.y > canvas.height || bird.y < 0) {
    gameOver();
  }

  // UI
  ctx.fillStyle = "white";
  ctx.font = "100px Arial";
  ctx.fillText("Score: " + score, 20, 50);
  ctx.fillText("High: " + highScore, 20, 90);

  // Game Over screen
  if (gameOverState) {
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "white";
    ctx.font = "100px Arial";
    ctx.fillText("GAME OVER", canvas.width/2 - 160, canvas.height/2 - 20);

    ctx.font = "100px Arial";
    ctx.fillText("Tap / Click to Restart", canvas.width/2 - 160, canvas.height/2 + 40);

    return;
  }

  requestAnimationFrame(draw);
}

// ===== GAME OVER =====
function gameOver() {
  if (!gameOverState) {
    gameOverState = true;

    gameOverSound.currentTime = 0;
    gameOverSound.play();

    if (score > highScore) {
      localStorage.setItem("highScore", score);
    }
  }
}

// ===== RESTART =====
function restartGame() {
  bird.y = 200;
  bird.velocity = 0;
  pipes = [];
  score = 0;
  speed = 3;
  gameOverState = false;
}

// Start
setInterval(createPipe, 4000);
draw();


 