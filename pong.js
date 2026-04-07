// --- 1. CONFIGURATION AUDIO ---
// Utilisation de ton fichier Phonk via un lien direct pour le test
const bgMusic = new Audio('https://files.freemusicarchive.org/storage-freemusicarchive-org/tracks/mr_qualityz-phonk-260734.mp3'); 
const hitSound = new Audio('https://www.soundjay.com/buttons/sounds/button-3.mp3'); 

bgMusic.loop = true; 
bgMusic.volume = 0.4; 
hitSound.volume = 1.0; 

// --- 2. VARIABLES DE JEU ---
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = 800; 
canvas.height = 450;

let userScore = 0; 
let botScore = 0;
let isPaused = false;
let gameActive = false;
let currentDifficulty = { ballSpeed: 5, botLevel: 0.05 };

const player = { x: 15, y: 175, w: 12, h: 90, color: "#0ff" };
const bot = { x: 773, y: 175, w: 12, h: 90, color: "#f0f" };
const ball = { x: 400, y: 225, r: 10, vX: 0, vY: 0, color: "#fff" };

// --- 3. LANCEMENT DU JEU ---
function startGame(mode) {
    // Cacher le menu et afficher le mode
    document.getElementById('menu').style.display = 'none';
    document.getElementById('mode-text').innerText = "MODE: " + mode.toUpperCase();
    
    // Activer la musique (obligatoire suite à un clic utilisateur)
    bgMusic.play().catch(e => console.log("Audio en attente..."));
    
    gameActive = true;
    
    // Configuration des paliers de difficulté
    if(mode === 'easy') { 
        currentDifficulty = { ballSpeed: 5, botLevel: 0.04 }; // Chill
    } else if(mode === 'normal') { 
        currentDifficulty = { ballSpeed: 8, botLevel: 0.08 }; // Mid
    } else { 
        currentDifficulty = { ballSpeed: 13, botLevel: 0.16 }; // Hard
    }
    
    // Lancement de la balle
    ball.vX = currentDifficulty.ballSpeed;
    ball.vY = (Math.random() > 0.5 ? 1 : -1) * currentDifficulty.ballSpeed;
    
    loop();
}
// --- CONTRÔLES HYBRIDES (SOURIS + MOBILE) ---
// Pour l'ordinateur (Souris)
window.addEventListener("mousemove", (e) => {
    movePaddle(e.clientY);
});

// Pour le Mobile (Toucher)
window.addEventListener("touchmove", (e) => {
    // Empêche de faire défiler la page pendant qu'on joue
    e.preventDefault(); 
    let touch = e.touches[0];
    movePaddle(touch.clientY);
}, { passive: false });

function movePaddle(clientY) {
    if(isPaused || !gameActive) return;
    let rect = canvas.getBoundingClientRect();
    player.y = clientY - rect.top - player.h / 2;
    
    // Garder la barre dans l'écran
    if (player.y < 0) player.y = 0;
    if (player.y > canvas.height - player.h) player.y = canvas.height - player.h;
}
// --- 5. LOGIQUE ET COLLISIONS ---
function update() {
    if(isPaused || !gameActive) return;

    ball.x += ball.vX;
    ball.y += ball.vY;

    // IA du Bot (Vitesse de réaction selon difficulté)
    let targetPos = ball.y - (bot.h / 2);
    bot.y += (targetPos - bot.y) * currentDifficulty.botLevel;

    // Rebond Haut/Bas
    if (ball.y + ball.r > canvas.height || ball.y - ball.r < 0) {
        ball.vY *= -1;
    }

    // Gestion des Scores (Rebond sur les murs latéraux)
    if (ball.x + ball.r > canvas.width) { 
        userScore++; 
        ball.vX *= -1; 
        updateUI(); 
    } else if (ball.x - ball.r < 0) { 
        botScore++; 
        ball.vX *= -1; 
        updateUI(); 
    }

    checkPaddleCollision(player);
    checkPaddleCollision(bot);
}

function checkPaddleCollision(p) {
    if (ball.x + ball.r > p.x && ball.x - ball.r < p.x + p.w &&
        ball.y + ball.r > p.y && ball.y - ball.r < p.y + p.h) {
        
        // Son du rebond
        hitSound.currentTime = 0;
        hitSound.play();

        // Inversion et accélération
        ball.vX *= -1.05; 
        
        // Calcul de l'angle selon l'endroit de l'impact sur la barre
        let impact = (ball.y - (p.y + p.h / 2)) / (p.h / 2);
        ball.vY = impact * Math.abs(ball.vX);
    }
}

function updateUI() {
    document.getElementById("userScore").innerText = userScore;
    document.getElementById("botScore").innerText = botScore;
}

// --- 6. RENDU VISUEL ---
function draw() {
    // Effet de traînée (Motion Blur) pour le style Phonk
    ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Dessin des barres avec Glow
    ctx.shadowBlur = 15;
    ctx.fillStyle = player.color; ctx.shadowColor = player.color;
    ctx.fillRect(player.x, player.y, player.w, player.h);

    ctx.fillStyle = bot.color; ctx.shadowColor = bot.color;
    ctx.fillRect(bot.x, bot.y, bot.w, bot.h);

    // Dessin de la balle
    ctx.fillStyle = ball.color; ctx.shadowColor = "white";
    ctx.beginPath(); 
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); 
    ctx.fill();
    
    ctx.shadowBlur = 0; // Performance
}

// Boucle principale
function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}