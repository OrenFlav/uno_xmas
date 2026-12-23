/* ===== Christmas site logic ===== */

// 3 meme photos
const MEMES = [
  { caption: "ehh??", rot: 0, x: -0.12, y: 0.06 },
  { caption: "🦌heeeheee", rot: 27, x: 0.18, y: 1.38 },
  { caption: "mwehehe", rot: -20, x: -0.15, y: 2.72 },
];
// Each of the 3 gifts has its own message:
const GIFT_NAMES = ["Gift 1 ", "Gift 2 ", "Gift 3 "];
const GIFT_MESSAGES = [
  "Your first gift is christmas tree nga naka 2d",
  "Second gift? reinder ni santa nga gisapian ni Micheal Jackson(naka moonwalk)",
  "Final gift: si santa og grinch nga naa sa gedli",
];
// --------------------

const giftBox = document.getElementById("giftBox");
const giftsGroup = document.querySelector(".gifts");
const giftSurprise = document.getElementById("giftSurprise");
const surpriseText = document.getElementById("surpriseText");
const messageScene = document.getElementById("messageScene");
const memesScene = document.getElementById("memesScene");
const secretNote = document.getElementById("secretNote");
const memeFloor = document.getElementById("memeFloor");
const musicBtn = document.getElementById("musicBtn");

/* ---------- Build scattered meme polaroids ---------- */
function buildMemes() {
  memeFloor.innerHTML = "";
  MEMES.forEach((m, i) => {
    const fig = document.createElement("figure");
    fig.className = "meme-polaroid";
    fig.style.setProperty("--rot", `${m.rot}deg`);
    fig.style.setProperty("--delay", `${i * 0.22}s`);
    fig.style.setProperty("--x", m.x);
    fig.style.setProperty("--y", m.y);

    const frame = document.createElement("div");
    frame.className = "frame";

    const img = document.createElement("img");
    img.src = `upload/photo${i + 1}.jpg`;
    img.alt = m.caption;
    img.loading = "lazy";
    img.addEventListener("error", () => {
      frame.innerHTML = `<span class="slot-label">${m.caption}<br>add photo here 🖼️</span>`;
    });

    frame.appendChild(img);
    fig.appendChild(frame);

    const cap = document.createElement("figcaption");
    cap.className = "meme-caption";
    cap.textContent = m.caption;
    fig.appendChild(cap);

    // tap a polaroid — just a little pop, no moving
    fig.addEventListener("click", () => {
      fig.style.animation = "none";
      fig.offsetHeight; // force reflow
      fig.style.animation =
        "toss-in 0.5s cubic-bezier(0.25, 1.2, 0.45, 1) both";
    });

    memeFloor.appendChild(fig);
  });
}
buildMemes();

/* ---------- Gift opening ---------- */
// every gift stays on the tree; tapping one shows its card, tapping again hides it
let revealed = false;
const giftElements = document.querySelectorAll(".gifts .gift");

function showGiftCard(index) {
  surpriseText.innerHTML = `<strong>${GIFT_NAMES[index]}</strong><br><br>${GIFT_MESSAGES[index]}`;
  giftSurprise.classList.remove("hidden");

  // first gift opened reveals the rest of the page
  if (!revealed) {
    revealed = true;
    setTimeout(() => {
      messageScene.classList.remove("hidden");
      memesScene.classList.remove("hidden");
      secretNote.classList.remove("hidden");
    }, 250);
  }
  playJingle(); // little celebratory jingle each time
}

giftElements.forEach((g, i) => {
  g.setAttribute("tabindex", "0");
  g.setAttribute("role", "button");
  g.setAttribute("aria-label", `Open ${GIFT_NAMES[i]}`);
  g.addEventListener("click", () => showGiftCard(i));
  g.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      showGiftCard(i);
    }
  });
});

giftSurprise.addEventListener("click", () =>
  giftSurprise.classList.add("hidden"),
);

/* ---------- Snowfall ---------- */
const canvas = document.getElementById("snow");
const ctx = canvas.getContext("2d");
let flakes = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function initFlakes() {
  flakes = [];
  const count = Math.min(160, (canvas.width * canvas.height) / 9000);
  for (let i = 0; i < count; i++) {
    flakes.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1 + Math.random() * 2.6,
      vy: 0.4 + Math.random() * 1.1,
      vx: -0.4 + Math.random() * 0.8,
      sway: Math.random() * Math.PI * 2,
    });
  }
}
initFlakes();

function tickSnow() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  flakes.forEach((f) => {
    f.y += f.vy;
    f.sway += 0.02;
    f.x += f.vx + Math.sin(f.sway) * 0.4;
    if (f.y > canvas.height + 6) {
      f.y = -6;
      f.x = Math.random() * canvas.width;
    }
    if (f.x > canvas.width + 6) f.x = -6;
    if (f.x < -6) f.x = canvas.width + 6;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  });
  requestAnimationFrame(tickSnow);
}
requestAnimationFrame(tickSnow);

/* ---------- Music ---------- */
const MY_MUSIC = "upload/music.mp3";
let customAudio = null;
let customMusicReady = false;

// check whether upload/music.mp3 exists
const probe = new Audio();
probe.addEventListener("loadedmetadata", () => {
  customMusicReady = true;
});
probe.addEventListener("error", () => {
  customMusicReady = false;
});
probe.src = MY_MUSIC;

/* ---------- Built-in jingle (original melody, WebAudio) ---------- */
let audioCtx = null;
let jingleTimer = null;

function note(freq, start, dur, vol = 0.16, type = "triangle") {
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(audioCtx.destination);
  o.start(start);
  o.stop(start + dur + 0.05);
}

// a short original cheerful phrase (not any existing song)
function playJingle() {
  try {
    if (customMusicReady && customAudio) {
      // replay the custom song from the top
      customAudio.currentTime = 0;
      customAudio.play().catch(() => {});
      return;
    }
    if (!audioCtx)
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const t = audioCtx.currentTime + 0.05;
    const N = {
      C5: 523.25,
      D5: 587.33,
      E5: 659.25,
      F5: 698.46,
      G5: 783.99,
      A5: 880,
    };
    // ta-da-ish sparkle run
    note(N.E5, t, 0.18);
    note(N.G5, t + 0.12, 0.18);
    note(N.C5, t + 0.26, 0.3, 0.2);
    note(N.E5, t + 0.4, 0.34, 0.18);
    note(N.G5, t + 0.56, 0.5, 0.2);
    note(N.A5, t + 0.75, 0.2, 0.1, "sine");
    note(N.G5, t + 0.9, 0.7, 0.18);
  } catch (e) {
    /* audio not available — no problem */
  }
}

function playLoop() {
  if (customMusicReady) {
    if (!customAudio) {
      customAudio = new Audio(MY_MUSIC);
      customAudio.loop = true;
      customAudio.volume = 0.7;
    }
    customAudio.play().catch(() => {});
    return;
  }
  // fallback: gentle bell loop
  const bell = () => {
    try {
      if (!audioCtx)
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const t = audioCtx.currentTime + 0.05;
      note(1046.5, t, 0.5, 0.08, "sine");
      note(1318.5, t + 0.6, 0.5, 0.08, "sine");
      note(1568.0, t + 1.2, 0.7, 0.08, "sine");
    } catch (e) {
      /* ignore */
    }
  };
  bell();
  jingleTimer = setInterval(bell, 4200);
}

function stopMusic() {
  if (customAudio) customAudio.pause();
  clearInterval(jingleTimer);
}

let musicOn = false;
musicBtn.addEventListener("click", () => {
  musicOn = !musicOn;
  musicBtn.textContent = musicOn ? "🎵" : "🔇";
  musicBtn.setAttribute("aria-pressed", String(musicOn));
  musicBtn.classList.toggle("playing", musicOn);
  if (musicOn) {
    playLoop();
  } else {
    stopMusic();
  }
});

document.addEventListener(
  "pointerup",
  (e) => {
    if (e.target.closest("#musicBtn")) return; // the button handles itself
    if (!musicOn) musicBtn.click();
  },
  { once: true },
);
