const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function createElement() {
  const classes = new Set();
  const listeners = new Map();
  const children = new Map();
  return {
    disabled: false,
    value: "",
    textContent: "",
    classList: {
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
      contains: (name) => classes.has(name),
      toggle: (name, enabled) => enabled ? classes.add(name) : classes.delete(name),
    },
    setAttribute() {},
    querySelector(selector) {
      if (!children.has(selector)) children.set(selector, createElement());
      return children.get(selector);
    },
    addEventListener(type, handler) {
      listeners.set(type, handler);
    },
    dispatch(type) {
      listeners.get(type)();
    },
  };
}

function setupApp() {
  const playerSelect = createElement();
  playerSelect.value = "1";
  const statusText = createElement();
  const elements = {
    "#player-select": playerSelect,
    "#start-button": createElement(),
    "#start-label": createElement(),
    ".status-line": createElement(),
    "#status-text": statusText,
    "#interaction-hint": createElement(),
  };
  const pads = Array.from({ length: 4 }, createElement);
  const sources = [];
  const audioContext = {
    currentTime: 0,
    destination: {},
    createBufferSource() {
      const source = {
        connect() {},
        start() {},
        stop() {},
        addEventListener(type, handler) {
          if (type === "ended") this.onended = handler;
        },
      };
      sources.push(source);
      return source;
    },
    createBiquadFilter: () => ({ frequency: {}, connect() {} }),
    createGain: () => ({
      gain: { cancelScheduledValues() {}, setValueAtTime() {}, linearRampToValueAtTime() {} },
      connect() {},
    }),
  };
  const context = vm.createContext({
    document: {
      querySelector: (selector) => elements[selector],
      querySelectorAll: () => pads,
      documentElement: { style: { setProperty() {} } },
    },
    window: {},
    performance: { now: () => 0 },
    audioContextForTest: audioContext,
  });
  const script = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
  vm.runInContext(script, context);
  vm.runInContext('audioContext = audioContextForTest; buffers = { G3: {} };', context);
  return { context, pads, playerSelect, sources, statusText };
}

test("an earlier playback ending does not clear a retriggered pad", () => {
  const { context, pads, sources } = setupApp();
  vm.runInContext("playNote(pads[0], 0); playNote(pads[0], 0);", context);

  sources[0].onended();
  assert.equal(pads[0].classList.contains("is-playing"), true);
  sources[1].onended();
  assert.equal(pads[0].classList.contains("is-playing"), false);
});

test("changing players clears stale motion status when no note is playing", () => {
  const { context, playerSelect, statusText } = setupApp();
  vm.runInContext('motionEnabled = true; setStatus("Shake stopped. G3 selected.", "ready");', context);

  playerSelect.value = "4";
  playerSelect.dispatch("change");
  assert.equal(statusText.textContent, "Select a note, then shake to play.");
});
