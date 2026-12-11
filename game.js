const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// State Game
let gameState = 'START'; // START, PLAYING, QUESTION, END
let difficulty = 'easy';
let score = 0;
let coins = 0;
let lives = 3;
let answeredCount = 0;
let correctCount = 0;
const totalQuestions = 5;

let questionTimer = null;
let timeLeft = 25;
let currentBlock = null;

// Input Keyboard & Touch
const keys = { left: false, right: false, up: false };

window.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
  if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
    keys.up = true;
    if (gameState === 'PLAYING') e.preventDefault();
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
  if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') keys.up = false;
});

// Touch Controls
const bindTouch = (id, key) => {
  const el = document.getElementById(id);
  el.addEventListener('touchstart', (e) => { e.preventDefault(); keys[key] = true; });
  el.addEventListener('touchend', (e) => { e.preventDefault(); keys[key] = false; });
};
bindTouch('touch-left', 'left');
bindTouch('touch-right', 'right');
bindTouch('touch-jump', 'up');

// Sound Toggle
document.getElementById('btn-sound').addEventListener('click', (e) => {
  sfx.enabled = !sfx.enabled;
  e.target.textContent = sfx.enabled ? '🔊' : '🔇';
});

// Difficulty Selection
document.querySelectorAll('.diff-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    difficulty = btn.dataset.diff;
  });
});

// Player Object
const player = {
  x: 70,
  y: 380,
  w: 36,
  h: 48,
  vx: 0,
  vy: 0,
  speed: 4.5,
  jumpForce: -13.5,
  grounded: false,
  facing: 1
};

const gravity = 0.62;
const groundY = 465;

// Platforms, Question Blocks, Coins & Flag
let platforms = [];
let qBlocks = [];
let floatingCoins = [];
let enemies = [];
let particles = [];
const flagpole = { x: 890, y: 185, h: 280 };

function initLevel() {
  player.x = 60;
  player.y = 380;
  player.vx = 0;
  player.vy = 0;
  player.grounded = false;

  answeredCount = 0;
  correctCount = 0;

  platforms = [
    { x: 0, y: groundY, w: 960, h: 75 },
    { x: 180, y: 355, w: 120, h: 24 },
    { x: 380, y: 285, w: 150, h: 24 },
    { x: 610, y: 345, w: 130, h: 24 }
  ];

  // 5 Blok Tanda Tanya (?)
  qBlocks = [
    { x: 140, y: 330, w: 42, h: 42, used: false, bumpY: 0 },
    { x: 240, y: 225, w: 42, h: 42, used: false, bumpY: 0 },
    { x: 435, y: 165, w: 42, h: 42, used: false, bumpY: 0 },
    { x: 560, y: 325, w: 42, h: 42, used: false, bumpY: 0 },
    { x: 740, y: 230, w: 42, h: 42, used: false, bumpY: 0 }
  ];

  floatingCoins = [
    { x: 205, y: 315, collected: false },
    { x: 255, y: 315, collected: false },
    { x: 415, y: 245, collected: false },
    { x: 465, y: 245, collected: false },
    { x: 645, y: 305, collected: false },
    { x: 695, y: 305, collected: false }
  ];

  enemies = [
    { x: 340, y: groundY - 34, w: 34, h: 34, vx: -1.4, minX: 240, maxX: 500, alive: true },
    { x: 680, y: groundY - 34, w: 34, h: 34, vx: -1.6, minX: 550, maxX: 820, alive: true }
  ];

  particles = [];
  updateHUD();
}

function updateHUD() {
  document.getElementById('hud-score').textContent = String(score).padStart(6, '0');
  document.getElementById('hud-coins').textContent = String(coins).padStart(2, '0');
  const lvlMap = { easy: '1-1', medium: '1-2', hard: '1-3' };
  document.getElementById('hud-level').textContent = lvlMap[difficulty];
  document.getElementById('hud-lives').textContent = '❤️'.repeat(Math.max(0, lives));
}

function spawnParticles(x, y, color) {
  for (let i = 0; i < 12; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 1) * 6,
      life: 28,
      color
    });
  }
}

// Start Game
document.getElementById('btn-start').addEventListener('click', () => {
  score = 0;
  coins = 0;
  lives = 3;
  document.getElementById('screen-start').classList.remove('active');
  initLevel();
  gameState = 'PLAYING';
});

document.getElementById('btn-restart').addEventListener('click', () => {
  score = 0;
  coins = 0;
  lives = 3;
  document.getElementById('screen-end').classList.remove('active');
  initLevel();
  gameState = 'PLAYING';
});

document.getElementById('btn-next-level').addEventListener('click', () => {
  if (difficulty === 'easy') difficulty = 'medium';
  else if (difficulty === 'medium') difficulty = 'hard';
  else difficulty = 'easy';
  document.getElementById('screen-end').classList.remove('active');
  initLevel();
  gameState = 'PLAYING';
});

// Trigger Math Question Modal
function openMathQuestion(block) {
  gameState = 'QUESTION';
  currentBlock = block;
  keys.left = false;
  keys.right = false;
  keys.up = false;

  const q = MathGenerator.generate(difficulty);
  document.getElementById('q-progress').textContent = `SOAL ${answeredCount + 1} / ${totalQuestions}`;
  document.getElementById('q-equation').textContent = q.text;
  document.getElementById('q-hint').textContent = q.hint;
  document.getElementById('q-feedback').textContent = '';

  const optionsGrid = document.getElementById('q-options');
  optionsGrid.innerHTML = '';

  q.options.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = opt;
    btn.addEventListener('click', () => handleAnswer(opt, q.answer, btn));
    optionsGrid.appendChild(btn);
  });

  timeLeft = 25;
  document.getElementById('q-timer').textContent = timeLeft;
  document.getElementById('modal-math').classList.add('active');

  clearInterval(questionTimer);
  questionTimer = setInterval(() => {
    timeLeft--;
    document.getElementById('q-timer').textContent = timeLeft;
    if (timeLeft <= 0) {
      clearInterval(questionTimer);
      handleAnswer(null, q.answer, null);
    }
  }, 1000);
}

function handleAnswer(selected, correct, btnEl) {
  clearInterval(questionTimer);
  const allBtns = document.querySelectorAll('.option-btn');
  allBtns.forEach(b => {
    b.disabled = true;
    if (Number(b.textContent) === correct) b.classList.add('correct');
  });

  const feedback = document.getElementById('q-feedback');
  answeredCount++;

  if (selected === correct) {
    sfx.correct();
    correctCount++;
    coins += 5;
    score += 200 + timeLeft * 10;
    feedback.style.color = '#15803d';
    feedback.textContent = `🎉 BENAR! Jawabannya adalah ${correct} (+200 Poin)`;
    spawnParticles(currentBlock.x + 20, currentBlock.y, '#fbd000');
  } else {
    sfx.wrong();
    if (btnEl) btnEl.classList.add('wrong');
    lives--;
    feedback.style.color = '#b91c1c';
    feedback.textContent = selected === null
      ? `⏰ Waktu habis! Jawaban yang benar: ${correct}`
      : `❌ Kurang tepat! Jawaban yang benar: ${correct}`;
  }

  currentBlock.used = true;
  updateHUD();

  setTimeout(() => {
    document.getElementById('modal-math').classList.remove('active');
    if (lives <= 0) {
      endGame(false);
    } else {
      gameState = 'PLAYING';
    }
  }, 1500);
}

function endGame(won) {
  gameState = 'END';
  if (won) sfx.win();
  const title = document.getElementById('end-title');
  const sub = document.getElementById('end-subtitle');
  const nextBtn = document.getElementById('btn-next-level');

  if (won) {
    title.textContent = 'LEVEL SELESAI! 🏆';
    title.style.color = '#43b047';
    sub.textContent = 'Luar biasa! Kamu menguasai perkalian bilangan cacah!';
    nextBtn.style.display = 'inline-block';
  } else {
    title.textContent = 'GAME OVER!';
    title.style.color = '#e52521';
    sub.textContent = 'Jangan menyerah! Ayo berlatih perkalian lagi!';
    nextBtn.style.display = 'none';
  }

  document.getElementById('end-score').textContent = score;
  document.getElementById('end-correct').textContent = `${correctCount} / ${totalQuestions}`;
  const stars = correctCount === 5 ? '⭐⭐⭐' : correctCount >= 3 ? '⭐⭐' : '⭐';
  document.getElementById('end-stars').textContent = won ? stars : '—';
  document.getElementById('screen-end').classList.add('active');
}

// Physics & Update Loop
function update() {
  if (gameState !== 'PLAYING') return;

  // Horizontal Movement
  if (keys.left) {
    player.vx = -player.speed;
    player.facing = -1;
  } else if (keys.right) {
    player.vx = player.speed;
    player.facing = 1;
  } else {
    player.vx *= 0.8;
  }

  // Jump
  if (keys.up && player.grounded) {
    player.vy = player.jumpForce;
    player.grounded = false;
    sfx.jump();
  }

  player.vy += gravity;
  player.x += player.vx;
  player.y += player.vy;

  // Screen bounds
  if (player.x < 0) player.x = 0;
  if (player.x + player.w > canvas.width) player.x = canvas.width - player.w;

  player.grounded = false;

  // Platform Collisions
  platforms.forEach(p => {
    if (
      player.x + player.w > p.x &&
      player.x < p.x + p.w &&
      player.y + player.h >= p.y &&
      player.y + player.h - player.vy <= p.y + 12
    ) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.grounded = true;
    }
  });

  // Question Block Collisions
  qBlocks.forEach(b => {
    if (b.bumpY < 0) b.bumpY += 1.5;

    if (
      player.x + player.w > b.x &&
      player.x < b.x + b.w &&
      player.y + player.h > b.y &&
      player.y < b.y + b.h
    ) {
      // Sundul dari bawah
      if (player.vy < 0 && player.y > b.y + b.h * 0.45) {
        player.y = b.y + b.h;
        player.vy = 2;
        b.bumpY = -10;
        sfx.blockHit();
        if (!b.used) {
          openMathQuestion(b);
        }
      } else if (player.vy > 0 && player.y + player.h - player.vy <= b.y + 10) {
        // Berdiri di atas blok
        player.y = b.y - player.h;
        player.vy = 0;
        player.grounded = true;
      }
    }
  });

  // Collect Floating Coins
  floatingCoins.forEach(c => {
    if (!c.collected) {
      const dx = (player.x + player.w / 2) - c.x;
      const dy = (player.y + player.h / 2) - c.y;
      if (Math.hypot(dx, dy) < 28) {
        c.collected = true;
        coins++;
        score += 50;
        sfx.coin();
        spawnParticles(c.x, c.y, '#fbd000');
        updateHUD();
      }
    }
  });

  // Enemies (Goomba)
  enemies.forEach(en => {
    if (!en.alive) return;
    en.x += en.vx;
    if (en.x <= en.minX || en.x + en.w >= en.maxX) en.vx *= -1;

    if (
      player.x + player.w > en.x &&
      player.x < en.x + en.w &&
      player.y + player.h > en.y &&
      player.y < en.y + en.h
    ) {
      // Injak dari atas
      if (player.vy > 0 && player.y + player.h - player.vy <= en.y + 14) {
        en.alive = false;
        player.vy = -9;
        score += 100;
        sfx.blockHit();
        spawnParticles(en.x + 17, en.y + 17, '#a16207');
        updateHUD();
      } else {
        // Terkena musuh
        sfx.wrong();
        lives--;
        player.x = 60;
        player.y = 350;
        updateHUD();
        if (lives <= 0) endGame(false);
      }
    }
  });

  // Check Goal Flagpole (Setelah semua 5 soal dijawab)
  if (
    answeredCount >= totalQuestions &&
    player.x + player.w >= flagpole.x
  ) {
    score += 500;
    updateHUD();
    endGame(true);
  }

  // Particles
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.25;
    p.life--;
  });
  particles = particles.filter(p => p.life > 0);
}

// Render Graphics
function draw() {
  // Sky
  ctx.fillStyle = '#5c94fc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Decorative Clouds & Hills
  drawClouds();
  drawHills();

  // Platforms
  platforms.forEach((p, idx) => {
    if (idx === 0) {
      // Ground grass + dirt
      ctx.fillStyle = '#43b047';
      ctx.fillRect(p.x, p.y, p.w, 16);
      ctx.fillStyle = '#c84c0c';
      ctx.fillRect(p.x, p.y + 16, p.w, p.h - 16);
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    } else {
      // Brick Platform
      ctx.fillStyle = '#d97706';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    }
  });

  // Goal Flagpole
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(flagpole.x, flagpole.y, 8, flagpole.h);
  ctx.fillStyle = answeredCount >= totalQuestions ? '#43b047' : '#94a3b8';
  ctx.beginPath();
  ctx.moveTo(flagpole.x + 8, flagpole.y + 10);
  ctx.lineTo(flagpole.x + 65, flagpole.y + 32);
  ctx.lineTo(flagpole.x + 8, flagpole.y + 54);
  ctx.fill();

  if (answeredCount < totalQuestions) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Fredoka';
    ctx.fillText(`Sisa ${totalQuestions - answeredCount} blok [?]`, flagpole.x - 55, flagpole.y - 10);
  } else {
    ctx.fillStyle = '#fbd000';
    ctx.font = 'bold 14px Fredoka';
    ctx.fillText('KE BENDERA! 🏁', flagpole.x - 45, flagpole.y - 10);
  }

  // Question Blocks [?]
  qBlocks.forEach(b => {
    const drawY = b.y + b.bumpY;
    ctx.fillStyle = b.used ? '#94a3b8' : '#fbd000';
    ctx.fillRect(b.x, drawY, b.w, b.h);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.strokeRect(b.x, drawY, b.w, b.h);

    ctx.fillStyle = b.used ? '#475569' : '#b45309';
    ctx.font = 'bold 22px "Press Start 2P"';
    ctx.fillText(b.used ? '✓' : '?', b.x + 11, drawY + 31);
  });

  // Floating Coins
  floatingCoins.forEach(c => {
    if (c.collected) return;
    ctx.fillStyle = '#fbd000';
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, 10, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  });

  // Enemies (Goomba)
  enemies.forEach(en => {
    if (!en.alive) return;
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.arc(en.x + en.w / 2, en.y + 16, 17, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(en.x + 4, en.y + 16, en.w - 8, 12);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(en.x + 8, en.y + 24, 18, 10);
    // Eyes
    ctx.fillStyle = '#fff';
    ctx.fillRect(en.x + 9, en.y + 10, 5, 7);
    ctx.fillRect(en.x + 20, en.y + 10, 5, 7);
    ctx.fillStyle = '#000';
    ctx.fillRect(en.x + 11, en.y + 12, 2, 4);
    ctx.fillRect(en.x + 21, en.y + 12, 2, 4);
  });

  // Player (Mario-style character)
  drawPlayer();

  // Particles
  particles.forEach(p => {
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, 6, 6);
  });
}

function drawPlayer() {
  const { x, y, w, h } = player;
  // Hat
  ctx.fillStyle = '#e52521';
  ctx.fillRect(x + 4, y, w - 8, 10);
  // Face
  ctx.fillStyle = '#fed7aa';
  ctx.fillRect(x + 6, y + 10, w - 12, 14);
  // Eye
  ctx.fillStyle = '#000';
  ctx.fillRect(player.facing === 1 ? x + 22 : x + 10, y + 13, 4, 5);
  // Overalls
  ctx.fillStyle = '#049cd8';
  ctx.fillRect(x + 5, y + 24, w - 10, 16);
  // Shirt sleeves
  ctx.fillStyle = '#e52521';
  ctx.fillRect(x + 2, y + 24, 6, 10);
  ctx.fillRect(x + w - 8, y + 24, 6, 10);
  // Shoes
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 4, y + 40, 11, 8);
  ctx.fillRect(x + w - 15, y + 40, 11, 8);
}

function drawClouds() {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const clouds = [[110, 75], [420, 60], [740, 85]];
  clouds.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.arc(cx + 24, cy - 6, 26, 0, Math.PI * 2);
    ctx.arc(cx + 48, cy, 22, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawHills() {
  ctx.fillStyle = '#2e8b57';
  ctx.beginPath();
  ctx.arc(140, groundY, 90, Math.PI, 0);
  ctx.arc(580, groundY, 120, Math.PI, 0);
  ctx.fill();
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

loop();
