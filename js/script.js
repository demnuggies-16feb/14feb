const phases = {
    start: document.getElementById('start-phase'),
    dialog: document.getElementById('dialog-container'),
    name: document.getElementById('name-phase'),
    knowYou: document.getElementById('know-you-phase'),
    password: document.getElementById('password-phase'),
    envelope: document.getElementById('envelope-phase'),
    letter: document.getElementById('letter-phase'),
    censored: document.getElementById('censored-phase'),
    success: document.getElementById('success-phase'),
    kicked: document.getElementById('kicked-phase')
};

const elements = {
    startBtn: document.getElementById('start-btn'),
    dialogText: document.getElementById('dialog-text'),
    nameInput: document.getElementById('name-input'),
    nameSubmit: document.getElementById('name-submit-btn'),
    knowYes: document.getElementById('know-yes-btn'),
    knowNo: document.getElementById('know-no-btn'),
    passInput: document.getElementById('password-input'),
    passSubmit: document.getElementById('password-submit-btn'),
    valYes: document.getElementById('val-yes-btn'),
    valNo: document.getElementById('val-no-btn'),
    kickMsg: document.getElementById('kicked-msg'),
    kickTimer: document.getElementById('kick-timer'),
    app: document.getElementById('app')
};

let userName = '';
let isTypewriterActive = false;

// --- Background Stars ---
function createBackgroundStars() {
    const container = document.getElementById('stars-container');
    const starCount = 100;

    for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.left = Math.random() * 100 + 'vw';
        star.style.top = Math.random() * 100 + 'vh';
        star.style.setProperty('--duration', (Math.random() * 3 + 2) + 's');
        star.style.opacity = Math.random();
        container.appendChild(star);
    }

    setInterval(() => {
        const shootingStar = document.createElement('div');
        shootingStar.className = 'falling-star';
        const x = (Math.random() * 100 + 30) + 'vw';
        const y = (Math.random() * -20) + 'vh';
        shootingStar.style.setProperty('--x', x);
        shootingStar.style.setProperty('--y', y);
        const duration = (Math.random() * 2 + 1.5) + 's';
        shootingStar.style.setProperty('--duration', duration);
        container.appendChild(shootingStar);
        setTimeout(() => shootingStar.remove(), 1500);
    }, 400);
}

window.addEventListener('load', createBackgroundStars);

// --- Audio System ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playRetroSound() {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(150 + Math.random() * 50, audioCtx.currentTime);

    gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);

    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.05);
}

// --- Helper Functions ---

function typeWriter(text, callback, speed = 50) {
    if (isTypewriterActive) return;
    isTypewriterActive = true;
    elements.dialogText.innerHTML = '';
    phases.dialog.classList.remove('hidden');

    let i = 0;
    function type() {
        if (i < text.length) {
            elements.dialogText.innerHTML += text.charAt(i);
            if (text.charAt(i) !== ' ') {
                playRetroSound();
            }
            i++;
            setTimeout(type, speed + Math.random() * 20);
        } else {
            isTypewriterActive = false;
            setTimeout(callback, 500);
        }
    }
    type();
}

function showPhase(phaseName) {
    Object.values(phases).forEach(el => {
        if (el && !el.classList.contains('hidden')) el.classList.add('hidden');
    });

    if (phases[phaseName]) {
        phases[phaseName].classList.remove('hidden');
    }
    if (['success', 'kicked', 'start', 'envelope', 'letter', 'censored', 'valentine'].includes(phaseName)) {
        phases.dialog.classList.add('hidden');
    } else {
        phases.dialog.classList.remove('hidden');
    }
}

function kickUser(reason) {
    document.body.innerHTML = '';
    document.body.appendChild(phases.kicked);
    phases.kicked.classList.remove('hidden');

    elements.kickMsg.innerText = reason;
    let count = 1;
    elements.kickTimer.innerText = count;

    const interval = setInterval(() => {
        count++;
        elements.kickTimer.innerText = count;
        playRetroSound();

        if (count > 5) {
            clearInterval(interval);
            window.close();
            window.location.href = "https://www.google.com";
            document.body.innerHTML = "<h1>SYSTEM TERMINATED.</h1>";
        }
    }, 1000);
}

// --- Event Listeners & Flow ---

elements.startBtn.addEventListener('click', () => {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    showPhase('');
    setTimeout(() => {
        typeWriter("Initializing System... Please identify yourself.", () => {
            showPhase('name');
        });
    }, 500);
});

elements.nameSubmit.addEventListener('click', handleName);
elements.nameInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleName(); });

function handleName() {
    const val = elements.nameInput.value.trim();
    if (!val) return;
    userName = val;
    showPhase('');
    typeWriter(`User: ${userName}. Do I know you?`, () => {
        showPhase('knowYou');
    });
}

elements.knowNo.addEventListener('click', () => {
    kickUser("UNAUTHORIZED ACCESS DETECTED.");
});

elements.knowYes.addEventListener('click', () => {
    showPhase('');
    typeWriter("Verify identity. Enter PASSWORD.", () => {
        showPhase('password');
    });
});

elements.passSubmit.addEventListener('click', handlePassword);
elements.passInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handlePassword(); });

document.getElementById('show-pass-checkbox').addEventListener('change', (e) => {
    elements.passInput.type = e.target.checked ? 'text' : 'password';
});

function handlePassword() {
    const val = elements.passInput.value.trim();
    if (val === 'bogos binted') {
        enterMainSite();
    } else {
        kickUser("INVALID PASSWORD. LOCKOUT INITIATED.");
    }
}

const letterParts = [
    "Hey, it's me, Dem Nuggies.\n\nThis is a 'special letter' to replace email (only for this week) :b",
    "I might be a little late in delivering this because my laptop kept restarting, AARGGHHH. But... I'll try to get it to you on time :]",
    "So... yesterday was Valentine's Day, right... well, I just wanted to give you something, even if it's nothing much, hehe...",
    "Since this is a 5-day website, yeah... the UI/UX design... I don't know, I guess it's not that interesting :/ Well, I just wanted to make my first Valentine's Day memorable, so I made this for you.",
    "I never grow weary of thanking you for EVERYTHING. Whatever paths we’ve crossed or will cross, I want us to keep walking together. Mistakes may mark the journey, but it’s your kindness that always lights the way in my heart.",
    "Hehe, I love you and happy (late) Valentine's Day."
];
let currentLetterPart = 0;

function enterMainSite() {
    showPhase('');
    typeWriter(`Welcome, ${userName}. I'm Dem Nuggies.`, () => {
        setTimeout(() => {
            typeWriter("So far, I made this website for you (I made this in 5 days after my laptop was reset, so sorry if the result is not perfect...)", () => {
                setTimeout(() => {
                    typeWriter("Can you press the moving line after this?", () => {
                        setTimeout(() => {
                            phases.dialog.classList.add('hidden');
                            showPhase('envelope');
                        }, 1500);
                    });
                }, 3000);
            });
        }, 1500);
    });
}

document.getElementById('envelope').addEventListener('click', () => {
    phases.envelope.classList.add('hidden');
    showPhase('letter');
    loadLetterPart();
});

function loadLetterPart() {
    const contentEl = document.getElementById('letter-content');
    const nextBtn = document.getElementById('letter-next-btn');
    nextBtn.classList.add('hidden');
    contentEl.innerHTML = '';

    let text = letterParts[currentLetterPart];
    let i = 0;

    function typeLetter() {
        if (i < text.length) {
            contentEl.innerHTML += text.charAt(i);
            if (audioCtx.state === 'running' && text.charAt(i) !== ' ') {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.frequency.value = 600 + Math.random() * 50;
                gain.gain.value = 0.02;
                gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.03);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start();
                osc.stop(audioCtx.currentTime + 0.03);
            }
            i++;
            setTimeout(typeLetter, 30);
        } else {
            nextBtn.classList.remove('hidden');
        }
    }
    typeLetter();
}

document.getElementById('letter-next-btn').addEventListener('click', () => {
    if (currentLetterPart < letterParts.length - 1) {
        currentLetterPart++;
        loadLetterPart();
    } else {
        phases.letter.classList.add('hidden');
        showPhase('censored');
    }
});

document.getElementById('censored-text').addEventListener('click', function () {
    if (this.classList.contains('revealed')) return;

    playRetroSound();
    this.classList.add('revealed');
    this.classList.remove('censored');
    this.innerText = "Dem Nuggies is asking you to be her valentine";

    setTimeout(() => {
        const qContainer = document.getElementById('final-question-container');
        if (qContainer) {
            qContainer.classList.remove('hidden');
        }

        setTimeout(() => {
            elements.valNo.addEventListener('mouseover', moveNoButton);
            elements.valNo.addEventListener('click', () => {
                triggerSystemCrash("Ouch! Unfortunately :(");
            });
        }, 1000);

    }, 5000);
});

function triggerSystemCrash(message) {
    document.body.innerHTML = '';
    document.body.style.backgroundColor = '#f0f2f5';

    const overlay = document.createElement('div');
    overlay.id = 'fake-error';

    let countdown = 10;

    overlay.innerHTML = `
        <div class="error-box">
            <h2><span>⚠️</span> SYSTEM NOTIFICATION</h2>
            <p id="crash-msg">${message}</p>
            <div style="margin: 15px 0; font-size: 0.8rem; color: #666;">
                System will restart in <span id="crash-timer" style="font-weight: bold; color: #cc0000;">${countdown}</span> seconds...
            </div>
            <button onclick="location.reload()">RESTART NOW</button>
        </div>
    `;

    document.body.appendChild(overlay);

    const interval = setInterval(() => {
        countdown--;
        const timerEl = document.getElementById('crash-timer');
        if (timerEl) timerEl.innerText = countdown;

        playRetroSound();

        if (countdown <= 0) {
            clearInterval(interval);
            location.reload();
        }
    }, 1000);
}

elements.valYes.addEventListener('click', () => {
    triggerSystemCrash("Thank you for your answer! And thank you for interacting with me <3");
});

function moveNoButton() {
    const x = Math.random() * (window.innerWidth - elements.valNo.offsetWidth);
    const y = Math.random() * (window.innerHeight - elements.valNo.offsetHeight);

    elements.valNo.style.position = 'fixed';
    elements.valNo.style.left = `${x}px`;
    elements.valNo.style.top = `${y}px`;

    playRetroSound();
}
