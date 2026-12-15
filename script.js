// ==========================================
// 0. PANTALLA DE ARRANQUE PS1 (320x240): "telmodice: games"
// ==========================================
const splashScreen = document.getElementById("splash-screen");
const introScreen = document.getElementById("intro-screen");
const bootCanvas = document.getElementById("psx-boot-canvas");
const bootCtx = bootCanvas.getContext("2d");
bootCtx.imageSmoothingEnabled = false;

let splashFinished = false;
let bootStartTime = performance.now();

const TELMODICE_BITMAP = [
  "...........................................................................................................####.............................................",
  "..........................................................................................................######............................................",
  ".................................######...........................................................######.#######............................................",
  ".................................######...........................................................######.#######............................................",
  "...#####.........................######...........................................................######.#######............................................",
  "...#####.........................######...........................................................######..######............................................",
  "...#####.........................######...........................................................######...####.............................................",
  "...#####.........................######...........................................................######....................................................",
  "...#####.........................######...........................................................######....................................................",
  "############........#######......######...######################.......########............######.######...####........#######.........#######........#####.",
  "#############.....###########....######...#######################....###########.........###############..######.....###########.....###########.....#######",
  "#############...##############...######...#######################...#############.......################..######....#############...#############....#######",
  "#############...##############...######...#######################..###############.....#################..######...##############..###############...#######",
  "#############..################..######...#######################..################...##################..######...#############..################...#######",
  "############...######....#######.######...#######################.########..#######...########.#########..######..########..###...######.....######..#######",
  "...#####......######......######.######...#####...######...######.######.....#######..######.....#######..######..######.........#######.....######...#####.",
  "...#####......##################.######...#####...######...######.######......######..######......######..######..######.........##################.........",
  "...#####......##################.######...#####...######...######.#####.......######..#####.......######..######..#####..........##################.........",
  "...#####......##################.######...#####...######...######.#####.......######..#####.......######..######..#####..........##################.........",
  "...#####......##################.######...#####...######...######.######......######..######......######..######..######.........##################.........",
  "...######.....#######............######...#####...######...######.######.....#######..######.....#######..######..#######....##..#######..............#####.",
  "...#########..########...###.....######...#####...######...######.#################...########.#########..######..##############..######.....##......#######",
  "...##########..##############....######...#####...######...######..################....#################..######...##############.##############.....#######",
  "...##########...##############...######...#####...######...######..###############.....#################..######...###############.###############...#######",
  "...##########...##############...######...#####...######...######...#############.......################..######....#############...#############....#######",
  "...##########.....###########....######...#####...######...######.....##########.........###############..######......##########.....###########.....######.",
  "...#########.......########.......#####...#####...#####....#####.......#######.............######..####...######.......########........#######........####.."
];

function renderTelmodiceBitmap(ctx, x, y, color) {
  ctx.fillStyle = color;
  const ix = Math.round(x);
  const iy = Math.round(y);
  for (let row = 0; row < TELMODICE_BITMAP.length; row++) {
    const line = TELMODICE_BITMAP[row];
    for (let col = 0; col < line.length; col++) {
      if (line[col] === "#") {
        ctx.fillRect(ix + col, iy + row, 1, 1);
      }
    }
  }
}

const GAMES_GLYPHS = {
  g: [
    "..######..",
    ".########.",
    "###....###",
    "###....###",
    "###....###",
    ".#########",
    "..########",
    ".......###",
    ".########.",
    "..######.."
  ],
  a: [
    "..######..",
    ".########.",
    "###....###",
    ".......###",
    ".#########",
    "##########",
    "###....###",
    "##########",
    ".#########",
    ".........."
  ],
  m: [
    "###.####.####.",
    "##############",
    "####..###..###",
    "###...###..###",
    "###...###..###",
    "###...###..###",
    "###...###..###",
    "###...###..###",
    "..............",
    ".............."
  ],
  e: [
    "..######..",
    ".########.",
    "###....###",
    "##########",
    "##########",
    "###.......",
    "###....###",
    ".########.",
    "..######..",
    ".........."
  ],
  s: [
    "..######..",
    ".########.",
    "###....###",
    "#####.....",
    ".#######..",
    ".....#####",
    "###....###",
    ".########.",
    "..######..",
    ".........."
  ]
};

function renderGamesBitmap(ctx, x, y, color, revealRatio) {
  if (revealRatio <= 0) return;
  ctx.save();
  const ix = Math.round(x);
  const iy = Math.round(y);
  const totalW = 68;
  ctx.beginPath();
  ctx.rect(ix, iy - 2, Math.round(totalW * revealRatio), 26);
  ctx.clip();

  ctx.fillStyle = color;
  const letters = ["g", "a", "m", "e", "s"];
  let curX = ix;
  letters.forEach((ch) => {
    const glyph = GAMES_GLYPHS[ch];
    const gw = glyph[0].length;
    for (let r = 0; r < glyph.length; r++) {
      for (let c = 0; c < gw; c++) {
        if (glyph[r][c] === "#") {
          ctx.fillRect(curX + c, iy + r * 2, 1, 2);
        }
      }
    }
    curX += gw + 3;
  });
  ctx.restore();
}

function lerpVal(a, b, t) {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function animatePsxBoot(now) {
  if (splashFinished) return;
  const t = (now - bootStartTime) / 1000;
  const darkT = Math.max(0, Math.min(1, (t - 1.4) / 1.1));

  const bgR = Math.round(lerpVal(255, 5, darkT));
  const bgG = Math.round(lerpVal(255, 5, darkT));
  const bgB = Math.round(lerpVal(255, 8, darkT));
  bootCtx.fillStyle = `rgb(${bgR},${bgG},${bgB})`;
  bootCtx.fillRect(0, 0, 320, 240);

  if (darkT > 0.2) {
    bootCtx.strokeStyle = `rgba(255, 255, 255, ${darkT * 0.08})`;
    bootCtx.lineWidth = 1;
    bootCtx.strokeRect(10.5, 10.5, 299, 219);
  }

  const fgR = Math.round(lerpVal(230, 244, darkT));
  const fgG = Math.round(lerpVal(83, 242, darkT));
  const fgB = Math.round(lerpVal(60, 236, darkT));
  const fgColor = `rgb(${fgR},${fgG},${fgB})`;

  const gamesT = Math.max(0, Math.min(1, (t - 2.6) / 0.85));
  const logoW = 156;
  const logoH = 27;
  const startX = Math.round((320 - logoW) / 2);
  const endX = Math.round((320 - (logoW + 6 + 66)) / 2);
  const logoX = lerpVal(startX, endX, gamesT);
  const logoY = Math.round((240 - logoH) / 2);

  if (gamesT > 0.1) {
    renderTelmodiceBitmap(bootCtx, logoX + 1, logoY, "rgba(217, 38, 56, 0.45)");
    renderTelmodiceBitmap(bootCtx, logoX - 1, logoY, "rgba(36, 216, 216, 0.45)");
  }
  renderTelmodiceBitmap(bootCtx, logoX, logoY, fgColor);

  if (gamesT > 0) {
    const gamesX = logoX + logoW + 6;
    const gamesY = logoY + (logoH - 19);
    renderGamesBitmap(bootCtx, gamesX + 1, gamesY, "rgba(217, 38, 56, 0.45)", gamesT);
    renderGamesBitmap(bootCtx, gamesX - 1, gamesY, "rgba(36, 216, 216, 0.45)", gamesT);
    renderGamesBitmap(bootCtx, gamesX, gamesY, fgColor, gamesT);
  }

  if (t > 3.6 && t < 4.7) {
    const sweepX = ((t - 3.6) / 1.1) * 360 - 20;
    const grad = bootCtx.createLinearGradient(sweepX - 18, 0, sweepX + 18, 0);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(0.5, "rgba(255,255,255,0.22)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    bootCtx.fillStyle = grad;
    bootCtx.fillRect(24, logoY - 6, 272, logoH + 12);
  }

  if (t >= 5.3) {
    finishSplash();
    return;
  }
  requestAnimationFrame(animatePsxBoot);
}

requestAnimationFrame(animatePsxBoot);

function finishSplash() {
  if (splashFinished) return;
  splashFinished = true;
  splashScreen.classList.add("fade-out");
  introScreen.classList.add("visible");
  setTimeout(() => {
    splashScreen.style.display = "none";
  }, 1050);
}

splashScreen.addEventListener("click", finishSplash);

// ==========================================
// 1. DIBUJO PIXEL ART DE LA FACHADA EASD SAN TELMO
// ==========================================
function drawFacadeScene() {
  const fc = document.getElementById("facade-canvas");
  const ctx = fc.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const w = fc.width;
  const h = fc.height;

  const skyGrad = ctx.createLinearGradient(0, 0, 0, 140);
  skyGrad.addColorStop(0, "#141d2e");
  skyGrad.addColorStop(0.6, "#2c3b52");
  skyGrad.addColorStop(1, "#4a5361");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "#8a8880";
  ctx.fillRect(0, 28, 52, 165);
  ctx.fillStyle = "#1b2430";
  ctx.fillRect(8, 52, 26, 36);

  ctx.fillStyle = "#524e48";
  ctx.fillRect(48, 18, 280, 178);
  ctx.fillStyle = "#615c55";
  [48, 108, 262, 310].forEach((px) => {
    ctx.fillRect(px, 18, 18, 178);
  });

  ctx.fillStyle = "#191c22";
  ctx.font = "bold 13px monospace";
  ctx.fillText("EASD   SAN   TELMO", 107, 37);
  ctx.fillStyle = "#8eb4d9";
  ctx.fillText("EASD   SAN   TELMO", 106, 36);

  const topWins = [
    { x: 68, y: 46, ww: 38, wh: 32 },
    { x: 128, y: 46, ww: 132, wh: 32 },
    { x: 282, y: 46, ww: 26, wh: 32 }
  ];
  topWins.forEach((win) => {
    ctx.fillStyle = "#1c2c40";
    ctx.fillRect(win.x, win.y, win.ww, win.wh);
    ctx.fillStyle = "#4d6785";
    for (let cx = win.x + 4; cx < win.x + win.ww - 4; cx += 12) {
      ctx.fillRect(cx, win.y + 2, 5, win.wh - 4);
    }
    ctx.strokeStyle = "#12151a";
    ctx.lineWidth = 2;
    ctx.strokeRect(win.x, win.y, win.ww, win.wh);
  });

  ctx.fillStyle = "#b8b6ae";
  ctx.fillRect(148, 86, 84, 15);
  ctx.fillStyle = "#1d6e4a";
  ctx.fillRect(154, 89, 8, 8);
  ctx.fillStyle = "#2b2e33";
  ctx.fillRect(168, 90, 56, 2);
  ctx.fillRect(168, 94, 48, 2);

  ctx.fillStyle = "#161b22";
  ctx.fillRect(68, 106, 38, 44);
  ctx.strokeStyle = "#7b808a";
  ctx.lineWidth = 1;
  for (let gx = 72; gx < 104; gx += 6) {
    ctx.beginPath(); ctx.moveTo(gx, 106); ctx.lineTo(gx, 150); ctx.stroke();
  }
  for (let gy = 112; gy < 150; gy += 8) {
    ctx.beginPath(); ctx.moveTo(68, gy); ctx.lineTo(106, gy); ctx.stroke();
  }

  ctx.fillStyle = "#161b22";
  ctx.fillRect(280, 108, 30, 46);
  ctx.strokeStyle = "#4c525e";
  ctx.strokeRect(280, 108, 30, 46);

  ctx.fillStyle = "#3a3128";
  ctx.fillRect(126, 114, 136, 48);
  ctx.fillStyle = "#6e553b";
  ctx.fillRect(156, 122, 74, 38);
  ctx.fillStyle = "#8f242c";
  ctx.beginPath();
  ctx.moveTo(192, 130);
  ctx.lineTo(182, 156);
  ctx.lineTo(202, 156);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#5c7a99";
  ctx.strokeRect(127, 116, 26, 44);
  ctx.strokeRect(234, 116, 26, 44);

  ctx.strokeStyle = "#6f7d8c";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(46, 146, 82, 14);

  const stairTopY = 160;
  const stairBotY = 196;
  const steps = 11;
  for (let s = 0; s < steps; s++) {
    const sy = stairTopY + (s * (stairBotY - stairTopY)) / steps;
    const inset = (steps - s) * 1.1;
    ctx.fillStyle = "#666560";
    ctx.fillRect(114 + inset, sy, 158 - inset * 2, 1.5);
    ctx.fillStyle = s % 2 === 0 ? "#8c4a27" : "#6e3820";
    ctx.fillRect(114 + inset, sy + 1.5, 158 - inset * 2, 2);
    for (let mx = 118 + inset; mx < 268 - inset; mx += 5) {
      ctx.fillStyle = (mx + s) % 3 === 0 ? "#c77d38" : "#2e4866";
      ctx.fillRect(mx, sy + 1.5, 2, 1.5);
    }
  }

  ctx.fillStyle = "#595752";
  ctx.beginPath();
  ctx.moveTo(124, 158); ctx.lineTo(106, 196); ctx.lineTo(116, 196); ctx.lineTo(132, 158);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(262, 158); ctx.lineTo(280, 196); ctx.lineTo(270, 196); ctx.lineTo(254, 158);
  ctx.fill();

  ctx.strokeStyle = "#7a8999";
  ctx.beginPath();
  ctx.moveTo(212, 156); ctx.lineTo(222, 194);
  ctx.stroke();

  ctx.fillStyle = "#162418";
  ctx.beginPath();
  ctx.moveTo(348, 8);
  ctx.quadraticCurveTo(324, 100, 332, 196);
  ctx.lineTo(372, 196);
  ctx.quadraticCurveTo(376, 95, 348, 8);
  ctx.fill();

  ctx.fillStyle = "#6e6c66";
  ctx.fillRect(0, 196, w, h - 196);
  ctx.strokeStyle = "#474540";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(192, 222, 58, 15, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = "bold 12px monospace";
  ctx.fillStyle = "#474540";
  ctx.fillText("E A", 180, 226);
}
drawFacadeScene();

// ==========================================
// 2. SISTEMA DE CARTELAS NARRATIVAS AL COMENZAR EL JUEGO + LLAMADAS A PEPE
// ==========================================
const GLITCH_CHARS = "#$%&@!?/\<>[]{}01█▓▒░";
const storyCard = document.getElementById("story-card");
const storyCardText = document.getElementById("story-card-text");
const pepeCallout = document.getElementById("pepe-callout");

function corruptString(str, intensity = 0.09) {
  return str.split("").map(ch => {
    if (ch === " " || Math.random() > intensity) return ch;
    return GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
  }).join("");
}

function showStoryCard(fullText, durationMs, onComplete) {
  storyCard.classList.add("visible");
  if (renderer.xr.isPresenting || stereo360Mode) showVrFloatingText("MEMORIA", fullText, durationMs);
  let idx = 0;
  const typeTimer = setInterval(() => {
    if (idx <= fullText.length) {
      const clean = fullText.slice(0, idx);
      const noise = idx < fullText.length
        ? GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)]
        : "";
      storyCardText.textContent = clean + noise;
      idx++;
    } else {
      clearInterval(typeTimer);
      storyCardText.textContent = fullText;
    }
  }, 34);

  const glitchTick = setInterval(() => {
    if (!storyCard.classList.contains("visible")) return;
    if (Math.random() < 0.45) {
      storyCardText.textContent = corruptString(fullText, 0.11);
      setTimeout(() => {
        if (storyCard.classList.contains("visible")) storyCardText.textContent = fullText;
      }, 90);
    }
  }, 520);

  setTimeout(() => {
    clearInterval(typeTimer);
    clearInterval(glitchTick);
    storyCard.classList.remove("visible");
    if (onComplete) {
      setTimeout(onComplete, 750);
    }
  }, durationMs);
}

function startNarrativeSequence() {
  showStoryCard(
    "Uh, ¿qué ha pasado? Creía haber salido de la escuela. Habíamos terminado las clases pero...",
    6400,
    () => {
      showStoryCard(
        "¿Dónde está Pepe? Pepe podrá ayudarme...",
        5600,
        () => {
          triggerPepeCall();
          setInterval(() => {
            if (gameStarted && !dialogueOpen && !alarmActive && !gameEnded && !storyCard.classList.contains("visible")) {
              triggerPepeCall();
            }
          }, 11500);
        }
      );
    }
  );
}

function triggerPepeCall() {
  const variants = ["¡Pepe!", "¡PEPE!", "¿Pepe...?"];
  const phrase = variants[Math.floor(Math.random() * variants.length)];
  pepeCallout.textContent = phrase;
  pepeCallout.classList.add("visible");
  if (renderer.xr.isPresenting || stereo360Mode) showVrFloatingText("ECO", phrase, 2400);
  audio.playVoiceEcho();
  setTimeout(() => {
    pepeCallout.classList.remove("visible");
  }, 2400);
}

// ==========================================
// 3. MOTOR DE AUDIO: RESPIRACIÓN + PORTAZO + AMBIENTE + SIRENA INDUSTRIAL
// ==========================================
class HorrorAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.enabled = true;
    this.initialized = false;
    this.sirenRunning = false;
  }

  init() {
    if (this.initialized) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.65;
    this.masterGain.connect(this.ctx.destination);

    this.startBreathing();
    this.startWind();
    this.startDarkDrone();
    this.startFluorescentHum();
    this.initialized = true;
  }

  startBreathing() {
    const bufferSize = this.ctx.sampleRate * 4;
    const breathBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = breathBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.45;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = breathBuffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 460;
    filter.Q.value = 3.2;

    const breathGain = this.ctx.createGain();
    breathGain.gain.value = 0.0;

    source.connect(filter);
    filter.connect(breathGain);
    breathGain.connect(this.masterGain);
    source.start();

    const scheduleBreathCycle = () => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const panic = alarmActive ? 0.55 : 1.0;
      const inhaleDur = 1.65 * panic;
      const holdDur = 0.25 * panic;
      const exhaleDur = 2.05 * panic;
      const pauseDur = 0.55 * panic;

      breathGain.gain.cancelScheduledValues(now);
      filter.frequency.cancelScheduledValues(now);

      breathGain.gain.setValueAtTime(0.015, now);
      breathGain.gain.exponentialRampToValueAtTime(alarmActive ? 0.44 : 0.32, now + inhaleDur * 0.85);
      breathGain.gain.linearRampToValueAtTime(0.05, now + inhaleDur + holdDur);

      filter.frequency.setValueAtTime(340, now);
      filter.frequency.exponentialRampToValueAtTime(640, now + inhaleDur);

      const exStart = now + inhaleDur + holdDur;
      breathGain.gain.exponentialRampToValueAtTime(alarmActive ? 0.38 : 0.28, exStart + 0.35 * panic);
      breathGain.gain.exponentialRampToValueAtTime(0.012, exStart + exhaleDur);

      filter.frequency.setValueAtTime(520, exStart);
      filter.frequency.exponentialRampToValueAtTime(250, exStart + exhaleDur);

      setTimeout(scheduleBreathCycle, (inhaleDur + holdDur + exhaleDur + pauseDur) * 1000);
    };

    scheduleBreathCycle();
  }

  startWind() {
    const bufferSize = this.ctx.sampleRate * 3;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.0990460;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.18;
    }

    const windSource = this.ctx.createBufferSource();
    windSource.buffer = noiseBuffer;
    windSource.loop = true;

    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.value = 300;
    bandpass.Q.value = 4.6;

    const windGain = this.ctx.createGain();
    windGain.gain.value = 0.24;

    const lfo = this.ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.14;
    const lfoFreqGain = this.ctx.createGain();
    lfoFreqGain.gain.value = 180;
    lfo.connect(lfoFreqGain);
    lfoFreqGain.connect(bandpass.frequency);

    windSource.connect(bandpass);
    bandpass.connect(windGain);
    windGain.connect(this.masterGain);

    windSource.start();
    lfo.start();
  }

  startDarkDrone() {
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = "sawtooth";
    osc2.type = "triangle";
    osc1.frequency.value = 43;
    osc2.frequency.value = 45.6;

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 110;

    const droneGain = this.ctx.createGain();
    droneGain.gain.value = 0.15;

    osc1.connect(lowpass);
    osc2.connect(lowpass);
    lowpass.connect(droneGain);
    droneGain.connect(this.masterGain);

    osc1.start();
    osc2.start();
  }

  startFluorescentHum() {
    const hum = this.ctx.createOscillator();
    hum.type = "sine";
    hum.frequency.value = 100;
    const humGain = this.ctx.createGain();
    humGain.gain.value = 0.035;
    hum.connect(humGain);
    humGain.connect(this.masterGain);
    hum.start();
  }

  startIndustrialSiren() {
    this.init();
    if (!this.ctx || this.sirenRunning) return;
    this.sirenRunning = true;

    const oscMain = this.ctx.createOscillator();
    const oscSub = this.ctx.createOscillator();
    oscMain.type = "sawtooth";
    oscSub.type = "square";
    oscMain.frequency.value = 390;
    oscSub.frequency.value = 195;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 620;
    filter.Q.value = 2.4;

    const sirenGain = this.ctx.createGain();
    sirenGain.gain.value = 0.24;

    oscMain.connect(filter);
    oscSub.connect(filter);
    filter.connect(sirenGain);
    sirenGain.connect(this.masterGain);

    oscMain.start();
    oscSub.start();
    this.sirenNodes = { oscMain, oscSub, sirenGain };

    const cycleSiren = () => {
      if (!this.sirenRunning || !this.ctx) return;
      const now = this.ctx.currentTime;
      oscMain.frequency.cancelScheduledValues(now);
      oscSub.frequency.cancelScheduledValues(now);

      oscMain.frequency.setValueAtTime(340, now);
      oscMain.frequency.exponentialRampToValueAtTime(760, now + 1.35);
      oscMain.frequency.exponentialRampToValueAtTime(310, now + 2.75);

      oscSub.frequency.setValueAtTime(170, now);
      oscSub.frequency.exponentialRampToValueAtTime(380, now + 1.35);
      oscSub.frequency.exponentialRampToValueAtTime(155, now + 2.75);

      setTimeout(cycleSiren, 2850);
    };
    cycleSiren();
  }

  stopIndustrialSiren() {
    this.sirenRunning = false;
    if (this.sirenNodes) {
      try {
        this.sirenNodes.oscMain.stop();
        this.sirenNodes.oscSub.stop();
      } catch (e) {}
      this.sirenNodes = null;
    }
  }

  playFootstep(inWater = false) {
    if (!this.initialized || !this.enabled) return;
    const now = this.ctx.currentTime;
    if (inWater) {
      const bufLen = Math.floor(this.ctx.sampleRate * 0.22);
      const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.065));
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filt = this.ctx.createBiquadFilter();
      filt.type = "bandpass";
      filt.frequency.setValueAtTime(680 + Math.random() * 220, now);
      filt.Q.value = 1.6;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
      src.connect(filt);
      filt.connect(g);
      g.connect(this.masterGain);
      src.start(now);
      return;
    }
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(112 + Math.random() * 25, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.09);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playDoorCreak(duration = 0.24) {
    if (!this.initialized || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = "sawtooth";
    osc2.type = "triangle";
    const baseFreq = 290 + Math.random() * 90;
    osc1.frequency.setValueAtTime(baseFreq, now);
    osc1.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + duration * 0.6);
    osc1.frequency.exponentialRampToValueAtTime(baseFreq * 0.85, now + duration);

    osc2.frequency.setValueAtTime(baseFreq * 1.03, now);
    osc2.frequency.exponentialRampToValueAtTime(baseFreq * 1.52, now + duration);

    filter.type = "bandpass";
    filter.frequency.value = 680;
    filter.Q.value = 5.5;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.02);
    osc2.stop(now + duration + 0.02);
  }

  playDoorSlam(distance = 3.0) {
    if (!this.initialized || !this.enabled) return;
    const now = this.ctx.currentTime;
    const atten = Math.max(0.45, Math.min(1.0, 1.2 - distance * 0.08));

    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(165, now);
    sub.frequency.exponentialRampToValueAtTime(18, now + 0.85);
    subGain.gain.setValueAtTime(1.0 * atten, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    sub.connect(subGain);
    subGain.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 1.0);

    const thunderLen = Math.floor(this.ctx.sampleRate * 1.85);
    const thunderBuf = this.ctx.createBuffer(1, thunderLen, this.ctx.sampleRate);
    const tData = thunderBuf.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < thunderLen; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + (0.04 * white)) / 1.04;
      const rumbleMod = 0.75 + 0.25 * Math.sin(i * 0.0018) * Math.cos(i * 0.0007);
      tData[i] = lastOut * 3.8 * rumbleMod * Math.exp(-i / (this.ctx.sampleRate * 0.48));
    }

    const thunderSrc = this.ctx.createBufferSource();
    thunderSrc.buffer = thunderBuf;

    const thunderFilter = this.ctx.createBiquadFilter();
    thunderFilter.type = "lowpass";
    thunderFilter.frequency.setValueAtTime(620, now);
    thunderFilter.frequency.exponentialRampToValueAtTime(52, now + 1.65);
    thunderFilter.Q.value = 1.8;

    const thunderGain = this.ctx.createGain();
    thunderGain.gain.setValueAtTime(1.15 * atten, now);
    thunderGain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);

    thunderSrc.connect(thunderFilter);
    thunderFilter.connect(thunderGain);
    thunderGain.connect(this.masterGain);
    thunderSrc.start(now);

    const latch = this.ctx.createOscillator();
    const latchGain = this.ctx.createGain();
    latch.type = "sawtooth";
    latch.frequency.setValueAtTime(420, now);
    latch.frequency.exponentialRampToValueAtTime(48, now + 0.16);
    latchGain.gain.setValueAtTime(0.55 * atten, now);
    latchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    latch.connect(latchGain);
    latchGain.connect(this.masterGain);
    latch.start(now);
    latch.stop(now + 0.19);

    [0.32, 0.68, 1.08].forEach((delay, idx) => {
      const echoOsc = this.ctx.createOscillator();
      const echoFilter = this.ctx.createBiquadFilter();
      const echoGain = this.ctx.createGain();

      echoOsc.type = "sawtooth";
      echoOsc.frequency.setValueAtTime(85 - idx * 14, now + delay);
      echoOsc.frequency.exponentialRampToValueAtTime(22, now + delay + 0.55);

      echoFilter.type = "lowpass";
      echoFilter.frequency.value = 160 - idx * 30;

      echoGain.gain.setValueAtTime((0.45 / (idx + 1)) * atten, now + delay);
      echoGain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.6);

      echoOsc.connect(echoFilter);
      echoFilter.connect(echoGain);
      echoGain.connect(this.masterGain);
      echoOsc.start(now + delay);
      echoOsc.stop(now + delay + 0.62);
    });
  }

  playVoiceEcho() {
    if (!this.initialized || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(165, now + 0.28);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  playGlitchStinger() {
    if (!this.initialized || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.setValueAtTime(760, now + 0.04);
    osc.frequency.setValueAtTime(90, now + 0.09);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.masterGain) {
      this.masterGain.gain.value = this.enabled ? 0.65 : 0;
    }
    return this.enabled;
  }
}

const audio = new HorrorAudioEngine();
document.getElementById("audio-toggle").addEventListener("click", () => {
  audio.init();
  const on = audio.toggle();
  document.getElementById("audio-badge").textContent = on ? "ON" : "OFF";
});
document.getElementById("breath-btn").addEventListener("click", (e) => {
  audio.init();
  e.target.textContent = "RESPIRACIÓN Y AMBIENTE: ON";
});
window.addEventListener("pointerdown", () => audio.init(), { once: true });

// ==========================================
// 4. TEXTURAS PIXELADAS ESTILO SAN TELMO PS1
// ==========================================
function makePixelTexture(w, h, drawFn) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  return tex;
}

const terrazzoTex = makePixelTexture(64, 64, (ctx, w, h) => {
  ctx.fillStyle = "#a8a499";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#858177" : "#bfbbb0";
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }
  ctx.strokeStyle = "#6e6b62";
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, w, h);
});

const floorLogoTex = makePixelTexture(256, 256, (ctx, w, h) => {
  ctx.fillStyle = "#a8a499";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#858177" : "#bfbbb0";
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }
  ctx.strokeStyle = "#6e6b62";
  for (let g = 0; g < w; g += 32) {
    ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(w, g); ctx.stroke();
  }
  ctx.fillStyle = "rgba(86, 68, 128, 0.78)";
  ctx.font = "bold 46px monospace";
  ctx.textAlign = "center";
  ctx.fillText("175", w / 2, 126);
  ctx.font = "bold 16px monospace";
  ctx.fillText("ANIVERSARIO", w / 2, 152);
  ctx.fillText("SAN TELMO", w / 2, 172);
});

const corridorWallTex = makePixelTexture(64, 96, (ctx, w, h) => {
  ctx.fillStyle = "#cfccc4";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 180; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#bfbcb4" : "#dcd9d0";
    ctx.fillRect(Math.random() * w, Math.random() * h, 1, 1);
  }
  ctx.fillStyle = "#6e685f";
  ctx.fillRect(0, h - 6, w, 6);
  ctx.fillStyle = "#4a4640";
  ctx.fillRect(0, h - 7, w, 1);
  ctx.fillStyle = "#5c6068";
  ctx.fillRect(0, 8, w, 5);
  ctx.fillStyle = "#2b2e33";
  for (let x = 2; x < w; x += 4) {
    ctx.fillRect(x, 9, 2, 2);
  }
});

const screenFaceTex = makePixelTexture(128, 96, (ctx, w, h) => {
  ctx.fillStyle = "#081830";
  ctx.fillRect(0, 0, w, h);
  const grad = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, 46);
  grad.addColorStop(0, "#4ca6e8");
  grad.addColorStop(1, "#0a2240");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#050b14";
  ctx.fillRect(w / 2 - 12, h / 2 - 8, 7, 5);
  ctx.fillRect(w / 2 + 5, h / 2 - 8, 7, 5);
  ctx.fillRect(w / 2 - 7, h / 2 + 10, 14, 4);
});

const xmasBoardTex = makePixelTexture(96, 128, (ctx, w, h) => {
  ctx.fillStyle = "#dbd9d3";
  ctx.fillRect(0, 0, w, h);
  for (let row = 0; row < 11; row++) {
    const count = row + 1;
    for (let c = 0; c < count; c++) {
      const px = w / 2 - (count * 5) / 2 + c * 5;
      const py = 14 + row * 7;
      ctx.fillStyle = (row + c) % 3 === 0 ? "#8a1c24" : "#c7b299";
      ctx.fillRect(px, py, 4, 4);
    }
  }
  ctx.fillStyle = "#8f1922";
  ctx.fillRect(14, 96, 68, 28);
  ctx.fillStyle = "#c9a236";
  ctx.fillRect(20, 96, 4, 28);
  ctx.fillRect(62, 96, 4, 28);
});

const rollupTex = makePixelTexture(64, 128, (ctx, w, h) => {
  ctx.fillStyle = "#3b2c5e";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#e2dfd5";
  ctx.font = "bold 16px monospace";
  ctx.fillText("175", 12, 32);
  ctx.font = "7px monospace";
  ctx.fillText("ANIVERSARIO", 8, 44);
  ctx.fillText("SAN TELMO", 10, 54);
  ctx.fillText("1851-2026", 10, 68);
});

const pillarSignTex = makePixelTexture(32, 48, (ctx, w, h) => {
  ctx.fillStyle = "#08428c";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#e2dfd5";
  ctx.font = "bold 20px monospace";
  ctx.fillText("1", 10, 28);
});

const courtyardBrickTex = makePixelTexture(96, 96, (ctx, w, h) => {
  ctx.fillStyle = "#8c4a32";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#6e3723";
  for (let y = 0; y < h; y += 6) {
    ctx.fillRect(0, y, w, 1);
    const shift = (y / 6) % 2 === 0 ? 0 : 6;
    for (let x = shift; x < w; x += 12) {
      ctx.fillRect(x, y, 1, 6);
    }
  }
  ctx.fillStyle = "#26303d";
  ctx.fillRect(14, 18, 22, 28);
  ctx.fillRect(58, 18, 22, 28);
  ctx.strokeStyle = "#c9c6be";
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 18, 22, 28);
  ctx.strokeRect(58, 18, 22, 28);
});

const doorAseoTex = makePixelTexture(64, 128, (ctx, w, h) => {
  ctx.fillStyle = "#08428c";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#052b5c";
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, w - 4, h - 4);
  ctx.fillStyle = "#4ad6a8";
  ctx.fillRect(16, 26, 6, 6);
  ctx.fillRect(14, 34, 10, 16);
  ctx.fillRect(28, 24, 2, 28);
  ctx.fillRect(35, 26, 6, 6);
  ctx.fillRect(33, 34, 10, 16);
  ctx.save();
  ctx.translate(52, 66);
  ctx.rotate(-Math.PI / 2);
  ctx.font = "bold 7px monospace";
  ctx.fillText("As#o prØf€s0r@dØ", 0, 0);
  ctx.restore();
  ctx.fillStyle = "#9da3ad";
  ctx.fillRect(46, 68, 10, 3);
});

function makeGlitchDoorTex(weirdCode) {
  return makePixelTexture(64, 128, (ctx, w, h) => {
    ctx.fillStyle = "#08428c";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#052b5c";
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, w - 4, h - 4);
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(16, h); ctx.stroke();

    ctx.fillStyle = "#4ad6a8";
    ctx.font = weirdCode.length > 4 ? "bold 12px monospace" : "bold 16px monospace";
    ctx.fillText(weirdCode, 19, 44);

    ctx.font = "7px monospace";
    ctx.fillStyle = "rgba(74, 214, 168, 0.7)";
    ctx.fillText("†‡§∆", 20, 56);

    const tri = [[34, 96], [48, 96], [34, 110], [48, 110]];
    ctx.fillStyle = "#4ad6a8";
    tri.forEach(([tx, ty]) => {
      ctx.beginPath();
      ctx.moveTo(tx, ty + 11);
      ctx.lineTo(tx + 11, ty + 11);
      ctx.lineTo(tx + 11, ty);
      ctx.closePath();
      ctx.fill();
    });
    ctx.fillStyle = "#9da3ad";
    ctx.fillRect(19, 68, 10, 3);
  });
}

function makePosterBoardTex(variant = 0) {
  return makePixelTexture(96, 64, (ctx, w, h) => {
    ctx.fillStyle = variant % 2 === 0 ? "#08428c" : "#0a3875";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#04224a";
    ctx.lineWidth = 3;
    ctx.strokeRect(1, 1, w - 2, h - 2);

    ctx.fillStyle = "#e2dfd5";
    ctx.fillRect(34, 4, 28, 5);

    const posters = [
      { x: 8, y: 15, pw: 15, ph: 20, col: "#d9d4c7", acc: "#248f8d" },
      { x: 27, y: 13, pw: 15, ph: 24, col: "#1f324d", acc: "#e0c341" },
      { x: 45, y: 33, pw: 16, ph: 21, col: "#a82436", acc: "#f2ece1" },
      { x: 46, y: 11, pw: 14, ph: 18, col: "#ebe7dd", acc: "#111" },
      { x: 64, y: 12, pw: 13, ph: 17, col: "#d8dde6", acc: "#0e4c92" },
      { x: 76, y: 28, pw: 14, ph: 22, col: "#2e2938", acc: "#d92638" }
    ];
    posters.forEach((p, idx) => {
      const shift = ((idx + variant) % 3) - 1;
      ctx.fillStyle = p.col;
      ctx.fillRect(p.x, p.y + shift, p.pw, p.ph);
      ctx.fillStyle = p.acc;
      ctx.fillRect(p.x + 2, p.y + shift + 3, p.pw - 4, 4);
      ctx.fillRect(p.x + 2, p.y + shift + 10, p.pw - 6, 2);
    });
  });
}

const elevatorZeroTex = makePixelTexture(96, 128, (ctx, w, h) => {
  ctx.fillStyle = "#918f84";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#525049";
  ctx.lineWidth = 3;
  ctx.strokeRect(3, 3, w - 6, h - 6);
  ctx.fillStyle = "#45433d";
  ctx.fillRect(w / 2 - 1, 4, 2, h - 8);
  ctx.fillStyle = "#e8e6df";
  ctx.font = "bold 7px monospace";
  ctx.fillText("PLANTA", 12, 26);
  ctx.font = "bold 44px monospace";
  ctx.fillText("0", 12, 66);
  ctx.fillStyle = "#4a4842";
  ctx.fillRect(w - 14, 58, 6, 16);
});

const blueSignZeroTex = makePixelTexture(32, 48, (ctx, w, h) => {
  ctx.fillStyle = "#08428c";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#e2dfd5";
  ctx.font = "bold 20px monospace";
  ctx.fillText("0", 10, 34);
  ctx.fillRect(6, 10, 12, 2);
});

function makeWorkshopDoorTex(numLabel) {
  return makePixelTexture(64, 128, (ctx, w, h) => {
    ctx.fillStyle = "#08428c";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#052b5c";
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, w - 4, h - 4);
    ctx.fillStyle = "#e8e6df";
    ctx.font = "bold 16px monospace";
    ctx.fillText(numLabel, 10, 34);
    ctx.fillStyle = "#e8e6df";
    ctx.fillRect(28, 86, 8, 16);
    ctx.fillRect(28, 96, 18, 6);
    ctx.fillRect(40, 96, 6, 16);
  });
}

const glassCabinetTex = makePixelTexture(96, 64, (ctx, w, h) => {
  ctx.fillStyle = "#59544f";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#9a958c";
  ctx.fillRect(5, 5, w - 10, h - 10);
  ctx.fillStyle = "#c8c4b8";
  ctx.fillRect(10, 10, 32, 42);
  ctx.fillRect(52, 12, 34, 38);
  ctx.fillStyle = "#59544f";
  ctx.fillRect(w / 2 - 2, 4, 4, h - 8);
});

// ==========================================
// 5. LABERINTO DE PASILLOS (15 x 15 CELDAS)
// ==========================================
const CELL_SIZE = 3.4;
const WALL_H = 3.6;

const LEVEL_HEIGHT = 4.2;
const FLOOR_Y = { 0: 0.0, 1: LEVEL_HEIGHT, 2: LEVEL_HEIGHT * 2 };
let currentFloor = 1;

const GRIDS_BY_FLOOR = {
  1: [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,0,0,0,0,1,0,0,0,1],
    [1,0,1,0,1,0,1,1,1,0,1,0,1,0,1],
    [1,0,1,0,0,0,1,0,0,0,0,0,1,0,1],
    [1,0,1,1,1,1,1,0,1,1,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,1,0,0,0,0,0,1],
    [1,1,1,0,1,1,1,0,1,0,1,4,1,1,1],
    [1,0,0,0,1,0,0,0,0,0,1,3,1,2,1],
    [1,0,1,1,1,0,1,1,1,0,1,0,0,0,1],
    [1,0,0,0,0,0,1,0,0,0,0,0,1,0,1],
    [1,1,1,1,1,0,1,0,1,1,1,1,1,0,1],
    [1,2,2,2,1,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,1,1,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,1,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ],
  2: [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,1,0,0,0,0,1],
    [1,0,1,1,0,0,0,0,0,1,0,1,1,0,1],
    [1,0,1,0,0,0,0,0,0,0,0,1,0,0,1],
    [1,0,1,0,0,0,0,0,0,1,0,1,0,1,1],
    [1,0,0,0,1,1,0,1,1,1,0,0,0,0,1],
    [1,1,1,0,1,0,0,0,1,0,1,4,1,1,1],
    [1,0,0,0,1,0,1,0,0,0,1,3,1,0,1],
    [1,0,1,0,0,0,1,1,1,0,1,0,0,0,1],
    [1,0,1,1,1,0,0,0,1,0,0,0,1,0,1],
    [1,0,0,0,1,1,1,0,1,1,1,1,1,0,1],
    [1,1,1,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,1,1,1,0,1,1,1,0,1,0,1],
    [1,0,1,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ],
  0: [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,1,0,0,0,1],
    [1,0,1,1,1,1,1,1,1,0,1,0,1,0,1],
    [1,0,1,0,0,0,0,0,1,0,0,0,1,0,1],
    [1,0,1,0,1,1,1,0,1,1,1,0,1,0,1],
    [1,0,0,0,1,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,0,1,0,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,1,0,0,0,0,1,1,1,1],
    [1,0,1,1,1,0,1,0,1,1,1,0,0,0,1],
    [1,0,0,0,1,0,0,0,0,0,0,0,1,0,1],
    [1,1,1,0,1,1,1,1,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,1,0,0,0,1,0,1],
    [1,0,1,1,1,1,1,0,1,1,1,0,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ]
};

let MAZE_GRID = GRIDS_BY_FLOOR[1];

const ROWS = MAZE_GRID.length;
const COLS = MAZE_GRID[0].length;

function cellToWorld(r, c) {
  return {
    x: (c - COLS / 2 + 0.5) * CELL_SIZE,
    z: (r - ROWS / 2 + 0.5) * CELL_SIZE
  };
}

function worldToCell(x, z) {
  return {
    c: Math.floor(x / CELL_SIZE + COLS / 2),
    r: Math.floor(z / CELL_SIZE + ROWS / 2)
  };
}

// ==========================================
// 6. ESCENA 3D ESTILO PLAYSTATION 1 (PSX)
// ==========================================
const canvas = document.getElementById("game-canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
renderer.setSize(320, 240, false);

const scene = new THREE.Scene();
const SILENT_HILL_FOG = new THREE.Color(0x9da3aa);
const DARK_CORRIDOR_FOG = new THREE.Color(0x090b0f);

scene.background = SILENT_HILL_FOG.clone();
scene.fog = new THREE.FogExp2(0x9da3aa, 0.082);

renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType("local-floor");

const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 48);
const playerRig = new THREE.Group();
const startPos = cellToWorld(13, 2);
playerRig.position.set(startPos.x, 0, startPos.z);
camera.position.set(0, 1.62, 0);
playerRig.add(camera);
scene.add(playerRig);

const ambientLight = new THREE.AmbientLight(0x6d7480, 0.72);
scene.add(ambientLight);

const flashLight = new THREE.SpotLight(0xfff0d4, 1.35, 16, Math.PI / 4.0, 0.65, 1.25);
camera.add(flashLight);
camera.add(flashLight.target);
flashLight.target.position.set(0, 0, -1);

const vrReticle = new THREE.Mesh(
  new THREE.RingGeometry(0.014, 0.024, 16),
  new THREE.MeshBasicMaterial({ color: 0xe2dfd5, side: THREE.DoubleSide, depthTest: false })
);
vrReticle.position.set(0, 0, -1.2);
vrReticle.visible = false;
camera.add(vrReticle);

const vrHudCanvas = document.createElement("canvas");
vrHudCanvas.width = 512;
vrHudCanvas.height = 192;
const vrHudCtx = vrHudCanvas.getContext("2d");
const vrHudTex = new THREE.CanvasTexture(vrHudCanvas);
vrHudTex.magFilter = THREE.NearestFilter;
vrHudTex.minFilter = THREE.NearestFilter;

const vrHudPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(1.18, 0.42),
  new THREE.MeshBasicMaterial({ map: vrHudTex, transparent: true, depthTest: false, depthWrite: false })
);
vrHudPlane.renderOrder = 9999;
vrHudPlane.position.set(0, 0.28, -1.22);
vrHudPlane.visible = false;
camera.add(vrHudPlane);

let vrHudTimeout = null;
function showVrFloatingText(title, bodyText, durationMs = 5500) {
  vrHudCtx.fillStyle = "rgba(6, 7, 11, 0.92)";
  vrHudCtx.fillRect(0, 0, 512, 192);
  vrHudCtx.strokeStyle = "#d92638";
  vrHudCtx.lineWidth = 6;
  vrHudCtx.strokeRect(3, 3, 506, 186);

  vrHudCtx.fillStyle = "#d92638";
  vrHudCtx.font = "bold 18px monospace";
  vrHudCtx.fillText(title, 20, 34);

  vrHudCtx.fillStyle = "#e2dfd5";
  vrHudCtx.font = "20px monospace";
  const words = bodyText.split(" ");
  let line = "";
  let y = 68;
  for (const w of words) {
    const test = line + w + " ";
    if (vrHudCtx.measureText(test).width > 470) {
      vrHudCtx.fillText(line, 20, y);
      line = w + " ";
      y += 26;
    } else {
      line = test;
    }
  }
  vrHudCtx.fillText(line, 20, y);
  vrHudTex.needsUpdate = true;
  vrHudPlane.visible = true;

  clearTimeout(vrHudTimeout);
  vrHudTimeout = setTimeout(() => {
    vrHudPlane.visible = false;
  }, durationMs);
}

const vrControllers = [];
for (let i = 0; i < 2; i++) {
  const ctrl = renderer.xr.getController(i);
  ctrl.addEventListener("selectstart", () => {
    if (dialogueOpen) closeDialogue();
    else tryInteract();
  });
  playerRig.add(ctrl);
  vrControllers.push(ctrl);
}

const psxMeshes = [];
function createPSXMesh(geo, mat) {
  const m = new THREE.Mesh(geo, mat);
  m.userData.origPos = geo.attributes.position.array.slice();
  psxMeshes.push(m);
  return m;
}

const wallMat = new THREE.MeshLambertMaterial({ map: corridorWallTex });
const whitePlasterMat = new THREE.MeshLambertMaterial({ color: 0xd6d3cb });
const windowMullionMat = new THREE.MeshLambertMaterial({ color: 0x5c626b });
const clearGlassMat = new THREE.MeshBasicMaterial({ color: 0xbac2cc, transparent: true, opacity: 0.22 });
const frameGrayMat = new THREE.MeshLambertMaterial({ color: 0x3d414a });
const ceilingMat = new THREE.MeshLambertMaterial({ color: 0xb8b5ad });
const statueMat = new THREE.MeshLambertMaterial({ color: 0xd9d6ce });

const totalW = COLS * CELL_SIZE;
const totalD = ROWS * CELL_SIZE;
const mainFloorTex = terrazzoTex.clone();
mainFloorTex.needsUpdate = true;
mainFloorTex.wrapS = mainFloorTex.wrapT = THREE.RepeatWrapping;
mainFloorTex.repeat.set(COLS * 2, ROWS * 2);

const stairWellMinX = cellToWorld(7, 11).x - CELL_SIZE * 0.50;
const stairWellMaxX = cellToWorld(7, 11).x + CELL_SIZE * 0.50;
const stairWellMinZ = cellToWorld(6, 11).z - CELL_SIZE * 0.50;
const stairWellMaxZ = cellToWorld(7, 11).z + CELL_SIZE * 0.50;

function buildFloorSlabWithStairHole(baseY, floorMat, ceilMatRef) {
  const westW = stairWellMinX - (-totalW / 2);
  if (westW > 0.05) {
    const mW = new THREE.Mesh(new THREE.PlaneGeometry(westW, totalD), floorMat);
    mW.rotation.x = -Math.PI / 2;
    mW.position.set(-totalW / 2 + westW / 2, baseY, 0);
    scene.add(mW);
    const cW = new THREE.Mesh(new THREE.PlaneGeometry(westW, totalD), ceilMatRef);
    cW.rotation.x = Math.PI / 2;
    cW.position.set(-totalW / 2 + westW / 2, baseY + WALL_H, 0);
    scene.add(cW);
  }

  const eastW = (totalW / 2) - stairWellMaxX;
  if (eastW > 0.05) {
    const mE = new THREE.Mesh(new THREE.PlaneGeometry(eastW, totalD), floorMat);
    mE.rotation.x = -Math.PI / 2;
    mE.position.set(stairWellMaxX + eastW / 2, baseY, 0);
    scene.add(mE);
    const cE = new THREE.Mesh(new THREE.PlaneGeometry(eastW, totalD), ceilMatRef);
    cE.rotation.x = Math.PI / 2;
    cE.position.set(stairWellMaxX + eastW / 2, baseY + WALL_H, 0);
    scene.add(cE);
  }

  const holeW = stairWellMaxX - stairWellMinX;
  const northD = stairWellMinZ - (-totalD / 2);
  if (northD > 0.05) {
    const mN = new THREE.Mesh(new THREE.PlaneGeometry(holeW, northD), floorMat);
    mN.rotation.x = -Math.PI / 2;
    mN.position.set((stairWellMinX + stairWellMaxX) / 2, baseY, -totalD / 2 + northD / 2);
    scene.add(mN);
    const cN = new THREE.Mesh(new THREE.PlaneGeometry(holeW, northD), ceilMatRef);
    cN.rotation.x = Math.PI / 2;
    cN.position.set((stairWellMinX + stairWellMaxX) / 2, baseY + WALL_H, -totalD / 2 + northD / 2);
    scene.add(cN);
  }

  const southD = (totalD / 2) - stairWellMaxZ;
  if (southD > 0.05) {
    const mS = new THREE.Mesh(new THREE.PlaneGeometry(holeW, southD), floorMat);
    mS.rotation.x = -Math.PI / 2;
    mS.position.set((stairWellMinX + stairWellMaxX) / 2, baseY, stairWellMaxZ + southD / 2);
    scene.add(mS);
    const cS = new THREE.Mesh(new THREE.PlaneGeometry(holeW, southD), ceilMatRef);
    cS.rotation.x = Math.PI / 2;
    cS.position.set((stairWellMinX + stairWellMaxX) / 2, baseY + WALL_H, stairWellMaxZ + southD / 2);
    scene.add(cS);
  }
}

buildFloorSlabWithStairHole(FLOOR_Y[1], new THREE.MeshLambertMaterial({ map: mainFloorTex }), ceilingMat);
buildFloorSlabWithStairHole(FLOOR_Y[2], new THREE.MeshLambertMaterial({ map: mainFloorTex }), ceilingMat);

const p2StairRoof = new THREE.Mesh(
  new THREE.PlaneGeometry(stairWellMaxX - stairWellMinX, stairWellMaxZ - stairWellMinZ),
  ceilingMat
);
p2StairRoof.rotation.x = Math.PI / 2;
p2StairRoof.position.set((stairWellMinX + stairWellMaxX) / 2, FLOOR_Y[2] + WALL_H, (stairWellMinZ + stairWellMaxZ) / 2);
scene.add(p2StairRoof);

{
  const slabY = FLOOR_Y[2];
  const thickness = LEVEL_HEIGHT - WALL_H;
  const holeW = stairWellMaxX - stairWellMinX;
  const holeD = stairWellMaxZ - stairWellMinZ;
  const cx = (stairWellMinX + stairWellMaxX) / 2;
  const cz = (stairWellMinZ + stairWellMaxZ) / 2;
  const trimMat = new THREE.MeshLambertMaterial({ color: 0xd6d3cb });
  const northFascia = new THREE.Mesh(new THREE.BoxGeometry(holeW, thickness, 0.08), trimMat);
  northFascia.position.set(cx, slabY - thickness / 2, stairWellMinZ);
  scene.add(northFascia);
  const westFascia = new THREE.Mesh(new THREE.BoxGeometry(0.08, thickness, holeD), trimMat);
  westFascia.position.set(stairWellMinX, slabY - thickness / 2, cz);
  scene.add(westFascia);
  const eastFascia = new THREE.Mesh(new THREE.BoxGeometry(0.08, thickness, holeD), trimMat);
  eastFascia.position.set(stairWellMaxX, slabY - thickness / 2, cz);
  scene.add(eastFascia);
}

playerRig.position.set(startPos.x, FLOOR_Y[1], startPos.z);

const lobbyCenter = cellToWorld(12, 2);
const logoDecal = new THREE.Mesh(
  new THREE.PlaneGeometry(4.4, 3.6),
  new THREE.MeshLambertMaterial({ map: floorLogoTex })
);
logoDecal.rotation.x = -Math.PI / 2;
logoDecal.position.set(lobbyCenter.x, FLOOR_Y[1] + 0.015, lobbyCenter.z + 1.1);
scene.add(logoDecal);

// ==========================================
// CONSTRUCCIÓN DE LA CRISTALERA DE 3 VANOS + PATIO INTERIOR CON NIEBLA SILENT HILL
// ==========================================
function buildCourtyardAndGlassWall(targetParent = scene) {
  const glassCenter = cellToWorld(11, 2);
  const glassZ = glassCenter.z - 0.35;
  const totalSpanW = CELL_SIZE * 3;

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(totalSpanW, 0.42, 0.38), whitePlasterMat);
  lintel.position.set(glassCenter.x, WALL_H - 0.21, glassZ);
  targetParent.add(lintel);

  [-CELL_SIZE * 0.52, CELL_SIZE * 0.52].forEach((offsetX, idx) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.42, WALL_H, 0.42), whitePlasterMat);
    pillar.position.set(glassCenter.x + offsetX, WALL_H / 2, glassZ);
    targetParent.add(pillar);

    if (idx === 1) {
      const sign1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.36, 0.04),
        new THREE.MeshLambertMaterial({ map: pillarSignTex })
      );
      sign1.position.set(glassCenter.x + offsetX, 1.48, glassZ + 0.22);
      targetParent.add(sign1);
    }
  });

  const bayCentersX = [glassCenter.x - CELL_SIZE * 1.01, glassCenter.x, glassCenter.x + CELL_SIZE * 1.01];
  const bayWidths = [CELL_SIZE * 0.88, CELL_SIZE * 0.94, CELL_SIZE * 0.88];

  bayCentersX.forEach((bx, bIdx) => {
    const bw = bayWidths[bIdx];
    const bayH = WALL_H - 0.42;

    const pane = new THREE.Mesh(new THREE.BoxGeometry(bw, bayH, 0.06), clearGlassMat);
    pane.position.set(bx, bayH / 2, glassZ);
    targetParent.add(pane);

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.09, 0.14), windowMullionMat);
    topBar.position.set(bx, bayH - 0.04, glassZ);
    targetParent.add(topBar);

    const botBar = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.09, 0.14), windowMullionMat);
    botBar.position.set(bx, 0.045, glassZ);
    targetParent.add(botBar);

    const vOffsets = bIdx === 1 ? [-bw * 0.32, 0, bw * 0.32] : [-bw * 0.18, bw * 0.22];
    vOffsets.forEach((vx) => {
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, bayH, 0.14), windowMullionMat);
      vBar.position.set(bx + vx, bayH / 2, glassZ);
      targetParent.add(vBar);
    });

    [0.95, 1.85, 2.55].forEach((hy, hIdx) => {
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(bw * (hIdx === 1 ? 0.65 : 1.0), 0.08, 0.14), windowMullionMat);
      hBar.position.set(bx + (hIdx === 1 ? (bIdx % 2 === 0 ? -0.25 : 0.25) : 0), hy, glassZ);
      targetParent.add(hBar);
    });
  });

  const patioZ = glassZ - 3.6;

  const patioFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 9),
    new THREE.MeshLambertMaterial({ color: 0x7b7870 })
  );
  patioFloor.rotation.x = -Math.PI / 2;
  patioFloor.position.set(glassCenter.x, 0.02, patioZ);
  targetParent.add(patioFloor);

  const backBrickWall = new THREE.Mesh(
    new THREE.BoxGeometry(13.5, 5.2, 0.4),
    new THREE.MeshLambertMaterial({ map: courtyardBrickTex })
  );
  backBrickWall.position.set(glassCenter.x, 2.6, glassZ - 7.4);
  targetParent.add(backBrickWall);

  const leftGallery = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 4.8, 7.6),
    whitePlasterMat
  );
  leftGallery.position.set(glassCenter.x - 5.6, 2.4, patioZ);
  targetParent.add(leftGallery);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.24, 4.6, 6),
    new THREE.MeshLambertMaterial({ color: 0x5c5146 })
  );
  trunk.position.set(glassCenter.x + 1.35, 2.3, glassZ - 4.4);
  targetParent.add(trunk);

  const foliage = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.15, 0),
    new THREE.MeshLambertMaterial({ color: 0x435444 })
  );
  foliage.position.set(glassCenter.x + 1.35, 4.2, glassZ - 4.4);
  targetParent.add(foliage);

  [
    { x: glassCenter.x - 2.9, z: glassZ - 1.3, s: 0.45 },
    { x: glassCenter.x + 0.4, z: glassZ - 1.9, s: 0.55 },
    { x: glassCenter.x + 2.6, z: glassZ - 1.4, s: 0.48 }
  ].forEach((pl) => {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.18, 0.36, 6),
      new THREE.MeshLambertMaterial({ color: 0x7d4531 })
    );
    pot.position.set(pl.x, 0.18, pl.z);
    targetParent.add(pot);

    const bush = new THREE.Mesh(
      new THREE.DodecahedronGeometry(pl.s, 0),
      new THREE.MeshLambertMaterial({ color: 0x485947 })
    );
    bush.position.set(pl.x, 0.48, pl.z);
    targetParent.add(bush);
  });

  const patioLight = new THREE.PointLight(0xd4dce6, 1.35, 14);
  patioLight.position.set(glassCenter.x, 2.6, glassZ - 2.2);
  targetParent.add(patioLight);

  const fogSpriteTex = makePixelTexture(64, 64, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(218, 224, 232, 0.52)");
    g.addColorStop(0.55, "rgba(195, 202, 212, 0.26)");
    g.addColorStop(1, "rgba(180, 188, 198, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });

  const fogLayers = [];
  for (let i = 0; i < 7; i++) {
    const layer = new THREE.Mesh(
      new THREE.PlaneGeometry(11.5, 4.4),
      new THREE.MeshBasicMaterial({
        map: fogSpriteTex,
        transparent: true,
        opacity: 0.48,
        depthWrite: false
      })
    );
    layer.position.set(
      glassCenter.x + (i % 2 === 0 ? -0.6 : 0.6),
      1.75 + (i % 3) * 0.25,
      glassZ - 0.85 - i * 0.85
    );
    targetParent.add(layer);
    fogLayers.push({ mesh: layer, baseX: layer.position.x, phase: i * 1.1 });
  }
  return fogLayers;
}

const patioGroupP1 = new THREE.Group();
patioGroupP1.position.y = FLOOR_Y[1];
scene.add(patioGroupP1);
const patioFogLayers = buildCourtyardAndGlassWall(patioGroupP1);

// ==========================================
// SECTORES CON LUZ ROJO INTENSO EN EL INTERIOR DEL LABERINTO
// ==========================================
function isRedSector(r, c) {
  const inNorthRed = (r >= 1 && r <= 4 && c >= 5 && c <= 9);
  const inSouthEastRed = (r >= 11 && r <= 13 && c >= 9 && c <= 13);
  return inNorthRed || inSouthEastRed;
}

const corridorLights = [];
const blockGeo = new THREE.BoxGeometry(CELL_SIZE, WALL_H, CELL_SIZE);

[0, 1, 2].forEach((fl) => {
  const grid = GRIDS_BY_FLOOR[fl];
  const baseY = FLOOR_Y[fl];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = grid[r][c];
      const pos = cellToWorld(r, c);

      if (cell === 1) {
        if (fl === 1 && r === 10 && c >= 1 && c <= 3) continue;
        // Hueco para la puerta trasera de huida del Aula 2.7 (pared norte en r=0, c=7)
        if (fl === 2 && r === 0 && c === 7) continue;
        const wallBlock = new THREE.Mesh(blockGeo, wallMat);
        wallBlock.position.set(pos.x, baseY + WALL_H / 2, pos.z);
        scene.add(wallBlock);
      } else if (cell === 0 || cell === 3 || cell === 4) {
        const redRoom = (fl === 1) && isRedSector(r, c);
        if (redRoom && ((r + c) % 2 === 0)) {
          const tube = new THREE.Mesh(
            new THREE.BoxGeometry(0.22, 0.09, 1.25),
            new THREE.MeshBasicMaterial({ color: 0xff1122 })
          );
          tube.position.set(pos.x, baseY + WALL_H - 0.06, pos.z);
          scene.add(tube);

          const pLight = new THREE.PointLight(0xff0818, 1.95, 11.5);
          pLight.position.set(pos.x, baseY + WALL_H - 0.35, pos.z);
          scene.add(pLight);
          corridorLights.push({ light: pLight, tube, phase: r * 1.3 + c * 0.9, isRed: true, floor: fl });
        } else if (!redRoom && ((r % 3 === 1 && c % 3 === 1) || (r === 11 && c === 5))) {
          const isFloodZone = (fl === 0 && r <= 5);
          if (isFloodZone && (r + c) % 4 !== 0) continue;
          const tube = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.08, 1.1),
            new THREE.MeshBasicMaterial({ color: isFloodZone ? 0x6a8299 : 0xdcebff })
          );
          tube.position.set(pos.x, baseY + WALL_H - 0.06, pos.z);
          scene.add(tube);

          const pLight = new THREE.PointLight(isFloodZone ? 0x4b6580 : 0xaecbff, isFloodZone ? 0.35 : 0.65, 8.2);
          pLight.position.set(pos.x, baseY + WALL_H - 0.35, pos.z);
          scene.add(pLight);
          corridorLights.push({ light: pLight, tube, phase: r * 1.3 + c * 0.9, isRed: false, floor: fl });
        }
      }
    }
  }
});

// =========================================================================
// ESCALERAS
// =========================================================================
const marbleMat = new THREE.MeshLambertMaterial({ color: 0xd8d5cd });
const antiSlipMat = new THREE.MeshLambertMaterial({ color: 0x3b3834 });
const greyRailMat = new THREE.MeshLambertMaterial({ color: 0x6c737d });
const woodHandrailMat = new THREE.MeshLambertMaterial({ color: 0x5c3622 });

const zSingleStairStart = cellToWorld(7, 11).z + CELL_SIZE * 0.46;
const zSingleStairEnd = cellToWorld(6, 11).z - CELL_SIZE * 0.46;

function buildSingleUpStairFlight() {
  const fromY = FLOOR_Y[1];
  const toY = FLOOR_Y[2];
  const steps = 18;
  const dy = (toY - fromY) / steps;
  const dz = (zSingleStairEnd - zSingleStairStart) / steps;
  const wx = cellToWorld(7, 11).x;
  const stepW = CELL_SIZE * 0.94;

  for (let i = 0; i < steps; i++) {
    const sy = fromY + dy * (i + 0.5);
    const sz = zSingleStairStart + dz * (i + 0.5);

    const tread = new THREE.Mesh(
      new THREE.BoxGeometry(stepW, Math.abs(dy) + 0.08, Math.abs(dz) + 0.10),
      marbleMat
    );
    tread.position.set(wx, sy, sz);
    scene.add(tread);

    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(stepW * 0.94, 0.025, 0.05),
      antiSlipMat
    );
    strip.position.set(wx, sy + Math.abs(dy) * 0.5 + 0.02, sz + Math.abs(dz) * 0.35);
    scene.add(strip);
  }

  const lengthZ = zSingleStairEnd - zSingleStairStart;
  const slopeLen = Math.hypot(toY - fromY, lengthZ);
  const pitchAngle = Math.atan2(toY - fromY, -lengthZ);

  [-stepW * 0.46, stepW * 0.46].forEach((xOff) => {
    const topWood = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, slopeLen), woodHandrailMat);
    topWood.position.set(wx + xOff, (fromY + toY) / 2 + 0.90, (zSingleStairStart + zSingleStairEnd) / 2);
    topWood.rotation.x = pitchAngle;
    scene.add(topWood);

    [0.32, 0.60].forEach((hOff) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, slopeLen), greyRailMat);
      bar.position.set(wx + xOff, (fromY + toY) / 2 + hOff, (zSingleStairStart + zSingleStairEnd) / 2);
      bar.rotation.x = pitchAngle;
      scene.add(bar);
    });
  });

  const p2GuardEast = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, CELL_SIZE * 1.92), woodHandrailMat);
  p2GuardEast.position.set(wx + stepW * 0.47, toY + 0.46, (zSingleStairStart + zSingleStairEnd) / 2);
  scene.add(p2GuardEast);
}
buildSingleUpStairFlight();

const interactables = [];
const slammingDoors = [];

function registerInteractable(mesh, id, title, text) {
  mesh.userData.interactable = { id, title, text, found: false };
  interactables.push(mesh);
}

let floodedDownStairWater = null;
function buildFloodedDownwardStairs() {
  const y1 = FLOOR_Y[1];
  const wx = cellToWorld(7, 13).x;
  const zStart = cellToWorld(7, 13).z + CELL_SIZE * 0.46;
  const zEnd = cellToWorld(7, 13).z - CELL_SIZE * 0.46;
  const stepW = CELL_SIZE * 0.94;
  const steps = 8;

  for (let i = 0; i < steps; i++) {
    const sy = y1 - 0.14 * (i + 0.5);
    const sz = zStart + ((zEnd - zStart) / steps) * (i + 0.5);
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(stepW, 0.16, Math.abs((zEnd - zStart) / steps) + 0.06),
      new THREE.MeshLambertMaterial({ color: 0x5c6670 })
    );
    step.position.set(wx, sy, sz);
    scene.add(step);
  }

  const downWaterTex = makePixelTexture(64, 64, (ctx, w, h) => {
    ctx.fillStyle = "rgba(10, 32, 46, 0.88)";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(64, 128, 158, 0.42)";
    for (let i = 0; i < 45; i++) {
      ctx.fillRect(Math.random() * w, Math.random() * h, 12, 2);
    }
  });
  downWaterTex.wrapS = downWaterTex.wrapT = THREE.RepeatWrapping;
  downWaterTex.repeat.set(3, 3);

  floodedDownStairWater = new THREE.Mesh(
    new THREE.PlaneGeometry(CELL_SIZE * 0.96, CELL_SIZE * 0.96),
    new THREE.MeshLambertMaterial({
      map: downWaterTex,
      transparent: true,
      opacity: 0.90,
      color: 0x16425b
    })
  );
  floodedDownStairWater.rotation.x = -Math.PI / 2;
  floodedDownStairWater.position.set(wx, y1 + 0.06, cellToWorld(7, 13).z);
  scene.add(floodedDownStairWater);

  const waterTrigger = new THREE.Mesh(
    new THREE.BoxGeometry(CELL_SIZE * 0.9, 1.4, CELL_SIZE * 0.9),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  waterTrigger.position.set(wx, y1 + 0.7, cellToWorld(7, 13).z);
  scene.add(waterTrigger);
  registerInteractable(
    waterTrigger,
    "flooded_stairs_down",
    "ESCALERAS INUNDADAS · PLANTA INFERIOR",
    "El agua negra y helada cubre por completo las escaleras que bajan. Es imposible pasar por ahí."
  );
}
buildFloodedDownwardStairs();

// ==========================================
// 7. ELEMENTOS DE LA ENTRADA Y PUERTAS DEL LABERINTO
// ==========================================
function hasSolidWallBehind(r, c, side) {
  let wr = r, wc = c;
  if (side === "N") wr -= 1;
  if (side === "S") wr += 1;
  if (side === "W") wc -= 1;
  if (side === "E") wc += 1;
  if (wr < 0 || wr >= ROWS || wc < 0 || wc >= COLS) return false;
  if (wr === 10 && wc >= 1 && wc <= 3) return false;
  return MAZE_GRID[wr][wc] === 1;
}

const p1EntitiesGroup = new THREE.Group();
p1EntitiesGroup.position.y = FLOOR_Y[1];
scene.add(p1EntitiesGroup);

function placeWallMountedDoorUnit(r, c, wallSide, weirdCode, inverted = false, withBoard = true, inspectData = null, canSlam = false) {
  if (!hasSolidWallBehind(r, c, wallSide)) {
    const fallbackSides = ["N", "S", "W", "E"].filter(s => hasSolidWallBehind(r, c, s));
    if (fallbackSides.length === 0) return null;
    wallSide = fallbackSides[0];
  }

  const pos = cellToWorld(r, c);
  const half = CELL_SIZE / 2 - 0.04;
  const doorTex = makeGlitchDoorTex(weirdCode);
  const boardTex = makePosterBoardTex(r * 3 + c);

  let doorMesh, signMesh, boardMesh;
  const doorH = 2.28;
  const doorW = 1.18;
  const doorCenterY = inverted ? (WALL_H - doorH / 2) : (doorH / 2);
  const signCenterY = inverted ? (WALL_H - doorH - 0.24) : (doorH + 0.24);

  const frameMat = new THREE.MeshLambertMaterial({ color: 0x052859 });
  const voidMat = new THREE.MeshBasicMaterial({ color: 0x020204 });
  const doorLeafMat = new THREE.MeshLambertMaterial({ map: doorTex, color: 0x9aa4b2 });

  if (wallSide === "W" || wallSide === "E") {
    const xWall = wallSide === "W" ? pos.x - half : pos.x + half;
    const inward = wallSide === "W" ? 1 : -1;
    const centerZ = pos.z - 0.55;

    const voidMesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, doorH - 0.04, doorW - 0.04), voidMat);
    voidMesh.position.set(xWall + inward * 0.01, doorCenterY, centerZ);
    p1EntitiesGroup.add(voidMesh);

    const jambTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, doorW + 0.14), frameMat);
    jambTop.position.set(xWall + inward * 0.04, doorCenterY + (inverted ? -doorH / 2 : doorH / 2), centerZ);
    p1EntitiesGroup.add(jambTop);

    [-doorW / 2 - 0.04, doorW / 2 + 0.04].forEach((zOff) => {
      const jambSide = new THREE.Mesh(new THREE.BoxGeometry(0.16, doorH + 0.04, 0.08), frameMat);
      jambSide.position.set(xWall + inward * 0.04, doorCenterY, centerZ + zOff);
      p1EntitiesGroup.add(jambSide);
    });

    const hingeGroup = new THREE.Group();
    const hingeZ = centerZ - doorW / 2;
    hingeGroup.position.set(xWall + inward * 0.10, doorCenterY, hingeZ);

    doorMesh = createPSXMesh(
      new THREE.BoxGeometry(0.12, doorH - 0.04, doorW - 0.04),
      doorLeafMat
    );
    doorMesh.position.set(0, 0, (doorW - 0.04) / 2);
    if (inverted) doorMesh.rotation.x = Math.PI;
    hingeGroup.add(doorMesh);
    p1EntitiesGroup.add(hingeGroup);

    if (canSlam) {
      const openAngle = inward * 0.52;
      hingeGroup.rotation.y = openAngle;
      slammingDoors.push({
        group: hingeGroup,
        closedAngle: 0,
        openAngle,
        state: "open",
        timer: 0,
        worldPos: new THREE.Vector3(xWall + inward * 0.2, FLOOR_Y[1] + 1.5, centerZ)
      });
    }

    signMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.28, 0.20),
      new THREE.MeshLambertMaterial({ color: 0x734a2e })
    );
    signMesh.position.set(xWall + inward * 0.02, signCenterY, centerZ);
    p1EntitiesGroup.add(signMesh);

    if (withBoard) {
      boardMesh = createPSXMesh(
        new THREE.BoxGeometry(0.08, 1.12, 1.48),
        new THREE.MeshLambertMaterial({ map: boardTex })
      );
      boardMesh.position.set(xWall + inward * 0.02, 1.56, pos.z + 0.88);
      p1EntitiesGroup.add(boardMesh);
    }
  } else {
    const zWall = wallSide === "N" ? pos.z - half : pos.z + half;
    const inward = wallSide === "N" ? 1 : -1;
    const centerX = pos.x + 0.55;

    const voidMesh = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.04, doorH - 0.04, 0.06), voidMat);
    voidMesh.position.set(centerX, doorCenterY, zWall + inward * 0.01);
    p1EntitiesGroup.add(voidMesh);

    const jambTop = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.14, 0.08, 0.16), frameMat);
    jambTop.position.set(centerX, doorCenterY + (inverted ? -doorH / 2 : doorH / 2), zWall + inward * 0.04);
    p1EntitiesGroup.add(jambTop);

    [-doorW / 2 - 0.04, doorW / 2 + 0.04].forEach((xOff) => {
      const jambSide = new THREE.Mesh(new THREE.BoxGeometry(0.08, doorH + 0.04, 0.16), frameMat);
      jambSide.position.set(centerX + xOff, doorCenterY, zWall + inward * 0.04);
      p1EntitiesGroup.add(jambSide);
    });

    const hingeGroup = new THREE.Group();
    const hingeX = centerX - doorW / 2;
    hingeGroup.position.set(hingeX, doorCenterY, zWall + inward * 0.10);

    doorMesh = createPSXMesh(
      new THREE.BoxGeometry(doorW - 0.04, doorH - 0.04, 0.12),
      doorLeafMat
    );
    doorMesh.position.set((doorW - 0.04) / 2, 0, 0);
    if (inverted) doorMesh.rotation.z = Math.PI;
    hingeGroup.add(doorMesh);
    p1EntitiesGroup.add(hingeGroup);

    if (canSlam) {
      const openAngle = -inward * 0.52;
      hingeGroup.rotation.y = openAngle;
      slammingDoors.push({
        group: hingeGroup,
        closedAngle: 0,
        openAngle,
        state: "open",
        timer: 0,
        worldPos: new THREE.Vector3(centerX, FLOOR_Y[1] + 1.5, zWall + inward * 0.2)
      });
    }

    signMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.20, 0.28, 0.08),
      new THREE.MeshLambertMaterial({ color: 0x734a2e })
    );
    signMesh.position.set(centerX, signCenterY, zWall + inward * 0.02);
    p1EntitiesGroup.add(signMesh);

    if (withBoard) {
      boardMesh = createPSXMesh(
        new THREE.BoxGeometry(1.48, 1.12, 0.08),
        new THREE.MeshLambertMaterial({ map: boardTex })
      );
      boardMesh.position.set(pos.x - 0.88, 1.56, zWall + inward * 0.02);
      p1EntitiesGroup.add(boardMesh);
    }
  }

  if (inspectData) {
    registerInteractable(doorMesh, inspectData.id, inspectData.title, inspectData.text);
  }
  return { doorMesh, boardMesh };
}

const WEIRD_DOORS = [
  { r: 11, c: 7,  side: "N", code: "1.§2", inverted: false, board: true, slam: true, info: {
    id: "door_weird_1",
    title: "PUERTA [ 1.§2 ] · PASILLO SUR",
    text: "Estaba entreabierta y se cerró de golpe en cuanto te acercaste. El pestillo está helado."
  }},
  { r: 11, c: 11, side: "N", code: "9.4¥", inverted: true,  board: true, slam: true, info: {
    id: "door_inv_1",
    title: "PUERTA INVERTIDA [ 9.4¥ ]",
    text: "Bajo la luz roja intensa de esta sala, la puerta entera cuelga boca abajo desde el techo y se cierra sola al pasar."
  }},
  { r: 13, c: 9,  side: "S", code: "0.0¿", inverted: false, board: true, slam: true, info: null },
  { r: 13, c: 12, side: "N", code: "Ø.7#", inverted: true,  board: true, slam: true, info: null },
  { r: 9,  c: 3,  side: "S", code: "1.∞1", inverted: false, board: true, slam: true, info: null },
  { r: 7,  c: 5,  side: "W", code: "3.≠8", inverted: true,  board: true, slam: true, info: {
    id: "door_weird_2",
    title: "PUERTA INVERTIDA [ 3.≠8 ] · GALERÍA CENTRAL",
    text: "Montada al revés sobre el muro blanco. El panel azul contiguo muestra carteles distorsionados con fecha de 1851."
  }},
  { r: 7,  c: 9,  side: "N", code: "6.¶6", inverted: false, board: true, slam: true, info: null },
  { r: 7,  c: 13, side: "E", code: "2.Ø5", inverted: true,  board: true, slam: true, info: null },
  { r: 5,  c: 3,  side: "N", code: "4.∆9", inverted: false, board: true, slam: true, info: null },
  { r: 5,  c: 11, side: "N", code: "7.¿1", inverted: true,  board: true, slam: true, info: null },
  { r: 3,  c: 1,  side: "W", code: "1.4‡", inverted: false, board: true, slam: true, info: {
    id: "door_14",
    title: "AULA [ 1.4‡ ] · TALLER DE GRABADO",
    text: "Sobre el tablón azul pegado a la pared hay un croquis tachado: 'La única puerta derecha y estable es la 1.8 en el extremo noreste'."
  }},
  { r: 3,  c: 9,  side: "S", code: "8.§0", inverted: true,  board: true, slam: true, info: null },
  { r: 1,  c: 7,  side: "N", code: "5.¥3", inverted: false, board: true, slam: true, info: null },
  { r: 1,  c: 13, side: "N", code: "1.8",  inverted: false, board: true, slam: false, info: {
    id: "door_18",
    title: "AULA [ 1.8 ] · SALIDA DEL LABERINTO",
    text: "¡La única puerta con numeración intacta y colocada al derecho! Al girar la manilla cede con un crujido y entra el aire fresco de la noche."
  }}
];

WEIRD_DOORS.forEach((d) => {
  placeWallMountedDoorUnit(d.r, d.c, d.side, d.code, d.inverted, d.board, d.info, d.slam);
});

if (hasSolidWallBehind(9, 5, "W")) {
  const pAseo = cellToWorld(9, 5);
  const doorAseo = createPSXMesh(
    new THREE.BoxGeometry(0.10, 2.28, 1.18),
    new THREE.MeshLambertMaterial({ map: doorAseoTex })
  );
  doorAseo.position.set(pAseo.x - CELL_SIZE / 2 + 0.05, 1.14, pAseo.z);
  p1EntitiesGroup.add(doorAseo);
  registerInteractable(
    doorAseo,
    "door_aseo",
    "PUERTA · As#o prØf€s0r@dØ",
    "Cerrada con llave por dentro. Al pegar la oreja escuchas una respiración agitada que sube y baja al mismo ritmo que la tuya."
  );
}

const wallPanels = [
  { r: 9,  c: 1,  side: "W", glass: true },
  { r: 7,  c: 7,  side: "N", glass: true },
  { r: 5,  c: 6,  side: "S", glass: false },
  { r: 3,  c: 4,  side: "S", glass: true },
  { r: 1,  c: 2,  side: "N", glass: false },
  { r: 13, c: 8,  side: "N", glass: false },
  { r: 11, c: 9,  side: "S", glass: true },
  { r: 5,  c: 13, side: "E", glass: false }
];

wallPanels.forEach((b, idx) => {
  if (!hasSolidWallBehind(b.r, b.c, b.side)) return;
  const pos = cellToWorld(b.r, b.c);
  const half = CELL_SIZE / 2 - 0.05;
  const mat = new THREE.MeshLambertMaterial({
    map: b.glass ? glassCabinetTex : makePosterBoardTex(idx + 3)
  });
  const mesh = new THREE.Mesh(
    b.side === "W" || b.side === "E"
      ? new THREE.BoxGeometry(0.08, 1.15, 1.75)
      : new THREE.BoxGeometry(1.75, 1.15, 0.08),
    mat
  );
  if (b.side === "W") mesh.position.set(pos.x - half, 1.55, pos.z);
  if (b.side === "E") mesh.position.set(pos.x + half, 1.55, pos.z);
  if (b.side === "N") mesh.position.set(pos.x, 1.55, pos.z - half);
  if (b.side === "S") mesh.position.set(pos.x, 1.55, pos.z + half);
  p1EntitiesGroup.add(mesh);
});

function buildStatue(x, z, hasHead = true, pedColor = 0x6b5648) {
  const g = new THREE.Group();
  const ped = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.82, 0.85), new THREE.MeshLambertMaterial({ color: pedColor }));
  ped.position.y = 0.41;
  g.add(ped);

  const torso = createPSXMesh(new THREE.CylinderGeometry(0.24, 0.30, 1.2, 7), statueMat);
  torso.position.y = 1.42;
  g.add(torso);

  if (hasHead) {
    const head = createPSXMesh(new THREE.DodecahedronGeometry(0.20, 0), statueMat);
    head.position.y = 2.18;
    g.add(head);
  }
  g.position.set(x, 0, z);
  p1EntitiesGroup.add(g);
  return torso;
}

function addBinsPair(x, z) {
  const bY = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.68, 0.38), new THREE.MeshLambertMaterial({ color: 0xb8961e }));
  bY.position.set(x, 0.34, z);
  p1EntitiesGroup.add(bY);
  const bB = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.68, 0.38), new THREE.MeshLambertMaterial({ color: 0x0e4c92 }));
  bB.position.set(x + 0.42, 0.34, z);
  p1EntitiesGroup.add(bB);
}

// =========================================================================
// ELEMENTOS DE PLANTA 2 (AULA 2.7 + 5 RESTOS DESAGRADABLES OCULTOS + HUIDA)
// =========================================================================
let floatingCirclesGroup = null;
let floatingCircles = [];
let floatingSphereLight = null;
const sphereRoomCenter = cellToWorld(2, 6);
let lastHeadacheNoticeTime = -10;

const grotesqueItems = [];
let grotesqueFoundCount = 0;
let alarmActive = false;
let gameEnded = false;
let backExitDoorGroup = null;
let backExitDoorOpen = false;
let backExitWhiteLight = null;
const backExitWorldPos = new THREE.Vector3(cellToWorld(1, 7).x, FLOOR_Y[2], cellToWorld(1, 7).z - CELL_SIZE * 0.48);

function buildUpperFloorAnomalies() {
  const y2 = FLOOR_Y[2];
  const roomGroup = new THREE.Group();
  roomGroup.position.set(sphereRoomCenter.x, y2, sphereRoomCenter.z);
  scene.add(roomGroup);

  // 1. Puerta azul "2.7" abierta de par en par en la entrada del aula (r=5, c=6)
  const doorEntrancePos = cellToWorld(5, 6);
  const door27Tex = makePixelTexture(64, 128, (ctx, w, h) => {
    ctx.fillStyle = "#0b458c";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#062957";
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, w - 4, h - 4);
    ctx.fillStyle = "#d9d626";
    ctx.font = "bold 24px monospace";
    ctx.fillText("2.7", 8, 56);
  });
  const openDoor27 = createPSXMesh(
    new THREE.BoxGeometry(0.10, 2.32, 1.24),
    new THREE.MeshLambertMaterial({ map: door27Tex })
  );
  openDoor27.position.set(doorEntrancePos.x + 0.62, y2 + 1.16, doorEntrancePos.z - 0.85);
  openDoor27.rotation.y = 0.22;
  scene.add(openDoor27);
  registerInteractable(
    openDoor27,
    "p2_open_door_27",
    "AULA [ 2.7 ] · PUERTA ABIERTA",
    "La puerta azul marcada con el número 2.7 en amarillo está abierta. De su interior emana una vibración que retumba en las sienes."
  );

  // 2. Arquitectura del aula: viga blanca transversal y tubos fluorescentes
  const beamMat = new THREE.MeshLambertMaterial({ color: 0xe3e0d8 });
  const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(CELL_SIZE * 4.8, 0.48, 0.42), beamMat);
  crossBeam.position.set(0, WALL_H - 0.24, -0.35);
  roomGroup.add(crossBeam);

  [
    { x: -2.4, z: -1.8 }, { x: 2.2, z: -1.8 },
    { x: -2.4, z:  1.6 }, { x: 2.2, z:  1.6 }
  ].forEach((flPos) => {
    const lamp = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.08, 0.16),
      new THREE.MeshBasicMaterial({ color: 0xf7f5eb })
    );
    lamp.position.set(flPos.x, WALL_H - 0.05, flPos.z);
    roomGroup.add(lamp);
  });

  // 3. Dos ventanales al fondo (pared norte) dejando hueco central para la puerta trasera de huida
  const windowBackTex = makePixelTexture(128, 96, (ctx, w, h) => {
    ctx.fillStyle = "#d9d6ce";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#161a24";
    ctx.fillRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = "#b5ab99";
    ctx.fillRect(w / 2 + 2, 8, w / 2 - 10, h - 34);
    ctx.fillStyle = "#8c8273";
    for (let py = 10; py < h - 26; py += 4) {
      ctx.fillRect(w / 2 + 2, py, w / 2 - 10, 1);
    }
    ctx.fillStyle = "#f2efe9";
    [[24, 34], [38, 28], [28, 48], [44, 46]].forEach(([sx, sy]) => {
      ctx.fillRect(sx - 3, sy, 7, 1);
      ctx.fillRect(sx, sy - 3, 1, 7);
      ctx.fillRect(sx - 2, sy - 2, 5, 5);
    });
    ctx.strokeStyle = "#f0ede6";
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = "#f0ede6";
    ctx.fillRect(w / 2 - 2, 4, 4, h - 8);
    ctx.fillRect(4, h - 26, w - 8, 4);
  });

  [
    { x: -2.65, w: 2.15 },
    { x:  1.15, w: 1.55 }
  ].forEach((win) => {
    const winMesh = new THREE.Mesh(
      new THREE.BoxGeometry(win.w, 1.85, 0.10),
      new THREE.MeshLambertMaterial({ map: windowBackTex })
    );
    winMesh.position.set(win.x, 1.95, -CELL_SIZE * 1.48);
    roomGroup.add(winMesh);

    const acUnit = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.30, 0.24),
      new THREE.MeshLambertMaterial({ color: 0xebe8e1 })
    );
    acUnit.position.set(win.x + (win.x < 0 ? -0.25 : 0.15), 3.12, -CELL_SIZE * 1.42);
    roomGroup.add(acUnit);
  });

  // PUERTA TRASERA DE HUIDA EN EL AULA 2.7 (pared norte, x = +3.4 local = celda (1, 7))
  const backDoorX = CELL_SIZE;
  const backDoorZ = -CELL_SIZE * 1.48;

  // Cabina luminosa blanca detrás de la puerta trasera
  const whiteVoidRoom = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 3.6, 3.2),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.BackSide })
  );
  whiteVoidRoom.position.set(backDoorX, 1.8, backDoorZ - 1.62);
  roomGroup.add(whiteVoidRoom);

  const whitePortalGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.36, 2.38),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  whitePortalGlow.position.set(backDoorX, 1.19, backDoorZ - 0.05);
  roomGroup.add(whitePortalGlow);

  backExitWhiteLight = new THREE.PointLight(0xffffff, 0.0, 18);
  backExitWhiteLight.position.set(backDoorX, 1.7, backDoorZ - 0.4);
  roomGroup.add(backExitWhiteLight);

  // Marco y hoja de la puerta trasera
  const exitFrameMat = new THREE.MeshLambertMaterial({ color: 0x08428c });
  const exitTopFrame = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.12, 0.22), exitFrameMat);
  exitTopFrame.position.set(backDoorX, 2.42, backDoorZ);
  roomGroup.add(exitTopFrame);

  [-0.72, 0.72].forEach((fx) => {
    const sideFrame = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.42, 0.22), exitFrameMat);
    sideFrame.position.set(backDoorX + fx, 1.21, backDoorZ);
    roomGroup.add(sideFrame);
  });

  backExitDoorGroup = new THREE.Group();
  backExitDoorGroup.position.set(backDoorX - 0.66, 1.18, backDoorZ);
  const exitDoorLeaf = createPSXMesh(
    new THREE.BoxGeometry(1.32, 2.34, 0.10),
    new THREE.MeshLambertMaterial({ map: makeWorkshopDoorTex("SALIDA") })
  );
  exitDoorLeaf.position.set(0.66, 0, 0);
  backExitDoorGroup.add(exitDoorLeaf);
  roomGroup.add(backExitDoorGroup);

  registerInteractable(
    exitDoorLeaf,
    "p2_back_exit_door",
    "PUERTA TRASERA DEL AULA 2.7",
    "Una puerta metálica cerrada a cal y canto en el fondo del aula. No tiene cerradura visible desde este lado."
  );

  // 4. Pared izquierda con carteles de diseño
  const wallArtTex = makePixelTexture(96, 64, (ctx, w, h) => {
    ctx.fillStyle = "#dcd9d0";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#c9b5a6"; ctx.fillRect(8, 8, 22, 22);
    ctx.fillStyle = "#222429"; ctx.fillRect(36, 8, 22, 22);
    ctx.fillStyle = "#1d3b66"; ctx.fillRect(8, 34, 24, 24);
    ctx.fillStyle = "#82b4d9"; ctx.fillRect(36, 34, 26, 24);
  });
  const leftPosters = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 1.35, 1.85),
    new THREE.MeshLambertMaterial({ map: wallArtTex })
  );
  leftPosters.position.set(-CELL_SIZE * 1.48, 2.05, 1.2);
  roomGroup.add(leftPosters);

  // 5. Lavabo blanco en la esquina derecha y mesa del profesor con monitor
  const sink = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.24, 0.52),
    new THREE.MeshLambertMaterial({ color: 0xf2efe9 })
  );
  sink.position.set(CELL_SIZE * 1.42, 0.92, -CELL_SIZE * 0.65);
  roomGroup.add(sink);

  const teacherDesk = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.76, 0.78),
    new THREE.MeshLambertMaterial({ color: 0xd9cbb4 })
  );
  teacherDesk.position.set(1.75, 0.38, -2.55);
  roomGroup.add(teacherDesk);

  const monitor = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.44, 0.06),
    new THREE.MeshLambertMaterial({ color: 0xb8bcc2 })
  );
  monitor.position.set(1.75, 1.04, -2.55);
  roomGroup.add(monitor);

  // 6. Disposición en U de mesas verde claro con regletas blancas y sillas rojas/naranjas + mesa central oscura
  const deskTopMat = new THREE.MeshLambertMaterial({ color: 0xa4ad8c });
  const centerTableMat = new THREE.MeshLambertMaterial({ color: 0x3f5e4d });
  const legMat = new THREE.MeshLambertMaterial({ color: 0x26292e });
  const redChairMat = new THREE.MeshLambertMaterial({ color: 0xc9262e });
  const orangeChairMat = new THREE.MeshLambertMaterial({ color: 0xc96b32 });

  function addClassroomDesk(dx, dz, dw, dd, mat, withPowerStrip = true) {
    const top = new THREE.Mesh(new THREE.BoxGeometry(dw, 0.06, dd), mat);
    top.position.set(dx, 0.74, dz);
    roomGroup.add(top);

    [[-dw * 0.44, -dd * 0.42], [dw * 0.44, -dd * 0.42], [-dw * 0.44, dd * 0.42], [dw * 0.44, dd * 0.42]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.74, 0.05), legMat);
      leg.position.set(dx + lx, 0.37, dz + lz);
      roomGroup.add(leg);
    });

    if (withPowerStrip) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.05, 0.14),
        new THREE.MeshLambertMaterial({ color: 0xe6e3dc })
      );
      strip.position.set(dx, 0.79, dz);
      roomGroup.add(strip);
    }
  }

  function addClassroomChair(cx, cz, isRed = true, rotY = 0) {
    const ch = new THREE.Group();
    const mat = isRed ? redChairMat : orangeChairMat;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), mat);
    seat.position.y = 0.45;
    ch.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.05), mat);
    back.position.set(0, 0.72, -0.18);
    ch.add(back);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 5), legMat);
    post.position.y = 0.225;
    ch.add(post);
    ch.position.set(cx, 0, cz);
    ch.rotation.y = rotY;
    roomGroup.add(ch);
  }

  addClassroomDesk(-0.35, -0.35, 2.35, 1.25, centerTableMat, false);
  addClassroomDesk(-2.45,  0.45, 1.15, 2.85, deskTopMat, true);
  addClassroomDesk(-0.35, -2.25, 3.10, 0.95, deskTopMat, true);
  addClassroomDesk(-1.45,  2.15, 2.65, 0.95, deskTopMat, true);

  addClassroomChair(-3.25, -0.3, true, Math.PI / 2);
  addClassroomChair(-3.25,  1.1, true, Math.PI / 2);
  addClassroomChair(-1.45,  2.85, true, Math.PI);
  addClassroomChair(-0.35,  2.85, true, Math.PI);
  addClassroomChair(-0.85,  0.45, false, Math.PI);
  addClassroomChair( 0.25,  0.45, false, Math.PI);
  addClassroomChair(-0.35, -2.95, true, 0);
  addClassroomChair( 1.35, -1.55, true, -Math.PI / 2);

  // 7. TRES CÍRCULOS FLOTANDO SOBRE LA MESA CENTRAL
  floatingCirclesGroup = new THREE.Group();
  floatingCirclesGroup.position.set(-0.35, 1.68, -0.35);
  roomGroup.add(floatingCirclesGroup);

  const circleColors = [0xd92638, 0x24d8d8, 0xe8e4da];
  floatingCircles = [];
  for (let i = 0; i < 3; i++) {
    const ringGeo = new THREE.TorusGeometry(0.46 - i * 0.06, 0.045, 8, 24);
    const ringMat = new THREE.MeshBasicMaterial({ color: circleColors[i] });
    const ringMesh = createPSXMesh(ringGeo, ringMat);
    ringMesh.position.set((i - 1) * 0.58, (i % 2) * 0.18, 0);
    floatingCirclesGroup.add(ringMesh);
    floatingCircles.push(ringMesh);
  }

  floatingSphereLight = new THREE.PointLight(0xd92638, 2.1, 12);
  floatingSphereLight.position.set(-0.35, 2.0, -0.35);
  roomGroup.add(floatingSphereLight);

  registerInteractable(
    floatingCircles[1],
    "p2_three_circles",
    "TRES CÍRCULOS FLOTANTES · AULA 2.7",
    "me duele la cabeza al acercarme Ugh! No puedo soportarlo."
  );

  // =========================================================================
  // 8. LOS 5 ELEMENTOS DESAGRADABLES OCULTOS EN RINCONES OSCUROS Y DEBAJO DE PUPITRES
  // (No brillan, no tienen luz propia; requieren apuntar con la linterna y pulsar E / Clic)
  // =========================================================================
  function buildCrowWing() {
    const g = new THREE.Group();
    const featherMat = new THREE.MeshLambertMaterial({ color: 0x16181f });
    const boneMat = new THREE.MeshLambertMaterial({ color: 0x8f242c });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.14), featherMat);
    g.add(base);
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.045), featherMat);
      f.position.set(0.10 + i * 0.03, 0.005, -0.05 + i * 0.035);
      f.rotation.y = 0.25 + i * 0.12;
      g.add(f);
    }
    const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.10, 5), boneMat);
    stump.rotation.z = Math.PI / 2;
    stump.position.set(-0.18, 0.01, 0);
    g.add(stump);
    return g;
  }

  function buildTeethJar() {
    const g = new THREE.Group();
    const glassMat = new THREE.MeshLambertMaterial({ color: 0x6f8278, transparent: true, opacity: 0.68 });
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.22, 8), glassMat);
    jar.position.y = 0.11;
    g.add(jar);
    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.035, 8),
      new THREE.MeshLambertMaterial({ color: 0x3b3530 })
    );
    lid.position.y = 0.23;
    g.add(lid);
    const toothMat = new THREE.MeshLambertMaterial({ color: 0xd9d2be });
    for (let i = 0; i < 6; i++) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.038, 0.024), toothMat);
      tooth.position.set(Math.cos(i * 1.1) * 0.035, 0.03 + (i % 2) * 0.02, Math.sin(i * 1.1) * 0.035);
      tooth.rotation.set(i * 0.5, i * 0.8, 0.4);
      g.add(tooth);
    }
    return g;
  }

  function buildRagDoll() {
    const g = new THREE.Group();
    const clothMat = new THREE.MeshLambertMaterial({ color: 0x7d6d5b });
    const bloodMat = new THREE.MeshLambertMaterial({ color: 0x6e1218 });
    const pinMat = new THREE.MeshLambertMaterial({ color: 0xadb5bd });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.22), clothMat);
    body.position.y = 0.03;
    g.add(body);

    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065, 0), clothMat);
    head.position.set(0, 0.045, -0.15);
    g.add(head);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.035, 0.045), clothMat);
    arm.position.set(-0.11, 0.025, -0.05);
    arm.rotation.y = 0.35;
    g.add(arm);

    const tornStump = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.04), bloodMat);
    tornStump.position.set(0.08, 0.03, -0.05);
    g.add(tornStump);

    for (let i = 0; i < 4; i++) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 4), pinMat);
      pin.position.set(-0.03 + i * 0.02, 0.08, -0.04 + (i % 2) * 0.06);
      pin.rotation.set(0.35, 0, -0.25 + i * 0.15);
      g.add(pin);
    }
    return g;
  }

  function buildHairScalp() {
    const g = new THREE.Group();
    const scalp = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.03, 0.11),
      new THREE.MeshLambertMaterial({ color: 0x6b181e })
    );
    scalp.position.y = 0.015;
    g.add(scalp);

    const hairMat = new THREE.MeshLambertMaterial({ color: 0x171412 });
    for (let i = 0; i < 6; i++) {
      const lock = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.018, 0.26), hairMat);
      lock.position.set(-0.05 + i * 0.02, 0.02, 0.11);
      lock.rotation.y = (i - 2.5) * 0.09;
      g.add(lock);
    }
    return g;
  }

  function buildBloodySketchbook() {
    const g = new THREE.Group();
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.03, 0.21),
      new THREE.MeshLambertMaterial({ color: 0x262320 })
    );
    cover.position.y = 0.015;
    g.add(cover);

    const page = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.012, 0.19),
      new THREE.MeshLambertMaterial({ color: 0xc8c0ae })
    );
    page.position.y = 0.034;
    g.add(page);

    const stain = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.005, 0.09),
      new THREE.MeshLambertMaterial({ color: 0x7a121a })
    );
    stain.position.set(0.03, 0.041, -0.02);
    stain.rotation.y = 0.4;
    g.add(stain);
    return g;
  }

  const hiddenGrotesqueConfigs = [
    {
      id: "grotesque_crow_wing",
      title: "ALA DE CUERVO ARRANCADA",
      text: "En el corredor noroeste de la segunda planta yace un ala de cuervo arrancada de cuajo. Sus plumas negras están rígidas por sangre seca.",
      cell: { r: 1, c: 2 },
      offset: { x: -0.55, y: 0.02, z: -0.55 },
      build: buildCrowWing
    },
    {
      id: "grotesque_teeth_jar",
      title: "FRASCO CON DIENTES HUMANOS",
      text: "En una esquina apartada del ala noreste de la segunda planta encuentras un tarro de cristal turbio repleto de muelas e incisivos humanos.",
      cell: { r: 2, c: 13 },
      offset: { x: 0.55, y: 0.02, z: -0.45 },
      build: buildTeethJar
    },
    {
      id: "grotesque_rag_doll",
      title: "MUÑECO DE TRAPO MUTILADO CON ALFILERES",
      text: "En el cruce central de los pasillos de la segunda planta se esconde un muñeco de trapo desgarrado, atravesado por largos alfileres oxidados.",
      cell: { r: 7, c: 7 },
      offset: { x: 0.50, y: 0.02, z: 0.50 },
      build: buildRagDoll
    },
    {
      id: "grotesque_hair_scalp",
      title: "MECHÓN DE PELO CON CUERO CABELLUDO",
      text: "En el pasillo suroeste de la segunda planta hay un grueso mechón de cabello oscuro aún adherido a un trozo de cuero cabelludo.",
      cell: { r: 11, c: 4 },
      offset: { x: -0.50, y: 0.02, z: 0.55 },
      build: buildHairScalp
    },
    {
      id: "grotesque_sketchbook",
      title: "CUADERNO DE BOCETOS ENSANGRENTADO",
      text: "En el rincón sureste de la segunda planta reposa un cuaderno de bocetos empapado en sangre. Al tomarlo, un resorte oculto dispara la alarma del edificio.",
      cell: { r: 13, c: 12 },
      offset: { x: 0.55, y: 0.02, z: 0.50 },
      build: buildBloodySketchbook
    }
  ];

  hiddenGrotesqueConfigs.forEach((cfg) => {
    const itemGroup = cfg.build();
    const wp = cellToWorld(cfg.cell.r, cfg.cell.c);
    itemGroup.position.set(wp.x + cfg.offset.x, y2 + cfg.offset.y, wp.z + cfg.offset.z);
    scene.add(itemGroup);

    // Hitbox invisible ampliado para recoger el objeto con comodidad al apuntar
    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.85, 0.95),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.set(0, 0.35, 0);
    itemGroup.add(hitBox);

    hitBox.userData.interactable = {
      id: cfg.id,
      title: cfg.title,
      text: cfg.text,
      found: false,
      isGrotesque: true,
      parentGroup: itemGroup
    };
    interactables.push(hitBox);
    grotesqueItems.push(hitBox);
  });
}
buildUpperFloorAnomalies();

// =========================================================================
// ELEMENTOS DE PLANTA 0 (INFERIOR)
// =========================================================================
let floodedWaterMesh = null;

function buildLowerFloodedFloor() {
  const y0 = FLOOR_Y[0];

  const pElev = cellToWorld(9, 10);
  const elevatorMesh = createPSXMesh(
    new THREE.BoxGeometry(0.14, 2.35, 1.35),
    new THREE.MeshLambertMaterial({ map: elevatorZeroTex })
  );
  elevatorMesh.position.set(pElev.x - CELL_SIZE / 2 + 0.08, y0 + 1.18, pElev.z);
  scene.add(elevatorMesh);
  registerInteractable(
    elevatorMesh,
    "p0_elevator",
    "ASCENSOR · PLANTA 0",
    "Las puertas metálicas están bloqueadas. Por la rendija inferior gotea agua helada y oscura procedente del pasillo de talleres."
  );

  const signZero = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.42, 0.28),
    new THREE.MeshLambertMaterial({ map: blueSignZeroTex })
  );
  signZero.position.set(pElev.x - CELL_SIZE / 2 + 0.05, y0 + 1.75, pElev.z + 0.95);
  scene.add(signZero);

  const pressGroup = new THREE.Group();
  const pressBed = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.65, 2.1),
    new THREE.MeshLambertMaterial({ color: 0x26282e })
  );
  pressBed.position.y = 0.45;
  pressGroup.add(pressBed);
  const wheel = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.04, 5, 8),
    new THREE.MeshLambertMaterial({ color: 0x7c5334 })
  );
  wheel.position.set(0.62, 0.85, 0);
  wheel.rotation.y = Math.PI / 2;
  pressGroup.add(wheel);
  const pPress = cellToWorld(9, 11);
  pressGroup.position.set(pPress.x - 0.5, y0, pPress.z - 0.3);
  scene.add(pressGroup);

  const waterTex = makePixelTexture(64, 64, (ctx, w, h) => {
    ctx.fillStyle = "rgba(14, 34, 48, 0.82)";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(48, 92, 118, 0.35)";
    for (let i = 0; i < 40; i++) {
      ctx.fillRect(Math.random() * w, Math.random() * h, 10, 1);
    }
  });
  waterTex.wrapS = waterTex.wrapT = THREE.RepeatWrapping;
  waterTex.repeat.set(16, 10);

  const floodTopZ = cellToWorld(1, 7).z - CELL_SIZE / 2;
  const floodBotZ = cellToWorld(5, 7).z + CELL_SIZE / 2;
  const floodDepth = floodBotZ - floodTopZ;

  floodedWaterMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(totalW - CELL_SIZE * 2, floodDepth),
    new THREE.MeshLambertMaterial({
      map: waterTex,
      transparent: true,
      opacity: 0.84,
      color: 0x1a384c
    })
  );
  floodedWaterMesh.rotation.x = -Math.PI / 2;
  floodedWaterMesh.position.set(0, y0 + 0.42, (floodTopZ + floodBotZ) / 2);
  scene.add(floodedWaterMesh);

  const p010 = cellToWorld(1, 8);
  const door010 = createPSXMesh(
    new THREE.BoxGeometry(0.12, 2.28, 1.18),
    new THREE.MeshLambertMaterial({ map: makeWorkshopDoorTex("0.10") })
  );
  door010.position.set(p010.x + 0.35, y0 + 1.14, p010.z);
  scene.add(door010);
  registerInteractable(
    door010,
    "p0_door_010",
    "PUERTA TALLER [ 0.10 ] · PASILLO INUNDADO",
    "El agua negra te llega casi hasta las rodillas. Sobre la hoja azul abierta de par en par destaca el número 0.10."
  );

  const pBlocks = cellToWorld(1, 4);
  const whiteBlock1 = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.85, 0.75),
    new THREE.MeshLambertMaterial({ color: 0xd8d5cd })
  );
  whiteBlock1.position.set(pBlocks.x, y0 + 0.425, pBlocks.z - 0.95);
  scene.add(whiteBlock1);

  const whiteBlock2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.62, 0.75),
    new THREE.MeshLambertMaterial({ color: 0xcfcbc2 })
  );
  whiteBlock2.position.set(pBlocks.x - 1.32, y0 + 0.31, pBlocks.z - 0.95);
  scene.add(whiteBlock2);
}
buildLowerFloodedFloor();

// ==========================================================
// DISPOSICIÓN EXACTA DEL VESTÍBULO (PLANTA 1)
// ==========================================================
const glassZFront = cellToWorld(11, 2).z + 0.25;

const pTv = cellToWorld(11, 1);
const tvStand = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 0.35), frameGrayMat);
tvStand.position.set(pTv.x - 0.35, 0.5, glassZFront);
p1EntitiesGroup.add(tvStand);
const tvScreen = createPSXMesh(
  new THREE.BoxGeometry(1.85, 1.35, 0.14),
  new THREE.MeshBasicMaterial({ map: screenFaceTex })
);
tvScreen.position.set(pTv.x - 0.35, 1.62, glassZFront);
p1EntitiesGroup.add(tvScreen);
registerInteractable(
  tvScreen,
  "tv_face",
  "PANTALLA DEL VESTÍBULO",
  "El rostro de piedra azul te observa desde el monitor mientras la niebla espesa cubre el patio tras el cristal. Debajo parpadea: 'NO ESTÁS SOLO'."
);

buildStatue(pTv.x + 1.05, glassZFront + 0.1, true, 0x3f6b99);

const pXmas = cellToWorld(11, 2);
const xmasBoard = createPSXMesh(
  new THREE.BoxGeometry(1.48, 2.05, 0.16),
  new THREE.MeshLambertMaterial({ map: xmasBoardTex })
);
xmasBoard.position.set(pXmas.x, 1.05, glassZFront);
p1EntitiesGroup.add(xmasBoard);
registerInteractable(
  xmasBoard,
  "xmas_tree",
  "MURAL NAVIDEÑO DE CHAPAS",
  "Flanqueado por dos flores de Pascua sobre peanas rosas. Una chapa caída en el suelo dice: 'Todas las puertas llevan símbolos corruptos excepto el Aula 1.8'."
);

[-1.02, 1.02].forEach((pxOff) => {
  const pinkPed = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.85, 0.32),
    new THREE.MeshLambertMaterial({ color: 0xc98a96 })
  );
  pinkPed.position.set(pXmas.x + pxOff, 0.425, glassZFront + 0.08);
  p1EntitiesGroup.add(pinkPed);

  const poinsettia = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.24, 0),
    new THREE.MeshLambertMaterial({ color: 0x9e1924 })
  );
  poinsettia.position.set(pXmas.x + pxOff, 1.02, glassZFront + 0.08);
  p1EntitiesGroup.add(poinsettia);
});

const pStatLobby = cellToWorld(11, 3);
buildStatue(pStatLobby.x - 0.55, glassZFront + 0.1, true, 0x735648);
buildStatue(pStatLobby.x + 0.65, glassZFront + 0.1, false, 0x7a5c43);

const pRoll = cellToWorld(12, 4);
const rollupBanner = createPSXMesh(
  new THREE.BoxGeometry(0.92, 2.1, 0.08),
  new THREE.MeshLambertMaterial({ map: rollupTex })
);
rollupBanner.position.set(pRoll.x + 0.85, 1.05, glassZFront - 0.25);
rollupBanner.rotation.y = -0.18;
p1EntitiesGroup.add(rollupBanner);
registerInteractable(
  rollupBanner,
  "rollup_175",
  "CARTEL 175 ANIVERSARIO (1851–2026)",
  "1851–2026... La niebla del patio interior parece filtrarse por debajo de los marcos de la cristalera."
);

const pStatMid = cellToWorld(5, 7);
const midStatue = buildStatue(pStatMid.x + 0.9, pStatMid.z - 0.9, true);
registerInteractable(
  midStatue,
  "statue_maze",
  "ESCULTURA DE LA ENCRUCIJADA",
  "Alguien la arrastró hasta mitad del cruce dejando marcas negras en el terrazo. Señala hacia el ala noreste."
);

addBinsPair(cellToWorld(9, 5).x + 0.8, cellToWorld(9, 5).z + 1.2);
addBinsPair(cellToWorld(11, 9).x - 0.9, cellToWorld(11, 9).z + 1.1);
addBinsPair(cellToWorld(5, 11).x + 0.8, cellToWorld(5, 11).z + 1.1);

// ==========================================
// 8. ENTE ACECHADOR DE SOMBRA Y ESTÁTICA (PERSECUCIÓN EN EL AULA 2.7 AL RECOGER EL 5º RESTO)
// ==========================================
const stalkerTex = makePixelTexture(64, 128, (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  const aura = ctx.createRadialGradient(w / 2, h * 0.45, 4, w / 2, h * 0.45, 30);
  aura.addColorStop(0, "rgba(5, 3, 6, 0.85)");
  aura.addColorStop(0.65, "rgba(18, 4, 8, 0.42)");
  aura.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, w, h);

  for (let y = 8; y < h - 2; y++) {
    const progress = (y - 8) / (h - 10);
    let halfW;
    if (progress < 0.16) {
      const headT = progress / 0.16;
      halfW = Math.sin(headT * Math.PI) * 7.5;
    } else if (progress < 0.21) {
      halfW = 3.5;
    } else if (progress < 0.56) {
      halfW = 13.5 - (progress - 0.21) * 5;
    } else {
      halfW = 11.5 - (progress - 0.56) * 8;
    }
    const tiltX = progress < 0.2 ? -2.2 : 0;
    const jitterX = (Math.random() - 0.5) * 4.5 + tiltX;

    ctx.fillStyle = y % 2 === 0 ? "rgba(4, 4, 7, 0.94)" : "rgba(24, 5, 10, 0.78)";
    ctx.fillRect(w / 2 - halfW + jitterX, y, halfW * 2, 1);

    if (Math.random() < 0.35) {
      ctx.fillStyle = Math.random() < 0.5 ? "rgba(217, 38, 56, 0.65)" : "rgba(36, 216, 216, 0.45)";
      ctx.fillRect(w / 2 - halfW - 2 + jitterX, y, 2, 1);
      ctx.fillRect(w / 2 + halfW + jitterX, y, 2, 1);
    }
  }

  ctx.fillStyle = "#f2efe9";
  ctx.fillRect(w / 2 - 6, 20, 2, 2);
  ctx.fillRect(w / 2 + 1, 21, 2, 2);
  ctx.fillStyle = "rgba(217, 38, 56, 0.85)";
  ctx.fillRect(w / 2 - 7, 20, 1, 2);
  ctx.fillRect(w / 2 + 3, 21, 1, 2);
});

const stalkerGroup = new THREE.Group();
const stalkerPlanes = [];
for (let layer = 0; layer < 3; layer++) {
  const sp = new THREE.Mesh(
    new THREE.PlaneGeometry(1.38 + layer * 0.24, 2.75),
    new THREE.MeshBasicMaterial({
      map: stalkerTex,
      transparent: true,
      opacity: 0.92 - layer * 0.22,
      depthWrite: false,
      fog: false,
      side: THREE.DoubleSide
    })
  );
  sp.position.z = (layer - 1) * 0.12;
  stalkerGroup.add(sp);
  stalkerPlanes.push(sp);
}
const stalkerAuraLight = new THREE.PointLight(0xd92638, 0.85, 4.5);
stalkerAuraLight.position.set(0, 0.4, 0);
stalkerGroup.add(stalkerAuraLight);

const initialStalkerPos = cellToWorld(11, 6);
stalkerGroup.position.set(initialStalkerPos.x, FLOOR_Y[1] + 1.38, initialStalkerPos.z);
stalkerGroup.visible = true;
scene.add(stalkerGroup);

let stalkerTimer = 4.5;
let stalkerVisibleTimer = 4.5;
let stalkerChasing = false;

function spawnStalkerInShadows() {
  const candidates = [];
  const playerCell = worldToCell(playerRig.position.x, playerRig.position.z);
  const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));

  for (let r = 1; r < ROWS - 1; r++) {
    for (let c = 1; c < COLS - 1; c++) {
      if (MAZE_GRID[r][c] !== 0) continue;
      const distCells = Math.hypot(r - playerCell.r, c - playerCell.c);
      if (distCells < 2.2 || distCells > 7.5) continue;

      const wp = cellToWorld(r, c);
      const toCell = new THREE.Vector3(wp.x - playerRig.position.x, 0, wp.z - playerRig.position.z).normalize();
      const dot = forward.dot(toCell);
      if (dot > 0.35) {
        candidates.push({ wp, dot });
      }
    }
  }

  if (candidates.length > 0) {
    candidates.sort((a, b) => b.dot - a.dot);
    const pool = candidates.slice(0, Math.max(1, Math.ceil(candidates.length / 2)));
    const chosen = pool[Math.floor(Math.random() * pool.length)].wp;
    stalkerGroup.position.set(chosen.x, FLOOR_Y[1] + 1.38, chosen.z);
    stalkerGroup.visible = true;
    stalkerVisibleTimer = 3.2;
    audio.playGlitchStinger();
  }
}

function triggerFifthItemAlarmAndChase() {
  if (alarmActive) return;
  alarmActive = true;
  audio.startIndustrialSiren();
  audio.playGlitchStinger();
  cameraShakeTimer = 1.2;

  // El acechador aparece en la entrada del aula 2.7 para perseguirte rodeando las mesas
  const spawnEntry = cellToWorld(4, 6);
  stalkerGroup.position.set(spawnEntry.x, FLOOR_Y[2] + 1.38, spawnEntry.z);
  stalkerGroup.visible = true;
  stalkerChasing = true;

  // Se abre la puerta trasera del aula iluminada con luz blanca intensa
  backExitDoorOpen = true;
  if (backExitWhiteLight) {
    backExitWhiteLight.intensity = 4.5;
  }

  showStoryCard("¡LA SIRENA INDUSTRIAL! ¡EL ACECHADOR HA ENTRADO EN EL AULA! ¡CORRE HACIA LA PUERTA BLANCA DEL FONDO!", 5200);
}

// Obstáculos de las mesas del Aula 2.7 para que el acechador las rodee al perseguirte
function getClassroomObstacles() {
  const cx = sphereRoomCenter.x;
  const cz = sphereRoomCenter.z;
  return [
    { minX: cx - 0.35 - 1.35, maxX: cx - 0.35 + 1.35, minZ: cz - 0.35 - 0.80, maxZ: cz - 0.35 + 0.80 },
    { minX: cx - 2.45 - 0.75, maxX: cx - 2.45 + 0.75, minZ: cz + 0.45 - 1.60, maxZ: cz + 0.45 + 1.60 },
    { minX: cx - 0.35 - 1.72, maxX: cx - 0.35 + 1.72, minZ: cz - 2.25 - 0.65, maxZ: cz - 2.25 + 0.65 },
    { minX: cx - 1.45 - 1.50, maxX: cx - 1.45 + 1.50, minZ: cz + 2.15 - 0.65, maxZ: cz + 2.15 + 0.65 }
  ];
}

function isBlockedForStalker(x, z) {
  const { r, c } = worldToCell(x, z);
  if (r < 1 || r >= ROWS - 1 || c < 1 || c >= COLS - 1) return true;
  if (GRIDS_BY_FLOOR[2][r][c] === 1) return true;
  const obs = getClassroomObstacles();
  for (const box of obs) {
    if (x >= box.minX && x <= box.maxX && z >= box.minZ && z <= box.maxZ) {
      return true;
    }
  }
  return false;
}

function updateStalkerChase(dt) {
  const targetX = playerRig.position.x;
  const targetZ = playerRig.position.z;
  const sx = stalkerGroup.position.x;
  const sz = stalkerGroup.position.z;

  const dx = targetX - sx;
  const dz = targetZ - sz;
  const dist = Math.hypot(dx, dz);

  if (dist < 1.15) {
    // Si te alcanza, te empuja hacia atrás con un destello estático pero sigues teniendo oportunidad de escapar hacia la puerta blanca
    audio.playGlitchStinger();
    cameraShakeTimer = 0.7;
    const pushAngle = Math.atan2(dz, dx);
    const nx = playerRig.position.x + Math.cos(pushAngle) * 1.1;
    const nz = playerRig.position.z + Math.sin(pushAngle) * 1.1;
    if (canMoveTo(nx, playerRig.position.z)) playerRig.position.x = nx;
    if (canMoveTo(playerRig.position.x, nz)) playerRig.position.z = nz;
    stalkerGroup.position.x -= Math.cos(pushAngle) * 0.9;
    stalkerGroup.position.z -= Math.sin(pushAngle) * 0.9;
    return;
  }

  const baseAngle = Math.atan2(dz, dx);
  const speed = 2.48;
  // Prueba ángulos progresivos para rodear limpiamente las mesas en U y la mesa central
  const candidateAngles = [0, 0.45, -0.45, 0.9, -0.9, 1.35, -1.35, 1.85, -1.85];
  for (const offset of candidateAngles) {
    const ang = baseAngle + offset;
    const stepX = sx + Math.cos(ang) * speed * dt;
    const stepZ = sz + Math.sin(ang) * speed * dt;
    if (!isBlockedForStalker(stepX, stepZ)) {
      stalkerGroup.position.x = stepX;
      stalkerGroup.position.z = stepZ;
      break;
    }
  }
}

function triggerGameEnding() {
  if (gameEnded) return;
  gameEnded = true;
  stalkerChasing = false;
  audio.stopIndustrialSiren();
  audio.playGlitchStinger();
  document.getElementById("alarm-overlay").style.opacity = "0";

  if (document.pointerLockElement === canvas && document.exitPointerLock) {
    document.exitPointerLock();
  }

  const endingScreen = document.getElementById("ending-screen");
  const endingText = document.getElementById("ending-text");
  const restartBtn = document.getElementById("restart-btn");
  endingScreen.classList.add("visible");

  const finalPhrase = "por fin he salido.... pero.... ¿adonde?";
  if (renderer.xr.isPresenting || stereo360Mode) {
    showVrFloatingText("FIN", finalPhrase, 12000);
  }

  let i = 0;
  const typer = setInterval(() => {
    if (i <= finalPhrase.length) {
      endingText.textContent = finalPhrase.slice(0, i);
      i++;
    } else {
      clearInterval(typer);
      restartBtn.style.display = "inline-block";
    }
  }, 65);
}

document.getElementById("restart-btn").addEventListener("click", () => {
  window.location.reload();
});

// ==========================================
// 9. MOVIMIENTO, COLISIONES, PORTAZOS Y MINIMAPA PSX
// ==========================================
const keys = {};
let yaw = 0;
let pitch = 0;
let gameStarted = false;
let dialogueOpen = false;
let foundCount = 0;
let stepTimer = 0;
let stepLock = false;
let cameraShakeTimer = 0;

const exploredGrids = {
  0: Array.from({ length: ROWS }, () => Array(COLS).fill(false)),
  1: Array.from({ length: ROWS }, () => Array(COLS).fill(false)),
  2: Array.from({ length: ROWS }, () => Array(COLS).fill(false))
};
let exploredGrid = exploredGrids[1];

const dialoguePanel = document.getElementById("dialogue-panel");
const dialogueTitle = document.getElementById("dialogue-title");
const dialogueBody = document.getElementById("dialogue-body");
const interactPrompt = document.getElementById("interact-prompt");
const crosshair = document.getElementById("crosshair");
const zoneNameEl = document.getElementById("zone-name");
const cluesCounterEl = document.getElementById("clues-counter");
const grotesqueCounterEl = document.getElementById("grotesque-counter");
const minimapCanvas = document.getElementById("minimap");
const minimapCtx = minimapCanvas.getContext("2d");
const minimapBox = document.getElementById("minimap-box");
const alarmOverlay = document.getElementById("alarm-overlay");

const modalLightbox = document.getElementById("psx-modal-lightbox");
const contextMenuBtn = document.getElementById("context-menu-btn");
const modalCloseBtn = document.getElementById("modal-close-btn");
let modalOpen = false;

function openContextModal() {
  modalOpen = true;
  modalLightbox.classList.add("open");
  if (document.pointerLockElement === canvas && document.exitPointerLock) {
    document.exitPointerLock();
  }
}

function closeContextModal() {
  modalOpen = false;
  modalLightbox.classList.remove("open");
}

contextMenuBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  openContextModal();
});

modalCloseBtn.addEventListener("click", closeContextModal);

modalLightbox.addEventListener("click", (e) => {
  if (e.target === modalLightbox) {
    closeContextModal();
  }
});

document.getElementById("map-toggle").addEventListener("click", () => {
  const hidden = minimapBox.style.display === "none";
  minimapBox.style.display = hidden ? "block" : "none";
  document.getElementById("map-badge").textContent = hidden ? "ON" : "OFF";
});

const isMobileDevice = window.matchMedia("(pointer: coarse)").matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
let stereo360Mode = false;
let gyroEnabled = false;
let screenOrientationAngle = 0;
const deviceEuler = new THREE.Euler();
const deviceQuat = new THREE.Quaternion();
const qScreen = new THREE.Quaternion();
const qWorldAdjust = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5));
const qForwardWorld = new THREE.Vector3();
const qYawOffset = new THREE.Quaternion();
const qManualYaw = new THREE.Quaternion();
const qTargetCamera = new THREE.Quaternion();
const qCurrentCamera = new THREE.Quaternion();
const upAxis = new THREE.Vector3(0, 1, 0);
const screenAxis = new THREE.Vector3(0, 0, 1);
let gyroCalibrated = false;

function updateScreenOrientation() {
  const angle = (window.screen && window.screen.orientation && typeof window.screen.orientation.angle === "number")
    ? window.screen.orientation.angle
    : (typeof window.orientation === "number" ? window.orientation : 0);
  screenOrientationAngle = THREE.MathUtils.degToRad(angle);
}
updateScreenOrientation();
window.addEventListener("orientationchange", updateScreenOrientation);
if (window.screen && window.screen.orientation && window.screen.orientation.addEventListener) {
  window.screen.orientation.addEventListener("change", updateScreenOrientation);
}

function recalibrateGyroHorizon() {
  gyroCalibrated = false;
}

function handleDeviceOrientation(event) {
  if (!gyroEnabled || event.alpha === null) return;
  const alpha = THREE.MathUtils.degToRad(event.alpha);
  const beta = THREE.MathUtils.degToRad(event.beta || 0);
  const gamma = THREE.MathUtils.degToRad(event.gamma || 0);

  deviceEuler.set(beta, alpha, -gamma, "YXZ");
  deviceQuat.setFromEuler(deviceEuler);
  deviceQuat.multiply(qWorldAdjust);
  qScreen.setFromAxisAngle(screenAxis, -screenOrientationAngle);
  deviceQuat.multiply(qScreen);

  if (!gyroCalibrated) {
    qForwardWorld.set(0, 0, -1).applyQuaternion(deviceQuat);
    qForwardWorld.y = 0;
    if (qForwardWorld.lengthSq() > 0.0001) {
      qForwardWorld.normalize();
      const initialHeading = Math.atan2(-qForwardWorld.x, -qForwardWorld.z);
      qYawOffset.setFromAxisAngle(upAxis, -initialHeading);
      gyroCalibrated = true;
    }
  }
}

async function enableGyro360() {
  if (gyroEnabled) {
    recalibrateGyroHorizon();
    return true;
  }
  if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
    try {
      const res = await DeviceOrientationEvent.requestPermission();
      if (res !== "granted") return false;
    } catch (err) {
      return false;
    }
  }
  updateScreenOrientation();
  gyroEnabled = true;
  gyroCalibrated = false;
  window.addEventListener("deviceorientation", handleDeviceOrientation);
  return true;
}

if (isMobileDevice) {
  if (typeof DeviceOrientationEvent === "undefined" || typeof DeviceOrientationEvent.requestPermission !== "function") {
    enableGyro360().catch(() => {});
  }
  window.addEventListener("pointerdown", () => {
    if (!gyroEnabled) enableGyro360().catch(() => {});
  }, { once: true });
}

async function enterVrOr360Mode() {
  audio.init();
  closeContextModal();
  if (!gameStarted) {
    if (splashScreen) {
      splashFinished = true;
      splashScreen.style.display = "none";
    }
    introScreen.classList.add("hidden");
    introScreen.style.display = "none";
    gameStarted = true;
    startNarrativeSequence();
  }

  if (navigator.xr && navigator.xr.isSessionSupported) {
    try {
      const supported = await navigator.xr.isSessionSupported("immersive-vr");
      if (supported) {
        const session = await navigator.xr.requestSession("immersive-vr", {
          optionalFeatures: ["local-floor", "bounded-floor"]
        });
        renderer.setSize(window.innerWidth, window.innerHeight, false);
        await renderer.xr.setSession(session);
        vrReticle.visible = true;
        session.addEventListener("end", () => {
          vrReticle.visible = false;
          vrHudPlane.visible = false;
          renderer.setSize(320, 240, false);
        });
        return;
      }
    } catch (err) {
      console.warn("WebXR fallback a modo 360° estereoscópico:", err);
    }
  }

  stereo360Mode = !stereo360Mode;
  const vrBadge = document.getElementById("vr-badge");
  if (stereo360Mode) {
    if (vrBadge) vrBadge.textContent = "ACTIVO";
    vrReticle.visible = true;
    renderer.setSize(640, 240, false);
    await enableGyro360();
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  } else {
    if (vrBadge) vrBadge.textContent = "ACTIVAR";
    vrReticle.visible = false;
    vrHudPlane.visible = false;
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, 320, 240);
    renderer.setSize(320, 240, false);
  }
}

document.getElementById("start-vr-btn").addEventListener("click", enterVrOr360Mode);
document.getElementById("vr-toggle").addEventListener("click", enterVrOr360Mode);

const startBtnEl = document.getElementById("start-btn");
if (startBtnEl) {
  startBtnEl.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      audio.init();
      audio.playGlitchStinger();
    } catch (err) {}

    if (isMobileDevice) {
      enableGyro360().catch(() => {});
    }

    if (splashScreen) {
      splashFinished = true;
      splashScreen.style.display = "none";
    }
    introScreen.classList.add("hidden");
    introScreen.style.display = "none";
    gameStarted = true;
    startNarrativeSequence();

    if (!isMobileDevice && canvas.requestPointerLock) {
      try {
        const lockPromise = canvas.requestPointerLock();
        if (lockPromise && typeof lockPromise.catch === "function") {
          lockPromise.catch(() => {});
        }
      } catch (err) {}
    }
  });
}

canvas.addEventListener("click", () => {
  if (!gameStarted || gameEnded) return;
  if (dialogueOpen) {
    closeDialogue();
    return;
  }
  if (!isMobileDevice && document.pointerLockElement !== canvas && canvas.requestPointerLock) {
    try {
      const lp = canvas.requestPointerLock();
      if (lp && typeof lp.catch === "function") lp.catch(() => {});
    } catch (err) {}
  }
  tryInteract();
});

document.addEventListener("mousemove", (e) => {
  if (!gameStarted || dialogueOpen || gameEnded) return;
  if (document.pointerLockElement === canvas) {
    yaw -= e.movementX * 0.0028;
    pitch = Math.max(-1.05, Math.min(1.05, pitch - e.movementY * 0.0028));
  }
});

let touchLastX = null;
let touchLastY = null;
canvas.addEventListener("touchstart", (e) => {
  if (e.touches.length === 1) {
    touchLastX = e.touches[0].clientX;
    touchLastY = e.touches[0].clientY;
  }
});
canvas.addEventListener("touchmove", (e) => {
  if (!gameStarted || dialogueOpen || gameEnded || e.touches.length !== 1) return;
  const dx = e.touches[0].clientX - touchLastX;
  const dy = e.touches[0].clientY - touchLastY;
  touchLastX = e.touches[0].clientX;
  touchLastY = e.touches[0].clientY;
  yaw -= dx * 0.006;
  if (!gyroEnabled) {
    pitch = Math.max(-1.05, Math.min(1.05, pitch - dy * 0.006));
  }
});

window.addEventListener("keydown", (e) => {
  keys[e.code] = true;
  if (e.code === "Escape" && modalOpen) {
    closeContextModal();
    return;
  }
  if (e.code === "KeyM") {
    document.getElementById("map-toggle").click();
  }
  if ((e.code === "KeyE" || e.code === "Space") && gameStarted && !modalOpen && !gameEnded) {
    if (dialogueOpen) closeDialogue();
    else tryInteract();
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

document.querySelectorAll(".pad-btn").forEach((btn) => {
  const code = btn.dataset.key;
  btn.addEventListener("touchstart", (e) => { e.preventDefault(); keys[code] = true; });
  btn.addEventListener("touchend", (e) => { e.preventDefault(); keys[code] = false; });
});
document.getElementById("mobile-interact").addEventListener("click", () => {
  if (dialogueOpen) closeDialogue();
  else tryInteract();
});

dialoguePanel.addEventListener("click", closeDialogue);

let pendingAlarmOnClose = false;

function openDialogue(data) {
  dialogueOpen = true;
  audio.playGlitchStinger();
  dialogueTitle.textContent = data.title;
  dialogueBody.textContent = data.text;
  dialoguePanel.classList.add("open");
  if (renderer.xr.isPresenting || stereo360Mode) showVrFloatingText(data.title, data.text, 7000);

  if (data.isGrotesque) {
    if (!data.found) {
      data.found = true;
      grotesqueFoundCount++;
      grotesqueCounterEl.textContent = `RESTOS OCULTOS (PLANTA 2): ${grotesqueFoundCount} / 5`;
      if (data.parentGroup) {
        data.parentGroup.visible = false;
      }
      if (grotesqueFoundCount >= 5 && !alarmActive) {
        pendingAlarmOnClose = true;
      }
    }
  } else if (!data.found) {
    data.found = true;
    foundCount++;
    const baseCluesTotal = interactables.length - grotesqueItems.length;
    cluesCounterEl.textContent = `INDICIOS RECOGIDOS: ${foundCount} / ${baseCluesTotal}`;
  }
}

function closeDialogue() {
  dialogueOpen = false;
  dialoguePanel.classList.remove("open");
  if (pendingAlarmOnClose) {
    pendingAlarmOnClose = false;
    triggerFifthItemAlarmAndChase();
  }
}

function getFloorHeightAt(nx, nz, refY) {
  const xUpFlight = cellToWorld(7, 11).x;
  const halfCol = CELL_SIZE * 0.48;

  if (
    nx >= xUpFlight - halfCol &&
    nx <= xUpFlight + halfCol &&
    nz >= zSingleStairEnd - 0.25 &&
    nz <= zSingleStairStart + 0.25
  ) {
    const t = THREE.MathUtils.clamp(
      (zSingleStairStart - nz) / (zSingleStairStart - zSingleStairEnd),
      0,
      1
    );
    return FLOOR_Y[1] + t * (FLOOR_Y[2] - FLOOR_Y[1]);
  }

  return refY >= (FLOOR_Y[1] + FLOOR_Y[2]) * 0.5 ? FLOOR_Y[2] : FLOOR_Y[1];
}

function canMoveTo(nx, nz) {
  const targetY = getFloorHeightAt(nx, nz, playerRig.position.y);
  const checkFloor = targetY >= (FLOOR_Y[1] + FLOOR_Y[2]) * 0.5 ? 2 : 1;
  const grid = GRIDS_BY_FLOOR[checkFloor];

  // Si la puerta trasera blanca está abierta en Planta 2, permite cruzar hacia el umbral blanco de salida (r=0, c=7)
  if (checkFloor === 2 && backExitDoorOpen) {
    const exitZone = cellToWorld(1, 7);
    if (Math.abs(nx - exitZone.x) < 0.72 && nz <= exitZone.z - CELL_SIZE * 0.35 && nz >= exitZone.z - CELL_SIZE * 1.1) {
      return true;
    }
  }

  const pad = 0.42;
  const offsets = [
    [-pad, -pad],
    [pad, -pad],
    [-pad, pad],
    [pad, pad]
  ];
  for (const [ox, oz] of offsets) {
    const { r, c } = worldToCell(nx + ox, nz + oz);
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return false;
    const cell = grid[r][c];
    if (cell === 1 || cell === 2) return false;
  }
  return true;
}

function updateExploredAndMinimap() {
  const { r, c } = worldToCell(playerRig.position.x, playerRig.position.z);
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
        exploredGrid[nr][nc] = true;
      }
    }
  }

  if (minimapBox.style.display === "none") return;

  const cellPx = Math.floor(112 / COLS);
  minimapCtx.fillStyle = "#050608";
  minimapCtx.fillRect(0, 0, 112, 112);

  for (let rr = 0; rr < ROWS; rr++) {
    for (let cc = 0; cc < COLS; cc++) {
      if (!exploredGrid[rr][cc]) continue;
      const val = MAZE_GRID[rr][cc];
      if (val === 0) {
        minimapCtx.fillStyle = isRedSector(rr, cc) ? "#59121a" : "#2b303b";
      } else if (val === 2) {
        minimapCtx.fillStyle = "#24d8d8";
      } else if (val === 3 || val === 4) {
        minimapCtx.fillStyle = "#e0c341";
      } else {
        minimapCtx.fillStyle = "#7a7872";
      }
      minimapCtx.fillRect(cc * cellPx + 2, rr * cellPx + 2, cellPx - 1, cellPx - 1);
    }
  }

  if (exploredGrid[1][13]) {
    minimapCtx.fillStyle = "#4ad6a8";
    minimapCtx.fillRect(13 * cellPx + 2, 1 * cellPx + 2, cellPx - 1, cellPx - 1);
  }

  const px = (playerRig.position.x / CELL_SIZE + COLS / 2) * cellPx + 2;
  const pz = (playerRig.position.z / CELL_SIZE + ROWS / 2) * cellPx + 2;
  minimapCtx.fillStyle = "#d92638";
  minimapCtx.fillRect(px - 2, pz - 2, 4, 4);

  minimapCtx.strokeStyle = "#e2dfd5";
  minimapCtx.lineWidth = 1;
  minimapCtx.beginPath();
  minimapCtx.moveTo(px, pz);
  minimapCtx.lineTo(px - Math.sin(yaw) * 7, pz - Math.cos(yaw) * 7);
  minimapCtx.stroke();
}

const raycaster = new THREE.Raycaster();
let currentTarget = null;

function tryInteract() {
  if (currentTarget) {
    openDialogue(currentTarget.userData.interactable);
  }
}

const clock = new THREE.Clock();
const stereoCamLeft = new THREE.PerspectiveCamera(72, 320 / 240, 0.1, 48);
const stereoCamRight = new THREE.PerspectiveCamera(72, 320 / 240, 0.1, 48);

function renderLoop() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  patioFogLayers.forEach((f) => {
    f.mesh.position.x = f.baseX + Math.sin(elapsed * 0.45 + f.phase) * 0.65;
  });

  // Animación de apertura de la puerta trasera blanca al sonar la alarma
  if (backExitDoorOpen && backExitDoorGroup) {
    backExitDoorGroup.rotation.y += (-1.45 - backExitDoorGroup.rotation.y) * Math.min(1, dt * 4.5);
  }

  // Luces rojas intermitentes durante la alarma
  const alarmFlashOn = alarmActive && (Math.sin(elapsed * 14) > 0);
  if (alarmActive && !gameEnded) {
    alarmOverlay.style.opacity = alarmFlashOn ? "0.85" : "0.18";
  }

  corridorLights.forEach((item) => {
    if (alarmActive) {
      item.light.color.setHex(0xff0818);
      item.light.intensity = alarmFlashOn ? 2.6 : 0.15;
      item.tube.material.color.setHex(alarmFlashOn ? 0xff1424 : 0x2b0509);
    } else if (item.isRed) {
      const pulse = 1.75 + Math.sin(elapsed * 4.5 + item.phase) * 0.35;
      item.light.intensity = pulse;
      item.tube.material.color.setHex(0xff1424);
    } else {
      const flicker = Math.sin(elapsed * 21 + item.phase) * Math.cos(elapsed * 7.7);
      const isOff = flicker > 0.74;
      item.light.intensity = isOff ? 0.12 : 0.65;
      item.tube.material.color.setHex(isOff ? 0x242933 : 0xdcebff);
    }
  });

  if (gameStarted && !gameEnded) {
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    camDir.y = 0;
    if (camDir.lengthSq() > 0.0001) camDir.normalize();
    else camDir.set(-Math.sin(yaw), 0, -Math.cos(yaw));

    slammingDoors.forEach((d, idx) => {
      const toDoor = new THREE.Vector3().subVectors(d.worldPos, playerRig.position);
      toDoor.y = 0;
      const dist = toDoor.length();
      if (dist > 0.001) toDoor.normalize();

      if (d.state === "open") {
        d.group.rotation.y = d.openAngle + Math.sin(elapsed * 2.4 + idx * 1.7) * 0.06;
        const inSight = dist < 6.4 && dist > 1.2 && camDir.dot(toDoor) > 0.25;
        const veryClose = dist < 3.8 && dist > 1.0;
        if (inSight || veryClose) {
          d.state = "creaking";
          d.creakTimer = 0.20;
          d.triggerDist = dist;
          audio.playDoorCreak(0.22);
        }
      } else if (d.state === "creaking") {
        d.creakTimer -= dt;
        d.group.rotation.y += (d.closedAngle - d.group.rotation.y) * Math.min(1, dt * 5.5);
        if (d.creakTimer <= 0) {
          d.state = "slamming";
          audio.playDoorSlam(d.triggerDist || dist);
          cameraShakeTimer = 0.55;
        }
      } else if (d.state === "slamming") {
        d.group.rotation.y += (d.closedAngle - d.group.rotation.y) * Math.min(1, dt * 26);
        if (Math.abs(d.group.rotation.y - d.closedAngle) < 0.025) {
          d.group.rotation.y = d.closedAngle;
          d.state = "closed";
          d.timer = 11 + Math.random() * 8;
        }
      } else if (d.state === "closed") {
        d.timer -= dt;
        if (d.timer <= 0 && dist > 7.5) {
          d.state = "reopening";
          audio.playDoorCreak(0.32);
        }
      } else if (d.state === "reopening") {
        d.group.rotation.y += (d.openAngle - d.group.rotation.y) * Math.min(1, dt * 4.5);
        if (Math.abs(d.group.rotation.y - d.openAngle) < 0.03) {
          d.group.rotation.y = d.openAngle;
          d.state = "open";
        }
      }
    });

    // Comportamiento del ente acechador: persecución activa tras recoger el 5º resto o apariciones en sombras en Planta 1
    if (stalkerChasing) {
      stalkerGroup.visible = true;
      stalkerGroup.lookAt(playerRig.position.x, stalkerGroup.position.y, playerRig.position.z);
      stalkerPlanes.forEach((sp, i) => {
        sp.position.x = Math.sin(elapsed * 28 + i * 2.1) * (0.08 + i * 0.04);
        sp.material.opacity = 0.96 - i * 0.22;
      });
      stalkerAuraLight.intensity = 1.35 + Math.sin(elapsed * 20) * 0.35;
      if (!dialogueOpen && !modalOpen) {
        updateStalkerChase(dt);
      }
    } else if (currentFloor !== 1) {
      stalkerGroup.visible = false;
    } else if (!stalkerGroup.visible) {
      stalkerTimer -= dt;
      if (stalkerTimer <= 0) {
        spawnStalkerInShadows();
        stalkerTimer = 5.0 + Math.random() * 4.5;
      }
    } else {
      stalkerVisibleTimer -= dt;
      stalkerGroup.lookAt(playerRig.position.x, stalkerGroup.position.y, playerRig.position.z);

      const fadeFactor = Math.min(1, stalkerVisibleTimer / 0.8);
      stalkerPlanes.forEach((sp, i) => {
        sp.position.x = Math.sin(elapsed * 26 + i * 2.1) * (0.07 + i * 0.04);
        sp.material.opacity = fadeFactor * (0.94 - i * 0.24);
      });
      stalkerAuraLight.intensity = fadeFactor * (0.85 + Math.sin(elapsed * 18) * 0.25);

      const distToStalker = playerRig.position.distanceTo(stalkerGroup.position);
      if (stalkerVisibleTimer <= 0 || distToStalker < 3.1) {
        if (distToStalker < 3.1) audio.playGlitchStinger();
        stalkerGroup.visible = false;
      }
    }
  }

  if (Math.floor(elapsed * 20) % 2 === 0) {
    psxMeshes.forEach((m) => {
      const pos = m.geometry.attributes.position;
      const orig = m.userData.origPos;
      for (let i = 0; i < pos.array.length; i += 3) {
        pos.array[i] = orig[i] + (Math.random() - 0.5) * 0.011;
        pos.array[i + 1] = orig[i + 1] + (Math.random() - 0.5) * 0.011;
      }
      pos.needsUpdate = true;
    });
  }

  if (gameStarted && !dialogueOpen && !modalOpen && !gameEnded) {
    const isWebXR = renderer.xr.isPresenting;

    if (!isWebXR) {
      if (keys["ArrowLeft"]) yaw += 1.95 * dt;
      if (keys["ArrowRight"]) yaw -= 1.95 * dt;

      if (gyroEnabled && gyroCalibrated) {
        qManualYaw.setFromAxisAngle(upAxis, yaw);
        qTargetCamera.copy(qManualYaw).multiply(qYawOffset).multiply(deviceQuat);
        qCurrentCamera.slerp(qTargetCamera, Math.min(1, dt * 18));
        camera.quaternion.copy(qCurrentCamera);
      } else {
        camera.rotation.order = "YXZ";
        camera.rotation.y = yaw;
        camera.rotation.x = pitch;
        qCurrentCamera.copy(camera.quaternion);
      }
    }

    const headForward = new THREE.Vector3();
    camera.getWorldDirection(headForward);
    headForward.y = 0;
    if (headForward.lengthSq() > 0.0001) headForward.normalize();
    else headForward.set(0, 0, -1);

    const headRight = new THREE.Vector3().crossVectors(headForward, new THREE.Vector3(0, 1, 0)).normalize();
    const move = new THREE.Vector3();

    if (keys["KeyW"] || keys["ArrowUp"]) move.add(headForward);
    if (keys["KeyS"] || keys["ArrowDown"]) move.sub(headForward);
    if (keys["KeyD"]) move.add(headRight);
    if (keys["KeyA"]) move.sub(headRight);

    if (isWebXR) {
      const session = renderer.xr.getSession();
      if (session && session.inputSources) {
        for (const src of session.inputSources) {
          if (src.gamepad && src.gamepad.axes && src.gamepad.axes.length >= 4) {
            const stickX = src.gamepad.axes[2];
            const stickY = src.gamepad.axes[3];
            if (Math.abs(stickY) > 0.15) move.addScaledVector(headForward, -stickY);
            if (Math.abs(stickX) > 0.15) {
              if (src.handedness === "left") {
                move.addScaledVector(headRight, stickX);
              } else {
                playerRig.rotation.y -= stickX * 1.8 * dt;
              }
            }
          }
        }
      }
    }

    const pCellNow = worldToCell(playerRig.position.x, playerRig.position.z);
    const inFloodedWater = (currentFloor === 0 && pCellNow.r >= 1 && pCellNow.r <= 5);
    const moveSpeed = inFloodedWater ? 2.15 : 3.45;

    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(moveSpeed * dt);
      const nextX = playerRig.position.x + move.x;
      const nextZ = playerRig.position.z + move.z;

      if (canMoveTo(nextX, playerRig.position.z)) playerRig.position.x = nextX;
      if (canMoveTo(playerRig.position.x, nextZ)) playerRig.position.z = nextZ;

      const newFloorY = getFloorHeightAt(playerRig.position.x, playerRig.position.z, playerRig.position.y);
      playerRig.position.y = newFloorY;
      const detectedFloor = newFloorY >= (FLOOR_Y[1] + FLOOR_Y[2]) * 0.5 ? 2 : 1;
      if (detectedFloor !== currentFloor) {
        currentFloor = detectedFloor;
        MAZE_GRID = GRIDS_BY_FLOOR[currentFloor];
        exploredGrid = exploredGrids[currentFloor];
      }

      if (!isWebXR) {
        stepTimer += dt * (inFloodedWater ? 5.6 : 7.8);
        const waterSink = inFloodedWater ? -0.14 : 0;
        camera.position.y = 1.62 + waterSink + Math.sin(stepTimer * 2) * 0.045;
        if (Math.sin(stepTimer) > 0.92 && !stepLock) {
          audio.playFootstep(inFloodedWater);
          stepLock = true;
        } else if (Math.sin(stepTimer) < 0) {
          stepLock = false;
        }
      }
    } else if (!isWebXR) {
      const targetEyeY = 1.62 - (inFloodedWater ? 0.14 : 0);
      camera.position.y += (targetEyeY - camera.position.y) * 0.15;
    }

    // Comprobar si el jugador alcanza la puerta trasera iluminada con luz blanca
    if (backExitDoorOpen && currentFloor === 2) {
      const distToWhiteExit = Math.hypot(
        playerRig.position.x - backExitWorldPos.x,
        playerRig.position.z - backExitWorldPos.z
      );
      if (distToWhiteExit < 1.35) {
        triggerGameEnding();
      }
    }

    if (floatingCirclesGroup) {
      floatingCirclesGroup.position.y = 1.68 + Math.sin(elapsed * 2.4) * 0.14;
      floatingCircles.forEach((ring, idx) => {
        ring.rotation.x = elapsed * (1.2 + idx * 0.45);
        ring.rotation.y = elapsed * (0.9 - idx * 0.35);
        ring.position.y = Math.sin(elapsed * 3.1 + idx * 1.4) * 0.14;
      });

      if (currentFloor === 2) {
        const distCircles = Math.hypot(
          playerRig.position.x - (sphereRoomCenter.x - 0.35),
          playerRig.position.z - (sphereRoomCenter.z - 0.35)
        );
        if (distCircles < 4.8) {
          const painFactor = 1 - (distCircles / 4.8);
          if (!isWebXR) {
            camera.position.x = Math.sin(elapsed * 34) * 0.055 * painFactor;
            camera.position.y += Math.cos(elapsed * 29) * 0.045 * painFactor;
            camera.rotation.z = Math.sin(elapsed * 24) * 0.035 * painFactor;
          }
          if (distCircles < 3.4 && (elapsed - lastHeadacheNoticeTime) > 6.5 && !storyCard.classList.contains("visible") && !alarmActive) {
            lastHeadacheNoticeTime = elapsed;
            audio.playGlitchStinger();
            showStoryCard("me duele la cabeza al acercarme Ugh! No puedo soportarlo.", 4600);
          }
        } else if (!isWebXR) {
          camera.position.x += (0 - camera.position.x) * 0.2;
          camera.rotation.z += (0 - camera.rotation.z) * 0.2;
        }
      } else if (!isWebXR) {
        camera.position.x += (0 - camera.position.x) * 0.2;
        camera.rotation.z += (0 - camera.rotation.z) * 0.2;
      }
    }

    if (floodedDownStairWater && floodedDownStairWater.material && floodedDownStairWater.material.map) {
      floodedDownStairWater.material.map.offset.x = elapsed * 0.04;
      floodedDownStairWater.material.map.offset.y = Math.sin(elapsed * 0.9) * 0.03;
    }

    if (!isWebXR && cameraShakeTimer > 0) {
      cameraShakeTimer -= dt;
      camera.position.y += (Math.random() - 0.5) * 0.045;
    }

    const { r, c } = worldToCell(playerRig.position.x, playerRig.position.z);
    if (alarmActive) {
      const redPulseColor = alarmFlashOn ? new THREE.Color(0x360208) : new THREE.Color(0x0c0204);
      scene.fog.color.lerp(redPulseColor, 0.28);
      scene.background.lerp(redPulseColor, 0.28);
      ambientLight.color.setHex(alarmFlashOn ? 0xd91424 : 0x2a0408);
      zoneNameEl.textContent = "ALARMA · ¡CORRE A LA PUERTA BLANCA!";
    } else if (currentFloor === 2) {
      scene.fog.color.lerp(new THREE.Color(0x141720), 0.10);
      scene.background.lerp(new THREE.Color(0x141720), 0.10);
      ambientLight.color.lerp(new THREE.Color(0x525a6e), 0.10);
      zoneNameEl.textContent = (r <= 4 && c >= 4 && c <= 8)
        ? "PLANTA 2 · AULA 2.7 (TRES CÍRCULOS)"
        : "PLANTA 2 · LABERINTO SUPERIOR";
    } else if (currentFloor === 0) {
      scene.fog.color.lerp(new THREE.Color(0x060b10), 0.12);
      scene.background.lerp(new THREE.Color(0x060b10), 0.12);
      ambientLight.color.lerp(new THREE.Color(0x283848), 0.12);
      zoneNameEl.textContent = inFloodedWater
        ? "PLANTA 0 · PASILLO INUNDADO (0.10)"
        : "PLANTA 0 · VESTÍBULO INFERIOR";
    } else if (isRedSector(r, c)) {
      scene.fog.color.lerp(new THREE.Color(0x280206), 0.12);
      scene.background.lerp(new THREE.Color(0x220105), 0.12);
      ambientLight.color.lerp(new THREE.Color(0x88111c), 0.12);
      zoneNameEl.textContent = "ESTANCIA ROJA · ANOMALÍA";
    } else if (r >= 11 && c <= 4) {
      scene.fog.color.lerp(SILENT_HILL_FOG, 0.10);
      scene.background.lerp(SILENT_HILL_FOG, 0.10);
      ambientLight.color.lerp(new THREE.Color(0x7c8490), 0.10);
      zoneNameEl.textContent = "VESTÍBULO · PATIO CON NIEBLA";
    } else {
      scene.fog.color.lerp(DARK_CORRIDOR_FOG, 0.08);
      scene.background.lerp(DARK_CORRIDOR_FOG, 0.08);
      ambientLight.color.lerp(new THREE.Color(0x3a4254), 0.08);
      if (r <= 4 && c >= 10) {
        zoneNameEl.textContent = "ALA NORESTE · SECTOR 1.8";
      } else if (c >= 11 && r >= 6 && r <= 8) {
        zoneNameEl.textContent = "ESCALERAS · CONEXIÓN PLANTAS";
      } else if (c <= 4) {
        zoneNameEl.textContent = "GALERÍA OESTE · PLANTA 1";
      } else {
        zoneNameEl.textContent = "LABERINTO · PASILLOS CENTRALES";
      }
    }

    // Raycast para inspeccionar objetos (incluyendo los 5 restos ocultos bajo pupitres/rincones iluminados por la linterna)
    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    const hits = raycaster.intersectObjects(interactables).filter((h) => {
      const data = h.object.userData.interactable;
      if (data && data.isGrotesque && data.found) return false;
      const wp = new THREE.Vector3();
      h.object.getWorldPosition(wp);
      return Math.abs(wp.y - (playerRig.position.y + 1.1)) < 2.4;
    });
    if (hits.length > 0 && hits[0].distance < 3.4) {
      currentTarget = hits[0].object;
      crosshair.classList.add("active");
      interactPrompt.style.display = "block";
    } else {
      currentTarget = null;
      crosshair.classList.remove("active");
      interactPrompt.style.display = "none";
    }
  }

  updateExploredAndMinimap();

  if (stereo360Mode && !renderer.xr.isPresenting) {
    const ipd = 0.032;
    camera.updateMatrixWorld();

    stereoCamLeft.position.set(-ipd, 0, 0).applyMatrix4(camera.matrixWorld);
    stereoCamLeft.quaternion.copy(camera.getWorldQuaternion(new THREE.Quaternion()));

    stereoCamRight.position.set(ipd, 0, 0).applyMatrix4(camera.matrixWorld);
    stereoCamRight.quaternion.copy(camera.getWorldQuaternion(new THREE.Quaternion()));

    renderer.setScissorTest(true);
    renderer.setViewport(0, 0, 320, 240);
    renderer.setScissor(0, 0, 320, 240);
    renderer.render(scene, stereoCamLeft);

    renderer.setViewport(320, 0, 320, 240);
    renderer.setScissor(320, 0, 320, 240);
    renderer.render(scene, stereoCamRight);
    renderer.setScissorTest(false);
  } else {
    renderer.render(scene, camera);
  }
}

renderer.setAnimationLoop(renderLoop);
