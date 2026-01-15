/* ============================================
   BIRTHDAY WEBSITE FOR JOJO - JAVASCRIPT
   ============================================ */

// ============================================
// SUPABASE CONFIGURATION
// ============================================
const SUPABASE_URL = 'https://quiycvnessscgxgprfhr.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_lTQanU3M9DbmvfBv6jXw2w_uaTMLezA';

// ============================================
// LOGIN FUNCTIONALITY
// ============================================

async function checkPassword(password) {
    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/check_birthday_password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
            },
            body: JSON.stringify({ input_password: password })
        });

        if (!response.ok) {
            console.error('API Error:', response.status);
            // Return 'error' to distinguish from invalid password
            return 'error';
        }

        const result = await response.json();
        return result === true;
    } catch (error) {
        console.error('Login error:', error);
        // Return 'error' for network issues - don't logout on errors
        return 'error';
    }
}

function initLogin() {
    const loginBtn = document.getElementById('loginBtn');
    const passwordInput = document.getElementById('passwordInput');
    const loginError = document.getElementById('loginError');
    const loginScreen = document.getElementById('loginScreen');
    const mainContent = document.getElementById('mainContent');

    // Check if already authenticated (session storage)
    const savedPassword = sessionStorage.getItem('jojo_birthday_password');
    if (savedPassword) {
        // Re-verify the password is still valid (don't show login screen)
        verifyAndShowContent(savedPassword);
        return;
    }

    // No saved session - show login screen
    loginScreen.classList.remove('hidden');

    // Start background music (will need user interaction first due to browser policies)
    startBackgroundMusic();

    async function handleLogin() {
        const password = passwordInput.value.trim();

        if (!password) {
            loginError.textContent = 'Please enter the password 💕';
            shakeInput();
            return;
        }

        // Show loading state
        loginBtn.innerHTML = '<span>Checking... 💭</span>';
        loginBtn.disabled = true;

        const isValid = await checkPassword(password);

        if (isValid) {
            // Success!
            loginError.textContent = '';
            loginBtn.innerHTML = '<span>Welcome, Jojo! 💕</span>';

            // Save password to session for re-verification
            sessionStorage.setItem('jojo_birthday_password', password);

            // Animate and show main content
            setTimeout(() => {
                showMainContent();
                // Start periodic password verification
                startSessionVerification(password);
            }, 1000);
        } else {
            // Wrong password
            loginError.textContent = 'Oops! That\'s not quite right. Try again! 💭';
            loginBtn.innerHTML = '<span>Open My Surprise 🎁</span>';
            loginBtn.disabled = false;
            shakeInput();
        }
    }

    function shakeInput() {
        passwordInput.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => {
            passwordInput.style.animation = '';
        }, 500);
    }

    async function verifyAndShowContent(password) {
        const isValid = await checkPassword(password);
        if (isValid === true) {
            // Password is valid - show content
            showMainContent();
            startSessionVerification(password);
        } else if (isValid === 'error') {
            // API error (maybe offline or table doesn't exist) - stay logged in
            console.log('API error, staying logged in');
            showMainContent();
            startSessionVerification(password);
        } else {
            // Password explicitly invalid (changed) - logout
            sessionStorage.removeItem('jojo_birthday_password');
            // Stay on login screen
        }
    }

    function showMainContent() {
        const loginScreen = document.getElementById('loginScreen');
        const mainContent = document.getElementById('mainContent');

        // Stop login video
        const loginVideo = document.getElementById('loginVideo');
        if (loginVideo) loginVideo.pause();

        // Fade out login
        loginScreen.style.opacity = '0';
        loginScreen.style.transition = 'opacity 0.5s ease';

        setTimeout(() => {
            loginScreen.classList.add('hidden');
            mainContent.classList.remove('hidden');
            mainContent.style.opacity = '0';
            mainContent.style.transition = 'opacity 0.5s ease';

            setTimeout(() => {
                mainContent.style.opacity = '1';
                initMainWebsite();
            }, 50);
        }, 500);
    }

    // Initialize video click-to-pause
    initVideoControls();

    // Event listeners
    loginBtn.addEventListener('click', handleLogin);
    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleLogin();
        }
    });

    // Create login bubbles
    createLoginBubbles();
}

// Periodic session verification - checks every 2 minutes
function startSessionVerification(password) {
    setInterval(async () => {
        const isValid = await checkPassword(password);
        // Only logout if password explicitly changed (false), not on errors
        if (isValid === false) {
            sessionStorage.removeItem('jojo_birthday_password');
            alert('💕 Session expired! Please log in again.');
            window.location.reload();
        }
        // If 'error' or true, stay logged in
    }, 2 * 60 * 1000); // Check every 2 minutes
}

// Video click-to-pause controls
function initVideoControls() {
    const video = document.getElementById('loginVideo');
    const videoFrame = document.getElementById('videoFrame');
    const playIndicator = document.getElementById('playIndicator');

    if (!video || !videoFrame) return;

    let indicatorTimeout;

    videoFrame.addEventListener('click', () => {
        if (video.paused) {
            video.play();
            playIndicator.textContent = '▶';
        } else {
            video.pause();
            playIndicator.textContent = '⏸';
        }

        // Show indicator briefly
        playIndicator.classList.add('show');
        clearTimeout(indicatorTimeout);
        indicatorTimeout = setTimeout(() => {
            playIndicator.classList.remove('show');
        }, 800);
    });
}

// Background music control
function startBackgroundMusic() {
    const bgMusic = document.getElementById('bgMusic');
    if (!bgMusic) return;

    bgMusic.volume = 0.5;

    // Try to play immediately
    const tryPlay = () => {
        bgMusic.play().then(() => {
            // Success! Remove listeners
            document.removeEventListener('click', tryPlay);
            document.removeEventListener('touchstart', tryPlay);
            document.removeEventListener('keydown', tryPlay);
        }).catch(() => {
            // Still blocked, will try on next interaction
        });
    };

    // Try immediately
    tryPlay();

    // Also try on any user interaction
    document.addEventListener('click', tryPlay);
    document.addEventListener('touchstart', tryPlay);
    document.addEventListener('keydown', tryPlay);

    // Try when password field is focused
    const passwordInput = document.getElementById('passwordInput');
    if (passwordInput) {
        passwordInput.addEventListener('focus', tryPlay);
    }
}

function toggleMusic() {
    const bgMusic = document.getElementById('bgMusic');
    const musicBtns = document.querySelectorAll('.music-toggle');

    if (!bgMusic) return;

    if (bgMusic.paused) {
        bgMusic.play();
        musicBtns.forEach(btn => {
            btn.classList.remove('paused');
            btn.classList.add('playing');
            btn.textContent = '🎵';
        });
    } else {
        bgMusic.pause();
        musicBtns.forEach(btn => {
            btn.classList.add('paused');
            btn.classList.remove('playing');
            btn.textContent = '🔇';
        });
    }
}

function createLoginBubbles() {
    const container = document.getElementById('loginBubbles');
    if (!container) return;

    for (let i = 0; i < 15; i++) {
        const bubble = document.createElement('div');
        bubble.className = 'bubble';
        bubble.style.width = (20 + Math.random() * 40) + 'px';
        bubble.style.height = bubble.style.width;
        bubble.style.left = Math.random() * 100 + 'vw';
        bubble.style.top = Math.random() * 100 + 'vh';
        bubble.style.animationDuration = (5 + Math.random() * 8) + 's';
        bubble.style.animationDelay = Math.random() * 5 + 's';
        container.appendChild(bubble);
    }
}

// Add shake animation
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
`;
document.head.appendChild(shakeStyle);

// ============================================
// MAIN WEBSITE INITIALIZATION
// ============================================

function initMainWebsite() {
    // Start countdown
    updateCountdown();
    setInterval(updateCountdown, 1000);

    // Create bubbles
    initBubbles();

    // Create MORE floating hearts - faster and more frequent!
    setInterval(createFloatingHeart, 800);  // More frequent
    for (let i = 0; i < 15; i++) {  // More initial hearts
        setTimeout(createFloatingHeart, i * 200);
    }

    // Create side hearts (always visible)
    createSideHearts();

    // Create sparkles
    createSparkles();

    // Initialize features
    initSurpriseButton();
    initMouseSparkles();
    initScrollReveal();
    initMusicToggle();
    initTypewriter();
    initParallax();

    // Initial confetti burst
    setTimeout(() => {
        createConfetti(50);
    }, 1500);

    // Check if it's already her birthday
    const now = new Date();
    if (now >= BIRTHDAY_DATE) {
        triggerCelebration();
    }

    console.log('🎂 Happy Birthday Jojo! 💕 - Made with love');
}

// Create side hearts that stay on screen
function createSideHearts() {
    const positions = [
        { side: 'left', top: '20%' },
        { side: 'left', top: '50%' },
        { side: 'left', top: '80%' },
        { side: 'right', top: '30%' },
        { side: 'right', top: '60%' },
        { side: 'right', top: '90%' }
    ];

    const hearts = ['💕', '💖', '💗', '💓', '💝'];

    positions.forEach((pos, i) => {
        const heart = document.createElement('span');
        heart.className = `side-heart ${pos.side}`;
        heart.textContent = hearts[i % hearts.length];
        heart.style.top = pos.top;
        heart.style.animationDelay = (i * 0.5) + 's';
        document.body.appendChild(heart);
    });
}

// Create sparkle effects
function createSparkles() {
    for (let i = 0; i < 20; i++) {
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle-bg';
        sparkle.style.left = Math.random() * 100 + 'vw';
        sparkle.style.top = Math.random() * 100 + 'vh';
        sparkle.style.animationDelay = Math.random() * 3 + 's';
        sparkle.style.animationDuration = (1.5 + Math.random() * 2) + 's';
        document.body.appendChild(sparkle);
    }
}

// Configuration
const BIRTHDAY_DATE = new Date('2026-01-16T00:00:00');
const FLOATING_ELEMENTS = ['💕', '✨', '🎈', '🎂', '💊', '💖', '🌸', '⭐', '🎁', '🎉', '💝', '🌹'];

// ============================================
// COUNTDOWN TIMER
// ============================================

function updateCountdown() {
    const now = new Date();
    const diff = BIRTHDAY_DATE - now;

    const countdownMessage = document.getElementById('countdownMessage');
    const days = document.getElementById('days');
    const hours = document.getElementById('hours');
    const minutes = document.getElementById('minutes');
    const seconds = document.getElementById('seconds');

    if (diff <= 0) {
        // It's her birthday!
        days.textContent = '00';
        hours.textContent = '00';
        minutes.textContent = '00';
        seconds.textContent = '00';
        countdownMessage.innerHTML = '🎉 <strong>IT\'S JOJO\'S BIRTHDAY!</strong> 🎉<br>Happy 23rd Birthday, my love! 💕';
        countdownMessage.style.fontSize = '1.5rem';

        // Trigger celebration
        triggerCelebration();
        return;
    }

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);

    days.textContent = String(d).padStart(2, '0');
    hours.textContent = String(h).padStart(2, '0');
    minutes.textContent = String(m).padStart(2, '0');
    seconds.textContent = String(s).padStart(2, '0');

    if (d === 0 && h === 0) {
        countdownMessage.innerHTML = '🎊 Almost time! The birthday celebration is about to begin! 🎊';
    } else if (d === 0) {
        countdownMessage.innerHTML = '✨ Just a few hours left until Jojo\'s special day! ✨';
    } else {
        countdownMessage.innerHTML = '💖 Counting down to Jojo\'s 23rd birthday! 💖';
    }
}

// ============================================
// CUTE BUBBLES
// ============================================

function createBubble() {
    const container = document.getElementById('bubblesContainer');
    if (!container) return;

    const bubble = document.createElement('div');
    bubble.className = 'bubble';

    const size = 20 + Math.random() * 60;
    bubble.style.width = size + 'px';
    bubble.style.height = size + 'px';
    bubble.style.left = Math.random() * 100 + 'vw';
    bubble.style.top = Math.random() * 100 + 'vh';
    bubble.style.animationDuration = (5 + Math.random() * 8) + 's';
    bubble.style.animationDelay = Math.random() * 5 + 's';

    container.appendChild(bubble);
}

// Create initial bubbles
function initBubbles() {
    for (let i = 0; i < 20; i++) {
        createBubble();
    }
}

// ============================================
// FLOATING HEARTS BACKGROUND
// ============================================

function createFloatingHeart() {
    const container = document.getElementById('heartsBgContainer');
    if (!container) return;

    const heart = document.createElement('span');
    heart.className = 'floating-heart-bg';

    const hearts = ['💕', '💖', '💗', '💓', '💝', '🩷', '♥️', '❤️'];
    heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
    heart.style.left = Math.random() * 100 + 'vw';
    heart.style.fontSize = (1 + Math.random() * 1.5) + 'rem';
    heart.style.animationDuration = (8 + Math.random() * 8) + 's';
    heart.style.animationDelay = Math.random() * 3 + 's';

    container.appendChild(heart);

    // Remove after animation completes
    setTimeout(() => {
        heart.remove();
    }, 20000);
}

// ============================================
// CONFETTI EFFECT
// ============================================

function createConfetti(count = 100) {
    const container = document.getElementById('confettiContainer');
    const colors = ['#ff6b9d', '#ffb6c1', '#f8a5c2', '#f78fb3', '#ffc0cb', '#ff91a4', '#fecfef', '#ff9a9e'];

    for (let i = 0; i < count; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDuration = (3 + Math.random() * 3) + 's';
            confetti.style.animationDelay = Math.random() * 0.5 + 's';

            // Random shapes
            const shapes = ['50%', '0', '30%'];
            confetti.style.borderRadius = shapes[Math.floor(Math.random() * shapes.length)];
            confetti.style.width = (8 + Math.random() * 8) + 'px';
            confetti.style.height = (8 + Math.random() * 8) + 'px';

            container.appendChild(confetti);

            setTimeout(() => {
                confetti.remove();
            }, 6000);
        }, i * 20);
    }
}

// ============================================
// CELEBRATION TRIGGER
// ============================================

let celebrationTriggered = false;

function triggerCelebration() {
    if (celebrationTriggered) return;
    celebrationTriggered = true;

    // Create massive confetti
    createConfetti(200);

    // Play celebration sound effect (if available)
    playCelebrationSound();

    // Add special glow effect
    document.body.style.animation = 'celebrationGlow 2s ease-in-out infinite';
}

// ============================================
// SURPRISE BUTTON
// ============================================

function initSurpriseButton() {
    const btn = document.getElementById('surpriseBtn');
    let clickCount = 0;

    btn.addEventListener('click', () => {
        clickCount++;

        // Create confetti
        createConfetti(50 + clickCount * 20);

        // Change button text based on clicks
        const messages = [
            'More Surprises! 🎊',
            'Keep clicking! 💕',
            'You\'re amazing! ✨',
            'I love you! ❤️',
            'Happy Birthday! 🎂',
            'Forever yours! 💍'
        ];

        btn.querySelector('span').textContent = messages[Math.min(clickCount - 1, messages.length - 1)];

        // Create sparkles around button
        createSparklesAroundElement(btn);

        // After several clicks, show special message
        if (clickCount >= 5 && clickCount < 6) {
            showSpecialMessage();
        }
    });
}

function showSpecialMessage() {
    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10000;
        animation: fadeIn 0.5s ease-out;
    `;

    overlay.innerHTML = `
        <div style="text-align: center; padding: 2rem; max-width: 600px;">
            <div style="font-size: 4rem; margin-bottom: 1rem;">💍💕</div>
            <h2 style="font-family: 'Dancing Script', cursive; font-size: 3rem; color: #ffd200; margin-bottom: 1rem;">
                To My Future Wife
            </h2>
            <p style="font-size: 1.2rem; line-height: 1.8; color: #fff; margin-bottom: 2rem;">
                Jojo, every day with you is a blessing. You're not just my fiancée – you're my soulmate, 
                my best friend, and my everything. I can't wait to spend forever with you.
                <br><br>
                Happy 23rd Birthday, my love! Here's to a lifetime of birthdays together! 🥂
            </p>
            <button onclick="this.parentElement.parentElement.remove(); createConfetti(150);" 
                style="background: linear-gradient(135deg, #ff0844 0%, #ffb199 100%); border: none; 
                padding: 1rem 2.5rem; border-radius: 50px; color: white; font-size: 1.1rem; 
                font-weight: 600; cursor: pointer; font-family: 'Poppins', sans-serif;">
                I Love You Too! ❤️
            </button>
        </div>
    `;

    document.body.appendChild(overlay);
    createConfetti(100);
}

// ============================================
// SPARKLE EFFECT
// ============================================

function createSparkle(x, y) {
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle';
    sparkle.style.left = x + 'px';
    sparkle.style.top = y + 'px';
    document.body.appendChild(sparkle);

    setTimeout(() => {
        sparkle.remove();
    }, 1000);
}

function createSparklesAroundElement(element) {
    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const distance = 50 + Math.random() * 30;
        const x = centerX + Math.cos(angle) * distance;
        const y = centerY + Math.sin(angle) * distance;

        setTimeout(() => {
            createSparkle(x, y);
        }, i * 50);
    }
}

// Mouse sparkle trail
function initMouseSparkles() {
    let lastSparkle = 0;
    document.addEventListener('mousemove', (e) => {
        if (Date.now() - lastSparkle > 100) {
            if (Math.random() > 0.7) {
                createSparkle(e.clientX, e.clientY);
            }
            lastSparkle = Date.now();
        }
    });
}

// ============================================
// SCROLL REVEAL
// ============================================

function initScrollReveal() {
    const revealElements = document.querySelectorAll('.pharmacy-card, .wish-bubble, .message-card');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal', 'active');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => {
        el.classList.add('reveal');
        observer.observe(el);
    });
}

// ============================================
// MUSIC TOGGLE (Placeholder)
// ============================================

let isPlaying = false;

function initMusicToggle() {
    const btn = document.getElementById('musicToggle');

    btn.addEventListener('click', () => {
        isPlaying = !isPlaying;
        btn.classList.toggle('playing', isPlaying);
        btn.textContent = isPlaying ? '🔊' : '🎵';

        if (isPlaying) {
            // Show a happy message since we can't play actual music
            showMusicMessage();
        }
    });
}

function showMusicMessage() {
    const message = document.createElement('div');
    message.style.cssText = `
        position: fixed;
        bottom: 7rem;
        right: 2rem;
        background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
        padding: 1rem 1.5rem;
        border-radius: 15px;
        color: #5c374c;
        font-size: 0.9rem;
        box-shadow: 0 5px 20px rgba(255, 154, 158, 0.5);
        z-index: 100;
        animation: fadeIn 0.3s ease-out;
    `;
    message.textContent = '🎵 Imagine your favorite love song playing! 💕';
    document.body.appendChild(message);

    setTimeout(() => {
        message.style.animation = 'fadeOut 0.3s ease-out forwards';
        setTimeout(() => message.remove(), 300);
    }, 3000);
}

function playCelebrationSound() {
    // Placeholder for celebration sound
    console.log('🎉 Celebration sound would play here!');
}

// ============================================
// TYPEWRITER EFFECT FOR GREETING
// ============================================

function initTypewriter() {
    const greeting = document.querySelector('.greeting');
    const originalText = greeting.textContent;
    greeting.textContent = '';

    let i = 0;
    function type() {
        if (i < originalText.length) {
            greeting.textContent += originalText.charAt(i);
            i++;
            setTimeout(type, 100);
        }
    }

    // Start after a small delay
    setTimeout(type, 500);
}

// ============================================
// PARALLAX EFFECT
// ============================================

function initParallax() {
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const hero = document.querySelector('.hero');
        if (hero) {
            hero.style.backgroundPositionY = scrolled * 0.5 + 'px';
        }
    });
}

// ============================================
// INITIALIZE - Start with Login
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Initialize login screen first
    initLogin();
});

// Add fadeOut keyframe
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from { opacity: 1; transform: translateY(0); }
        to { opacity: 0; transform: translateY(-10px); }
    }
    @keyframes celebrationGlow {
        0%, 100% { background: linear-gradient(180deg, #fff0f5 0%, #ffe4ec 30%, #ffd6e7 60%, #ffcce0 100%); }
        50% { background: linear-gradient(180deg, #ffe0e8 0%, #ffd0dc 30%, #ffc0d4 60%, #ffb0c8 100%); }
    }
`;
document.head.appendChild(style);
