const song = document.getElementById("song");
const textEl = document.getElementById("text");
const lyricsBox = document.getElementById("lyrics");
const overlay = document.getElementById("start-overlay");
const video = document.getElementById("bg-video");
const fade = document.getElementById("fade");

const START_TIME = 119.3;

const lyrics = [
    { text: "Sambhaal ke rakha wo phool mera tu ", time: 0, dur: 4 },
    { text: "Meri shayari mein zaroor raha tu ", time: 4, dur: 4, whisper: true },
    { text: "Jo aankhon mein pyaari si duniya basaayi ", time: 8, dur: 4.5 },
    { text: "Wo duniya bhi tha tu, wo lamha bhi tha tu ", time: 12.5, dur: 4.5, rewind: true },
    { text: "Haan, lagte hain mujhko ye kisse sataane ", time: 17, dur: 4 },
    { text: "Deta na dil mera tujhko bhulaane ", time: 21, dur: 4, whisper: true },
    { text: "Adhoore se vaade, adhoori si raatein ", time: 25, dur: 4 },
    { text: "Ab hisse mein daakhil mere bas wo yaadein ", time: 29, dur: 4, final: true }
];

let index = 0;
let startTS;
let typingTimer = null;   // 👈 important
let cursorEl = null;

/* ===== CLEAR ANY ACTIVE TYPING ===== */
function stopTyping() {
    if (typingTimer) {
        clearInterval(typingTimer);
        typingTimer = null;
    }
    if (cursorEl) {
        cursorEl.remove();
        cursorEl = null;
    }
}

/* ===== SAFE LETTER ITERATION ===== */
function splitChars(text) {
    return Array.from(text); // Unicode-safe
}

/* ===== TYPE LINE (SAFE) ===== */
function typeLine(line, dur, opts = {}) {
    stopTyping(); // 🚫 kill previous typing

    textEl.textContent = "";
    lyricsBox.classList.add("pulsing");
    lyricsBox.classList.toggle("whisper", opts.whisper);
    video.playbackRate = 0.85;

    const chars = splitChars(line);
    const delay = (dur / chars.length) * 1000;

    cursorEl = document.createElement("span");
    cursorEl.className = "cursor";
    cursorEl.textContent = "|";
    textEl.after(cursorEl);

    let i = 0;
    typingTimer = setInterval(() => {
        if (i < chars.length) {
            textEl.textContent += chars[i];
            i++;
        } else {
            stopTyping();
            lyricsBox.classList.remove("pulsing", "whisper");
            video.playbackRate = 1;

            if (opts.rewind) rewind(line, dur);
            if (opts.final) endSequence();
        }
    }, delay);
}

/* ===== REWIND (SAFE, NO OVERLAP) ===== */
function rewind(line, dur) {
    setTimeout(() => {
        typeLine(line, dur * 1.1);
    }, 600);
}

/* ===== END SEQUENCE ===== */
function endSequence() {
    setTimeout(() => {
        fade.style.opacity = 1;
        const fadeAudio = setInterval(() => {
            if (song.volume > 0.05) song.volume -= 0.05;
            else {
                clearInterval(fadeAudio);
                song.pause();
                setTimeout(() => window.close(), 1200);
            }
        }, 100);
    }, 1500);
}

/* ===== START EXPERIENCE ===== */
overlay.onclick = () => {
    overlay.classList.add("fade-out");
    setTimeout(() => overlay.remove(), 700);

    document.documentElement.requestFullscreen();

    song.currentTime = START_TIME;
    song.volume = 1;
    song.play();

    startTS = performance.now();

    setInterval(() => {
        const t = (performance.now() - startTS) / 1000;
        if (index < lyrics.length && t >= lyrics[index].time) {
            typeLine(lyrics[index].text, lyrics[index].dur, lyrics[index]);
            index++;
        }
    }, 50);
};
