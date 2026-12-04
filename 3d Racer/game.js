const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// UI Elements
const scoreEl = document.getElementById('score');
const speedEl = document.getElementById('speed-display');
const shieldStatusEl = document.getElementById('shield-status');
const shieldTimerEl = document.getElementById('shield-timer');
const laserStatusEl = document.getElementById('laser-status');
const laserTimerEl = document.getElementById('laser-timer');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlaySubtitle = document.getElementById('overlay-subtitle');
const finalScoreEl = document.getElementById('final-score');
const startBtn = document.getElementById('start-btn');

// Game State
let isGameRunning = false;
let score = 0;
let baseSpeed = 9;
let speedMultiplier = 1;
let animationId;
let lastFrameTime = 0;

// Power-Up Timers & Cooldowns (in milliseconds)
const SHIELD_DURATION = 6000; // 6 seconds
const LASER_DURATION = 7000;  // 7 seconds
const FIRE_COOLDOWN = 170;

let shieldTimeLeft = 0;
let laserTimeLeft = 0;
let lastShotTime = 0;

// Input Tracking
const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    ArrowUp: false,
    a: false,
    d: false,
    w: false,
    ' ': false
};

// Player Spaceship
const player = {
    x: window.innerWidth / 2,
    y: window.innerHeight - 100,
    width: 40,
    height: 50,
    speed: 7,
    tilt: 0
};

// Entity Arrays
let stars = [];
let obstacles = [];
let particles = [];
let lasers = [];
let powerUps = [];

// Handle Full-Screen Canvas Resizing
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    player.y = canvas.height - 100;

    if (player.x > canvas.width - player.width) {
        player.x = canvas.width - player.width;
    }
    if (!isGameRunning) {
        initStars();
        draw();
    }
}

window.addEventListener('resize', resizeCanvas);

// Keyboard Listeners
window.addEventListener('keydown', (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === ' ') {
        e.preventDefault();
    }
    if (keys.hasOwnProperty(key)) {
        keys[key] = true;
    }
});

window.addEventListener('keyup', (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (keys.hasOwnProperty(key)) {
        keys[key] = false;
    }
});

startBtn.addEventListener('click', startGame);

// Initialize Starfield scaled to screen size
function initStars() {
    stars = [];
    const starCount = Math.floor(canvas.width / 6);
    for (let i = 0; i < starCount; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2 + 0.5,
            speedFactor: Math.random() * 1.5 + 0.5,
            brightness: Math.random() * 0.7 + 0.3
        });
    }
}

// Reset and Start Game
function startGame() {
    isGameRunning = true;
    score = 0;
    baseSpeed = 7;
    speedMultiplier = 1;
    shieldTimeLeft = 0;
    laserTimeLeft = 0;
    lastShotTime = 0;
    player.x = canvas.width / 2;
    player.y = canvas.height - 100;
    player.tilt = 0;

    obstacles = [];
    particles = [];
    lasers = [];
    powerUps = [];

    shieldStatusEl.classList.add('hidden');
    laserStatusEl.classList.add('hidden');
    overlay.classList.add('hidden');
    finalScoreEl.classList.add('hidden');

    initStars();
    lastFrameTime = performance.now();
    animationId = requestAnimationFrame(gameLoop);
}

// Trigger Game Over
function gameOver() {
    isGameRunning = false;
    cancelAnimationFrame(animationId);

    overlayTitle.textContent = 'TERMINATED';
    overlaySubtitle.textContent = 'Hull integrity compromised.';
    finalScoreEl.textContent = `FINAL SCORE: ${Math.floor(score)}`;
    finalScoreEl.classList.remove('hidden');
    startBtn.textContent = 'RETRY';

    overlay.classList.remove('hidden');
}

// Spawn Explosion / Shatter Particles
function spawnBurst(x, y, count = 14) {
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5 + 1.5;
        particles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: Math.random() * 3.5 + 1.5,
            alpha: 1,
            decay: Math.random() * 0.03 + 0.025
        });
    }
}

// Spawn Incoming Obstacles scaled to screen width
function spawnObstacle() {
    const widthFactor = canvas.width / 800;
    if (Math.random() < 0.015 * speedMultiplier * widthFactor) {
        const width = Math.random() * 110 + 45;
        const x = Math.random() * (canvas.width - width);
        obstacles.push({
            x: x,
            y: -50,
            width: width,
            height: 24,
            isWireframe: Math.random() > 0.5
        });
    }
}

// Spawn Power-Up Capsules (Shield or Laser)
function spawnPowerUp() {
    if (powerUps.length < 2 && Math.random() < 0.0045) {
        const type = Math.random() < 0.5 ? 'shield' : 'laser';
        const radius = 18;
        powerUps.push({
            type: type,
            x: Math.random() * (canvas.width - radius * 4) + radius * 2,
            y: -30,
            radius: radius,
            speed: baseSpeed * 0.65
        });
    }
}

// Fire Laser Bolts when Laser Power-Up is active
function tryFireLaser(now) {
    const wantsFire = keys[' '] || keys.w || keys.ArrowUp;
    if (laserTimeLeft > 0 && wantsFire && now - lastShotTime >= FIRE_COOLDOWN) {
        lastShotTime = now;
        lasers.push(
            { x: player.x - 12, y: player.y - 20, width: 4, height: 22, speed: 18 },
            { x: player.x + 12, y: player.y - 20, width: 4, height: 22, speed: 18 }
        );
    }
}

// Update HUD Power-Up Timers
function updatePowerUpHud() {
    if (shieldTimeLeft > 0) {
        shieldStatusEl.classList.remove('hidden');
        shieldTimerEl.textContent = (shieldTimeLeft / 1000).toFixed(1);
    } else {
        shieldStatusEl.classList.add('hidden');
    }

    if (laserTimeLeft > 0) {
        laserStatusEl.classList.remove('hidden');
        laserTimerEl.textContent = (laserTimeLeft / 1000).toFixed(1);
    } else {
        laserStatusEl.classList.add('hidden');
    }
}

// Update Game Physics & Positions
function update(dt, now) {
    score += 0.2 * speedMultiplier;
    speedMultiplier = 1 + Math.floor(score / 250) * 0.25;

    scoreEl.textContent = Math.floor(score);
    speedEl.textContent = speedMultiplier.toFixed(1);

    if (shieldTimeLeft > 0) {
        shieldTimeLeft = Math.max(0, shieldTimeLeft - dt);
    }
    if (laserTimeLeft > 0) {
        laserTimeLeft = Math.max(0, laserTimeLeft - dt);
    }
    updatePowerUpHud();

    // Move Player
    if ((keys.ArrowLeft || keys.a) && player.x - player.width / 2 > 15) {
        player.x -= player.speed;
        player.tilt = -0.25;
    } else if ((keys.ArrowRight || keys.d) && player.x + player.width / 2 < canvas.width - 15) {
        player.x += player.speed;
        player.tilt = 0.25;
    } else {
        player.tilt *= 0.8;
    }

    tryFireLaser(now);

    // Add White Engine Thruster Particles
    particles.push({
        x: player.x + (Math.random() * 10 - 5),
        y: player.y + 25,
        vx: (Math.random() - 0.5) * 0.8,
        vy: baseSpeed * 0.8,
        size: Math.random() * 4 + 1.5,
        alpha: 0.9,
        decay: 0.05
    });

    // Update Thruster & Burst Particles
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx || 0;
        p.y += p.vy !== undefined ? p.vy : baseSpeed * 0.8;
        p.alpha -= p.decay || 0.05;
        if (p.alpha <= 0) particles.splice(i, 1);
    }

    // Update Starfield
    stars.forEach(star => {
        star.y += baseSpeed * star.speedFactor * speedMultiplier;
        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    });

    // Spawn & Update Power-Ups
    spawnPowerUp();
    for (let i = powerUps.length - 1; i >= 0; i--) {
        const pu = powerUps[i];
        pu.y += pu.speed;

        const dx = pu.x - player.x;
        const dy = pu.y - player.y;
        const dist = Math.hypot(dx, dy);

        if (dist < pu.radius + player.width / 2) {
            if (pu.type === 'shield') {
                shieldTimeLeft = SHIELD_DURATION;
            } else if (pu.type === 'laser') {
                laserTimeLeft = LASER_DURATION;
            }
            spawnBurst(pu.x, pu.y, 10);
            powerUps.splice(i, 1);
            continue;
        }

        if (pu.y - pu.radius > canvas.height) {
            powerUps.splice(i, 1);
        }
    }

    // Update Lasers & Check Obstacle Hits
    for (let i = lasers.length - 1; i >= 0; i--) {
        const laser = lasers[i];
        laser.y -= laser.speed;

        if (laser.y + laser.height < 0) {
            lasers.splice(i, 1);
            continue;
        }

        let hitObstacle = false;
        for (let j = obstacles.length - 1; j >= 0; j--) {
            const obs = obstacles[j];
            if (
                laser.x - laser.width / 2 < obs.x + obs.width &&
                laser.x + laser.width / 2 > obs.x &&
                laser.y < obs.y + obs.height &&
                laser.y + laser.height > obs.y
            ) {
                spawnBurst(obs.x + obs.width / 2, obs.y + obs.height / 2, 16);
                obstacles.splice(j, 1);
                score += 15;
                hitObstacle = true;
                break;
            }
        }

        if (hitObstacle) {
            lasers.splice(i, 1);
        }
    }

    // Spawn & Update Obstacles + Player Collisions
    spawnObstacle();
    for (let i = obstacles.length - 1; i >= 0; i--) {
        const obs = obstacles[i];
        obs.y += baseSpeed * speedMultiplier;

        const hitMargin = 8;
        const collided =
            player.x - player.width / 2 + hitMargin < obs.x + obs.width &&
            player.x + player.width / 2 - hitMargin > obs.x &&
            player.y - player.height / 2 + hitMargin < obs.y + obs.height &&
            player.y + player.height / 2 - hitMargin > obs.y;

        if (collided) {
            if (shieldTimeLeft > 0) {
                // One-time shield absorbs the impact and breaks
                shieldTimeLeft = 0;
                updatePowerUpHud();
                spawnBurst(obs.x + obs.width / 2, obs.y + obs.height / 2, 22);
                obstacles.splice(i, 1);
                continue;
            } else {
                gameOver();
                return;
            }
        }

        if (obs.y > canvas.height) {
            obstacles.splice(i, 1);
        }
    }
}

// Render Everything to Canvas
function draw() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Speed Lines (Stars)
    stars.forEach(star => {
        ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness})`;
        const streakLength = star.size * speedMultiplier * 3.5;
        ctx.fillRect(star.x, star.y, star.size, streakLength);
    });

    // Draw Particles
    particles.forEach(p => {
        ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });

    // Draw Lasers
    ctx.save();
    ctx.shadowBlur = 14;
    ctx.shadowColor = '#ffffff';
    ctx.fillStyle = '#ffffff';
    lasers.forEach(laser => {
        ctx.fillRect(laser.x - laser.width / 2, laser.y, laser.width, laser.height);
    });
    ctx.restore();

    // Draw Power-Up Capsules
    powerUps.forEach(pu => {
        ctx.save();
        ctx.shadowBlur = 14;
        ctx.shadowColor = '#ffffff';

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(pu.x, pu.y, pu.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pu.type === 'shield' ? 'S' : 'L', pu.x, pu.y + 1);
        ctx.restore();
    });

    // Draw Monochrome Obstacles
    obstacles.forEach(obs => {
        ctx.shadowBlur = 12;
        ctx.shadowColor = 'rgba(255, 255, 255, 0.6)';

        if (obs.isWireframe) {
            ctx.fillStyle = '#000000';
            ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
        } else {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        }
    });

    ctx.shadowBlur = 0;

    // Draw Player Spaceship
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.tilt);

    ctx.shadowBlur = 20;
    ctx.shadowColor = '#ffffff';
    ctx.fillStyle = '#ffffff';

    ctx.beginPath();
    ctx.moveTo(0, -player.height / 2);
    ctx.lineTo(player.width / 2, player.height / 2);
    ctx.lineTo(0, player.height / 2 - 10);
    ctx.lineTo(-player.width / 2, player.height / 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(6, 10);
    ctx.lineTo(-6, 10);
    ctx.closePath();
    ctx.fill();

    // Draw Active 6-Second Shield Ring
    if (shieldTimeLeft > 0) {
        ctx.rotate(-player.tilt);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.shadowBlur = 18;
        ctx.shadowColor = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 38, 0, Math.PI * 2);
        ctx.stroke();
    }

    ctx.restore();
}

// Main Loop
function gameLoop(now = performance.now()) {
    if (!isGameRunning) return;
    const dt = Math.min(now - lastFrameTime, 50);
    lastFrameTime = now;

    update(dt, now);
    draw();
    animationId = requestAnimationFrame(gameLoop);
}

// Set initial screen size and render background
resizeCanvas();