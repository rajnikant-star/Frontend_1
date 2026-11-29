const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// UI Elements
const scoreEl = document.getElementById('score');
const speedEl = document.getElementById('speed-display');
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

// Input Tracking
const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    a: false,
    d: false
};

// Player Spaceship
const player = {
    x: window.innerWidth / 2,
    y: window.innerHeight - 100,
    width: 40,
    height: 50,
    speed: 11,
    tilt: 0
};

// Arrays for Stars and Obstacles
let stars = [];
let obstacles = [];
let particles = [];

// Handle Full-Screen Canvas Resizing
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    player.y = canvas.height - 100;
    
    // Keep player inside screen bounds if window shrinks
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
    if (keys.hasOwnProperty(e.key)) keys[e.key] = true;
});

window.addEventListener('keyup', (e) => {
    if (keys.hasOwnProperty(e.key)) keys[e.key] = false;
});

startBtn.addEventListener('click', startGame);

// Initialize Starfield scaled to screen size
function initStars() {
    stars = [];
    // Scale star count based on screen width so wide monitors look just as dense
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
    baseSpeed = 9;
    speedMultiplier = 1;
    player.x = canvas.width / 2;
    player.y = canvas.height - 100;
    player.tilt = 0;
    obstacles = [];
    particles = [];
    
    overlay.classList.add('hidden');
    finalScoreEl.classList.add('hidden');
    
    initStars();
    gameLoop();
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

// Spawn Incoming Obstacles scaled to screen width
function spawnObstacle() {
    // Adjust spawn probability based on screen width so wide screens aren't empty
    const widthFactor = canvas.width / 800;
    if (Math.random() < 0.045 * speedMultiplier * widthFactor) {
        const width = Math.random() * 110 + 45;
        const x = Math.random() * (canvas.width - width);
        obstacles.push({
            x: x,
            y: -50,
            width: width,
            height: 24,
            // Alternate between solid white blocks and hollow wireframe blocks
            isWireframe: Math.random() > 0.5
        });
    }
}

// Update Game Physics & Positions
function update() {
    score += 0.2 * speedMultiplier;
    speedMultiplier = 1 + Math.floor(score / 250) * 0.25;
    
    scoreEl.textContent = Math.floor(score);
    speedEl.textContent = speedMultiplier.toFixed(1);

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

    // Add White Engine Thruster Particles
    particles.push({
        x: player.x + (Math.random() * 10 - 5),
        y: player.y + 25,
        size: Math.random() * 4 + 1.5,
        alpha: 0.9
    });

    // Update Thruster Particles
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].y += baseSpeed * 0.8;
        particles[i].alpha -= 0.05;
        if (particles[i].alpha <= 0) particles.splice(i, 1);
    }

    // Update Starfield
    stars.forEach(star => {
        star.y += baseSpeed * star.speedFactor * speedMultiplier;
        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    });

    // Update Obstacles & Check Collisions
    spawnObstacle();
    for (let i = obstacles.length - 1; i >= 0; i--) {
        let obs = obstacles[i];
        obs.y += baseSpeed * speedMultiplier;

        const hitMargin = 8;
        if (
            player.x - player.width / 2 + hitMargin < obs.x + obs.width &&
            player.x + player.width / 2 - hitMargin > obs.x &&
            player.y - player.height / 2 + hitMargin < obs.y + obs.height &&
            player.y + player.height / 2 - hitMargin > obs.y
        ) {
            gameOver();
            return;
        }

        if (obs.y > canvas.height) {
            obstacles.splice(i, 1);
        }
    }
}

// Render Everything to Canvas
function draw() {
    // Pure black motion trail background
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Speed Lines (Stars)
    stars.forEach(star => {
        ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness})`;
        const streakLength = star.size * speedMultiplier * 3.5;
        ctx.fillRect(star.x, star.y, star.size, streakLength);
    });

    // Draw Engine Particles
    particles.forEach(p => {
        ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });

    // Draw Monochrome Obstacles
    obstacles.forEach(obs => {
        ctx.shadowBlur = 12;
        ctx.shadowColor = 'rgba(255, 255, 255, 0.6)';
        
        if (obs.isWireframe) {
            // Hollow white block with black interior
            ctx.fillStyle = '#000000';
            ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
        } else {
            // Solid white block
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        }
    });

    // Reset shadow
    ctx.shadowBlur = 0;

    // Draw Player Spaceship
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.tilt);

    ctx.shadowBlur = 20;
    ctx.shadowColor = '#ffffff';
    ctx.fillStyle = '#ffffff';

    // Sleek Triangle Ship
    ctx.beginPath();
    ctx.moveTo(0, -player.height / 2);
    ctx.lineTo(player.width / 2, player.height / 2);
    ctx.lineTo(0, player.height / 2 - 10);
    ctx.lineTo(-player.width / 2, player.height / 2);
    ctx.closePath();
    ctx.fill();

    // Pitch-Black Cockpit
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(6, 10);
    ctx.lineTo(-6, 10);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

// Main Loop
function gameLoop() {
    if (!isGameRunning) return;
    update();
    draw();
    animationId = requestAnimationFrame(gameLoop);
}

// Set initial screen size and render background
resizeCanvas();
