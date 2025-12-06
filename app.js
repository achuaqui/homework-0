/**
 * Nota Continua - Music Note Growth App
 * A Forest-like focus app for the Basso Continuo community
 */

// ========================================
// Constants & Configuration
// ========================================

const NOTE_TYPES = {
    5: { symbol: '♬', name: 'sixteenth', svg: 'sixteenth' },
    10: { symbol: '♪', name: 'eighth', svg: 'eighth' },
    15: { symbol: '♩', name: 'quarter', svg: 'quarter' },
    25: { symbol: '𝅗𝅥', name: 'half', svg: 'half' },
    30: { symbol: '𝅝', name: 'whole', svg: 'whole' },
    60: { symbol: '𝄐', name: 'fermata', svg: 'fermata' }
};

const FIGURED_BASS_NUMBERS = ['6', '6/4', '6/5', '4/3', '4/2', '7', '9', '6/4/3', '6/5/3'];

const QUOTES = [
    { text: "Music is the arithmetic of sounds as optics is the geometry of light.", author: "Claude Debussy" },
    { text: "The basso continuo is the foundation upon which the entire musical edifice is built.", author: "Johann Sebastian Bach" },
    { text: "Without craftsmanship, inspiration is a mere reed shaken in the wind.", author: "Johannes Brahms" },
    { text: "Music expresses that which cannot be put into words.", author: "Victor Hugo" },
    { text: "The true beauty of music is that it connects people.", author: "Roy Ayers" },
    { text: "Practice is the best of all instructors.", author: "Publilius Syrus" },
    { text: "To play a wrong note is insignificant; to play without passion is inexcusable.", author: "Ludwig van Beethoven" },
    { text: "Music is the divine way to tell beautiful, poetic things to the heart.", author: "Pablo Casals" },
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "Harmony is when there is a natural flowing together.", author: "Jean-Philippe Rameau" }
];

const ACHIEVEMENTS = [
    { id: 'first_note', name: 'Prima Nota', icon: '🎵', figured: '5/3', requirement: 1, type: 'notes' },
    { id: 'ten_notes', name: 'Decimo', icon: '🎶', figured: '6', requirement: 10, type: 'notes' },
    { id: 'fifty_notes', name: 'Quinquaginta', icon: '🎼', figured: '6/4', requirement: 50, type: 'notes' },
    { id: 'hundred_notes', name: 'Centum', icon: '🏆', figured: '7', requirement: 100, type: 'notes' },
    { id: 'hour_focus', name: 'Hora Prima', icon: '⏰', figured: '4/3', requirement: 60, type: 'minutes' },
    { id: 'five_hours', name: 'Quinque Horae', icon: '⌛', figured: '6/5', requirement: 300, type: 'minutes' },
    { id: 'day_streak', name: 'Dies Continuus', icon: '🔥', figured: '9', requirement: 7, type: 'streak' },
    { id: 'month_streak', name: 'Mensis', icon: '👑', figured: '6/4/3', requirement: 30, type: 'streak' }
];

// ========================================
// State Management
// ========================================

let state = {
    isRunning: false,
    isPaused: false,
    selectedMinutes: 25,
    timeRemaining: 25 * 60,
    totalSeconds: 25 * 60,
    timerId: null,
    currentView: 'focus',
    stats: {
        totalMinutes: 0,
        totalNotes: 0,
        currentStreak: 0,
        bestStreak: 0,
        lastPracticeDate: null,
        sessionsToday: 0,
        abandonedNotes: 0,
        notesByType: {
            sixteenth: 0,
            eighth: 0,
            quarter: 0,
            half: 0,
            whole: 0,
            fermata: 0
        }
    },
    garden: [],
    achievements: []
};

// ========================================
// DOM Elements
// ========================================

const elements = {
    // Navigation
    navBtns: document.querySelectorAll('.nav-btn'),
    views: document.querySelectorAll('.view'),

    // Focus View
    noteSvg: document.getElementById('note-svg'),
    growingNote: document.getElementById('growing-note'),
    figuredBass: document.getElementById('figured-bass'),
    timeRemaining: document.getElementById('time-remaining'),
    timerLabel: document.getElementById('timer-label'),
    durationBtns: document.querySelectorAll('.duration-btn'),
    durationSelector: document.getElementById('duration-selector'),
    startBtn: document.getElementById('start-btn'),
    cancelBtn: document.getElementById('cancel-btn'),
    quote: document.getElementById('quote'),
    quoteAuthor: document.getElementById('quote-author'),

    // Garden View
    trebleNotes: document.getElementById('treble-notes'),
    bassNotes: document.getElementById('bass-notes'),
    sixteenthCount: document.getElementById('sixteenth-count'),
    eighthCount: document.getElementById('eighth-count'),
    quarterCount: document.getElementById('quarter-count'),
    halfCount: document.getElementById('half-count'),
    wholeCount: document.getElementById('whole-count'),
    fermataCount: document.getElementById('fermata-count'),
    clearGardenBtn: document.getElementById('clear-garden-btn'),

    // Stats View
    totalTime: document.getElementById('total-time'),
    totalNotes: document.getElementById('total-notes'),
    currentStreak: document.getElementById('current-streak'),
    bestStreak: document.getElementById('best-streak'),
    sessionsToday: document.getElementById('sessions-today'),
    abandonedNotes: document.getElementById('abandoned-notes'),
    achievementList: document.getElementById('achievement-list')
};

// ========================================
// Note SVG Drawings
// ========================================

const noteSVGs = {
    empty: `
        <circle cx="50" cy="140" r="15" fill="none" stroke="#e8dcc8" stroke-width="2" stroke-dasharray="5,5"/>
    `,
    sixteenth: `
        <ellipse cx="50" cy="140" rx="12" ry="10" fill="#2d4a3e"/>
        <line x1="62" y1="140" x2="62" y2="50" stroke="#2d4a3e" stroke-width="3"/>
        <path d="M62 50 Q80 60 62 75" fill="none" stroke="#2d4a3e" stroke-width="3"/>
        <path d="M62 65 Q80 75 62 90" fill="none" stroke="#2d4a3e" stroke-width="3"/>
    `,
    eighth: `
        <ellipse cx="50" cy="140" rx="12" ry="10" fill="#4a6741"/>
        <line x1="62" y1="140" x2="62" y2="50" stroke="#4a6741" stroke-width="3"/>
        <path d="M62 50 Q85 65 62 85" fill="none" stroke="#4a6741" stroke-width="3"/>
    `,
    quarter: `
        <ellipse cx="50" cy="140" rx="12" ry="10" fill="#3d2914"/>
        <line x1="62" y1="140" x2="62" y2="50" stroke="#3d2914" stroke-width="3"/>
    `,
    half: `
        <ellipse cx="50" cy="140" rx="12" ry="10" fill="none" stroke="#722f37" stroke-width="3"/>
        <line x1="62" y1="140" x2="62" y2="50" stroke="#722f37" stroke-width="3"/>
    `,
    whole: `
        <ellipse cx="50" cy="100" rx="18" ry="12" fill="none" stroke="#8b6914" stroke-width="4"/>
    `,
    fermata: `
        <ellipse cx="50" cy="120" rx="18" ry="12" fill="none" stroke="#c9a227" stroke-width="4"/>
        <path d="M20 80 Q50 30 80 80" fill="none" stroke="#c9a227" stroke-width="4"/>
        <circle cx="50" cy="70" r="5" fill="#c9a227"/>
    `,
    growing: (progress) => {
        const opacity = 0.3 + (progress * 0.7);
        const scale = 0.5 + (progress * 0.5);
        return `
            <g style="opacity: ${opacity}; transform: scale(${scale}); transform-origin: center;">
                <ellipse cx="50" cy="140" rx="12" ry="10" fill="#722f37"/>
                <line x1="62" y1="140" x2="62" y2="${140 - (90 * progress)}" stroke="#722f37" stroke-width="3"/>
                ${progress > 0.3 ? `<path d="M62 ${140 - (90 * progress)} Q${62 + (20 * progress)} ${150 - (90 * progress)} 62 ${155 - (75 * progress)}" fill="none" stroke="#722f37" stroke-width="3"/>` : ''}
            </g>
        `;
    }
};

// ========================================
// Utility Functions
// ========================================

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function formatTotalTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
}

function getRandomQuote() {
    return QUOTES[Math.floor(Math.random() * QUOTES.length)];
}

function getRandomFiguredBass() {
    return FIGURED_BASS_NUMBERS[Math.floor(Math.random() * FIGURED_BASS_NUMBERS.length)];
}

function getNoteType(minutes) {
    const durations = Object.keys(NOTE_TYPES).map(Number).sort((a, b) => b - a);
    for (const duration of durations) {
        if (minutes >= duration) {
            return NOTE_TYPES[duration];
        }
    }
    return NOTE_TYPES[5];
}

function getTodayDateString() {
    return new Date().toISOString().split('T')[0];
}

// ========================================
// Storage Functions
// ========================================

function saveState() {
    localStorage.setItem('notaContinua_stats', JSON.stringify(state.stats));
    localStorage.setItem('notaContinua_garden', JSON.stringify(state.garden));
    localStorage.setItem('notaContinua_achievements', JSON.stringify(state.achievements));
}

function loadState() {
    try {
        const savedStats = localStorage.getItem('notaContinua_stats');
        const savedGarden = localStorage.getItem('notaContinua_garden');
        const savedAchievements = localStorage.getItem('notaContinua_achievements');

        if (savedStats) {
            state.stats = { ...state.stats, ...JSON.parse(savedStats) };
        }
        if (savedGarden) {
            state.garden = JSON.parse(savedGarden);
        }
        if (savedAchievements) {
            state.achievements = JSON.parse(savedAchievements);
        }

        // Check and update streak
        updateStreak();

    } catch (e) {
        console.error('Error loading saved state:', e);
    }
}

// ========================================
// Streak Management
// ========================================

function updateStreak() {
    const today = getTodayDateString();
    const lastPractice = state.stats.lastPracticeDate;

    if (!lastPractice) {
        return;
    }

    const lastDate = new Date(lastPractice);
    const todayDate = new Date(today);
    const diffTime = todayDate - lastDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 1) {
        // Streak broken
        state.stats.currentStreak = 0;
    }

    // Reset sessions today if it's a new day
    if (lastPractice !== today) {
        state.stats.sessionsToday = 0;
    }
}

function incrementStreak() {
    const today = getTodayDateString();
    const lastPractice = state.stats.lastPracticeDate;

    if (lastPractice !== today) {
        state.stats.currentStreak++;
        if (state.stats.currentStreak > state.stats.bestStreak) {
            state.stats.bestStreak = state.stats.currentStreak;
        }
    }

    state.stats.lastPracticeDate = today;
    state.stats.sessionsToday++;
}

// ========================================
// UI Update Functions
// ========================================

function updateTimerDisplay() {
    elements.timeRemaining.textContent = formatTime(state.timeRemaining);
}

function updateNoteDisplay(progress = 0) {
    if (!state.isRunning) {
        const noteType = getNoteType(state.selectedMinutes);
        elements.noteSvg.innerHTML = noteSVGs[noteType.svg] || noteSVGs.empty;
    } else {
        elements.noteSvg.innerHTML = noteSVGs.growing(progress);
    }
}

function updateStatsDisplay() {
    elements.totalTime.textContent = formatTotalTime(state.stats.totalMinutes);
    elements.totalNotes.textContent = state.stats.totalNotes;
    elements.currentStreak.textContent = state.stats.currentStreak;
    elements.bestStreak.textContent = state.stats.bestStreak;
    elements.sessionsToday.textContent = state.stats.sessionsToday;
    elements.abandonedNotes.textContent = state.stats.abandonedNotes;
}

function updateGardenDisplay() {
    // Update counts
    elements.sixteenthCount.textContent = state.stats.notesByType.sixteenth;
    elements.eighthCount.textContent = state.stats.notesByType.eighth;
    elements.quarterCount.textContent = state.stats.notesByType.quarter;
    elements.halfCount.textContent = state.stats.notesByType.half;
    elements.wholeCount.textContent = state.stats.notesByType.whole;
    elements.fermataCount.textContent = state.stats.notesByType.fermata;

    // Populate garden notes (show last 30 notes)
    const recentNotes = state.garden.slice(-30);
    const trebleNotes = recentNotes.filter((_, i) => i % 2 === 0);
    const bassNotes = recentNotes.filter((_, i) => i % 2 === 1);

    elements.trebleNotes.innerHTML = trebleNotes.map(note =>
        `<span class="garden-note note-${note.type}" title="${note.date}">${note.symbol}</span>`
    ).join('');

    elements.bassNotes.innerHTML = bassNotes.map(note =>
        `<span class="garden-note note-${note.type}" title="${note.date}">${note.symbol}</span>`
    ).join('');
}

function updateAchievementsDisplay() {
    elements.achievementList.innerHTML = ACHIEVEMENTS.map(achievement => {
        const isUnlocked = state.achievements.includes(achievement.id);
        return `
            <div class="achievement ${isUnlocked ? 'unlocked' : 'locked'}">
                <span class="achievement-icon">${achievement.icon}</span>
                <span class="achievement-figured">${achievement.figured}</span>
                <span class="achievement-name">${achievement.name}</span>
            </div>
        `;
    }).join('');
}

function showView(viewName) {
    state.currentView = viewName;

    elements.navBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    elements.views.forEach(view => {
        view.classList.toggle('active', view.id === `${viewName}-view`);
    });

    if (viewName === 'garden') {
        updateGardenDisplay();
    } else if (viewName === 'stats') {
        updateStatsDisplay();
        updateAchievementsDisplay();
    }
}

function setRandomQuote() {
    const quote = getRandomQuote();
    elements.quote.textContent = `"${quote.text}"`;
    elements.quoteAuthor.textContent = `— ${quote.author}`;
}

// ========================================
// Timer Functions
// ========================================

function startTimer() {
    if (state.isRunning) return;

    state.isRunning = true;
    state.timeRemaining = state.selectedMinutes * 60;
    state.totalSeconds = state.timeRemaining;

    // Update UI
    elements.startBtn.classList.add('hidden');
    elements.cancelBtn.classList.remove('hidden');
    elements.durationSelector.querySelectorAll('.duration-btn').forEach(btn => btn.disabled = true);
    elements.timerLabel.textContent = 'Growing your note...';
    elements.growingNote.classList.add('growing');

    // Show figured bass
    elements.figuredBass.textContent = getRandomFiguredBass();
    elements.figuredBass.classList.add('visible');

    // Start countdown
    state.timerId = setInterval(tick, 1000);
}

function tick() {
    state.timeRemaining--;

    if (state.timeRemaining <= 0) {
        completeSession();
    } else {
        updateTimerDisplay();
        const progress = 1 - (state.timeRemaining / state.totalSeconds);
        updateNoteDisplay(progress);
    }
}

function completeSession() {
    clearInterval(state.timerId);
    state.timerId = null;
    state.isRunning = false;

    const noteType = getNoteType(state.selectedMinutes);

    // Update stats
    state.stats.totalMinutes += state.selectedMinutes;
    state.stats.totalNotes++;
    state.stats.notesByType[noteType.name]++;
    incrementStreak();

    // Add to garden
    state.garden.push({
        type: noteType.name,
        symbol: noteType.symbol,
        minutes: state.selectedMinutes,
        date: new Date().toLocaleString()
    });

    // Check achievements
    checkAchievements();

    // Save state
    saveState();

    // Update UI
    elements.growingNote.classList.remove('growing');
    elements.growingNote.classList.add('complete');
    elements.noteSvg.innerHTML = noteSVGs[noteType.svg];
    elements.timerLabel.textContent = `${noteType.symbol} Note grown! Well done!`;
    elements.figuredBass.classList.remove('visible');

    setTimeout(() => {
        resetTimer();
        elements.growingNote.classList.remove('complete');
    }, 2000);
}

function cancelSession() {
    if (!state.isRunning) return;

    clearInterval(state.timerId);
    state.timerId = null;
    state.isRunning = false;

    // Update stats
    state.stats.abandonedNotes++;
    saveState();

    // Show wilting animation
    elements.growingNote.classList.remove('growing');
    elements.growingNote.classList.add('wilting');
    elements.timerLabel.textContent = 'Note abandoned...';
    elements.figuredBass.classList.remove('visible');

    setTimeout(() => {
        elements.growingNote.classList.remove('wilting');
        resetTimer();
    }, 1500);
}

function resetTimer() {
    state.timeRemaining = state.selectedMinutes * 60;

    elements.startBtn.classList.remove('hidden');
    elements.cancelBtn.classList.add('hidden');
    elements.durationSelector.querySelectorAll('.duration-btn').forEach(btn => btn.disabled = false);
    elements.timerLabel.textContent = 'Select duration to begin';

    updateTimerDisplay();
    updateNoteDisplay();
    setRandomQuote();
}

function selectDuration(minutes) {
    state.selectedMinutes = minutes;
    state.timeRemaining = minutes * 60;

    elements.durationBtns.forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.minutes) === minutes);
    });

    updateTimerDisplay();
    updateNoteDisplay();
}

// ========================================
// Achievement Functions
// ========================================

function checkAchievements() {
    ACHIEVEMENTS.forEach(achievement => {
        if (state.achievements.includes(achievement.id)) return;

        let unlocked = false;

        switch (achievement.type) {
            case 'notes':
                unlocked = state.stats.totalNotes >= achievement.requirement;
                break;
            case 'minutes':
                unlocked = state.stats.totalMinutes >= achievement.requirement;
                break;
            case 'streak':
                unlocked = state.stats.currentStreak >= achievement.requirement;
                break;
        }

        if (unlocked) {
            state.achievements.push(achievement.id);
            showAchievementNotification(achievement);
        }
    });
}

function showAchievementNotification(achievement) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'achievement-notification';
    notification.innerHTML = `
        <span class="notif-icon">${achievement.icon}</span>
        <span class="notif-text">Achievement Unlocked: ${achievement.name}!</span>
        <span class="notif-figured">${achievement.figured}</span>
    `;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #722f37 0%, #a64d4d 100%);
        color: #faf6eb;
        padding: 1rem 2rem;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        z-index: 1000;
        display: flex;
        align-items: center;
        gap: 1rem;
        font-family: 'Cinzel', serif;
        animation: slideDown 0.5s ease-out;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideUp 0.5s ease-out forwards';
        setTimeout(() => notification.remove(), 500);
    }, 3000);
}

// Add animation keyframes
const styleSheet = document.createElement('style');
styleSheet.textContent = `
    @keyframes slideDown {
        from { transform: translateX(-50%) translateY(-100%); opacity: 0; }
        to { transform: translateX(-50%) translateY(0); opacity: 1; }
    }
    @keyframes slideUp {
        from { transform: translateX(-50%) translateY(0); opacity: 1; }
        to { transform: translateX(-50%) translateY(-100%); opacity: 0; }
    }
`;
document.head.appendChild(styleSheet);

// ========================================
// Garden Functions
// ========================================

function clearGarden() {
    if (confirm('Are you sure you want to clear your garden? This cannot be undone.')) {
        state.garden = [];
        Object.keys(state.stats.notesByType).forEach(key => {
            state.stats.notesByType[key] = 0;
        });
        saveState();
        updateGardenDisplay();
    }
}

// ========================================
// Event Listeners
// ========================================

function initEventListeners() {
    // Navigation
    elements.navBtns.forEach(btn => {
        btn.addEventListener('click', () => showView(btn.dataset.view));
    });

    // Duration selection
    elements.durationBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (!state.isRunning) {
                selectDuration(parseInt(btn.dataset.minutes));
            }
        });
    });

    // Control buttons
    elements.startBtn.addEventListener('click', startTimer);
    elements.cancelBtn.addEventListener('click', cancelSession);
    elements.clearGardenBtn.addEventListener('click', clearGarden);

    // Prevent accidental page close during session
    window.addEventListener('beforeunload', (e) => {
        if (state.isRunning) {
            e.preventDefault();
            e.returnValue = 'You have an active focus session. Are you sure you want to leave?';
        }
    });

    // Visibility change detection (for mobile/tab switching)
    document.addEventListener('visibilitychange', () => {
        if (state.isRunning && document.hidden) {
            // Could implement penalty here, but keeping it simple for now
            console.log('Tab hidden during focus session');
        }
    });
}

// ========================================
// Initialization
// ========================================

function init() {
    loadState();
    initEventListeners();

    // Set initial state
    updateTimerDisplay();
    updateNoteDisplay();
    setRandomQuote();
    updateStatsDisplay();
    updateGardenDisplay();
    updateAchievementsDisplay();

    console.log('Nota Continua initialized successfully!');
}

// Start the app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
