const NOTES_BY_PLAYER = [
  ["G3", "D4", "A4", "E5"],
  ["A3", "E4", "B4", "A#4"],
  ["B3", "F4", "C5", "A#3"],
  ["C4", "G4", "D5", "F#4"],
];

const SAMPLE_FILES = {
  G3: "G3.wav",
  D4: "D4.wav",
  A4: "A4.wav",
  E5: "E5.wav",
  A3: "A3.wav",
  E4: "E4.wav",
  B4: "B4.wav",
  "A#4": "As4.wav",
  B3: "B3.wav",
  F4: "F4.wav",
  C5: "C5.wav",
  "A#3": "As3.wav",
  C4: "C4.wav",
  G4: "G4.wav",
  D5: "D5.wav",
  "F#4": "Fs4.wav",
};

const playerSelect = document.querySelector("#player-select");
const startButton = document.querySelector("#start-button");
const startLabel = document.querySelector("#start-label");
const statusLine = document.querySelector(".status-line");
const statusText = document.querySelector("#status-text");
const pads = [...document.querySelectorAll(".pad")];

const PLAYER_COLORS = [
  { accent: "#d7bc79", wash: "rgb(215 188 121 / 10%)" },
  { accent: "#91b8a0", wash: "rgb(145 184 160 / 10%)" },
  { accent: "#d99571", wash: "rgb(217 149 113 / 10%)" },
  { accent: "#a6aed1", wash: "rgb(166 174 209 / 10%)" },
];

let audioContext;
let buffers = {};
let isLoading = false;
let activePlayback;
let playbackId = 0;

function setStatus(message, kind = "") {
  statusText.textContent = message;
  statusLine.classList.toggle("is-ready", kind === "ready");
  statusLine.classList.toggle("is-error", kind === "error");
}

function selectedPlayerIndex() {
  return Number(playerSelect.value) - 1;
}

function updatePlayerView() {
  const playerIndex = selectedPlayerIndex();
  const notes = NOTES_BY_PLAYER[playerIndex];
  const color = PLAYER_COLORS[playerIndex];

  document.documentElement.style.setProperty("--player-accent", color.accent);
  document.documentElement.style.setProperty("--player-wash", color.wash);

  pads.forEach((pad, index) => {
    const note = notes[index];
    pad.querySelector(".pad__note").textContent = note;
    pad.setAttribute("aria-label", `Player ${playerIndex + 1}, pad ${index + 1}, ${note}`);
  });
}

function createAudioContext() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    throw new Error("This browser does not support Web Audio. Try a current version of Safari or Chrome.");
  }
  return new AudioContextConstructor();
}

async function loadSamples(context) {
  const entries = Object.entries(SAMPLE_FILES);
  const loaded = await Promise.all(entries.map(async ([note, file]) => {
    const response = await fetch(`./angklung_samples_ready/${file}`);
    if (!response.ok) {
      throw new Error(`Could not load ${note} (${response.status}). Check the sample file and reload.`);
    }
    const data = await response.arrayBuffer();
    return [note, await context.decodeAudioData(data)];
  }));
  return Object.fromEntries(loaded);
}

async function startAudio() {
  if (isLoading) return;
  isLoading = true;
  startButton.disabled = true;
  startLabel.textContent = "Loading sounds…";
  setStatus("Preparing the 16 angklung notes…");

  try {
    audioContext ??= createAudioContext();
    await audioContext.resume();

    if (Object.keys(buffers).length !== Object.keys(SAMPLE_FILES).length) {
      buffers = await loadSamples(audioContext);
    }

    pads.forEach((pad) => {
      pad.disabled = false;
    });
    startLabel.textContent = "Sound ready";
    setStatus("Sound ready. Choose a pad to play.", "ready");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Audio could not be started. Reload and try again.";
    startLabel.textContent = "Try again";
    setStatus(message, "error");
  } finally {
    isLoading = false;
    startButton.disabled = false;
  }
}

function stopCurrentNote() {
  if (!activePlayback) return;

  const playback = activePlayback;
  activePlayback = undefined;
  playback.gain.gain.cancelScheduledValues(audioContext.currentTime);
  playback.gain.gain.setValueAtTime(playback.gain.gain.value, audioContext.currentTime);
  playback.gain.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.012);
  playback.source.stop(audioContext.currentTime + 0.015);
  playback.pad.classList.remove("is-playing");
}

function playNote(pad, padIndex) {
  if (!audioContext || !buffers || pad.disabled) return;

  const playerIndex = selectedPlayerIndex();
  const note = NOTES_BY_PLAYER[playerIndex][padIndex];
  const buffer = buffers[note];
  if (!buffer) {
    setStatus(`The ${note} sample is unavailable. Try reloading the app.`, "error");
    return;
  }

  stopCurrentNote();

  const source = audioContext.createBufferSource();
  const gain = audioContext.createGain();
  const playback = { id: ++playbackId, source, gain, pad };

  source.buffer = buffer;
  gain.gain.value = 0.9;
  source.connect(gain);
  gain.connect(audioContext.destination);
  source.addEventListener("ended", () => {
    pad.classList.remove("is-playing");
    if (activePlayback?.id === playback.id) {
      activePlayback = undefined;
      setStatus("Sound ready. Choose a pad to play.", "ready");
    }
  }, { once: true });

  activePlayback = playback;
  pad.classList.add("is-playing");
  setStatus(`Playing ${note} · Player ${playerIndex + 1}`, "ready");
  source.start();
}

playerSelect.addEventListener("change", () => {
  updatePlayerView();
  if (activePlayback) {
    stopCurrentNote();
    setStatus("Sound ready. Choose a pad to play.", "ready");
  }
});

startButton.addEventListener("click", startAudio);
pads.forEach((pad, index) => {
  pad.addEventListener("click", () => playNote(pad, index));
});

updatePlayerView();
