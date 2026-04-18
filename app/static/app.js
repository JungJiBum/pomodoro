const modes = {
  focus: { label: "집중", minutes: 25, color: "#2f6f4e" },
  break: { label: "휴식", minutes: 5, color: "#3177a8" },
};

let mode = "focus";
let running = false;
let totalSeconds = getModeSeconds(mode);
let remaining = totalSeconds;
let timerId = null;
let audioContext = null;

const timerPanelEl = document.querySelector(".timer-panel");
const timerFaceEl = document.querySelector("#timer-face");
const rootEl = document.documentElement;
const timeEl = document.querySelector("#time");
const statusEl = document.querySelector("#status");
const startPauseEl = document.querySelector("#start-pause");
const resetEl = document.querySelector("#reset");
const completePanelEl = document.querySelector("#complete-panel");
const completeTitleEl = document.querySelector("#complete-title");
const completeMessageEl = document.querySelector("#complete-message");
const dismissCompleteEl = document.querySelector("#dismiss-complete");
const modeButtons = document.querySelectorAll(".mode-button");
const minuteInputs = {
  focus: document.querySelector("#focus-minutes"),
  break: document.querySelector("#break-minutes"),
};

Object.entries(minuteInputs).forEach(([inputMode, input]) => {
  input.value = modes[inputMode].minutes;
  input.addEventListener("change", () => updateDuration(inputMode));
});

modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setMode(button.dataset.mode);
  });
});

startPauseEl.addEventListener("click", () => {
  running ? pauseTimer() : startTimer();
});

dismissCompleteEl.addEventListener("click", () => {
  hideCompletePanel();
});

resetEl.addEventListener("click", () => {
  pauseTimer();
  totalSeconds = getModeSeconds(mode);
  remaining = totalSeconds;
  statusEl.textContent = `${modes[mode].label} 준비`;
  hideCompletePanel();
  render();
});

function setMode(nextMode) {
  mode = nextMode;
  pauseTimer();
  totalSeconds = getModeSeconds(mode);
  remaining = totalSeconds;
  modeButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });
  statusEl.textContent = `${modes[mode].label} 준비`;
  hideCompletePanel();
  render();
}

function updateDuration(inputMode) {
  const input = minuteInputs[inputMode];
  const min = Number(input.min);
  const max = Number(input.max);
  const value = Number(input.value) || min;

  modes[inputMode].minutes = Math.max(min, Math.min(max, value));
  input.value = modes[inputMode].minutes;

  if (!running && inputMode === mode) {
    totalSeconds = getModeSeconds(mode);
    remaining = totalSeconds;
    statusEl.textContent = `${modes[mode].label} 준비`;
    render();
  }
}

function getModeSeconds(nextMode) {
  return modes[nextMode].minutes * 60;
}

function startTimer() {
  if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission();
  }

  unlockAudio();
  hideCompletePanel();
  running = true;
  startPauseEl.textContent = "일시정지";
  statusEl.textContent = `${modes[mode].label} 중`;

  timerId = window.setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      finishSession();
      return;
    }
    render();
  }, 1000);
}

function pauseTimer() {
  running = false;
  startPauseEl.textContent = "시작";
  window.clearInterval(timerId);
  timerId = null;
}

function finishSession() {
  pauseTimer();
  const title = `${modes[mode].label} 끝`;
  const message = mode === "focus" ? "숨 좀 돌릴 시간이에요." : "다시 집중해볼까요?";

  playAlarm();
  showCompletePanel(title, message);
  notify(title, message);
  statusEl.textContent = `${modes[mode].label} 완료`;
  remaining = 0;
  render();
}

function notify(title, body) {
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(title, { body });
  }
}

function unlockAudio() {
  if (!("AudioContext" in window || "webkitAudioContext" in window)) {
    return;
  }

  if (!audioContext) {
    const Context = window.AudioContext || window.webkitAudioContext;
    audioContext = new Context();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }
}

function playAlarm() {
  if (!audioContext) {
    return;
  }

  const now = audioContext.currentTime;
  const tones = [660, 880, 660];

  tones.forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const start = now + index * 0.22;
    const stop = start + 0.16;

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.22, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, stop);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(stop);
  });
}

function showCompletePanel(title, message) {
  completeTitleEl.textContent = title;
  completeMessageEl.textContent = message;
  completePanelEl.hidden = false;
  timerPanelEl.classList.remove("complete");
  window.requestAnimationFrame(() => timerPanelEl.classList.add("complete"));
}

function hideCompletePanel() {
  completePanelEl.hidden = true;
  timerPanelEl.classList.remove("complete");
}

function render() {
  const minutes = Math.floor(remaining / 60).toString().padStart(2, "0");
  const seconds = (remaining % 60).toString().padStart(2, "0");
  const progress = remaining / totalSeconds;

  timeEl.textContent = `${minutes}:${seconds}`;
  timerFaceEl.style.setProperty("--progress", progress);
  rootEl.style.setProperty("--mode-color", modes[mode].color);
  document.title = `${timeEl.textContent} - ${modes[mode].label}`;
}

render();
