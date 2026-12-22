import { play } from "./lib/sounds.js";
import { confetti } from "./lib/confetti.js";
import { load, save } from "./lib/storage.js";

// A "video" made of SVG scenes and CSS animations.
// Every animation is paused and moved by one clock, so the video can be
// paused, rewound and seeked like a real one. The scenes, the captions and
// their times come from the page frontmatter; the sounds from data-cues.

const player = document.querySelector(".player");
const screen = player.querySelector(".player-screen");
const stage = player.querySelector(".player-stage");
const svg = stage.querySelector(".video-scenes");
const film = stage.querySelector(".player-film");
const startButton = player.querySelector(".player-start");
const playButton = player.querySelector(".player-play");
const progress = player.querySelector(".player-progress input");
const timeLabel = player.querySelector(".player-time");
const caption = player.querySelector(".player-caption");
const voiceButton = player.querySelector(".player-voice");
const fullscreenButton = player.querySelector(".player-fullscreen");
const chapterButtons = [...player.querySelectorAll(".chapters [data-chapter]")];

// ---------- Timeline ----------
const data = JSON.parse(document.getElementById("video-data").textContent);
let total = 0;
const scenes = data.map((scene, i) => {
  const el = svg.querySelector(`[data-scene="${i + 1}"]`);
  const start = total;
  total += scene.duration;
  el.style.setProperty("--t0", `${start}s`);
  return { el, start, end: total, film: el.hasAttribute("data-film") };
});
const duration = total;

const captions = data.flatMap((scene, i) =>
  scene.captions.map((c, j) => ({
    text: c.text,
    start: scenes[i].start + c.at,
    end: scenes[i].start + (scene.captions[j + 1]?.at ?? scene.duration),
  }))
);

// data-cues="1.5 ding, 6.3 zip": seconds from the start of the scene and sound
const cues = scenes.flatMap((scene) =>
  (scene.el.dataset.cues ?? "").split(",").map((cue) => cue.trim()).filter(Boolean).map((cue) => {
    const [at, name] = cue.split(/\s+/);
    return { at: scene.start + Number(at), name };
  })
);

// The CSS animations of the scenes (not the transitions), stopped: the clock moves them
const animations = svg.getAnimations({ subtree: true }).filter((a) => "animationName" in a);
animations.forEach((a) => a.pause());

// Only the scene on screen (and the one fading out) is moved, not all of them
const animationsOf = scenes.map(({ el }) => animations.filter((a) => el.contains(a.effect.target)));
const commonAnimations = animations.filter((a) => !scenes.some(({ el }) => el.contains(a.effect.target)));

// ---------- Clock ----------
let time = 0;
let playing = false;
let started = false;
let last = null;
let sceneIndex = -1;
let previousScene = -1;
let shownTime = null;
let current = null; // caption on screen
let scrubbing = false;

function format(seconds) {
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function render(t) {
  time = Math.max(0, Math.min(duration, t));
  const index = Math.max(0, scenes.findIndex((s) => time < s.end));
  const i = time >= duration ? scenes.length - 1 : index;
  if (i !== sceneIndex) {
    previousScene = sceneIndex;
    sceneIndex = i;
    scenes.forEach((s, n) => s.el.classList.toggle("is-on", n === i));
    chapterButtons.forEach((b, n) => (n === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
    player.toggleAttribute("data-film", scenes[i].film);
    drawFilm();
  }

  for (const list of [commonAnimations, animationsOf[i], animationsOf[previousScene] ?? []]) {
    for (const a of list) a.currentTime = time * 1000;
  }

  const next = captions.find((c) => time >= c.start && time < c.end) ?? null;
  if (next !== current) {
    current = next;
    caption.textContent = next?.text ?? "";
    caption.classList.remove("is-new");
    void caption.offsetWidth;
    caption.classList.add("is-new");
    if (playing && !scrubbing) speak(next);
  }

  progress.value = time;
  progress.style.setProperty("--progress", time / duration);
  const text = `${format(time)} / ${format(duration)}`;
  if (text !== shownTime) {
    shownTime = text;
    progress.setAttribute("aria-valuetext", text);
    timeLabel.textContent = text;
  }
}

let frameId = 0;

function frame(now) {
  if (!playing) return;
  const elapsed = last === null ? 0 : (now - last) / 1000;
  last = now;
  let t = time + Math.min(elapsed, 0.25);

  // The video waits for the voice to finish the sentence
  if (speaking && current && t >= current.end) {
    holdSince ??= now;
    if (now - holdSince < 10000) t = current.end - 0.001;
  } else {
    holdSince = null;
  }

  for (const cue of cues) {
    if (cue.at > time && cue.at <= t) fire(cue.name);
  }
  render(t);
  if (time >= duration) return stop(true);
  frameId = requestAnimationFrame(frame);
}

function fire(name) {
  if (name === "confetti") confetti();
  else play(name);
}

function start() {
  if (playing) return;
  if (time >= duration) seek(0);
  playing = true;
  started = true;
  last = null;
  player.dataset.state = "playing";
  playButton.setAttribute("aria-label", playButton.dataset.pause);
  speak(current);
  frameId = requestAnimationFrame(frame);
  drawFilm();
}

function stop(ended = false) {
  playing = false;
  cancelAnimationFrame(frameId);
  player.dataset.state = ended ? "ended" : "paused";
  playButton.setAttribute("aria-label", playButton.dataset.play);
  silence();
}

function toggle() {
  if (playing) stop();
  else start();
}

function seek(t) {
  silence();
  current = null; // the caption is read again from the new point
  render(t);
  if (!playing && started) player.dataset.state = time >= duration ? "ended" : "paused";
}

// ---------- Voice (Web Speech API): reads the captions aloud ----------
const synth = globalThis.speechSynthesis;
let voice = null;
let voiceOn = load("video-voice", true);
let speaking = false;
let holdSince = null;

function pickVoice() {
  const voices = synth?.getVoices() ?? [];
  voice = voices.find((v) => v.lang.replace("_", "-").startsWith("it-") && v.localService) ??
    voices.find((v) => v.lang.replace("_", "-").startsWith("it")) ?? null;
  voiceButton.hidden = !voice;
  voiceButton.setAttribute("aria-pressed", String(voiceOn));
}

function speak(line) {
  silence();
  if (!line || !voice || !voiceOn || !playing) return;
  const utterance = new SpeechSynthesisUtterance(line.text.replace(/[«»]/g, ""));
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.95;
  utterance.pitch = 1.15;
  utterance.onend = utterance.onerror = () => {
    if (utterance === spoken) speaking = false;
  };
  spoken = utterance;
  speaking = true;
  synth.speak(utterance);
}

let spoken = null;

function silence() {
  speaking = false;
  spoken = null;
  holdSince = null;
  synth?.cancel();
}

if (synth) {
  pickVoice();
  synth.addEventListener?.("voiceschanged", pickVoice);
} else {
  voiceButton.hidden = true;
}

voiceButton.addEventListener("click", () => {
  voiceOn = !voiceOn;
  save("video-voice", voiceOn);
  voiceButton.setAttribute("aria-pressed", String(voiceOn));
  if (voiceOn) speak(current);
  else silence();
});

// ---------- Old film effect (canvas): grain and scratches on the scenes with data-film ----------
let filmRunning = false;

function drawFilm() {
  if (filmRunning) return;
  filmRunning = true;
  filmFrame();
}

function filmFrame() {
  if (!film || !playing || !player.hasAttribute("data-film")) {
    filmRunning = false;
    return;
  }
  const ctx = film.getContext("2d");
  const { width, height } = film;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "rgb(40 25 10 / 0.35)";
  for (let i = 0; i < 260; i++) {
    const size = Math.random() * 2.5;
    ctx.fillRect(Math.random() * width, Math.random() * height, size, size);
  }
  ctx.strokeStyle = "rgb(40 25 10 / 0.3)";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 2; i++) {
    if (Math.random() < 0.5) continue;
    const x = Math.random() * width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + (Math.random() - 0.5) * 12, height);
    ctx.stroke();
  }
  // About 12 frames per second, like an old film
  setTimeout(() => requestAnimationFrame(filmFrame), 80);
}

// ---------- Controls ----------
progress.max = duration;
progress.step = "any";
document.querySelectorAll(".player-tick").forEach((tick, i) => {
  tick.style.setProperty("--at", scenes[i + 1].start / duration);
});

startButton.addEventListener("click", () => {
  start();
  // The big button disappears: from here on, SPACE has to pause
  playButton.focus({ preventScroll: true });
});
playButton.addEventListener("click", toggle);
stage.addEventListener("click", (e) => {
  if (e.target === stage || svg.contains(e.target) || e.target === film) toggle();
});

progress.addEventListener("input", () => {
  started = true;
  scrubbing = true;
  seek(Number(progress.value));
});
progress.addEventListener("change", () => {
  scrubbing = false;
  speak(current);
});

chapterButtons.forEach((button, i) =>
  button.addEventListener("click", () => {
    seek(scenes[i].start);
    if (!playing) start();
  })
);

fullscreenButton.hidden = !(screen.requestFullscreen || screen.webkitRequestFullscreen);
fullscreenButton.addEventListener("click", () => {
  if (document.fullscreenElement || document.webkitFullscreenElement) {
    (document.exitFullscreen ?? document.webkitExitFullscreen).call(document);
  } else {
    (screen.requestFullscreen ?? screen.webkitRequestFullscreen).call(screen);
  }
});

document.addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const onControl = e.target.closest?.("button, input, a, summary");
  if (e.key === " " && !onControl) {
    e.preventDefault();
    toggle();
  } else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && !onControl) {
    e.preventDefault();
    started = true;
    seek(time + (e.key === "ArrowRight" ? 5 : -5));
  }
});

// The video stops if the page is hidden or left
document.addEventListener("visibilitychange", () => {
  if (document.hidden && playing) stop();
});
addEventListener("pagehide", silence);

render(0);
