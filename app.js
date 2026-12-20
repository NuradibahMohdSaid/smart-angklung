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
const interactionHint = document.querySelector("#interaction-hint");
const pads = [...document.querySelectorAll(".pad")];

const PLAYER_COLORS = [
  { accent: "#d7bc79", wash: "rgb(215 188 121 / 10%)" },
  { accent: "#91b8a0", wash: "rgb(145 184 160 / 10%)" },
  { accent: "#d99571", wash: "rgb(217 149 113 / 10%)" },
  { accent: "#a6aed1", wash: "rgb(166 174 209 / 10%)" },
];

const SHAKE_START_THRESHOLD = 3;
const SHAKE_STOP_THRESHOLD = 1.5;
const SHAKE_ENTRY_DELAY_MS = 80;
const SHAKE_RELEASE_DELAY_MS = 180;
const SHAKE_MIN_RETRIGGER_MS = 120;
const SHAKE_MAX_STRENGTH = 10;

let audioContext;
let buffers = {};
let isLoading = false;
let activePlayback;
let playbackId = 0;
let motionEnabled = false;
let motionAvailabilityTimer;
let lastMotionEventAt = 0;
let motionSampleCount = 0;
let selectedPadIndex = 0;
let isShaking = false;
let aboveThresholdAt;
let belowThresholdAt;
let lastShakeDirection = 0;
let lastRetriggerAt = 0;
let smoothedStrength = 0;
let gravityEstimate;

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
    pad.setAttribute("aria-pressed", String(index === selectedPadIndex));
    pad.classList.toggle("is-selected", index === selectedPadIndex);
    pad.querySelector(".pad__action").textContent = motionEnabled
      ? index === selectedPadIndex ? "Selected · shake to play" : "Tap to select"
      : "Tap to preview";
  });

  interactionHint.textContent = motionEnabled ? "Tap to select · shake to play" : "Tap to preview";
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

async function requestMotionPermission() {
  const MotionEvent = window.DeviceMotionEvent;
  if (!window.isSecureContext) {
    return { enabled: false, message: "Motion needs a secure HTTPS connection. Tap pads to preview." };
  }
  if (!MotionEvent) {
    return { enabled: false, message: "Motion sensing is unavailable. Tap pads to preview." };
  }
  if (typeof MotionEvent.requestPermission !== "function") return { enabled: true };

  try {
    const permission = await MotionEvent.requestPermission();
    if (permission === "granted") return { enabled: true };
    return { enabled: false, message: "Motion permission was denied. Tap pads to preview, or allow motion access and try again." };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return { enabled: false, message: `Motion permission could not be requested: ${reason}. Tap pads to preview.` };
  }
}

function checkMotionAvailability() {
  const elapsed = lastMotionEventAt ? performance.now() - lastMotionEventAt : Infinity;
  if (motionSampleCount >= 4 && elapsed < 1500) {
    motionAvailabilityTimer = window.setTimeout(checkMotionAvailability, 1500 - elapsed);
    return;
  }

  motionEnabled = false;
  window.clearTimeout(motionAvailabilityTimer);
  window.removeEventListener("devicemotion", handleDeviceMotion);
  resetShakeDetection();
  stopCurrentNote();
  updatePlayerView();
  startLabel.textContent = "Retry motion";
  setStatus("No motion sensor data received. Tap pads to preview.", "ready");
}

async function startAudio() {
  if (isLoading) return;
  motionEnabled = false;
  window.clearTimeout(motionAvailabilityTimer);
  window.removeEventListener("devicemotion", handleDeviceMotion);
  resetShakeDetection();
  stopCurrentNote();
  updatePlayerView();
  isLoading = true;
  startButton.disabled = true;
  startLabel.textContent = "Loading sounds…";
  setStatus("Preparing the 16 angklung notes…");

  try {
    const motionPermission = requestMotionPermission();
    audioContext ??= createAudioContext();
    await audioContext.resume();

    if (Object.keys(buffers).length !== Object.keys(SAMPLE_FILES).length) {
      buffers = await loadSamples(audioContext);
    }

    pads.forEach((pad) => {
      pad.disabled = false;
    });

    const motionAccess = await motionPermission;
    motionEnabled = motionAccess.enabled;
    if (motionEnabled) {
      window.clearTimeout(motionAvailabilityTimer);
      lastMotionEventAt = 0;
      motionSampleCount = 0;
      resetShakeDetection();
      window.removeEventListener("devicemotion", handleDeviceMotion);
      window.addEventListener("devicemotion", handleDeviceMotion);
      motionAvailabilityTimer = window.setTimeout(checkMotionAvailability, 3000);
      startLabel.textContent = "Motion ready";
      updatePlayerView();
      setStatus("Select a note, then shake to play.", "ready");
    } else {
      window.clearTimeout(motionAvailabilityTimer);
      lastMotionEventAt = 0;
      motionSampleCount = 0;
      window.removeEventListener("devicemotion", handleDeviceMotion);
      resetShakeDetection();
      stopCurrentNote();
      startLabel.textContent = motionAccess.message.startsWith("Motion permission")
        ? "Retry motion"
        : "Sound ready";
      updatePlayerView();
      setStatus(motionAccess.message, motionAccess.message.startsWith("Motion permission") ? "error" : "ready");
    }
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

function resetShakeDetection() {
  isShaking = false;
  aboveThresholdAt = undefined;
  belowThresholdAt = undefined;
  lastShakeDirection = 0;
  lastRetriggerAt = 0;
  smoothedStrength = 0;
  gravityEstimate = undefined;
}

function playNote(pad, padIndex, shakeStrength) {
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
  const filter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();
  const playback = { id: ++playbackId, source, gain, pad };
  const intensity = shakeStrength === undefined
    ? 0.65
    : Math.max(0, Math.min(1, (shakeStrength - SHAKE_START_THRESHOLD) / (SHAKE_MAX_STRENGTH - SHAKE_START_THRESHOLD)));

  source.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.value = 900 + intensity * 8100;
  gain.gain.value = 0.2 + intensity * 0.8;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(audioContext.destination);
  source.addEventListener("ended", () => {
    if (activePlayback?.id === playback.id) {
      pad.classList.remove("is-playing");
      activePlayback = undefined;
      setStatus(motionEnabled ? "Motion ready. Keep shaking to retrigger." : "Sound ready. Tap a pad to preview.", "ready");
    }
  }, { once: true });

  activePlayback = playback;
  pad.classList.add("is-playing");
  setStatus(`Playing ${note} · Player ${playerIndex + 1}`, "ready");
  source.start();
}

function accelerationVector(event) {
  const acceleration = event.acceleration;
  if ([acceleration?.x, acceleration?.y, acceleration?.z].every(Number.isFinite)) {
    return [acceleration.x, acceleration.y, acceleration.z];
  }

  const includingGravity = event.accelerationIncludingGravity;
  const raw = [includingGravity?.x, includingGravity?.y, includingGravity?.z];
  if (!raw.every(Number.isFinite)) return undefined;
  if (!gravityEstimate) {
    gravityEstimate = raw;
    return [0, 0, 0];
  }

  const dynamic = raw.map((value, index) => {
    gravityEstimate[index] += (value - gravityEstimate[index]) * 0.08;
    return value - gravityEstimate[index];
  });
  return dynamic;
}

function shakeIntensity(vector) {
  const strength = Math.hypot(...vector);
  smoothedStrength = smoothedStrength * 0.65 + strength * 0.35;
  return smoothedStrength;
}

function dominantDirection(vector) {
  const axis = vector.reduce((best, value, index) =>
    Math.abs(value) > Math.abs(vector[best]) ? index : best, 0);
  return Math.sign(vector[axis]);
}

function handleDeviceMotion(event) {
  if (!motionEnabled) return;

  const vector = accelerationVector(event);
  if (!vector) return;

  const now = performance.now();
  lastMotionEventAt = now;
  motionSampleCount += 1;
  const strength = shakeIntensity(vector);
  const direction = dominantDirection(vector);

  if (!isShaking) {
    if (strength < SHAKE_START_THRESHOLD) {
      aboveThresholdAt = undefined;
      return;
    }
    aboveThresholdAt ??= now;
    if (now - aboveThresholdAt < SHAKE_ENTRY_DELAY_MS) return;

    isShaking = true;
    belowThresholdAt = undefined;
    lastShakeDirection = direction;
    lastRetriggerAt = now;
    playNote(pads[selectedPadIndex], selectedPadIndex, strength);
    return;
  }

  if (strength <= SHAKE_STOP_THRESHOLD) {
    belowThresholdAt ??= now;
    if (now - belowThresholdAt >= SHAKE_RELEASE_DELAY_MS) {
      isShaking = false;
      aboveThresholdAt = undefined;
      belowThresholdAt = undefined;
      lastShakeDirection = 0;
      stopCurrentNote();
      setStatus(`Shake stopped. ${NOTES_BY_PLAYER[selectedPlayerIndex()][selectedPadIndex]} selected.`, "ready");
    }
    return;
  }

  belowThresholdAt = undefined;
  if (
    direction !== 0 &&
    lastShakeDirection !== 0 &&
    direction !== lastShakeDirection &&
    now - lastRetriggerAt >= SHAKE_MIN_RETRIGGER_MS
  ) {
    lastShakeDirection = direction;
    lastRetriggerAt = now;
    playNote(pads[selectedPadIndex], selectedPadIndex, strength);
  } else if (direction !== 0 && lastShakeDirection === 0) {
    lastShakeDirection = direction;
  }
}

playerSelect.addEventListener("change", () => {
  resetShakeDetection();
  selectedPadIndex = 0;
  updatePlayerView();
  const wasPlaying = Boolean(activePlayback);
  if (wasPlaying) stopCurrentNote();
  if (motionEnabled || wasPlaying) {
    setStatus(motionEnabled ? "Select a note, then shake to play." : "Sound ready. Tap a pad to preview.", "ready");
  }
});

startButton.addEventListener("click", startAudio);
pads.forEach((pad, index) => {
  pad.addEventListener("click", () => {
    if (motionEnabled) {
      resetShakeDetection();
      stopCurrentNote();
    }
    selectedPadIndex = index;
    updatePlayerView();
    if (motionEnabled) {
      setStatus(`Selected ${NOTES_BY_PLAYER[selectedPlayerIndex()][index]}. Shake to play.`, "ready");
    } else {
      playNote(pad, index);
    }
  });
});

updatePlayerView();
