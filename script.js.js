// Configuration
const CONFIG = {
    secretCode: '1january',
    userName: 'sania',
    shareText: "🎂 Happy Birthday Sania! 🎉\n\nCheck out this beautiful birthday wish created specially for Sania! It's a magical interactive birthday experience with lovely animations and heartfelt wishes.\n\nSend your birthday wishes through this link: ",
    shareUrl: window.location.href
};

// State Management
let state = {
    currentScreen: 'login',
    userData: {
        name: 'Sania'
    },
    musicPlaying: false,
    giftOpened: false,
    wishTyped: false
};

// DOM Elements
const elements = {
    screens: document.querySelectorAll('.screen'),
    loader: document.getElementById('loader'),
    backBtn: document.getElementById('backBtn'),
    loginBtn: document.getElementById('loginBtn'),
    nameInput: document.getElementById('nameInput'),
    codeInput: document.getElementById('codeInput'),
    errorMessage: document.getElementById('errorMessage'),
    giftBox: document.getElementById('giftBox'),
    giftInner: document.getElementById('giftInner'),
    proceedBtn: document.getElementById('proceedBtn'),
    wishText: document.getElementById('wishText'),
    shareBtn: document.getElementById('shareBtn'),
    finalCelebration: document.getElementById('finalCelebration'),
    confettiCanvas: document.getElementById('confettiCanvas'),
    bgMusic: document.getElementById('bgMusic')
};

// Particle System
class ParticleSystem {
    constructor() {
        this.canvas = elements.confettiCanvas;
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        this.animate();
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createConfetti(count, x, y) {
        const colors = ['#FF6B9D', '#9C27B0', '#FFD166', '#4CC9F0'];
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: x || Math.random() * this.canvas.width,
                y: y || -20,
                size: Math.random() * 8 + 4,
                speedX: Math.random() * 3 - 1.5,
                speedY: Math.random() * 2 + 1,
                color: colors[Math.floor(Math.random() * colors.length)],
                rotation: Math.random() * 360,
                life: 150,
                gravity: 0.05
            });
        }
    }

    createCelebrationParticles(count = 15) {
        const emojis = ['✨', '🎉', '🎊', '🌟', '💫', '🎈'];
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const particle = document.createElement('div');
                particle.className = 'celebration-particle';
                particle.innerHTML = emojis[Math.floor(Math.random() * emojis.length)];
                particle.style.left = Math.random() * 100 + 'vw';
                particle.style.fontSize = (Math.random() * 20 + 20) + 'px';
                particle.style.color = `hsl(${Math.random() * 360}, 100%, 70%)`;
                particle.style.animationDuration = (Math.random() * 3 + 2) + 's';
                document.body.appendChild(particle);
                
                setTimeout(() => particle.remove(), 5000);
            }, i * 100);
        }
    }

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.speedX;
            p.y += p.speedY;
            p.speedY += p.gravity;
            p.life--;
            
            if (p.life <= 0 || p.y > this.canvas.height) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.particles.forEach(p => {
            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate(p.rotation * Math.PI / 180);
            this.ctx.globalAlpha = Math.min(1, p.life / 50);
            this.ctx.fillStyle = p.color;
            this.ctx.beginPath();
            this.ctx.arc(0, 0, p.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
    }

    animate() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize Particle System
const particles = new ParticleSystem();
let screenHistory = ['login'];

// Utility Functions
function showLoader(show) {
    elements.loader.classList.toggle('active', show);
}

function switchScreen(screenId) {
    showLoader(true);
    
    setTimeout(() => {
        // Hide all screens
        elements.screens.forEach(screen => {
            screen.classList.remove('active');
        });
        
        // Show target screen
        document.getElementById(screenId).classList.add('active');
        
        // Update back button
        elements.backBtn.style.display = screenId === 'login' ? 'none' : 'block';
        
        // Update screen history
        if (screenHistory[screenHistory.length - 1] !== screenId) {
            screenHistory.push(screenId);
        }
        
        // Update state
        state.currentScreen = screenId;
        
        // Screen-specific setups
        if (screenId === 'wishScreen' && !state.wishTyped) {
            setTimeout(() => {
                setupWishScreen();
            }, 300);
        }
        
        if (screenId === 'giftScreen' && !state.giftOpened) {
            setTimeout(() => {
                autoOpenGift();
            }, 1500);
        }
        
        showLoader(false);
        
        // Create celebration particles
        particles.createConfetti(10);
        particles.createCelebrationParticles(5);
        
    }, 500);
}

function goBack() {
    if (screenHistory.length > 1) {
        screenHistory.pop();
        const prevScreen = screenHistory[screenHistory.length - 1];
        switchScreen(prevScreen);
    }
}

function createCelebrationEffect() {
    particles.createConfetti(50);
    particles.createCelebrationParticles(15);
}

// Login Functions
function checkAccess() {
    const name = elements.nameInput.value.trim().toLowerCase();
    const code = elements.codeInput.value.trim().toLowerCase();
    
    if (!name || !code) {
        showError("Please enter both your name and the secret code");
        return;
    }
    
    if (name.includes(CONFIG.userName) && code === CONFIG.secretCode) {
        state.userData.name = elements.nameInput.value.trim();
        hideError();
        
        // Start background music
        elements.bgMusic.volume = 0.15;
        elements.bgMusic.play().then(() => {
            state.musicPlaying = true;
        }).catch(() => {
            console.log("Autoplay prevented - user interaction required");
        });
        
        // Create celebration effect
        createCelebrationEffect();
        
        // Proceed to gift screen
        setTimeout(() => {
            switchScreen('giftScreen');
        }, 1000);
        
    } else {
        showError("This birthday wish is specially created for Sania");
    }
}

function showError(message) {
    elements.errorMessage.textContent = message;
    elements.errorMessage.style.display = 'block';
}

function hideError() {
    elements.errorMessage.style.display = 'none';
}

// Gift Functions
function openGift() {
    if (!state.giftOpened) {
        elements.giftInner.classList.add('open');
        state.giftOpened = true;
        
        // Create celebration
        particles.createConfetti(30);
        particles.createCelebrationParticles(10);
        
        // Show proceed button after delay
        setTimeout(() => {
            elements.proceedBtn.style.display = 'block';
            elements.proceedBtn.classList.add('animate__animated', 'animate__pulse');
        }, 1000);
    }
}

function autoOpenGift() {
    if (!state.giftOpened) {
        openGift();
    }
}

function proceedToWish() {
    switchScreen('wishScreen');
}

// Wish Screen Functions
function setupWishScreen() {
    if (!state.wishTyped) {
        typeBirthdayMessage();
        state.wishTyped = true;
    }
    
    animateFinalCelebration();
    startContinuousCelebration();
}

function typeBirthdayMessage() {
    const message = "Dear Sania, on this wonderful day that celebrates you, I want to send my warmest wishes and heartfelt congratulations. May your birthday be filled with beautiful moments, laughter that echoes, and joy that lasts forever. May this new chapter bring you closer to your dreams, and may every wish you make come true in the most magical ways. You deserve all the happiness in the world, and may this year be your most beautiful yet. Wishing you a day as wonderful as you are, filled with love, laughter, and celebration. Happy Birthday!";
    
    let charIndex = 0;
    const speed = 30;
    
    function typeWriter() {
        if (charIndex < message.length) {
            elements.wishText.innerHTML += message.charAt(charIndex);
            charIndex++;
            
            // Occasionally create particles while typing
            if (charIndex % 20 === 0) {
                particles.createConfetti(2);
            }
            
            setTimeout(typeWriter, speed);
        } else {
            elements.wishText.innerHTML += '<span class="typing-cursor"></span>';
            
            // Final celebration when typing completes
            particles.createConfetti(50);
            particles.createCelebrationParticles(20);
        }
    }
    
    // Start typing after a short delay
    setTimeout(typeWriter, 300);
}

function animateFinalCelebration() {
    const symbols = ['🎂', '🎉', '✨', '🎈', '🎁', '🥳', '🎊', '🌟'];
    
    setInterval(() => {
        let randomSymbols = [];
        for (let i = 0; i < 4; i++) {
            randomSymbols.push(symbols[Math.floor(Math.random() * symbols.length)]);
        }
        elements.finalCelebration.innerHTML = randomSymbols.join(' ');
    }, 1500);
}

function startContinuousCelebration() {
    // Create particles every 3 seconds
    setInterval(() => {
        if (state.currentScreen === 'wishScreen') {
            particles.createConfetti(3);
        }
    }, 3000);
    
    // Create celebration particles every 5 seconds
    setInterval(() => {
        if (state.currentScreen === 'wishScreen') {
            particles.createCelebrationParticles(3);
        }
    }, 5000);
}

// Share Functions
function shareBirthdayWish() {
    const shareData = {
        title: '🎂 Happy Birthday Sania!',
        text: CONFIG.shareText + CONFIG.shareUrl,
        url: CONFIG.shareUrl
    };
    
    // Update share URL to current location
    CONFIG.shareUrl = window.location.href;
    shareData.url = CONFIG.shareUrl;
    
    // Try Web Share API first (mobile devices)
    if (navigator.share) {
        navigator.share(shareData)
            .then(() => {
                console.log('Successfully shared');
                showShareSuccess();
            })
            .catch(err => {
                console.log('Error sharing:', err);
                fallbackShare();
            });
    } else {
        // Fallback for desktop and browsers without Web Share API
        fallbackShare();
    }
}

function fallbackShare() {
    const shareText = CONFIG.shareText + CONFIG.shareUrl;
    
    // Try to copy to clipboard
    if (navigator.clipboard) {
        navigator.clipboard.writeText(shareText)
            .then(() => {
                showShareSuccess("✨ Birthday wish link copied to clipboard!\n\nYou can now paste and share it with friends.");
            })
            .catch(() => {
                openWhatsApp(shareText);
            });
    } else {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = shareText;
        document.body.appendChild(textarea);
        textarea.select();
        
        try {
            const successful = document.execCommand('copy');
            document.body.removeChild(textarea);
            
            if (successful) {
                showShareSuccess("✨ Birthday wish link copied to clipboard!\n\nYou can now paste and share it with friends.");
            } else {
                openWhatsApp(shareText);
            }
        } catch (err) {
            document.body.removeChild(textarea);
            openWhatsApp(shareText);
        }
    }
}

function openWhatsApp(text) {
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank');
    showShareSuccess("Opening WhatsApp to share the birthday wish...");
}

function showShareSuccess(message = "Successfully shared! 🎉") {
    // Visual feedback
    particles.createConfetti(30);
    particles.createCelebrationParticles(10);
    
    // Update button text temporarily
    const originalText = elements.shareBtn.innerHTML;
    const originalBg = elements.shareBtn.style.background;
    
    elements.shareBtn.innerHTML = '<span class="share-icon">✅</span> Shared!';
    elements.shareBtn.style.background = 'linear-gradient(135deg, #4CAF50, #2E7D32)';
    elements.shareBtn.style.cursor = 'default';
    
    // Show alert message
    alert(message);
    
    // Reset button after delay
    setTimeout(() => {
        elements.shareBtn.innerHTML = originalText;
        elements.shareBtn.style.background = originalBg;
        elements.shareBtn.style.cursor = 'pointer';
    }, 3000);
}

// Initialize Application
function init() {
    showLoader(false);
    
    // Set current URL for sharing
    CONFIG.shareUrl = window.location.href;
    
    // Add event listeners
    elements.loginBtn.addEventListener('click', checkAccess);
    elements.giftBox.addEventListener('click', openGift);
    elements.proceedBtn.addEventListener('click', proceedToWish);
    elements.shareBtn.addEventListener('click', shareBirthdayWish);
    
    // Add Enter key support for login
    elements.nameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') checkAccess();
    });
    
    elements.codeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') checkAccess();
    });
    
    // Add button click effects
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', function() {
            this.style.transform = 'scale(0.98)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });
    
    // Add gift box click effect
    elements.giftBox.addEventListener('click', function() {
        this.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.style.transform = '';
        }, 150);
    });
    
    // Create initial floating particles
    setInterval(() => {
        particles.createConfetti(2);
    }, 2000);
    
    // Make sure audio can play after user interaction
    document.addEventListener('click', () => {
        if (elements.bgMusic.paused && state.musicPlaying) {
            elements.bgMusic.play().catch(() => {});
        }
    });
}

// Start the application when DOM is loaded
document.addEventListener('DOMContentLoaded', init);