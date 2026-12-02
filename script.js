"use strict";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const gameElements = {
  chapter: document.querySelector("#chapter-label"),
  boardTitle: document.querySelector("#board-level-title"),
  levelNumber: document.querySelector("#level-number"),
  levelName: document.querySelector("#level-name"),
  levelProgress: document.querySelector("#level-progress"),
  status: document.querySelector("#machine-status"),
  statusText: document.querySelector("#machine-status-text"),
  objective: document.querySelector("#objective-value"),
  objectiveCaption: document.querySelector("#objective-caption"),
  temperatureCard: document.querySelector(".temperature-card"),
  temperatureLabel: document.querySelector(".temperature-card .hud-label"),
  temperature: document.querySelector("#temperature-value"),
  temperatureState: document.querySelector("#temperature-state"),
  temperatureMeter: document.querySelector(".temperature-track"),
  temperatureFill: document.querySelector("#temperature-fill"),
  temperatureTarget: document.querySelector(".temperature-target"),
  elixirCount: document.querySelector("#elixir-count"),
  elixirLabel: document.querySelector("#elixir-label"),
  elixirRequired: document.querySelector("#elixir-required"),
  elixirPips: document.querySelectorAll(".elixir-pips i"),
  elixirProductionStatus: document.querySelector("#elixir-production-status"),
  timer: document.querySelector("#game-timer"),
  timerLabel: document.querySelector("#timer-label"),
  message: document.querySelector("#game-message"),
  heatButton: document.querySelector("#heat-button"),
  coolButton: document.querySelector("#cool-button"),
  activateButton: document.querySelector("#activate-button"),
  activateButtonLabel: document.querySelector("#activate-button-label"),
  collectElixirButton: document.querySelector("#collect-elixir-button"),
  collectElixirButtonLabel: document.querySelector("#collect-elixir-button-label"),
  pauseButton: document.querySelector("#pause-button"),
  restartButton: document.querySelector("#restart-button"),
  soundToggle: document.querySelector("#sound-toggle"),
  soundVolume: document.querySelector("#sound-volume"),
  soundVolumeValue: document.querySelector("#sound-volume-value"),
  soundStatus: document.querySelector("#sound-status"),
  armButtons: document.querySelectorAll(".arm-select"),
  armAngleReadout: document.querySelector("#arm-angle-readout"),
  retrogradeStatus: document.querySelector("#retrograde-status"),
  retrogradeMessage: document.querySelector("#retrograde-message"),
  sentryPanel: document.querySelector("#sentry-panel"),
  sentryAwareness: document.querySelector("#sentry-awareness"),
  sentryAwarenessFill: document.querySelector("#sentry-awareness-fill"),
  sentryAwarenessText: document.querySelector("#sentry-awareness-text"),
  sentryNoiseText: document.querySelector("#sentry-noise-text"),
  pathwayStatus: document.querySelector("#pathway-status"),
  pathwayTitle: document.querySelector("#pathway-title"),
  pathwayDetail: document.querySelector("#pathway-detail"),
  feedConnectionStatus: document.querySelector("#feed-connection-status"),
  flaskConnectionStatus: document.querySelector("#flask-connection-status"),
  condensationPanel: document.querySelector("#condensation-panel"),
  condensationStatus: document.querySelector("#condensation-status"),
  condensationProgress: document.querySelector("#condensation-progress"),
  condensationProgressFill: document.querySelector("#condensation-progress-fill"),
  productionProgressText: document.querySelector("#production-progress-text"),
  collectionProgress: document.querySelector("#collection-progress"),
  collectionProgressFill: document.querySelector("#collection-progress-fill"),
  collectionProgressText: document.querySelector("#collection-progress-text"),
  collectionTransfer: document.querySelector("#collection-transfer"),
  collectionTransferProgress: document.querySelector("#collection-transfer-progress"),
  collectionTransferFill: document.querySelector("#collection-transfer-fill"),
  collectionTransferText: document.querySelector("#collection-transfer-text"),
  instructionsButton: document.querySelector("#instructions-button"),
  instructionsPanel: document.querySelector("#instructions-panel"),
  retrogradeInstruction: document.querySelector("#retrograde-instruction"),
  sentryInstruction: document.querySelector("#sentry-instruction"),
  tutorialPanel: document.querySelector("#tutorial-panel"),
  tutorialCurrentStep: document.querySelector("#tutorial-current-step"),
  tutorialObjectives: document.querySelectorAll("[data-tutorial-step]"),
  dualLanePanel: document.querySelector("#dual-lane-panel"),
  laneCards: document.querySelectorAll(".lane-card"),
  overlay: document.querySelector("#game-overlay"),
  overlayEyebrow: document.querySelector("#overlay-eyebrow"),
  overlayTitle: document.querySelector("#overlay-title"),
  overlayDescription: document.querySelector("#overlay-description"),
  overlayAction: document.querySelector("#overlay-action")
};
const scene = {
  width: 0,
  height: 0,
  elapsed: 0
};
const GAME_STATES = Object.freeze({
  MENU: "menu",
  PLAYING: "playing",
  PAUSED: "paused",
  LEVEL_COMPLETED: "level-completed",
  GAME_OVER: "game-over",
  RESTART: "restart"
});
const levels = [
  {
    name: "The First Alignment",
    targetTemperature: 72,
    requiredElixirs: 1,
    temperatureTolerance: 2,
    tutorial: true,
    retrogradeEnabled: false,
    sentriesEnabled: false,
    timeLimit: null,
    lanes: [{
      name: "Practice lane",
      targetTemperature: 72,
      requiredElixirs: 1,
      feedArmIndex: 0,
      flaskArmIndex: 1,
      feedSocket: { x: 0.34, y: 0.25 },
      flaskSocket: { x: 0.71, y: 0.48 },
      sourceFlask: { x: 0.29, y: 0.49 },
      receiverSide: "right"
    }]
  },
  {
    name: "Mercury's Bloom",
    targetTemperature: 56,
    requiredElixirs: 2,
    temperatureTolerance: 1,
    tutorial: false,
    retrogradeEnabled: true,
    sentriesEnabled: true,
    timeLimit: 150,
    lanes: [
      {
        name: "Solar lane",
        targetTemperature: 56,
        requiredElixirs: 1,
        feedArmIndex: 0,
        flaskArmIndex: 1,
        feedSocket: { x: 0.34, y: 0.25 },
        flaskSocket: { x: 0.71, y: 0.48 },
        sourceFlask: { x: 0.29, y: 0.49 },
        receiverSide: "right"
      },
      {
        name: "Lunar lane",
        targetTemperature: 84,
        requiredElixirs: 1,
        feedArmIndex: 0,
        flaskArmIndex: 2,
        feedSocket: { x: 0.66, y: 0.25 },
        flaskSocket: { x: 0.27, y: 0.48 },
        sourceFlask: { x: 0.71, y: 0.48 },
        receiverSide: "left"
      }
    ]
  },
  {
    name: "The Gilded Eclipse",
    targetTemperature: 84,
    requiredElixirs: 3,
    temperatureTolerance: 2,
    tutorial: false,
    retrogradeEnabled: true,
    sentriesEnabled: true,
    timeLimit: null,
    lanes: [{
      name: "Aether lane",
      targetTemperature: 84,
      requiredElixirs: 3,
      feedArmIndex: 0,
      flaskArmIndex: 1,
      feedSocket: { x: 0.34, y: 0.25 },
      flaskSocket: { x: 0.71, y: 0.48 },
      sourceFlask: { x: 0.29, y: 0.49 },
      receiverSide: "right"
    }]
  }
];
const toRadians = (degrees) => degrees * Math.PI / 180;
const flaskCollisionOutline = [
  { x: -13, y: -4 }, { x: 13, y: -4 }, { x: 13, y: 25 },
  { x: 15, y: 31 }, { x: 24, y: 43 }, { x: 34, y: 57 },
  { x: 29, y: 72 }, { x: 22, y: 80 }, { x: 0, y: 84 },
  { x: -22, y: 80 }, { x: -29, y: 72 }, { x: -34, y: 57 },
  { x: -24, y: 43 }, { x: -15, y: 31 }, { x: -13, y: 25 }
];
const startingArmAngles = [-80, 45, 165].map(toRadians);
const retrogradeInterval = 12;
const retrogradeWarningDuration = 3;
const sentryNoiseRadius = 0.46;
const sentryNoiseThreshold = 24;
const noiseDecayRate = 18;
const sentryAwarenessGainRate = 46;
const sentryAwarenessDecayRate = 12;
const sentryPatrolSpeed = 0.075;
const sentryPatrolRoutes = [
  [
    { x: 0.44, y: 0.7 },
    { x: 0.46, y: 0.8 },
    { x: 0.47, y: 0.91 },
    { x: 0.43, y: 0.8 }
  ],
  [
    { x: 0.56, y: 0.7 },
    { x: 0.54, y: 0.8 },
    { x: 0.53, y: 0.91 },
    { x: 0.57, y: 0.8 }
  ]
];
const validTransitions = {
  [GAME_STATES.MENU]: [GAME_STATES.PLAYING],
  [GAME_STATES.PLAYING]: [
    GAME_STATES.PAUSED,
    GAME_STATES.LEVEL_COMPLETED,
    GAME_STATES.GAME_OVER,
    GAME_STATES.RESTART
  ],
  [GAME_STATES.PAUSED]: [GAME_STATES.PLAYING, GAME_STATES.RESTART],
  [GAME_STATES.LEVEL_COMPLETED]: [GAME_STATES.PLAYING, GAME_STATES.RESTART],
  [GAME_STATES.GAME_OVER]: [GAME_STATES.RESTART],
  [GAME_STATES.RESTART]: [GAME_STATES.PLAYING]
};
const gameState = {
  state: GAME_STATES.MENU,
  levelIndex: 0,
  activeLaneIndex: 0,
  laneProgress: [],
  temperature: 20,
  passiveCoolingActive: false,
  gameOverReason: null,
  alertedSentryId: null,
  elixirsProduced: 0,
  elixirsCollected: 0,
  elapsed: 0,
  levelElapsed: 0,
  progress: {
    levelsCompleted: 0,
    totalProducedElixirs: 0,
    totalCollectedElixirs: 0
  },
  arms: [
    {
      label: "I",
      name: "Inner",
      angle: startingArmAngles[0],
      targetAngle: startingArmAngles[0],
      minAngle: toRadians(-150),
      maxAngle: toRadians(-10),
      length: 0.63,
      color: "#7fc8c0",
      retrogradeSpeed: 0
    },
    {
      label: "II",
      name: "Middle",
      angle: startingArmAngles[1],
      targetAngle: startingArmAngles[1],
      minAngle: toRadians(-25),
      maxAngle: toRadians(115),
      length: 0.77,
      color: "#e5bd73",
      retrogradeSpeed: toRadians(2)
    },
    {
      label: "III",
      name: "Outer",
      angle: startingArmAngles[2],
      targetAngle: startingArmAngles[2],
      minAngle: toRadians(95),
      maxAngle: toRadians(235),
      length: 0.84,
      color: "#d78569",
      retrogradeSpeed: toRadians(2.5)
    }
  ],
  retrograde: {
    direction: 1,
    timeUntilReversal: retrogradeInterval,
    reversalNoticeRemaining: 0
  },
  sentries: sentryPatrolRoutes.map((patrolPoints, index) => ({
    id: index + 1,
    x: patrolPoints[0].x,
    y: patrolPoints[0].y,
    patrolPoints,
    waypointIndex: 1,
    awareness: 0
  })),
  noise: {
    level: 0,
    age: 0,
    position: { x: 0.5, y: 0.405 },
    armAdjustmentCooldown: 0
  },
  sound: {
    muted: false,
    volume: 0.35,
    temperatureWarningStage: 0,
    sentryWarningStage: 0,
    retrogradeWarningPlayed: false,
    timeWarningPlayed: false,
    lastRotationTime: -Infinity
  },
  selectedArm: 0,
  draggingArm: null,
  draggingPointerId: null,
  lastDisplayedArmAngle: null,
  pathway: {
    feedConnected: false,
    flaskConnected: false,
    connected: false,
    feed: { connected: false, angleAligned: false, collisionDetected: false },
    flask: { connected: false, angleAligned: false, collisionDetected: false }
  },
  condensation: {
    active: false,
    progress: 0
  },
  collection: {
    active: false,
    progress: 0
  },
  lastDisplayedSecond: -1,
  lastFrameTimestamp: null,
  animationFrameId: null
};

const orbitRadii = [0.19, 0.3, 0.41];
const targetTolerance = 2;
const maxTemperature = 100;
const ambientTemperature = 20;
const warningTemperature = 70;
const criticalTemperature = 90;
const condensationHeatingRate = 2;
const passiveCoolingRate = 1.5;
const condensationDuration = 4;
const collectionDuration = 1.25;
const armRotationStep = toRadians(5);
const armRotationSpeed = 10;
const soundEffects = {
  rotation: [
    { frequency: 720, duration: 0.045, waveform: "triangle", gain: 0.045, delay: 0 },
    { frequency: 390, duration: 0.055, waveform: "sine", gain: 0.035, delay: 0.012 }
  ],
  condensation: [
    { frequency: 118, endFrequency: 158, duration: 0.3, waveform: "sine", gain: 0.085, delay: 0 },
    { frequency: 236, endFrequency: 196, duration: 0.24, waveform: "triangle", gain: 0.035, delay: 0.06 }
  ],
  collection: [
    { frequency: 520, duration: 0.16, waveform: "sine", gain: 0.07, delay: 0 },
    { frequency: 780, duration: 0.2, waveform: "sine", gain: 0.065, delay: 0.09 },
    { frequency: 1040, duration: 0.24, waveform: "triangle", gain: 0.04, delay: 0.18 }
  ],
  warning: [
    { frequency: 660, duration: 0.12, waveform: "triangle", gain: 0.055, delay: 0 },
    { frequency: 494, duration: 0.16, waveform: "triangle", gain: 0.06, delay: 0.16 }
  ],
  victory: [
    { frequency: 523, duration: 0.2, waveform: "sine", gain: 0.065, delay: 0.04 },
    { frequency: 659, duration: 0.2, waveform: "sine", gain: 0.065, delay: 0.19 },
    { frequency: 784, duration: 0.22, waveform: "sine", gain: 0.065, delay: 0.34 },
    { frequency: 1047, duration: 0.38, waveform: "triangle", gain: 0.06, delay: 0.5 }
  ],
  failure: [
    { frequency: 392, duration: 0.2, waveform: "triangle", gain: 0.065, delay: 0 },
    { frequency: 294, duration: 0.22, waveform: "triangle", gain: 0.065, delay: 0.17 },
    { frequency: 196, duration: 0.34, waveform: "sine", gain: 0.07, delay: 0.34 }
  ]
};
let audioContext = null;
let masterAudioGain = null;
let audioResumePending = false;

function updateSoundControls() {
  const volume = Math.round(gameState.sound.volume * 100);
  gameElements.soundVolume.value = String(volume);
  gameElements.soundVolumeValue.textContent = `${volume}%`;
  gameElements.soundToggle.textContent = gameState.sound.muted ? "Unmute sound" : "Mute sound";
  gameElements.soundToggle.setAttribute("aria-pressed", String(gameState.sound.muted));
  gameElements.soundStatus.textContent = gameState.sound.muted
    ? "Sound effects muted"
    : gameState.sound.volume === 0
      ? "Sound effects at 0%"
      : "Original sound effects on";

  if (masterAudioGain && audioContext) {
    masterAudioGain.gain.setTargetAtTime(
      gameState.sound.muted ? 0 : gameState.sound.volume,
      audioContext.currentTime,
      0.025
    );
  }
}

function getAudioContext() {
  if (!audioContext) {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      gameElements.soundToggle.disabled = true;
      gameElements.soundVolume.disabled = true;
      gameElements.soundStatus.textContent = "Audio is not supported in this browser";
      return null;
    }

    audioContext = new AudioContextConstructor();
    masterAudioGain = audioContext.createGain();
    masterAudioGain.gain.value = gameState.sound.muted ? 0 : gameState.sound.volume;
    masterAudioGain.connect(audioContext.destination);
  }

  return audioContext;
}

function unlockAudio() {
  const audio = getAudioContext();
  if (!audio || audio.state === "running" || audio.state === "closed" || audioResumePending) return;

  audioResumePending = true;
  audio.resume().then(() => {
    audioResumePending = false;
    updateSoundControls();
  }).catch((error) => {
    audioResumePending = false;
    gameElements.soundStatus.textContent = "Sound is blocked by browser settings";
    console.error("Unable to start Orrery Alembic audio.", error);
  });
}

function playSound(effect) {
  if (gameState.sound.muted || gameState.sound.volume <= 0) return;
  const notes = soundEffects[effect];
  if (!notes) return;

  const audio = getAudioContext();
  if (!audio) return;
  if (audio.state !== "running") unlockAudio();

  const now = audio.currentTime;
  if (effect === "rotation") {
    if (now - gameState.sound.lastRotationTime < 0.065) return;
    gameState.sound.lastRotationTime = now;
  }

  notes.forEach((note) => {
    const oscillator = audio.createOscillator();
    const noteGain = audio.createGain();
    const startTime = now + note.delay;
    const endTime = startTime + note.duration;
    oscillator.type = note.waveform;
    oscillator.frequency.setValueAtTime(note.frequency, startTime);
    if (note.endFrequency) {
      oscillator.frequency.exponentialRampToValueAtTime(note.endFrequency, endTime);
    }
    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.linearRampToValueAtTime(note.gain, startTime + 0.008);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, endTime);
    oscillator.connect(noteGain);
    noteGain.connect(masterAudioGain);
    oscillator.addEventListener("ended", () => {
      oscillator.disconnect();
      noteGain.disconnect();
    }, { once: true });
    oscillator.start(startTime);
    oscillator.stop(endTime + 0.01);
  });
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;

  canvas.width = Math.round(bounds.width * pixelRatio);
  canvas.height = Math.round(bounds.height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  scene.width = bounds.width;
  scene.height = bounds.height;
  updatePathway();
  render();
}

function update(deltaTime) {
  if (gameState.state !== GAME_STATES.PAUSED) scene.elapsed += deltaTime;
  if (gameState.state === GAME_STATES.PLAYING) {
    updateNoise(deltaTime);
    updateSentries(deltaTime);
    if (gameState.state === GAME_STATES.PLAYING) {
      gameState.arms.forEach((arm) => {
        const difference = arm.targetAngle - arm.angle;
        const smoothing = 1 - Math.exp(-armRotationSpeed * deltaTime);
        arm.angle = Math.abs(difference) < 0.0005
          ? arm.targetAngle
          : arm.angle + difference * smoothing;
      });
      updateRetrograde(deltaTime);
      gameState.elapsed += deltaTime;
      gameState.levelElapsed += deltaTime;
      if (
        currentLevel().timeLimit
        && currentLevel().timeLimit - gameState.levelElapsed <= 20
        && !gameState.sound.timeWarningPlayed
      ) {
        gameState.sound.timeWarningPlayed = true;
        playSound("warning");
      }
      if (currentLevel().timeLimit && gameState.levelElapsed >= currentLevel().timeLimit) {
        gameState.levelElapsed = currentLevel().timeLimit;
        triggerTimeExpired();
      }
      updateArmControls();
      const displayedSecond = Math.floor(
        currentLevel().timeLimit ? gameState.levelElapsed : gameState.elapsed
      );
      if (displayedSecond !== gameState.lastDisplayedSecond) {
        gameState.lastDisplayedSecond = displayedSecond;
        updateHud();
      }
    }
  }
  updateSentryHud();
  updatePathway();
  const processDelta = gameState.state === GAME_STATES.PLAYING ? deltaTime : 0;
  if (processDelta > 0) updateTemperature(processDelta);
  if (gameState.condensation.active) updateCondensation(processDelta);
  if (gameState.collection.active) updateCollection(processDelta);
}

function currentLevel() {
  return levels[gameState.levelIndex];
}

function currentLane() {
  return currentLevel().lanes[gameState.activeLaneIndex];
}

function getTemperatureTolerance() {
  return currentLevel().temperatureTolerance || targetTolerance;
}

function createPathwayState() {
  return {
    feedConnected: false,
    flaskConnected: false,
    connected: false,
    feed: { connected: false, angleAligned: false, collisionDetected: false },
    flask: { connected: false, angleAligned: false, collisionDetected: false }
  };
}

function initializeLevelLanes() {
  gameState.activeLaneIndex = 0;
  gameState.laneProgress = currentLevel().lanes.map(() => ({
    pathway: createPathwayState(),
    temperature: ambientTemperature,
    elixirsProduced: 0,
    elixirsCollected: 0,
    completed: false
  }));
  gameState.temperature = ambientTemperature;
  gameState.elixirsProduced = 0;
  gameState.elixirsCollected = 0;
  gameState.pathway = createPathwayState();
  gameState.condensation.active = false;
  gameState.condensation.progress = 0;
  gameState.collection.active = false;
  gameState.collection.progress = 0;
  gameState.sound.temperatureWarningStage = 0;
  gameState.sound.sentryWarningStage = 0;
  gameState.sound.retrogradeWarningPlayed = false;
  gameState.sound.timeWarningPlayed = false;
}

function saveActiveLaneProgress() {
  const progress = gameState.laneProgress[gameState.activeLaneIndex];
  if (!progress) return;

  progress.pathway = gameState.pathway;
  progress.temperature = gameState.temperature;
  progress.elixirsProduced = gameState.elixirsProduced;
  progress.elixirsCollected = gameState.elixirsCollected;
  progress.completed = gameState.elixirsCollected >= currentLane().requiredElixirs;
}

function updateDualLanePanel() {
  const lanes = currentLevel().lanes;
  gameElements.dualLanePanel.hidden = lanes.length < 2;
  if (lanes.length < 2) return;

  saveActiveLaneProgress();
  gameElements.laneCards.forEach((card, index) => {
    const lane = lanes[index];
    const progress = gameState.laneProgress[index];
    if (!lane || !progress) {
      card.hidden = true;
      return;
    }

    card.hidden = false;
    const isActive = index === gameState.activeLaneIndex;
    const isComplete = progress.completed;
    const state = isComplete ? "complete" : isActive ? "active" : "locked";
    if (card.dataset.state !== state) card.dataset.state = state;
    const laneName = card.querySelector(`#lane-name-${index}`);
    if (laneName.textContent !== lane.name) laneName.textContent = lane.name;

    let status;
    if (isComplete) {
      status = `Pure elixir isolated · ${progress.elixirsCollected}/${lane.requiredElixirs}`;
    } else if (!isActive) {
      status = `Waiting · target ${lane.targetTemperature}°C`;
    } else if (!gameState.pathway.connected) {
      status = `Align ${gameState.arms[lane.feedArmIndex].name} and ${gameState.arms[lane.flaskArmIndex].name}`;
    } else if (gameState.collection.active) {
      status = `Isolating pure elixir · ${Math.floor(gameState.collection.progress * 100)}%`;
    } else if (gameState.condensation.active) {
      status = `Condensing target · ${Math.floor(gameState.condensation.progress * 100)}%`;
    } else if (gameState.elixirsProduced > gameState.elixirsCollected) {
      status = "Drop produced · isolate it to finish this lane";
    } else if (isTemperatureReady()) {
      status = "Path aligned · flask ready to condense";
    } else {
      status = `Path aligned · tune flask to ${lane.targetTemperature}°C`;
    }

    const statusText = card.querySelector(`#lane-status-${index}`);
    if (statusText.textContent !== status) statusText.textContent = status;
    const percent = Math.round(
      (progress.elixirsCollected
        + (isActive && gameState.collection.active ? gameState.collection.progress : 0))
      / lane.requiredElixirs * 100
    );
    const progressBar = card.querySelector(`#lane-progress-${index}`);
    if (progressBar.getAttribute("aria-valuenow") !== String(progress.elixirsCollected)) {
      progressBar.setAttribute("aria-valuenow", progress.elixirsCollected);
    }
    const progressText = `${progress.elixirsCollected} of ${lane.requiredElixirs} pure elixirs isolated`;
    if (progressBar.getAttribute("aria-valuetext") !== progressText) {
      progressBar.setAttribute("aria-valuetext", progressText);
    }
    const fill = card.querySelector(`#lane-progress-fill-${index}`);
    if (fill.style.width !== `${percent}%`) fill.style.width = `${percent}%`;
    if (isActive) card.setAttribute("aria-current", "step");
    else card.removeAttribute("aria-current");
  });
}

function updateNoise(deltaTime) {
  gameState.noise.level = Math.max(0, gameState.noise.level - noiseDecayRate * deltaTime);
  gameState.noise.age += deltaTime;
  gameState.noise.armAdjustmentCooldown = Math.max(
    0,
    gameState.noise.armAdjustmentCooldown - deltaTime
  );
}

function updateSentries(deltaTime) {
  if (!currentLevel().sentriesEnabled || !scene.width || !scene.height) return;

  const detectionRadius = Math.min(scene.width, scene.height) * sentryNoiseRadius;
  let fullyAlertedSentry = null;
  gameState.sentries.forEach((sentry) => {
    const target = sentry.patrolPoints[sentry.waypointIndex];
    const deltaX = (target.x - sentry.x) * scene.width;
    const deltaY = (target.y - sentry.y) * scene.height;
    const distance = Math.hypot(deltaX, deltaY);
    const travel = sentryPatrolSpeed * Math.min(scene.width, scene.height) * deltaTime;

    if (distance <= travel || distance === 0) {
      sentry.x = target.x;
      sentry.y = target.y;
      sentry.waypointIndex = (sentry.waypointIndex + 1) % sentry.patrolPoints.length;
    } else {
      sentry.x += deltaX / distance * travel / scene.width;
      sentry.y += deltaY / distance * travel / scene.height;
    }

    const noiseX = gameState.noise.position.x * scene.width;
    const noiseY = gameState.noise.position.y * scene.height;
    const noiseDistance = distanceToSentry({ x: noiseX, y: noiseY }, sentry);
    if (gameState.noise.level >= sentryNoiseThreshold && noiseDistance <= detectionRadius) {
      const loudness = (gameState.noise.level - sentryNoiseThreshold) / (100 - sentryNoiseThreshold);
      const proximity = 1 - noiseDistance / detectionRadius;
      const gain = sentryAwarenessGainRate * loudness * (0.35 + proximity * 0.65);
      sentry.awareness = Math.min(100, sentry.awareness + gain * deltaTime);
    } else {
      sentry.awareness = Math.max(0, sentry.awareness - sentryAwarenessDecayRate * deltaTime);
    }

    if (sentry.awareness >= 100 && !fullyAlertedSentry) {
      sentry.awareness = 100;
      fullyAlertedSentry = sentry;
    }
  });

  if (fullyAlertedSentry) {
    triggerSentryAlert(fullyAlertedSentry);
  }
}

function updateSentryHud() {
  const sentriesEnabled = currentLevel().sentriesEnabled;
  gameElements.sentryPanel.hidden = !sentriesEnabled;
  if (!sentriesEnabled) {
    gameState.sound.sentryWarningStage = 0;
    return;
  }

  const mostAwareSentry = gameState.sentries.reduce(
    (highest, sentry) => sentry.awareness > highest.awareness ? sentry : highest,
    gameState.sentries[0]
  );
  const awareness = Math.round(mostAwareSentry.awareness);
  const noise = Math.round(gameState.noise.level);
  const warningStage = awareness >= 70
    ? 2
    : awareness >= 30 || noise >= sentryNoiseThreshold
      ? 1
      : 0;
  if (warningStage > gameState.sound.sentryWarningStage) playSound("warning");
  gameState.sound.sentryWarningStage = warningStage;
  let state = "quiet";
  let status = "Sentries quiet";

  if (awareness >= 100) {
    state = "alerted";
    status = `Sentry ${mostAwareSentry.id} fully alerted`;
  } else if (awareness >= 70) {
    state = "alerted";
    status = `Sentry ${mostAwareSentry.id} close to full alert`;
  } else if (awareness >= 30) {
    state = "suspicious";
    status = `Sentry ${mostAwareSentry.id} is suspicious`;
  } else if (noise >= sentryNoiseThreshold) {
    state = "noisy";
    status = "Noise detected · keep the laboratory quiet";
  }

  const noiseText = `Noise ${noise} / 100 · Sentry ${mostAwareSentry.id} awareness ${awareness}%`;
  const width = `${awareness}%`;
  if (gameElements.sentryPanel.dataset.state !== state) {
    gameElements.sentryPanel.dataset.state = state;
  }
  if (gameElements.sentryAwarenessText.textContent !== status) {
    gameElements.sentryAwarenessText.textContent = status;
  }
  if (gameElements.sentryNoiseText.textContent !== noiseText) {
    gameElements.sentryNoiseText.textContent = noiseText;
  }
  if (gameElements.sentryAwarenessFill.style.width !== width) {
    gameElements.sentryAwarenessFill.style.width = width;
  }
  if (gameElements.sentryAwareness.getAttribute("aria-valuenow") !== String(awareness)) {
    gameElements.sentryAwareness.setAttribute("aria-valuenow", awareness);
  }
  const ariaValueText = `${status} · ${awareness}% awareness · noise ${noise} of 100`;
  if (gameElements.sentryAwareness.getAttribute("aria-valuetext") !== ariaValueText) {
    gameElements.sentryAwareness.setAttribute(
      "aria-valuetext",
      ariaValueText
    );
  }
}

function emitNoise(intensity, position) {
  if (!isGameActive() || !currentLevel().sentriesEnabled) return;

  gameState.noise.level = Math.min(100, gameState.noise.level + intensity);
  gameState.noise.age = 0;
  if (position && scene.width && scene.height) {
    gameState.noise.position = {
      x: position.x / scene.width,
      y: position.y / scene.height
    };
  }
  updateSentryHud();
}

function emitArmAdjustmentNoise(armIndex) {
  if (gameState.noise.armAdjustmentCooldown > 0) return;
  gameState.noise.armAdjustmentCooldown = 0.25;
  const geometry = getOrreryGeometry();
  const arm = gameState.arms[armIndex];
  emitNoise(18, getArmEndpoint(arm, arm.targetAngle, geometry));
}

function updateRetrograde(deltaTime) {
  if (!currentLevel().retrogradeEnabled) return;

  const retrograde = gameState.retrograde;
  retrograde.timeUntilReversal -= deltaTime;
  if (
    retrograde.timeUntilReversal <= retrogradeWarningDuration
    && !gameState.sound.retrogradeWarningPlayed
  ) {
    gameState.sound.retrogradeWarningPlayed = true;
    playSound("warning");
  }
  retrograde.reversalNoticeRemaining = Math.max(
    0,
    retrograde.reversalNoticeRemaining - deltaTime
  );
  if (retrograde.timeUntilReversal <= 0) {
    retrograde.direction *= -1;
    retrograde.timeUntilReversal += retrogradeInterval;
    retrograde.reversalNoticeRemaining = 2;
    gameState.sound.retrogradeWarningPlayed = false;
  }

  gameState.arms.forEach((arm) => {
    if (!arm.retrogradeSpeed) return;
    const drift = arm.retrogradeSpeed * retrograde.direction * deltaTime;
    arm.angle = clampArmAngle(arm, arm.angle + drift);
    arm.targetAngle = clampArmAngle(arm, arm.targetAngle + drift);
  });
}

function isTemperatureReady() {
  return Math.abs(gameState.temperature - currentLane().targetTemperature) <= getTemperatureTolerance();
}

function getTemperatureState(temperature) {
  if (temperature >= criticalTemperature) return "critical";
  if (temperature >= warningTemperature) return "warning";
  return "safe";
}

function updateTemperatureSound() {
  const warningStage = gameState.temperature >= criticalTemperature
    ? 2
    : gameState.temperature >= warningTemperature
      ? 1
      : 0;
  if (warningStage > gameState.sound.temperatureWarningStage) playSound("warning");
  gameState.sound.temperatureWarningStage = warningStage;
}

function updateTemperature(deltaTime) {
  const previousTemperature = gameState.temperature;
  if (gameState.condensation.active) {
    gameState.temperature += condensationHeatingRate * deltaTime;
    gameState.passiveCoolingActive = false;
  } else if (gameState.passiveCoolingActive) {
    const coolingTarget = Math.max(ambientTemperature, currentLane().targetTemperature);
    if (gameState.temperature > coolingTarget) {
      gameState.temperature = Math.max(
        coolingTarget,
        gameState.temperature - passiveCoolingRate * deltaTime
      );
    }
    if (gameState.temperature <= coolingTarget) gameState.passiveCoolingActive = false;
  }

  updateTemperatureSound();
  if (gameState.temperature >= maxTemperature) {
    triggerOverheating();
    return;
  }

  if (Math.floor(gameState.temperature) !== Math.floor(previousTemperature)) updateHud();
}

function isGameActive() {
  return gameState.state === GAME_STATES.PLAYING;
}

function formatArmAngle(angle) {
  const degrees = Math.round(angle * 180 / Math.PI);
  return ((degrees % 360) + 360) % 360;
}

function updateArmControls() {
  const selectedArm = gameState.arms[gameState.selectedArm];
  const angleLabel = `Arm ${selectedArm.label} · ${formatArmAngle(selectedArm.angle)}° · Limits ${Math.round(selectedArm.minAngle * 180 / Math.PI)}°–${Math.round(selectedArm.maxAngle * 180 / Math.PI)}°`;

  if (gameState.lastDisplayedArmAngle !== angleLabel) {
    gameElements.armAngleReadout.textContent = angleLabel;
    gameState.lastDisplayedArmAngle = angleLabel;
  }

  gameElements.armButtons.forEach((button, index) => {
    const isSelected = index === gameState.selectedArm;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
    button.disabled = !isGameActive();
  });
}

function updateRetrogradeHud() {
  const isPlaying = gameState.state === GAME_STATES.PLAYING;
  const isPaused = gameState.state === GAME_STATES.PAUSED;
  gameElements.retrogradeStatus.hidden =
    !currentLevel().retrogradeEnabled || (!isPlaying && !isPaused);
  if (!isPlaying && !isPaused) return;

  const { direction, timeUntilReversal, reversalNoticeRemaining } = gameState.retrograde;
  const armNames = gameState.arms
    .filter((arm) => arm.retrogradeSpeed)
    .map((arm) => arm.name)
    .join(" & ");
  const directionLabel = direction > 0 ? "clockwise" : "counterclockwise";
  const secondsUntilReversal = Math.ceil(timeUntilReversal);
  const warning = timeUntilReversal <= retrogradeWarningDuration;
  let message;
  let state;

  if (isPaused) {
    message = `Paused · ${armNames} reversal in ${secondsUntilReversal}s`;
    state = warning ? "warning" : "paused";
  } else if (reversalNoticeRemaining > 0) {
    message = `Direction reversed · ${armNames} now move ${directionLabel}`;
    state = "changed";
  } else if (warning) {
    message = `Retrograde warning · ${armNames} reverse in ${secondsUntilReversal}s`;
    state = "warning";
  } else {
    message = `${armNames} moving ${directionLabel} · reversal in ${secondsUntilReversal}s`;
    state = "active";
  }

  gameElements.retrogradeStatus.dataset.state = state;
  if (gameElements.retrogradeMessage.textContent !== message) {
    gameElements.retrogradeMessage.textContent = message;
  }
}

function selectArm(index) {
  if (!isGameActive() || index < 0 || index >= gameState.arms.length) return;

  gameState.selectedArm = index;
  gameState.lastDisplayedArmAngle = null;
  updateArmControls();
}

function clampArmAngle(arm, angle) {
  return Math.max(arm.minAngle, Math.min(arm.maxAngle, angle));
}

function setArmTarget(index, angle) {
  const arm = gameState.arms[index];
  let adjustedAngle = angle;
  if (arm.maxAngle > Math.PI && adjustedAngle < 0) adjustedAngle += Math.PI * 2;
  const previousTarget = arm.targetAngle;
  arm.targetAngle = clampArmAngle(arm, adjustedAngle);
  if (Math.abs(arm.targetAngle - previousTarget) > 0.0001) {
    playSound("rotation");
    emitArmAdjustmentNoise(index);
  }
  updateArmControls();
}

function getOrreryGeometry() {
  return {
    centerX: scene.width * 0.5,
    centerY: scene.height * 0.405,
    armRadius: Math.min(scene.width * 0.31, scene.height * 0.48)
  };
}

function getSceneScale() {
  return Math.min(scene.width / 1000, scene.height / 520);
}

function getArmEndpoint(arm, angle, geometry) {
  const radius = geometry.armRadius * arm.length;
  return {
    x: geometry.centerX + Math.cos(angle) * radius,
    y: geometry.centerY + Math.sin(angle) * radius
  };
}

function getPuzzleSockets() {
  const lane = currentLane();
  return {
    feed: { x: scene.width * lane.feedSocket.x, y: scene.height * lane.feedSocket.y },
    flask: { x: scene.width * lane.flaskSocket.x, y: scene.height * lane.flaskSocket.y }
  };
}

function measureArmConnection(armIndex, socket, geometry) {
  if (!scene.width || !scene.height) {
    return { connected: false, angleAligned: false, collisionDetected: false };
  }

  const scale = getSceneScale();
  const arm = gameState.arms[armIndex];
  const targetAngle = Math.atan2(socket.y - geometry.centerY, socket.x - geometry.centerX);
  const angleDifference = Math.atan2(
    Math.sin(arm.angle - targetAngle),
    Math.cos(arm.angle - targetAngle)
  );
  const angleAligned = Math.abs(angleDifference) <= toRadians(6);
  const endpoint = getArmEndpoint(arm, arm.angle, geometry);
  const distance = Math.hypot(endpoint.x - socket.x, endpoint.y - socket.y);
  const socketRadius = Math.max(7, 12 * scale);
  const planetRadius = Math.max(4, 7 * scale);
  const collisionDetected = distance <= socketRadius + planetRadius + Math.max(2, 2 * scale);

  return {
    connected: angleAligned && collisionDetected,
    angleAligned,
    collisionDetected
  };
}

function updatePathwayFeedback() {
  const { feedConnected, flaskConnected, connected, feed, flask } = gameState.pathway;
  const lane = currentLane();
  const feedArm = gameState.arms[lane.feedArmIndex];
  const flaskArm = gameState.arms[lane.flaskArmIndex];
  const lanePrefix = currentLevel().lanes.length > 1 ? `${lane.name} · ` : "";
  const state = connected ? "connected" : feedConnected || flaskConnected ? "partial" : "disconnected";
  gameElements.pathwayStatus.dataset.state = state;
  gameElements.pathwayTitle.textContent = connected
    ? `${lanePrefix}Pathway aligned`
    : feedConnected
      ? `${lanePrefix}Feed pipe connected`
      : flaskConnected
        ? `${lanePrefix}Receiver connected`
        : `${lanePrefix}Pathway disconnected`;

  if (connected) {
    gameElements.pathwayDetail.textContent =
      `Feed → ${feedArm.name} arm → central hub → ${flaskArm.name} arm → receiver.`;
  } else if (feedConnected) {
    gameElements.pathwayDetail.textContent =
      `Feed connected. Align the ${flaskArm.name} arm with the ${lane.name} receiver.`;
  } else if (flaskConnected) {
    gameElements.pathwayDetail.textContent =
      `Receiver connected. Align the ${feedArm.name} arm with the ${lane.name} feed.`;
  } else {
    gameElements.pathwayDetail.textContent =
      `Align the ${feedArm.name} arm to the feed and the ${flaskArm.name} arm to the receiver.`;
  }

  const label = currentLevel().lanes.length > 1 ? lane.name.split(" ")[0] : "";
  gameElements.feedConnectionStatus.textContent =
    getConnectionLabel(label ? `${label} feed` : "Feed", feed);
  gameElements.flaskConnectionStatus.textContent =
    getConnectionLabel(label ? `${label} receiver` : "Flask", flask);
  gameElements.feedConnectionStatus.classList.toggle("is-connected", feedConnected);
  gameElements.flaskConnectionStatus.classList.toggle("is-connected", flaskConnected);
}

function getConnectionLabel(label, connection) {
  if (connection.connected) return `${label} · linked`;
  if (connection.angleAligned) return `${label} · socket miss`;
  if (connection.collisionDetected) return `${label} · angle off`;
  return `${label} · waiting`;
}

function updatePathway() {
  const sockets = getPuzzleSockets();
  const geometry = getOrreryGeometry();
  const lane = currentLane();
  const feed = measureArmConnection(lane.feedArmIndex, sockets.feed, geometry);
  const flask = measureArmConnection(lane.flaskArmIndex, sockets.flask, geometry);
  const nextPathway = {
    feedConnected: feed.connected,
    flaskConnected: flask.connected,
    connected: feed.connected && flask.connected,
    feed,
    flask
  };
  const previous = gameState.pathway;
  const connectionsChanged = previous.feedConnected !== nextPathway.feedConnected
    || previous.flaskConnected !== nextPathway.flaskConnected;
  const feedbackChanged = connectionsChanged
    || previous.feed.angleAligned !== feed.angleAligned
    || previous.feed.collisionDetected !== feed.collisionDetected
    || previous.flask.angleAligned !== flask.angleAligned
    || previous.flask.collisionDetected !== flask.collisionDetected;
  gameState.pathway = nextPathway;
  saveActiveLaneProgress();

  if (feedbackChanged) updatePathwayFeedback();
  if (connectionsChanged) updateHud();
}

function updateCondensationPanel() {
  const lane = currentLane();
  const requiredElixirs = lane.requiredElixirs;
  const pendingElixirs = gameState.elixirsProduced - gameState.elixirsCollected;
  const condensationPercent = Math.floor(gameState.condensation.progress * 100);
  const collectionPercent = Math.floor(gameState.collection.progress * 100);
  const productionProgress = Math.round(
    (gameState.elixirsProduced + gameState.condensation.progress) / requiredElixirs * 100
  );
  const isolatedProgress = Math.round(
    (gameState.elixirsCollected + (gameState.collection.active ? gameState.collection.progress : 0))
    / requiredElixirs * 100
  );
  const productionText = `${gameState.elixirsProduced} / ${requiredElixirs} produced`
    + (gameState.condensation.active ? ` · ${condensationPercent}% next drop` : "");
  const collectionText = `${gameState.elixirsCollected} / ${requiredElixirs} isolated`
    + (pendingElixirs > 0 ? ` · ${pendingElixirs} ready` : "")
    + (gameState.collection.active ? ` · ${collectionPercent}% transfer` : "");

  gameElements.condensationProgress.setAttribute("aria-valuenow", productionProgress);
  gameElements.condensationProgress.setAttribute("aria-valuetext", productionText);
  gameElements.condensationProgressFill.style.width = `${productionProgress}%`;
  gameElements.productionProgressText.textContent = productionText;
  gameElements.collectionProgress.setAttribute("aria-valuenow", isolatedProgress);
  gameElements.collectionProgress.setAttribute("aria-valuetext", collectionText);
  gameElements.collectionProgressFill.style.width = `${isolatedProgress}%`;
  gameElements.collectionProgressText.textContent = collectionText;
  gameElements.collectionTransfer.hidden = !gameState.collection.active;
  gameElements.collectionTransferProgress.setAttribute("aria-valuenow", collectionPercent);
  gameElements.collectionTransferProgress.setAttribute(
    "aria-valuetext",
    `Elixir isolation ${collectionPercent}% complete`
  );
  gameElements.collectionTransferFill.style.width = `${collectionPercent}%`;
  gameElements.collectionTransferText.textContent = `${collectionPercent}%`;
  gameElements.elixirProductionStatus.textContent =
    `${gameState.elixirsProduced} produced · ${pendingElixirs} awaiting isolation`;

  let state;
  let status;
  if (gameState.collection.active && gameState.state === GAME_STATES.PAUSED) {
    state = "paused";
    status = `Paused at ${collectionPercent}% · resume to isolate the elixir.`;
  } else if (gameState.collection.active) {
    state = "isolating";
    status = "Isolating pure elixir from the receiver.";
  } else if (gameState.condensation.active && gameState.state === GAME_STATES.PAUSED) {
    state = "paused";
    status = `Paused at ${condensationPercent}% · resume to continue condensing.`;
  } else if (gameState.condensation.active) {
    state = "active";
    status = "Vapor is flowing through the aligned orrery.";
  } else if (gameState.elixirsCollected >= requiredElixirs) {
    state = "complete";
    status = "All required pure elixirs have been isolated.";
  } else if (!gameState.pathway.connected) {
    state = "locked";
    status = pendingElixirs > 0
      ? "Realign the arms to collect the waiting elixir."
      : "Align the arms to establish the vapor pathway.";
  } else if (pendingElixirs > 0) {
    state = "pending";
    status = "Pure elixir produced · collect it to complete isolation.";
  } else if (!isTemperatureReady()) {
    state = "locked";
    status = getTemperatureRange();
  } else {
    state = "ready";
    status = "Ready · activate the apparatus to condense vapor.";
  }

  gameElements.condensationPanel.dataset.state = state;
  if (gameElements.condensationStatus.textContent !== status) {
    gameElements.condensationStatus.textContent = status;
  }
}

function activateApparatus() {
  const lane = currentLane();
  const pendingElixirs = gameState.elixirsProduced - gameState.elixirsCollected;
  if (isGameActive() && gameState.condensation.active) {
    gameState.condensation.active = false;
    gameState.passiveCoolingActive = true;
    playSound("rotation");
    emitNoise(28, getOrreryGeometry());
    gameElements.message.textContent = "Condensation stopped. Your partial progress is preserved.";
    updateHud();
    return;
  }

  if (
    !isGameActive()
    || !gameState.pathway.connected
    || !isTemperatureReady()
    || pendingElixirs > 0
    || gameState.collection.active
    || gameState.elixirsProduced >= lane.requiredElixirs
  ) return;

  gameState.condensation.active = true;
  gameState.passiveCoolingActive = false;
  playSound("condensation");
  emitNoise(62, getOrreryGeometry());
  gameElements.message.textContent = "The condenser is drawing vapor through the aligned arms.";
  updateHud();
}

function collectPureElixir() {
  const pendingElixirs = gameState.elixirsProduced - gameState.elixirsCollected;
  if (
    !isGameActive()
    || !gameState.pathway.connected
    || pendingElixirs <= 0
    || gameState.collection.active
  ) return;

  gameState.collection.active = true;
  gameState.collection.progress = 0;
  emitNoise(34, getPuzzleSockets().flask);
  gameElements.message.textContent = `Isolating the ${currentLane().name} elixir.`;
  updateHud();
}

function updateCondensation(deltaTime) {
  if (!gameState.condensation.active) return;

  if (!gameState.pathway.connected) {
    gameState.condensation.active = false;
    gameState.passiveCoolingActive = true;
    gameState.condensation.progress = 0;
    gameElements.message.textContent = "The pathway broke. Realign the arms before condensing.";
    updateHud();
    return;
  }

  gameState.condensation.progress = Math.min(
    1,
    gameState.condensation.progress + deltaTime / condensationDuration
  );
  updateCondensationPanel();
  updateDualLanePanel();
  if (gameState.condensation.progress < 1) return;

  const lane = currentLane();
  gameState.condensation.active = false;
  gameState.passiveCoolingActive = true;
  gameState.condensation.progress = 0;
  gameState.elixirsProduced += 1;
  gameState.progress.totalProducedElixirs += 1;
  saveActiveLaneProgress();
  gameElements.message.textContent =
    `${lane.name}: pure elixir produced. Collect it to isolate this target.`;
  updateHud();
}

function updateCollection(deltaTime) {
  if (!gameState.collection.active) return;

  if (!gameState.pathway.connected) {
    gameState.collection.active = false;
    gameState.collection.progress = 0;
    gameElements.message.textContent = "The pathway broke. Realign the arms before isolating elixir.";
    updateHud();
    return;
  }

  gameState.collection.progress = Math.min(
    1,
    gameState.collection.progress + deltaTime / collectionDuration
  );
  updateCondensationPanel();
  updateDualLanePanel();
  if (gameState.collection.progress < 1) return;

  const lane = currentLane();
  gameState.collection.active = false;
  gameState.collection.progress = 0;
  gameState.elixirsCollected += 1;
  gameState.progress.totalCollectedElixirs += 1;
  playSound("collection");
  saveActiveLaneProgress();

  if (gameState.elixirsCollected === lane.requiredElixirs) {
    if (gameState.activeLaneIndex < currentLevel().lanes.length - 1) {
      advanceToNextLane();
      return;
    }

    gameState.progress.levelsCompleted += 1;
    gameElements.message.textContent = `${currentLevel().name} is complete. Every target is pure.`;
    transitionTo(GAME_STATES.LEVEL_COMPLETED);
    return;
  }

  gameElements.message.textContent =
    `Pure elixir isolated: ${gameState.elixirsCollected} of ${lane.requiredElixirs}.`;
  updateHud();
}

function advanceToNextLane() {
  const previousLane = currentLane();
  gameState.activeLaneIndex += 1;
  gameState.temperature = ambientTemperature;
  gameState.sound.temperatureWarningStage = 0;
  gameState.elixirsProduced = 0;
  gameState.elixirsCollected = 0;
  gameState.passiveCoolingActive = false;
  gameState.condensation.active = false;
  gameState.condensation.progress = 0;
  gameState.collection.active = false;
  gameState.collection.progress = 0;
  gameState.pathway = createPathwayState();
  updatePathway();
  updatePathwayFeedback();
  gameElements.message.textContent =
    `${previousLane.name} isolated. Calibrate ${currentLane().name} before the clock runs out.`;
  updateHud();
}

function getCanvasPoint(event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - bounds.left) * (scene.width / bounds.width),
    y: (event.clientY - bounds.top) * (scene.height / bounds.height)
  };
}

function distanceToSegment(point, start, end) {
  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;
  const lengthSquared = deltaX * deltaX + deltaY * deltaY;
  const projection = lengthSquared === 0
    ? 0
    : Math.max(0, Math.min(1, ((point.x - start.x) * deltaX + (point.y - start.y) * deltaY) / lengthSquared));
  const nearestX = start.x + projection * deltaX;
  const nearestY = start.y + projection * deltaY;
  return Math.hypot(point.x - nearestX, point.y - nearestY);
}

function getSentryBounds(sentry) {
  const size = Math.max(getSceneScale(), 0.72);
  const x = sentry.x * scene.width;
  const y = sentry.y * scene.height;
  return {
    left: x - 8 * size,
    right: x + 8 * size,
    top: y - 24 * size,
    bottom: y + 3 * size
  };
}

function distanceToSentry(point, sentry) {
  const bounds = getSentryBounds(sentry);
  const dx = Math.max(bounds.left - point.x, 0, point.x - bounds.right);
  const dy = Math.max(bounds.top - point.y, 0, point.y - bounds.bottom);
  return Math.hypot(dx, dy);
}

function isPointInPolygon(point, vertices) {
  let inside = false;

  for (let index = 0, previousIndex = vertices.length - 1; index < vertices.length; previousIndex = index, index += 1) {
    const current = vertices[index];
    const previous = vertices[previousIndex];
    const crossesRay = (current.y > point.y) !== (previous.y > point.y);
    if (
      crossesRay
      && point.x < (previous.x - current.x) * (point.y - current.y) / (previous.y - current.y) + current.x
    ) {
      inside = !inside;
    }
  }

  return inside;
}

function isPointInsideFlask(point, x, y, size) {
  if (!size) return false;

  const scaleX = size / 72;
  const scaleY = size / 96;
  const localPoint = { x: (point.x - x) / scaleX, y: (point.y - y) / scaleY };
  return isPointInPolygon(localPoint, flaskCollisionOutline);
}

function isPointInsideSentry(point, sentry) {
  const size = Math.max(getSceneScale(), 0.72);
  const centerX = sentry.x * scene.width;
  const centerY = sentry.y * scene.height - 11 * size;
  const radiusX = 9 * size;
  const radiusY = 16 * size;
  const normalizedX = (point.x - centerX) / radiusX;
  const normalizedY = (point.y - centerY) / radiusY;
  return normalizedX * normalizedX + normalizedY * normalizedY <= 1;
}

function isPointOccludedFromArm(point) {
  const scale = getSceneScale();
  const geometry = getOrreryGeometry();
  const hubRadius = Math.max(12, 30 * scale);
  if (Math.hypot(point.x - geometry.centerX, point.y - geometry.centerY) <= hubRadius) {
    return true;
  }

  if (
    isPointInsideFlask(point, scene.width * 0.29, scene.height * 0.49, 66 * scale)
    || isPointInsideFlask(point, scene.width * 0.71, scene.height * 0.48, 72 * scale)
  ) {
    return true;
  }

  if (currentLevel().sentriesEnabled) {
    if (gameState.sentries.some((sentry) => isPointInsideSentry(point, sentry))) {
      return true;
    }
  }

  return false;
}

function findArmAtPoint(point) {
  if (isPointOccludedFromArm(point)) return -1;

  const geometry = getOrreryGeometry();
  const center = { x: geometry.centerX, y: geometry.centerY };
  const scale = getSceneScale();
  let closestIndex = -1;
  let closestDistance = Infinity;

  gameState.arms.forEach((arm, index) => {
    const endpoint = getArmEndpoint(arm, arm.angle, geometry);
    const distance = distanceToSegment(point, center, endpoint);
    const lineWidth = Math.max(2.5, (index === gameState.selectedArm ? 9 : 7) * scale);
    const hitRadius = Math.max(12, lineWidth / 2 + 6 * scale);
    const isCloser = distance < closestDistance - 0.5;
    const tieBreaksForSelected = Math.abs(distance - closestDistance) <= 0.5
      && index === gameState.selectedArm;
    if (distance <= hitRadius && (isCloser || tieBreaksForSelected)) {
      closestDistance = distance;
      closestIndex = index;
    }
  });

  return closestIndex;
}

function rotateSelectedArm(direction) {
  const arm = gameState.arms[gameState.selectedArm];
  setArmTarget(gameState.selectedArm, arm.targetAngle + direction * armRotationStep);
}

function getObjectiveText(ready) {
  const level = currentLevel();
  const lane = currentLane();
  const pendingElixirs = gameState.elixirsProduced - gameState.elixirsCollected;

  if (level.tutorial) {
    const step = getTutorialStep();
    if (step === 0) {
      if (!gameState.pathway.feedConnected) {
        return "Select Inner (1) and rotate it to connect the feed socket.";
      }
      return "Select Middle (2) and align it with the receiver flask.";
    }
    if (step === 1) return "Use Heat +4° or Cool −4° to reach 70–74°C.";
    if (step === 2) {
      return gameState.condensation.active
        ? "Watch one drop condense; the flask warms while the condenser runs."
        : "Activate the apparatus to condense one drop.";
    }
    if (step === 3) {
      return gameState.collection.active
        ? "Let the isolation transfer finish."
        : "Collect the produced drop to isolate one pure elixir.";
    }
    return "Pure elixir isolated. Tutorial complete.";
  }

  if (level.lanes.length > 1) {
    const laneStep = `Lane ${gameState.activeLaneIndex + 1} of ${level.lanes.length} · ${lane.name}: `;
    if (!gameState.pathway.connected) {
      return `${laneStep}align ${gameState.arms[lane.feedArmIndex].name} to the feed and ${gameState.arms[lane.flaskArmIndex].name} to the receiver.`;
    }
    if (gameState.collection.active) return `${laneStep}isolating the pure elixir.`;
    if (gameState.condensation.active) return `${laneStep}condensing vapor into liquid.`;
    if (pendingElixirs > 0) return `${laneStep}collect the drop to complete this target.`;
    if (ready) return `${laneStep}activate the apparatus before the timer expires.`;
    return `${laneStep}tune the flask to ${lane.targetTemperature}°C.`;
  }

  if (!gameState.pathway.connected) {
    return pendingElixirs > 0
      ? "Realign the arms before collecting the produced elixir."
      : `Align the ${gameState.arms[lane.feedArmIndex].name} and ${gameState.arms[lane.flaskArmIndex].name} arms to connect the feed to the flask.`;
  }
  if (gameState.collection.active) return "Isolating a pure elixir for the level objective.";
  if (gameState.condensation.active) return "Vapor is condensing into liquid elixir.";
  if (pendingElixirs > 0) return "Collect the produced elixir to isolate it as pure.";
  if (ready) return `Activate the apparatus to produce ${lane.requiredElixirs - gameState.elixirsProduced} more elixir drops.`;
  return gameState.temperature > lane.targetTemperature + getTemperatureTolerance()
    ? `Cool the flask to ${lane.targetTemperature}°C.`
    : `Warm the flask to ${lane.targetTemperature}°C.`;
}

function getTutorialStep() {
  if (gameState.elixirsCollected >= currentLane().requiredElixirs) return 4;
  if (gameState.elixirsProduced > gameState.elixirsCollected) return 3;
  if (gameState.condensation.active) return 2;
  if (!gameState.pathway.connected) return 0;
  if (!isTemperatureReady()) return 1;
  return 2;
}

function updateTutorialPanel() {
  const isTutorial = currentLevel().tutorial;
  gameElements.tutorialPanel.hidden = !isTutorial;
  if (!isTutorial) return;

  const step = getTutorialStep();
  gameElements.tutorialCurrentStep.textContent = step === 4
    ? "All four tutorial objectives complete"
    : `Step ${step + 1} of 4 · ${[
        "Align the alembic",
        "Tune the flask",
        "Condense one drop",
        "Isolate the elixir"
      ][step]}`;
  gameElements.tutorialObjectives.forEach((objective, index) => {
    const state = index < step ? "complete" : index === step ? "current" : "pending";
    objective.dataset.state = state;
    if (index === step) objective.setAttribute("aria-current", "step");
    else objective.removeAttribute("aria-current");
  });
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

function updateHud() {
  const level = currentLevel();
  const lane = currentLane();
  const ready = isTemperatureReady();
  const pendingElixirs = gameState.elixirsProduced > gameState.elixirsCollected;
  const levelCount = levels.length;
  const levelNumber = String(gameState.levelIndex + 1).padStart(2, "0");

  gameElements.chapter.textContent = `STUDY ${levelNumber} · ${level.name.toUpperCase()}`;
  gameElements.boardTitle.textContent = level.name;
  gameElements.levelNumber.textContent = levelNumber;
  gameElements.levelName.textContent = level.name;
  gameElements.levelProgress.textContent =
    `${gameState.progress.levelsCompleted} / ${levelCount} studies complete · `
    + `${gameState.progress.totalProducedElixirs} produced / ${gameState.progress.totalCollectedElixirs} isolated`;
  const temperature = Math.floor(gameState.temperature);
  const temperatureState = getTemperatureState(gameState.temperature);
  gameElements.temperature.textContent = temperature;
  gameElements.temperatureCard.dataset.temperatureState = temperatureState;
  gameElements.temperatureState.textContent =
    temperatureState.charAt(0).toUpperCase() + temperatureState.slice(1);
  gameElements.temperatureMeter.setAttribute("aria-valuenow", temperature);
  gameElements.temperatureMeter.setAttribute(
    "aria-valuetext",
    `${temperature}°C · ${gameElements.temperatureState.textContent}`
  );
  gameElements.temperatureFill.style.width =
    `${Math.min(gameState.temperature / maxTemperature * 100, 100)}%`;
  gameElements.temperatureTarget.style.left = `${lane.targetTemperature}%`;
  gameElements.elixirCount.textContent = gameState.elixirsCollected;
  gameElements.elixirRequired.textContent = lane.requiredElixirs;
  gameElements.elixirLabel.textContent =
    level.lanes.length > 1 ? `${lane.name} elixir` : "Pure elixir collected";
  gameElements.timerLabel.textContent = level.timeLimit ? "Time remaining" : "Experiment time";
  gameElements.timer.textContent = formatTime(
    level.timeLimit ? Math.max(0, level.timeLimit - gameState.levelElapsed) : gameState.elapsed
  );
  gameElements.temperatureLabel.textContent =
    level.lanes.length > 1 ? `${lane.name} flask` : "Flask temperature";
  gameElements.elixirPips.forEach((pip, index) => {
    pip.hidden = index >= lane.requiredElixirs;
    pip.classList.toggle("is-collected", index < gameState.elixirsCollected);
  });

  switch (gameState.state) {
    case GAME_STATES.MENU:
      gameElements.objective.textContent = getObjectiveText(ready);
      gameElements.objectiveCaption.textContent = getTemperatureRange();
      gameElements.statusText.textContent = "Standby";
      gameElements.status.dataset.state = "idle";
      break;
    case GAME_STATES.PLAYING:
      gameElements.objective.textContent = getObjectiveText(ready);
      if (!gameState.pathway.connected) {
        gameElements.objectiveCaption.textContent = "Complete both arm-to-socket connections";
        gameElements.statusText.textContent = "Aligning pathway";
      } else if (gameState.collection.active) {
        gameElements.objectiveCaption.textContent =
          `${Math.floor(gameState.collection.progress * 100)}% of this elixir isolated`;
        gameElements.statusText.textContent = "Isolating elixir";
      } else if (gameState.condensation.active) {
        gameElements.objectiveCaption.textContent =
          `${Math.floor(gameState.condensation.progress * 100)}% of this drop condensed`;
        gameElements.statusText.textContent = "Condensing vapor";
      } else if (pendingElixirs) {
        gameElements.objectiveCaption.textContent = "Collect the produced elixir to complete isolation";
        gameElements.statusText.textContent = "Awaiting collection";
      } else if (ready) {
        gameElements.objectiveCaption.textContent = "The apparatus is ready for another distillation";
        gameElements.statusText.textContent = "Ready to condense";
      } else {
        gameElements.objectiveCaption.textContent = getTemperatureRange();
        gameElements.statusText.textContent =
          gameState.temperature > lane.targetTemperature + getTemperatureTolerance()
            ? "Cooling required"
            : "Warming";
      }
      gameElements.status.dataset.state = "active";
      break;
    case GAME_STATES.PAUSED:
      gameElements.objective.textContent = getObjectiveText(ready);
      gameElements.objectiveCaption.textContent = "Experiment paused";
      gameElements.statusText.textContent = "Paused";
      gameElements.status.dataset.state = "paused";
      break;
    case GAME_STATES.LEVEL_COMPLETED:
      gameElements.objective.textContent = isFinalLevel()
        ? "The observatory is aligned. Campaign complete."
        : "Study complete. Continue to the next alignment.";
      gameElements.objectiveCaption.textContent =
        `${gameState.progress.levelsCompleted} / ${levelCount} studies complete`;
      gameElements.statusText.textContent = isFinalLevel() ? "Campaign complete" : "Study complete";
      gameElements.status.dataset.state = "complete";
      break;
    case GAME_STATES.GAME_OVER:
      if (gameState.gameOverReason === "sentry") {
        gameElements.objective.textContent = `Sentry ${gameState.alertedSentryId} became fully alerted. Restart the run.`;
        gameElements.objectiveCaption.textContent = "The sentries heard too much mechanical noise";
        gameElements.statusText.textContent = "Sentry alert";
      } else if (gameState.gameOverReason === "timeout") {
        gameElements.objective.textContent = "Time expired before both targets were isolated.";
        gameElements.objectiveCaption.textContent = "Restart and complete both lanes more efficiently";
        gameElements.statusText.textContent = "Time expired";
      } else {
        gameElements.objective.textContent = "The flask overheated. Restart the run.";
        gameElements.objectiveCaption.textContent = `The safe limit is below ${maxTemperature}°C`;
        gameElements.statusText.textContent = "Overheated";
      }
      gameElements.status.dataset.state = "game-over";
      break;
    case GAME_STATES.RESTART:
      gameElements.objective.textContent = "A fresh run is ready to begin.";
      gameElements.objectiveCaption.textContent = "Your campaign progress has been reset";
      gameElements.statusText.textContent = "Restarting";
      gameElements.status.dataset.state = "restart";
      break;
    default:
      throw new Error(`Unknown game state: ${gameState.state}`);
  }

  gameElements.heatButton.disabled =
    !isGameActive()
    || gameState.condensation.active
    || gameState.collection.active
    || gameState.temperature >= maxTemperature;
  gameElements.coolButton.disabled =
    !isGameActive()
    || gameState.condensation.active
    || gameState.collection.active
    || gameState.temperature <= 0;
  gameElements.activateButton.disabled =
    !isGameActive()
    || (!gameState.condensation.active && (
      !gameState.pathway.connected
      || !ready
      || gameState.collection.active
      || gameState.elixirsProduced > gameState.elixirsCollected
      || gameState.elixirsProduced >= lane.requiredElixirs
    ));
  gameElements.activateButtonLabel.textContent = gameState.condensation.active
    ? (gameState.state === GAME_STATES.PAUSED ? "Paused" : "Stop condenser")
    : "Activate apparatus";
  gameElements.collectElixirButton.disabled =
    !isGameActive()
    || !gameState.pathway.connected
    || gameState.elixirsProduced <= gameState.elixirsCollected
    || gameState.collection.active;
  gameElements.collectElixirButtonLabel.textContent = gameState.collection.active
    ? "Isolating…"
    : "Collect pure elixir";
  gameElements.pauseButton.disabled =
    gameState.state !== GAME_STATES.PLAYING && gameState.state !== GAME_STATES.PAUSED;
  gameElements.pauseButton.textContent =
    gameState.state === GAME_STATES.PAUSED ? "Resume" : "Pause";
  gameElements.restartButton.disabled =
    gameState.state === GAME_STATES.MENU || gameState.state === GAME_STATES.RESTART;
  gameElements.retrogradeInstruction.hidden = !level.retrogradeEnabled;
  gameElements.sentryInstruction.hidden = !level.sentriesEnabled;
  if (level.tutorial && (gameState.state === GAME_STATES.MENU || isGameActive())) {
    const step = getTutorialStep();
    gameElements.objectiveCaption.textContent = `Step ${Math.min(step + 1, 4)} of 4 · ${getTemperatureRange()}`;
  } else if (level.lanes.length > 1 && isGameActive()) {
    gameElements.objectiveCaption.textContent =
      `Lane ${gameState.activeLaneIndex + 1} of ${level.lanes.length} · ${getTemperatureRange()}`;
  }
  saveActiveLaneProgress();
  updateTutorialPanel();
  updateDualLanePanel();
  updateArmControls();
  updateRetrogradeHud();
  updateSentryHud();
  updateCondensationPanel();
}

function getTemperatureRange() {
  const tolerance = getTemperatureTolerance();
  const target = currentLane().targetTemperature;
  return `Target range: ${target - tolerance}–${target + tolerance}°C`;
}

function isFinalLevel() {
  return gameState.levelIndex === levels.length - 1;
}

function updateOverlay() {
  gameElements.overlay.dataset.state =
    gameState.state === GAME_STATES.LEVEL_COMPLETED
      ? "victory"
      : gameState.state === GAME_STATES.GAME_OVER
        ? "failure"
        : gameState.state;

  if (gameState.state === GAME_STATES.PLAYING) {
    gameElements.overlay.hidden = true;
    return;
  }

  const overlayCopy = {
    [GAME_STATES.MENU]: {
      eyebrow: "Welcome, alchemist",
      title: currentLevel().name,
      description: currentLevel().tutorial
        ? "A guided one-drop study. Align the arms, tune the flask to 72°C, condense one drop, and collect it to complete the tutorial. Retrograde drift and sentries are inactive."
        : currentLevel().lanes.length > 1
          ? "Isolate one pure elixir from each target lane. The 2:30 countdown is strict; arms reverse direction and sentries react to nearby machinery."
          : `Align the ${currentLane().name} arms, tune to ${currentLane().targetTemperature}°C, and isolate ${currentLane().requiredElixirs} pure elixirs. Keep noise low and watch for retrograde reversals.`,
      action: "Begin experiment"
    },
    [GAME_STATES.PAUSED]: {
      eyebrow: "Clockwork suspended",
      title: "Experiment paused",
      description: "Take a moment. Your temperature, produced elixirs, isolation progress, and timer are preserved.",
      action: "Resume experiment"
    },
    [GAME_STATES.LEVEL_COMPLETED]: isFinalLevel()
      ? {
          eyebrow: "A successful campaign",
          title: "Campaign complete",
          description: "Every study is aligned. Restart the campaign to refine your work.",
          action: "Restart campaign"
        }
      : {
          eyebrow: "A successful distillation",
          title: "Study complete",
          description: `${currentLevel().name} is complete. Continue to ${levels[gameState.levelIndex + 1].name}.`,
          action: "Continue to next level"
        },
    [GAME_STATES.GAME_OVER]: {
      eyebrow: gameState.gameOverReason === "sentry"
        ? "The guards are awake"
        : gameState.gameOverReason === "timeout"
          ? "The target window closed"
          : "The apparatus is unstable",
      title: gameState.gameOverReason === "sentry"
        ? "Sentry fully alerted"
        : gameState.gameOverReason === "timeout"
          ? "Time expired"
          : "Flask overheated",
      description: gameState.gameOverReason === "sentry"
        ? `Sentry ${gameState.alertedSentryId} reached full awareness. Reset the run and time your mechanical actions more carefully.`
        : gameState.gameOverReason === "timeout"
          ? "Both target lanes must be isolated before the 2:30 countdown reaches zero. Reset and plan each alignment before making noisy adjustments."
          : `The flask reached ${maxTemperature}°C. Reset the run and try a fresh calibration.`,
      action: "Reset run"
    },
    [GAME_STATES.RESTART]: {
      eyebrow: "A fresh calibration",
      title: "The run is reset",
      description: "Your observatory is ready. Begin again from the first study.",
      action: "Begin new run"
    }
  };
  const copy = overlayCopy[gameState.state];

  gameElements.overlayEyebrow.textContent = copy.eyebrow;
  gameElements.overlayTitle.textContent = copy.title;
  gameElements.overlayDescription.textContent = copy.description;
  gameElements.overlayAction.textContent = copy.action;
  gameElements.overlay.hidden = false;
}

function transitionTo(nextState) {
  const allowed = validTransitions[gameState.state] || [];
  if (!allowed.includes(nextState)) {
    throw new Error(`Invalid game state transition: ${gameState.state} -> ${nextState}`);
  }

  gameState.state = nextState;
  if (nextState === GAME_STATES.LEVEL_COMPLETED) playSound("victory");
  else if (nextState === GAME_STATES.GAME_OVER) playSound("failure");
  if (nextState === GAME_STATES.PLAYING) gameState.lastFrameTimestamp = null;
  else canvas.classList.remove("is-arm-hover");
  updateHud();
  updateOverlay();
  if (nextState !== GAME_STATES.PLAYING) gameElements.overlayAction.focus();
}

function resetArmPositions() {
  gameState.arms.forEach((arm, index) => {
    arm.angle = startingArmAngles[index];
    arm.targetAngle = startingArmAngles[index];
  });
  gameState.selectedArm = 0;
  gameState.draggingArm = null;
  gameState.draggingPointerId = null;
  gameState.lastDisplayedArmAngle = null;
  canvas.classList.remove("is-dragging");
  canvas.classList.remove("is-arm-hover");
}

function resetRetrograde() {
  gameState.retrograde.direction = 1;
  gameState.retrograde.timeUntilReversal = retrogradeInterval;
  gameState.retrograde.reversalNoticeRemaining = 0;
}

function resetSentries() {
  gameState.sentries.forEach((sentry) => {
    sentry.x = sentry.patrolPoints[0].x;
    sentry.y = sentry.patrolPoints[0].y;
    sentry.waypointIndex = 1;
    sentry.awareness = 0;
  });
  gameState.noise.level = 0;
  gameState.noise.age = 0;
  gameState.noise.position = { x: 0.5, y: 0.405 };
  gameState.noise.armAdjustmentCooldown = 0;
  gameState.gameOverReason = null;
  gameState.alertedSentryId = null;
}

function resetRun() {
  gameState.levelIndex = 0;
  gameState.passiveCoolingActive = false;
  scene.elapsed = 0;
  resetSentries();
  gameState.elapsed = 0;
  gameState.levelElapsed = 0;
  gameState.progress.levelsCompleted = 0;
  gameState.progress.totalProducedElixirs = 0;
  gameState.progress.totalCollectedElixirs = 0;
  gameState.lastDisplayedSecond = -1;
  initializeLevelLanes();
  resetRetrograde();
  resetArmPositions();
  updatePathway();
  updatePathwayFeedback();
}

function restartGame() {
  if (gameState.state !== GAME_STATES.RESTART) {
    transitionTo(GAME_STATES.RESTART);
  }
  resetRun();
  transitionTo(GAME_STATES.PLAYING);
  gameElements.message.textContent = "A fresh run begins.";
  gameElements.pauseButton.focus();
}

function beginNextLevel() {
  gameState.levelIndex += 1;
  gameState.passiveCoolingActive = false;
  gameState.levelElapsed = 0;
  gameState.lastDisplayedSecond = -1;
  initializeLevelLanes();
  resetSentries();
  resetRetrograde();
  resetArmPositions();
  updatePathway();
  updatePathwayFeedback();
  transitionTo(GAME_STATES.PLAYING);
  gameElements.message.textContent = `${currentLevel().name} begins. Tune the flask.`;
  gameElements.pauseButton.focus();
}

function handleOverlayAction() {
  switch (gameState.state) {
    case GAME_STATES.MENU:
      resetRun();
      transitionTo(GAME_STATES.PLAYING);
      gameElements.message.textContent = "The clockwork is turning. Tune the flask.";
      gameElements.pauseButton.focus();
      break;
    case GAME_STATES.PAUSED:
      transitionTo(GAME_STATES.PLAYING);
      gameElements.message.textContent = "Experiment resumed.";
      gameElements.pauseButton.focus();
      break;
    case GAME_STATES.LEVEL_COMPLETED:
      if (isFinalLevel()) {
        restartGame();
      } else {
        beginNextLevel();
      }
      break;
    case GAME_STATES.GAME_OVER:
      restartGame();
      break;
    case GAME_STATES.RESTART:
      restartGame();
      break;
    default:
      break;
  }
}

function togglePause() {
  if (gameState.state === GAME_STATES.PLAYING) {
    transitionTo(GAME_STATES.PAUSED);
    gameElements.message.textContent = "Experiment paused.";
  } else if (gameState.state === GAME_STATES.PAUSED) {
    transitionTo(GAME_STATES.PLAYING);
    gameElements.message.textContent = "Experiment resumed.";
    gameElements.pauseButton.focus();
  }
}

function adjustTemperature(amount) {
  if (!isGameActive()) return;

  gameState.temperature = Math.max(0, Math.min(maxTemperature, gameState.temperature + amount));
  updateTemperatureSound();
  gameState.passiveCoolingActive =
    amount < 0 && gameState.temperature > currentLane().targetTemperature;
  if (gameState.temperature >= maxTemperature) {
    triggerOverheating();
    return;
  }

  emitNoise(4, {
    x: scene.width * currentLane().sourceFlask.x,
    y: scene.height * currentLane().sourceFlask.y
  });
  gameElements.message.textContent = `Flask temperature: ${Math.floor(gameState.temperature)}°C.`;
  updateHud();
}

function triggerOverheating() {
  gameState.temperature = maxTemperature;
  gameState.condensation.active = false;
  gameState.passiveCoolingActive = false;
  gameState.collection.active = false;
  gameState.gameOverReason = "overheat";
  gameState.alertedSentryId = null;
  gameElements.message.textContent = "The flask overheated. The run has ended.";
  transitionTo(GAME_STATES.GAME_OVER);
}

function triggerSentryAlert(sentry) {
  gameState.gameOverReason = "sentry";
  gameState.alertedSentryId = sentry.id;
  gameState.noise.level = 100;
  gameElements.message.textContent = `Sentry ${sentry.id} has been fully alerted. Restart the run.`;
  transitionTo(GAME_STATES.GAME_OVER);
}

function triggerTimeExpired() {
  gameState.condensation.active = false;
  gameState.collection.active = false;
  gameState.passiveCoolingActive = false;
  gameState.gameOverReason = "timeout";
  gameElements.message.textContent = "The dual-lane countdown expired. Both targets must be isolated.";
  transitionTo(GAME_STATES.GAME_OVER);
}

function getLiquidColor(temperature) {
  const warmth = Math.max(0, Math.min(temperature / maxTemperature, 1));
  const red = Math.round(70 + 148 * warmth);
  const green = Math.round(202 - 90 * warmth);
  const blue = Math.round(176 - 105 * warmth);
  return `rgba(${red}, ${green}, ${blue}, 0.84)`;
}

function drawBackground(width, height) {
  const wall = context.createLinearGradient(0, 0, 0, height);
  wall.addColorStop(0, "#111827");
  wall.addColorStop(0.52, "#202333");
  wall.addColorStop(1, "#33251f");
  context.fillStyle = wall;
  context.fillRect(0, 0, width, height);

  const light = context.createRadialGradient(
    width / 2, height * 0.4, 4,
    width / 2, height * 0.4, Math.min(width, height) * 0.58
  );
  light.addColorStop(0, "rgba(224, 166, 83, 0.2)");
  light.addColorStop(0.52, "rgba(91, 77, 89, 0.09)");
  light.addColorStop(1, "rgba(10, 13, 23, 0.48)");
  context.fillStyle = light;
  context.fillRect(0, 0, width, height);

  for (let index = 0; index < 58; index += 1) {
    const x = ((index * 193 + 37) % 997) / 997 * width;
    const y = ((index * 317 + 61) % 991) / 991 * height * 0.78;
    const radius = index % 9 === 0 ? 1.5 : 0.75;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = `rgba(255, 222, 164, ${0.18 + (index % 4) * 0.1})`;
    context.fill();
  }
}

function drawArchitecture(width, height, scale) {
  const frame = context.createLinearGradient(0, 0, width, height);
  frame.addColorStop(0, "#74502e");
  frame.addColorStop(0.45, "#d0a45f");
  frame.addColorStop(1, "#69452b");

  context.save();
  context.strokeStyle = "rgba(7, 10, 17, 0.72)";
  context.lineWidth = 17 * scale;
  context.beginPath();
  context.moveTo(width * 0.04, height * 0.8);
  context.lineTo(width * 0.04, height * 0.12);
  context.quadraticCurveTo(width * 0.5, -height * 0.12, width * 0.96, height * 0.12);
  context.lineTo(width * 0.96, height * 0.8);
  context.stroke();

  context.strokeStyle = frame;
  context.lineWidth = 6 * scale;
  context.stroke();
  context.strokeStyle = "rgba(255, 221, 155, 0.34)";
  context.lineWidth = 1.5 * scale;
  context.beginPath();
  context.moveTo(width * 0.055, height * 0.78);
  context.lineTo(width * 0.055, height * 0.14);
  context.quadraticCurveTo(width * 0.5, -height * 0.08, width * 0.945, height * 0.14);
  context.lineTo(width * 0.945, height * 0.78);
  context.stroke();

  context.strokeStyle = "rgba(188, 143, 82, 0.28)";
  context.lineWidth = 1 * scale;
  for (let index = 0; index < 9; index += 1) {
    const x = width * (0.1 + index * 0.1);
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height * 0.12);
    context.stroke();
  }

  for (const xRatio of [0.07, 0.93]) {
    for (const yRatio of [0.18, 0.72]) {
      context.beginPath();
      context.arc(width * xRatio, height * yRatio, 3 * scale, 0, Math.PI * 2);
      context.fillStyle = "#f2cd84";
      context.fill();
      context.beginPath();
      context.arc(width * xRatio, height * yRatio, 6 * scale, 0, Math.PI * 2);
      context.strokeStyle = "rgba(240, 194, 116, 0.28)";
      context.lineWidth = scale;
      context.stroke();
    }
  }
  context.restore();

  const alcove = context.createRadialGradient(
    width * 0.5, height * 0.38, height * 0.06,
    width * 0.5, height * 0.38, width * 0.32
  );
  alcove.addColorStop(0, "rgba(43, 48, 65, 0.1)");
  alcove.addColorStop(1, "rgba(7, 12, 21, 0.5)");
  context.fillStyle = alcove;
  context.fillRect(width * 0.1, height * 0.1, width * 0.8, height * 0.68);
}

function drawGear(centerX, centerY, radius, teeth, rotation, scale) {
  context.save();
  context.translate(centerX, centerY);
  context.rotate(rotation);

  const toothStep = Math.PI * 2 / teeth;
  context.beginPath();
  for (let index = 0; index < teeth; index += 1) {
    const start = index * toothStep;
    const points = [
      [radius * 0.82, start],
      [radius, start + toothStep * 0.14],
      [radius, start + toothStep * 0.52],
      [radius * 0.82, start + toothStep * 0.68],
      [radius * 0.82, start + toothStep]
    ];
    points.forEach(([distance, angle], pointIndex) => {
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance;
      if (index === 0 && pointIndex === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
  }
  context.closePath();

  const brass = context.createLinearGradient(-radius, -radius, radius, radius);
  brass.addColorStop(0, "#f1d08a");
  brass.addColorStop(0.38, "#a66c36");
  brass.addColorStop(0.7, "#d7a65b");
  brass.addColorStop(1, "#67452e");
  context.fillStyle = brass;
  context.strokeStyle = "rgba(35, 25, 21, 0.95)";
  context.lineWidth = 3 * scale;
  context.fill();
  context.stroke();

  context.beginPath();
  context.arc(0, 0, radius * 0.62, 0, Math.PI * 2);
  context.fillStyle = "#252631";
  context.fill();
  context.strokeStyle = "#e3b86e";
  context.lineWidth = 2 * scale;
  context.stroke();

  context.beginPath();
  context.arc(0, 0, radius * 0.18, 0, Math.PI * 2);
  context.fillStyle = "#d5a255";
  context.fill();
  context.strokeStyle = "#f8dfa2";
  context.lineWidth = scale;
  context.stroke();

  for (let index = 0; index < 8; index += 1) {
    const angle = index * Math.PI / 4;
    context.beginPath();
    context.arc(
      Math.cos(angle) * radius * 0.48,
      Math.sin(angle) * radius * 0.48,
      1.8 * scale,
      0,
      Math.PI * 2
    );
    context.fillStyle = "#efcf8b";
    context.fill();
  }
  context.restore();
}

function drawPipe(points, thickness, scale) {
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  context.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  context.strokeStyle = "rgba(7, 10, 15, 0.76)";
  context.lineWidth = thickness + 5 * scale;
  context.stroke();
  context.strokeStyle = "#80552f";
  context.lineWidth = thickness;
  context.stroke();
  context.strokeStyle = "rgba(242, 198, 117, 0.82)";
  context.lineWidth = Math.max(scale, thickness * 0.16);
  context.stroke();

  const [startX, startY] = points[0];
  const [endX, endY] = points[points.length - 1];
  [ [startX, startY], [endX, endY] ].forEach(([x, y]) => {
    context.beginPath();
    context.arc(x, y, thickness * 0.7, 0, Math.PI * 2);
    context.fillStyle = "#c99854";
    context.fill();
    context.strokeStyle = "#f0d18c";
    context.lineWidth = scale;
    context.stroke();
  });
  context.restore();
}

function drawFlaskWarning(x, y, size, scale, temperatureState, elapsed) {
  if (temperatureState === "safe") return;

  const pulse = 0.5 + 0.5 * Math.sin(elapsed * (temperatureState === "critical" ? 6 : 3.5));
  const warningColor = temperatureState === "critical" ? "#f16b59" : "#efc36e";
  context.save();
  context.globalAlpha = 0.14 + pulse * 0.2;
  context.strokeStyle = warningColor;
  context.lineWidth = (2.5 + pulse * 2) * scale;
  context.beginPath();
  context.ellipse(x, y + size * 0.43, size * 0.55, size * 0.48, 0, 0, Math.PI * 2);
  context.stroke();
  context.globalAlpha = 0.55 + pulse * 0.35;
  context.lineWidth = Math.max(1, scale);
  context.setLineDash([5 * scale, 4 * scale]);
  context.lineDashOffset = -elapsed * 10 * scale;
  context.stroke();
  context.setLineDash([]);

  if (temperatureState === "critical") {
    context.globalAlpha = 0.28 + pulse * 0.24;
    context.lineWidth = Math.max(1, scale);
    for (let index = 0; index < 3; index += 1) {
      const offset = (index - 1) * size * 0.12;
      const drift = Math.sin(elapsed * 4 + index * 1.7) * size * 0.025;
      context.beginPath();
      context.moveTo(x + offset, y - size * 0.04);
      context.quadraticCurveTo(
        x + offset - drift,
        y - size * 0.13,
        x + offset + drift,
        y - size * 0.23
      );
      context.stroke();
    }
  }
  context.restore();
}

function drawFlask(x, y, size, liquidColor, elapsed, scale, liquidFill, isHeated, isFilling) {
  context.save();
  context.translate(x, y);
  context.scale(size / 72, size / 96);

  context.beginPath();
  context.moveTo(-11, 0);
  context.lineTo(11, 0);
  context.lineTo(11, 25);
  context.quadraticCurveTo(13, 31, 24, 43);
  context.quadraticCurveTo(34, 57, 27, 73);
  context.quadraticCurveTo(22, 82, 0, 82);
  context.quadraticCurveTo(-22, 82, -27, 73);
  context.quadraticCurveTo(-34, 57, -24, 43);
  context.quadraticCurveTo(-13, 31, -11, 25);
  context.closePath();
  const glass = context.createLinearGradient(-30, 0, 30, 0);
  glass.addColorStop(0, "rgba(104, 173, 174, 0.1)");
  glass.addColorStop(0.46, "rgba(201, 230, 207, 0.3)");
  glass.addColorStop(1, "rgba(91, 134, 157, 0.12)");
  context.fillStyle = glass;
  context.fill();
  context.strokeStyle = "rgba(220, 230, 202, 0.85)";
  context.lineWidth = 1.6;
  context.stroke();

  context.save();
  context.beginPath();
  context.moveTo(-22, 43);
  context.quadraticCurveTo(-31, 57, -25, 73);
  context.quadraticCurveTo(-21, 81, 0, 81);
  context.quadraticCurveTo(21, 81, 25, 73);
  context.quadraticCurveTo(31, 57, 22, 43);
  context.quadraticCurveTo(12, 31, 10, 26);
  context.lineTo(-10, 26);
  context.quadraticCurveTo(-12, 31, -22, 43);
  context.closePath();
  context.clip();
  const fill = Math.max(0, Math.min(liquidFill, 0.82));
  const surfaceY = 80 - fill * 52;
  const liquid = context.createLinearGradient(0, surfaceY, 0, 82);
  liquid.addColorStop(0, liquidColor);
  liquid.addColorStop(1, "rgba(22, 47, 54, 0.92)");
  context.fillStyle = liquid;
  const surfaceWave = Math.sin(elapsed * (isFilling ? 3.2 : 1.4)) * (isFilling ? 1.8 : 0.7);
  context.beginPath();
  context.moveTo(-32, surfaceY);
  context.quadraticCurveTo(0, surfaceY - 1.5 + surfaceWave, 32, surfaceY);
  context.lineTo(32, 84);
  context.lineTo(-32, 84);
  context.closePath();
  context.fill();

  if (isFilling && fill > 0.04) {
    context.beginPath();
    context.moveTo(-22, surfaceY);
    context.quadraticCurveTo(
      0,
      surfaceY - 1 + Math.sin(elapsed * 5) * 1.1,
      22,
      surfaceY
    );
    context.strokeStyle = `rgba(236, 255, 224, ${0.42 + Math.sin(elapsed * 4) * 0.12})`;
    context.lineWidth = 1.4;
    context.stroke();
  }

  const bubbleCount = isFilling ? 7 : 4;
  for (let index = 0; index < bubbleCount && fill > 0.04; index += 1) {
    const bubbleDepth = Math.max(3, 80 - surfaceY);
    const bubbleY = 79 - ((elapsed * 18 + index * 17) % bubbleDepth);
    const bubbleX = Math.sin(elapsed * (isFilling ? 1.8 : 1.2) + index * 2.4) * 10;
    context.beginPath();
    context.arc(bubbleX, bubbleY, 1.2 + (index % 2) * 0.7, 0, Math.PI * 2);
    context.fillStyle = "rgba(235, 250, 221, 0.8)";
    context.fill();
  }
  context.restore();

  context.beginPath();
  context.rect(-13, -4, 26, 5);
  context.fillStyle = "#aa7b42";
  context.fill();
  context.strokeStyle = "#f0ca7d";
  context.lineWidth = 1.2;
  context.stroke();
  context.beginPath();
  context.moveTo(-17, 3);
  context.lineTo(17, 3);
  context.strokeStyle = "rgba(236, 201, 132, 0.8)";
  context.lineWidth = 2;
  context.stroke();

  context.beginPath();
  context.moveTo(-17, 53);
  context.quadraticCurveTo(-24, 66, -17, 75);
  context.strokeStyle = "rgba(255, 255, 221, 0.64)";
  context.lineWidth = 2;
  context.stroke();
  context.restore();

  context.save();
  context.translate(x, y + size * 0.86);
  context.scale(scale, scale);
  context.beginPath();
  context.ellipse(0, 0, size * 0.48 / scale, size * 0.08 / scale, 0, 0, Math.PI * 2);
  context.fillStyle = "rgba(8, 12, 18, 0.45)";
  context.fill();
  context.restore();

  drawFlaskWarning(
    x,
    y,
    size,
    scale,
    isHeated ? getTemperatureState(gameState.temperature) : "safe",
    elapsed
  );
}

function drawWalkway(width, height, scale) {
  const horizon = height * 0.66;
  context.beginPath();
  context.moveTo(width * 0.43, horizon);
  context.lineTo(width * 0.57, horizon);
  context.lineTo(width * 0.82, height);
  context.lineTo(width * 0.18, height);
  context.closePath();

  const floor = context.createLinearGradient(0, horizon, 0, height);
  floor.addColorStop(0, "#48392f");
  floor.addColorStop(0.35, "#302a2b");
  floor.addColorStop(1, "#1c202b");
  context.fillStyle = floor;
  context.fill();

  context.save();
  context.beginPath();
  context.moveTo(width * 0.43, horizon);
  context.lineTo(width * 0.57, horizon);
  context.lineTo(width * 0.82, height);
  context.lineTo(width * 0.18, height);
  context.closePath();
  context.clip();

  const centerGlow = context.createLinearGradient(0, horizon, 0, height);
  centerGlow.addColorStop(0, "rgba(242, 190, 111, 0.24)");
  centerGlow.addColorStop(1, "rgba(190, 126, 67, 0)");
  context.fillStyle = centerGlow;
  context.fillRect(width * 0.35, horizon, width * 0.3, height - horizon);

  context.strokeStyle = "rgba(209, 157, 89, 0.48)";
  context.lineWidth = 1.2 * scale;
  for (let index = 1; index <= 6; index += 1) {
    const progress = index / 7;
    const y = horizon + (height - horizon) * progress * progress;
    const halfWidth = width * (0.07 + 0.25 * progress);
    context.beginPath();
    context.moveTo(width / 2 - halfWidth, y);
    context.lineTo(width / 2 + halfWidth, y);
    context.stroke();
  }

  context.strokeStyle = "rgba(237, 191, 113, 0.7)";
  context.lineWidth = 2.5 * scale;
  context.beginPath();
  context.moveTo(width * 0.45, horizon);
  context.lineTo(width * 0.25, height);
  context.moveTo(width * 0.55, horizon);
  context.lineTo(width * 0.75, height);
  context.stroke();
  context.restore();

  context.strokeStyle = "#a97843";
  context.lineWidth = 4 * scale;
  context.beginPath();
  context.moveTo(width * 0.43, horizon);
  context.lineTo(width * 0.18, height);
  context.moveTo(width * 0.57, horizon);
  context.lineTo(width * 0.82, height);
  context.stroke();
  context.strokeStyle = "rgba(255, 220, 156, 0.54)";
  context.lineWidth = scale;
  context.beginPath();
  context.moveTo(width * 0.425, horizon);
  context.lineTo(width * 0.176, height);
  context.moveTo(width * 0.575, horizon);
  context.lineTo(width * 0.824, height);
  context.stroke();
}

function drawPatrolRoutes(width, height, scale) {
  sentryPatrolRoutes.forEach((route) => {
    context.beginPath();
    route.forEach((point, index) => {
      const x = point.x * width;
      const y = point.y * height;
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.closePath();
    context.setLineDash([4 * scale, 7 * scale]);
    context.strokeStyle = "rgba(214, 174, 111, 0.3)";
    context.lineWidth = Math.max(1, scale);
    context.stroke();
    context.setLineDash([]);

    route.forEach((point) => {
      context.beginPath();
      context.arc(point.x * width, point.y * height, Math.max(1.5, 2.5 * scale), 0, Math.PI * 2);
      context.fillStyle = "rgba(233, 195, 131, 0.42)";
      context.fill();
    });
  });
}

function drawNoiseWaves(width, height, scale) {
  if (gameState.noise.level < sentryNoiseThreshold) return;

  const centerX = gameState.noise.position.x * width;
  const centerY = gameState.noise.position.y * height;
  const maxRadius = Math.min(width, height) * sentryNoiseRadius;
  const phase = (gameState.noise.age * 0.65) % 1;
  for (let index = 0; index < 3; index += 1) {
    const progress = (phase + index / 3) % 1;
    const radius = Math.max(1, progress * maxRadius);
    context.beginPath();
    context.arc(centerX, centerY, radius, 0, Math.PI * 2);
    context.setLineDash([5 * scale, 8 * scale]);
    context.strokeStyle = `rgba(237, 191, 113, ${(1 - progress) * gameState.noise.level / 240})`;
    context.lineWidth = Math.max(1, 1.3 * scale);
    context.stroke();
  }
  context.setLineDash([]);
}

function drawSentry(sentry, width, height, scale) {
  const x = sentry.x * width;
  const y = sentry.y * height;
  const size = Math.max(scale, 0.72);
  const awareness = sentry.awareness;
  const alertColor = awareness >= 70
    ? "#f06f5c"
    : awareness >= 30
      ? "#e8bd78"
      : "#8bc5a8";
  const alertPulse = 0.5 + 0.5 * Math.sin(scene.elapsed * (2.5 + awareness * 0.035) + sentry.id);
  const lanternColor = awareness >= 70
    ? `rgba(241, 107, 89, ${0.38 + alertPulse * 0.34})`
    : awareness >= 30
      ? `rgba(240, 198, 111, ${0.32 + alertPulse * 0.3})`
      : `rgba(255, 207, 116, ${0.25 + alertPulse * 0.2})`;

  context.save();
  context.beginPath();
  context.ellipse(x, y + 1 * size, 8 * size, 2.5 * size, 0, 0, Math.PI * 2);
  context.fillStyle = "rgba(5, 8, 14, 0.72)";
  context.fill();

  context.beginPath();
  context.moveTo(x - 7 * size, y - 2 * size);
  context.lineTo(x - 5 * size, y - 13 * size);
  context.lineTo(x, y - 17 * size);
  context.lineTo(x + 5 * size, y - 13 * size);
  context.lineTo(x + 7 * size, y - 2 * size);
  context.closePath();
  context.fillStyle = "#24232a";
  context.fill();
  context.strokeStyle = "#a97843";
  context.lineWidth = Math.max(1, size);
  context.stroke();

  context.beginPath();
  context.arc(x, y - 17 * size, 4 * size, 0, Math.PI * 2);
  context.fillStyle = "#c29a63";
  context.fill();
  context.beginPath();
  context.moveTo(x - 5 * size, y - 19 * size);
  context.lineTo(x, y - 24 * size);
  context.lineTo(x + 5 * size, y - 19 * size);
  context.closePath();
  context.fillStyle = "#41352c";
  context.fill();
  context.strokeStyle = "#d4ad71";
  context.stroke();

  const lanternGlow = context.createRadialGradient(
    x + 7 * size, y - 10 * size, 0,
    x + 7 * size, y - 10 * size, 11 * size
  );
  lanternGlow.addColorStop(0, lanternColor);
  lanternGlow.addColorStop(1, "rgba(255, 207, 116, 0)");
  context.fillStyle = lanternGlow;
  context.fillRect(x - 4 * size, y - 21 * size, 22 * size, 22 * size);
  context.beginPath();
  context.arc(x + 7 * size, y - 10 * size, 2.5 * size, 0, Math.PI * 2);
  context.fillStyle = awareness >= 70 ? "#ff8c79" : "#f3c779";
  context.fill();

  if (awareness >= 30) {
    const ringProgress = (scene.elapsed * 0.9 + sentry.id * 0.27) % 1;
    context.globalAlpha = (1 - ringProgress) * (0.28 + awareness / 150);
    context.beginPath();
    context.arc(
      x,
      y - 10 * size,
      (8 + ringProgress * 15) * size,
      0,
      Math.PI * 2
    );
    context.setLineDash([3 * size, 5 * size]);
    context.lineDashOffset = -scene.elapsed * 9 * size;
    context.strokeStyle = alertColor;
    context.lineWidth = Math.max(1, 1.2 * size);
    context.stroke();
    context.setLineDash([]);
    context.globalAlpha = 1;
  }

  const awarenessWidth = 24 * size;
  const awarenessX = x - awarenessWidth / 2;
  const awarenessY = y - 33 * size;
  context.fillStyle = "rgba(8, 11, 18, 0.9)";
  context.fillRect(awarenessX, awarenessY, awarenessWidth, 4 * size);
  context.fillStyle = alertColor;
  context.fillRect(awarenessX, awarenessY, awarenessWidth * awareness / 100, 4 * size);
  context.beginPath();
  context.arc(x, awarenessY - 5 * size, 4 * size, 0, Math.PI * 2);
  context.fillStyle = `${alertColor}dd`;
  context.fill();
  context.fillStyle = "#171b24";
  context.font = `bold ${6 * size}px 'Segoe UI', sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(awareness >= 70 ? "!" : awareness >= 25 ? "?" : String(sentry.id), x, awarenessY - 5 * size);
  context.restore();
}

function drawRetrogradeIndicator(arm, center, radius, scale, direction, warning) {
  const indicatorRadius = Math.max(radius * 0.64, 18 * scale);
  const halfArc = 0.24;
  const startAngle = arm.angle - direction * halfArc;
  const endAngle = arm.angle + direction * halfArc;
  const pulse = warning ? 0.5 + 0.5 * Math.sin(scene.elapsed * 8) : 1;
  const color = warning
    ? `rgba(255, 119, 88, ${0.5 + pulse * 0.42})`
    : "rgba(240, 197, 122, 0.76)";

  context.save();
  context.beginPath();
  context.arc(center.x, center.y, indicatorRadius, startAngle, endAngle, direction < 0);
  context.strokeStyle = color;
  context.lineWidth = Math.max(1.5, 2 * scale);
  context.stroke();

  const arrowX = center.x + Math.cos(endAngle) * indicatorRadius;
  const arrowY = center.y + Math.sin(endAngle) * indicatorRadius;
  context.translate(arrowX, arrowY);
  context.rotate(endAngle + direction * Math.PI / 2);
  context.beginPath();
  context.moveTo(5 * scale, 0);
  context.lineTo(-3 * scale, -4 * scale);
  context.lineTo(-1 * scale, 0);
  context.lineTo(-3 * scale, 4 * scale);
  context.closePath();
  context.fillStyle = color;
  context.fill();
  context.restore();

  if (!warning) return;
  context.beginPath();
  context.arc(
    center.x + Math.cos(arm.angle) * radius,
    center.y + Math.sin(arm.angle) * radius,
    Math.max(4, 7 * scale) + (4 + pulse * 3) * scale,
    0,
    Math.PI * 2
  );
  context.strokeStyle = `rgba(255, 137, 101, ${0.38 + pulse * 0.5})`;
  context.lineWidth = Math.max(1, 1.5 * scale);
  context.stroke();
}

function drawArm(arm, geometry, scale, selected, connected, motionDirection, retrogradeWarning) {
  const endpoint = getArmEndpoint(arm, arm.angle, geometry);
  const center = { x: geometry.centerX, y: geometry.centerY };
  const radius = geometry.armRadius * arm.length;
  const lineWidth = Math.max(2.5, (selected ? 9 : 7) * scale);
  const highlight = connected ? "#91e2a8" : selected ? "#f0ce8b" : "#986a3d";

  context.beginPath();
  context.arc(center.x, center.y, radius, arm.minAngle, arm.maxAngle);
  context.setLineDash([3 * scale, 5 * scale]);
  context.strokeStyle = selected ? "rgba(255, 220, 150, 0.55)" : "rgba(218, 191, 142, 0.22)";
  context.lineWidth = Math.max(1, scale);
  context.stroke();
  context.setLineDash([]);

  context.save();
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(center.x, center.y);
  context.lineTo(endpoint.x, endpoint.y);
  context.strokeStyle = "rgba(7, 9, 15, 0.88)";
  context.lineWidth = lineWidth + 4 * scale;
  context.stroke();
  context.strokeStyle = highlight;
  context.lineWidth = lineWidth;
  context.stroke();
  context.strokeStyle = connected ? "#dcffe2" : arm.color;
  context.lineWidth = Math.max(1, lineWidth * 0.28);
  context.stroke();
  if (motionDirection) {
    drawRetrogradeIndicator(arm, center, radius, scale, motionDirection, retrogradeWarning);
  }

  const arrowDistance = Math.max(0, radius - 17 * scale);
  context.save();
  context.translate(
    center.x + Math.cos(arm.angle) * arrowDistance,
    center.y + Math.sin(arm.angle) * arrowDistance
  );
  context.rotate(arm.angle);
  context.beginPath();
  context.moveTo(8 * scale, 0);
  context.lineTo(-3 * scale, -5 * scale);
  context.lineTo(-1 * scale, 0);
  context.lineTo(-3 * scale, 5 * scale);
  context.closePath();
  context.fillStyle = "#fff0be";
  context.fill();
  context.restore();

  const planetRadius = Math.max(4, 7 * scale);
  const planetGlow = context.createRadialGradient(
    endpoint.x, endpoint.y, 1,
    endpoint.x, endpoint.y, planetRadius * 2.4
  );
  planetGlow.addColorStop(0, "rgba(255, 235, 190, 0.88)");
  planetGlow.addColorStop(1, "rgba(238, 164, 77, 0)");
  context.fillStyle = planetGlow;
  context.beginPath();
  context.arc(endpoint.x, endpoint.y, planetRadius * 2.4, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.arc(endpoint.x, endpoint.y, planetRadius, 0, Math.PI * 2);
  context.fillStyle = connected ? "#91e2a8" : arm.color;
  context.fill();
  context.strokeStyle = "#fff0be";
  context.lineWidth = Math.max(1, scale);
  context.stroke();

  context.beginPath();
  context.arc(endpoint.x, endpoint.y, planetRadius + 3 * scale, 0, Math.PI * 2);
  context.strokeStyle = connected
    ? "rgba(187, 255, 203, 0.96)"
    : selected
      ? "rgba(255, 232, 183, 0.95)"
      : "rgba(232, 198, 135, 0.55)";
  context.lineWidth = Math.max(1, scale);
  context.stroke();

  const labelX = endpoint.x + Math.cos(arm.angle + Math.PI / 2) * 16 * scale;
  const labelY = endpoint.y + Math.sin(arm.angle + Math.PI / 2) * 16 * scale;
  context.fillStyle = connected ? "rgba(18, 38, 29, 0.96)" : selected ? "rgba(26, 28, 35, 0.96)" : "rgba(18, 22, 31, 0.92)";
  context.strokeStyle = connected ? "#8de1a2" : selected ? "#e8bd78" : "rgba(194, 164, 117, 0.58)";
  context.lineWidth = 1;
  context.beginPath();
  context.rect(labelX - 25, labelY - 9, 50, 18);
  context.fill();
  context.stroke();
  context.fillStyle = "#f4e3bf";
  context.font = "10px 'Segoe UI', sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(`${arm.label} ${formatArmAngle(arm.angle)}°`, labelX, labelY);
  context.restore();
}

function drawOrrery(width, height, scale, elapsed) {
  const geometry = getOrreryGeometry();
  const { centerX, centerY } = geometry;
  const radiusX = Math.min(width * 0.235, height * 0.47);
  const radiusY = Math.min(height * 0.3, width * 0.14);

  orbitRadii.forEach((orbit, index) => {
    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 1.8 + index * 1.7);
    const orbitX = radiusX * orbit / 0.41;
    const orbitY = radiusY * orbit / 0.41;
    const rotationDirection = index % 2 === 0 ? 1 : -1;
    context.save();
    context.translate(centerX, centerY);
    context.rotate(rotationDirection * elapsed * (0.025 + index * 0.01));
    context.beginPath();
    context.ellipse(0, 0, orbitX, orbitY, 0, 0, Math.PI * 2);
    context.strokeStyle = index === 2
      ? `rgba(240, 190, 112, ${0.08 + pulse * 0.08})`
      : `rgba(151, 211, 210, ${0.05 + pulse * 0.06})`;
    context.lineWidth = (index === 2 ? 7 : 5) * scale;
    context.stroke();
    context.beginPath();
    context.ellipse(0, 0, orbitX, orbitY, 0, 0, Math.PI * 2);
    context.strokeStyle = index === 2
      ? `rgba(240, 198, 111, ${0.55 + pulse * 0.28})`
      : `rgba(195, 218, 198, ${0.32 + pulse * 0.22})`;
    context.lineWidth = (index === 2 ? 1.8 : 1.3) * scale;
    context.stroke();

    const planetAngle = elapsed * (index % 2 === 0 ? 0.34 : -0.43) + index * 2.1;
    const planetX = Math.cos(planetAngle) * orbitX;
    const planetY = Math.sin(planetAngle) * orbitY;
    context.beginPath();
    context.arc(planetX, planetY, 4.5 * scale, 0, Math.PI * 2);
    context.fillStyle = index === 2
      ? `rgba(245, 196, 115, ${0.14 + pulse * 0.12})`
      : `rgba(160, 225, 216, ${0.12 + pulse * 0.1})`;
    context.fill();
    context.beginPath();
    context.arc(planetX, planetY, 1.8 * scale, 0, Math.PI * 2);
    context.fillStyle = index === 2 ? "#ffe0a0" : "#c5f0e2";
    context.fill();
    context.restore();
  });

  const drawOrder = gameState.arms.map((arm, index) => index)
    .sort((first, second) => Number(first === gameState.selectedArm) - Number(second === gameState.selectedArm));
  const lane = currentLane();
  drawOrder.forEach((index) => {
    const connected = index === lane.feedArmIndex
      ? gameState.pathway.feedConnected
      : index === lane.flaskArmIndex && gameState.pathway.flaskConnected;
    const arm = gameState.arms[index];
    const motionActive = currentLevel().retrogradeEnabled
      && arm.retrogradeSpeed
      && (gameState.state === GAME_STATES.PLAYING || gameState.state === GAME_STATES.PAUSED);
    const warning = currentLevel().retrogradeEnabled
      && gameState.retrograde.timeUntilReversal <= retrogradeWarningDuration;
    drawArm(
      arm,
      geometry,
      scale,
      index === gameState.selectedArm,
      connected,
      motionActive ? gameState.retrograde.direction : 0,
      warning
    );
  });

  drawGear(centerX, centerY, 25 * scale, 12, elapsed * 0.12, scale);
  const coreGlow = context.createRadialGradient(centerX, centerY, 2, centerX, centerY, 46 * scale);
  coreGlow.addColorStop(0, gameState.pathway.connected ? "rgba(213, 255, 220, 0.98)" : "rgba(255, 241, 190, 0.98)");
  coreGlow.addColorStop(0.2, gameState.pathway.connected ? "rgba(112, 218, 145, 0.62)" : "rgba(255, 198, 95, 0.62)");
  coreGlow.addColorStop(1, gameState.pathway.connected ? "rgba(91, 222, 147, 0)" : "rgba(255, 177, 80, 0)");
  context.fillStyle = coreGlow;
  context.beginPath();
  context.arc(centerX, centerY, 46 * scale, 0, Math.PI * 2);
  context.fill();

  context.save();
  context.translate(centerX, centerY);
  context.rotate(-elapsed * 0.16);
  context.beginPath();
  context.moveTo(0, -13 * scale);
  context.lineTo(4 * scale, -4 * scale);
  context.lineTo(13 * scale, 0);
  context.lineTo(4 * scale, 4 * scale);
  context.lineTo(0, 13 * scale);
  context.lineTo(-4 * scale, 4 * scale);
  context.lineTo(-13 * scale, 0);
  context.lineTo(-4 * scale, -4 * scale);
  context.closePath();
  context.fillStyle = "#fff0be";
  context.shadowColor = "#ffc96e";
  context.shadowBlur = 18 * scale;
  context.fill();
  context.restore();
}

function drawConnectionSocket(x, y, scale, label, connection) {
  const radius = Math.max(7, 12 * scale);
  const color = connection.connected
    ? "#91e2a8"
    : connection.angleAligned
      ? "#ef9d72"
      : connection.collisionDetected
        ? "#e9bd78"
        : "#e4bd76";
  context.save();

  const glow = context.createRadialGradient(x, y, 1, x, y, radius * 2.4);
  glow.addColorStop(
    0,
    connection.connected
      ? "rgba(129, 238, 164, 0.55)"
      : connection.angleAligned
        ? "rgba(239, 157, 114, 0.5)"
        : connection.collisionDetected
          ? "rgba(233, 189, 120, 0.46)"
          : "rgba(242, 188, 100, 0.4)"
  );
  glow.addColorStop(1, "rgba(226, 176, 97, 0)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(x, y, radius * 2.4, 0, Math.PI * 2);
  context.fill();

  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.setLineDash([3 * scale, 2 * scale]);
  context.strokeStyle = color;
  context.lineWidth = Math.max(1.2, 1.6 * scale);
  context.stroke();
  context.setLineDash([]);
  context.beginPath();
  context.arc(x, y, Math.max(2, 3 * scale), 0, Math.PI * 2);
  context.fillStyle = color;
  context.fill();

  context.font = "9px 'Segoe UI', sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = connection.connected ? "#baf0c6" : color;
  context.fillText(label, x, y + radius + 9);
  context.restore();
}

function drawVaporParticles(width, height, scale) {
  if (!gameState.condensation.active || !gameState.pathway.connected) return;

  const lane = currentLane();
  const sockets = getPuzzleSockets();
  const geometry = getOrreryGeometry();
  const points = [
    { x: width * lane.sourceFlask.x, y: height * lane.sourceFlask.y - 15 * scale },
    sockets.feed,
    { x: geometry.centerX, y: geometry.centerY },
    sockets.flask
  ];
  const segmentLengths = points.slice(1).map((point, index) =>
    Math.hypot(point.x - points[index].x, point.y - points[index].y)
  );
  const totalLength = segmentLengths.reduce((total, length) => total + length, 0);

  context.save();
  context.lineWidth = Math.max(1, 1.4 * scale);

  for (let index = 0; index < 14; index += 1) {
    let remaining = ((scene.elapsed / (condensationDuration * 1.35) + index / 14) % 1) * totalLength;
    let segmentIndex = 0;
    while (segmentIndex < segmentLengths.length - 1 && remaining > segmentLengths[segmentIndex]) {
      remaining -= segmentLengths[segmentIndex];
      segmentIndex += 1;
    }

    const start = points[segmentIndex];
    const end = points[segmentIndex + 1];
    const segmentLength = segmentLengths[segmentIndex];
    const fraction = segmentLength === 0 ? 0 : remaining / segmentLength;
    const directionX = segmentLength === 0 ? 0 : (end.x - start.x) / segmentLength;
    const directionY = segmentLength === 0 ? 0 : (end.y - start.y) / segmentLength;
    const drift = Math.sin(scene.elapsed * 4.2 + index * 1.6) * 2.2 * scale;
    const x = start.x + (end.x - start.x) * fraction - directionY * drift;
    const y = start.y + (end.y - start.y) * fraction + directionX * drift;
    const radius = Math.max(1.3, (1.8 + (index % 3) * 0.45) * scale);

    context.globalAlpha = 0.56 + 0.32 * Math.sin(scene.elapsed * 5 + index);
    context.beginPath();
    context.arc(x, y, radius * 2.4, 0, Math.PI * 2);
    context.fillStyle = "rgba(143, 255, 225, 0.1)";
    context.fill();
    context.beginPath();
    context.moveTo(x - directionX * 5 * scale, y - directionY * 5 * scale);
    context.lineTo(x, y);
    context.strokeStyle = "rgba(155, 238, 221, 0.48)";
    context.stroke();
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = "rgba(205, 255, 242, 0.92)";
    context.fill();
  }

  for (let index = 0; index < 5; index += 1) {
    const phase = (scene.elapsed * 0.42 + index / 5) % 1;
    const drift = Math.sin(scene.elapsed * 1.7 + index * 2.3) * 3 * scale;
    const wispY = sockets.flask.y - (10 + phase * 14) * scale;
    context.globalAlpha = (1 - phase) * 0.24;
    context.beginPath();
    context.ellipse(
      sockets.flask.x + drift,
      wispY,
      (2.5 + phase * 2) * scale,
      (4 + phase * 2) * scale,
      drift * 0.08,
      0,
      Math.PI * 2
    );
    context.strokeStyle = "rgba(207, 255, 240, 0.75)";
    context.lineWidth = Math.max(1, scale);
    context.stroke();
  }
  context.restore();
}

function drawCollectionAnimation(width, height, scale) {
  if (!gameState.collection.active) return;

  const lane = currentLane();
  const sockets = getPuzzleSockets();
  const startX = sockets.flask.x;
  const startY = sockets.flask.y - 12 * scale;
  const targetX = width * (lane.receiverSide === "left" ? 0.14 : 0.86);
  const targetY = height * 0.65 - 8 * scale;
  const controlX = lane.receiverSide === "left" ? width * 0.18 : width * 0.82;

  context.save();
  context.beginPath();
  context.moveTo(startX, startY);
  context.quadraticCurveTo(controlX, height * 0.53, targetX, targetY);
  context.setLineDash([7 * scale, 5 * scale]);
  context.lineDashOffset = -scene.elapsed * 14 * scale;
  context.strokeStyle = `rgba(255, 213, 132, ${0.42 + Math.sin(scene.elapsed * 8) * 0.12})`;
  context.lineWidth = Math.max(2, 2.4 * scale);
  context.shadowColor = "#ffd46f";
  context.shadowBlur = 12 * scale;
  context.stroke();
  context.setLineDash([]);

  const collectionGlow = context.createRadialGradient(targetX, targetY, 1, targetX, targetY, 38 * scale);
  collectionGlow.addColorStop(0, "rgba(255, 218, 132, 0.46)");
  collectionGlow.addColorStop(1, "rgba(255, 194, 102, 0)");
  context.fillStyle = collectionGlow;
  context.beginPath();
  context.arc(targetX, targetY, 38 * scale, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.arc(targetX, targetY, 21 * scale, 0, Math.PI * 2);
  context.setLineDash([4 * scale, 3 * scale]);
  context.strokeStyle = "rgba(255, 225, 163, 0.82)";
  context.lineWidth = Math.max(1.3, 1.6 * scale);
  context.stroke();
  context.setLineDash([]);
  context.restore();

  drawFlask(
    targetX,
    targetY,
    40 * scale,
    "rgba(255, 216, 125, 0.9)",
    scene.elapsed,
    scale,
    gameState.collection.progress * 0.7
  );

  context.save();
  context.fillStyle = "rgba(255, 225, 156, 0.95)";
  context.strokeStyle = "rgba(255, 208, 112, 0.65)";
  context.lineWidth = Math.max(1.4, 1.6 * scale);
  context.shadowColor = "#ffd46f";
  context.shadowBlur = 10 * scale;
  for (let index = 0; index < 9; index += 1) {
    const emissionPoint = index / 9;
    if (gameState.collection.progress < emissionPoint) continue;

    const progress = (gameState.collection.progress - emissionPoint) / (1 - emissionPoint);
    const x = startX + (targetX - startX) * progress;
    const y = startY + (targetY - startY) * progress;
    const radius = Math.max(2.2, (3.4 - index % 2 * 0.7) * scale);
    context.globalAlpha = 0.55 + 0.35 * Math.sin(scene.elapsed * 8 + index);
    context.beginPath();
    context.moveTo(x - 10 * scale, y - 6 * scale);
    context.lineTo(x, y);
    context.stroke();
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function drawConnectionMarkers(scale) {
  const lane = currentLane();
  const sockets = getPuzzleSockets();
  drawConnectionSocket(
    sockets.feed.x,
    sockets.feed.y,
    scale,
    currentLevel().lanes.length > 1 ? `${lane.name.split(" ")[0]} FEED` : "FEED",
    gameState.pathway.feed
  );
  drawConnectionSocket(
    sockets.flask.x,
    sockets.flask.y,
    scale,
    currentLevel().lanes.length > 1 ? `${lane.name.split(" ")[0]} RECEIVER` : "FLASK",
    gameState.pathway.flask
  );
}

function render() {
  const { width, height, elapsed } = scene;
  if (!width || !height) return;

  const scale = Math.min(width / 1000, height / 520);
  context.clearRect(0, 0, width, height);
  drawBackground(width, height);
  drawArchitecture(width, height, scale);

  drawPipe([
    [width * 0.08, height * 0.4],
    [width * 0.17, height * 0.4],
    [width * 0.2, height * 0.35],
    [width * 0.2, height * 0.25],
    [width * 0.34, height * 0.25]
  ], 7 * scale, scale);
  drawPipe([
    [width * 0.92, height * 0.43],
    [width * 0.82, height * 0.43],
    [width * 0.79, height * 0.37],
    [width * 0.79, height * 0.27],
    [width * 0.66, height * 0.27]
  ], 8 * scale, scale);
  drawPipe([
    [width * 0.12, height * 0.74],
    [width * 0.12, height * 0.62],
    [width * 0.2, height * 0.58]
  ], 5 * scale, scale);
  drawPipe([
    [width * 0.88, height * 0.73],
    [width * 0.88, height * 0.61],
    [width * 0.8, height * 0.57]
  ], 5 * scale, scale);
  if (currentLevel().lanes.length > 1) {
    drawPipe([
      [width * 0.29, height * 0.49],
      [width * 0.25, height * 0.42],
      [width * 0.25, height * 0.33],
      [width * 0.34, height * 0.25]
    ], 6 * scale, scale);
    drawPipe([
      [width * 0.71, height * 0.48],
      [width * 0.75, height * 0.4],
      [width * 0.75, height * 0.31],
      [width * 0.66, height * 0.25]
    ], 6 * scale, scale);
    drawPipe([
      [width * 0.12, height * 0.74],
      [width * 0.12, height * 0.62],
      [width * 0.2, height * 0.58],
      [width * 0.27, height * 0.48]
    ], 6 * scale, scale);
    drawPipe([
      [width * 0.88, height * 0.73],
      [width * 0.88, height * 0.61],
      [width * 0.8, height * 0.57],
      [width * 0.71, height * 0.48]
    ], 6 * scale, scale);
  }

  drawGear(width * 0.12, height * 0.25, 48 * scale, 12, elapsed * 0.12, scale);
  drawGear(width * 0.88, height * 0.23, 39 * scale, 10, -elapsed * 0.16, scale);
  drawGear(width * 0.15, height * 0.56, 27 * scale, 9, -elapsed * 0.2, scale);
  drawGear(width * 0.85, height * 0.55, 30 * scale, 10, elapsed * 0.14, scale);

  drawWalkway(width, height, scale);
  if (currentLevel().sentriesEnabled) {
    drawPatrolRoutes(width, height, scale);
    drawNoiseWaves(width, height, scale);
  }
  drawOrrery(width, height, scale, elapsed);
  const lane = currentLane();
  const isLeftReceiver = lane.receiverSide === "left";
  const isLeftSource = lane.receiverSide === "right";
  const inactiveFlaskColor = "rgba(218, 112, 71, 0.82)";
  const pendingElixirs = gameState.elixirsProduced - gameState.elixirsCollected;
  const pendingFill = Math.max(
    0,
    pendingElixirs - (gameState.collection.active ? gameState.collection.progress : 0)
  );
  const receiverFill = Math.min(
    0.82,
    (pendingFill + (gameState.condensation.active ? gameState.condensation.progress : 0)) * 0.23
  );
  drawFlask(
    width * 0.29,
    height * 0.49,
    66 * scale,
    isLeftSource ? getLiquidColor(gameState.temperature) : inactiveFlaskColor,
    elapsed,
    scale,
    isLeftReceiver ? receiverFill : 0.36,
    isLeftSource,
    gameState.condensation.active && isLeftReceiver
  );
  drawFlask(
    width * 0.71,
    height * 0.48,
    72 * scale,
    isLeftSource ? inactiveFlaskColor : getLiquidColor(gameState.temperature),
    elapsed + 1.4,
    scale,
    isLeftReceiver ? 0.36 : receiverFill,
    !isLeftSource,
    gameState.condensation.active && !isLeftReceiver
  );
  drawVaporParticles(width, height, scale);
  drawCollectionAnimation(width, height, scale);
  drawConnectionMarkers(scale);

  drawGear(width * 0.5, height * 0.7, 17 * scale, 8, -elapsed * 0.24, scale);
  if (currentLevel().sentriesEnabled) {
    gameState.sentries.forEach((sentry) => drawSentry(sentry, width, height, scale));
  }
}

function handleArmKeydown(event) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;

  const key = event.key.toLowerCase();
  if ((key === "p" || key === "escape")
    && (gameState.state === GAME_STATES.PLAYING || gameState.state === GAME_STATES.PAUSED)) {
    if (!event.repeat) togglePause();
    event.preventDefault();
    return;
  }

  if (key === "r" && gameState.state !== GAME_STATES.MENU) {
    if (!event.repeat) restartGame();
    event.preventDefault();
    return;
  }

  if (!isGameActive()) return;

  const armIndex = Number(key) - 1;
  if (armIndex >= 0 && armIndex < gameState.arms.length) {
    selectArm(armIndex);
    event.preventDefault();
    return;
  }

  if (key === "arrowleft" || key === "a") {
    rotateSelectedArm(-1);
    event.preventDefault();
  } else if (key === "arrowright" || key === "d") {
    rotateSelectedArm(1);
    event.preventDefault();
  }
}

function handleArmPointerDown(event) {
  if (!isGameActive() || event.button !== 0) return;

  const point = getCanvasPoint(event);
  const armIndex = findArmAtPoint(point);
  if (armIndex < 0) return;

  selectArm(armIndex);
  gameState.draggingArm = armIndex;
  gameState.draggingPointerId = event.pointerId;
  canvas.classList.remove("is-arm-hover");
  canvas.classList.add("is-dragging");
  if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
  const center = getOrreryGeometry();
  setArmTarget(armIndex, Math.atan2(point.y - center.centerY, point.x - center.centerX));
  event.preventDefault();
}

function handleArmPointerMove(event) {
  if (gameState.draggingArm === null) {
    const armIndex = isGameActive() ? findArmAtPoint(getCanvasPoint(event)) : -1;
    canvas.classList.toggle("is-arm-hover", armIndex >= 0);
    return;
  }
  if (event.pointerId !== gameState.draggingPointerId) return;

  const point = getCanvasPoint(event);
  const center = getOrreryGeometry();
  setArmTarget(
    gameState.draggingArm,
    Math.atan2(point.y - center.centerY, point.x - center.centerX)
  );
}

function endArmDrag(event) {
  if (gameState.draggingArm === null) return;
  if (event && event.pointerId !== gameState.draggingPointerId) return;

  gameState.draggingArm = null;
  gameState.draggingPointerId = null;
  canvas.classList.remove("is-dragging");
  canvas.classList.remove("is-arm-hover");
}

function gameLoop(timestamp) {
  gameState.animationFrameId = null;
  const deltaTime = gameState.lastFrameTimestamp === null
    ? 0
    : Math.min(Math.max((timestamp - gameState.lastFrameTimestamp) / 1000, 0), 0.05);
  gameState.lastFrameTimestamp = timestamp;

  update(deltaTime);
  render();
  scheduleGameLoop();
}

function scheduleGameLoop() {
  if (gameState.animationFrameId === null) {
    gameState.animationFrameId = window.requestAnimationFrame(gameLoop);
  }
}

gameElements.heatButton.addEventListener("click", () => adjustTemperature(4));
gameElements.coolButton.addEventListener("click", () => adjustTemperature(-4));
gameElements.activateButton.addEventListener("click", activateApparatus);
gameElements.collectElixirButton.addEventListener("click", collectPureElixir);
gameElements.pauseButton.addEventListener("click", togglePause);
gameElements.restartButton.addEventListener("click", restartGame);
gameElements.soundToggle.addEventListener("click", () => {
  gameState.sound.muted = !gameState.sound.muted;
  updateSoundControls();
  if (!gameState.sound.muted) unlockAudio();
});
gameElements.soundVolume.addEventListener("input", () => {
  gameState.sound.volume = Number(gameElements.soundVolume.value) / 100;
  updateSoundControls();
});
gameElements.overlayAction.addEventListener("click", handleOverlayAction);
gameElements.armButtons.forEach((button, index) => {
  button.addEventListener("click", () => selectArm(index));
});
gameElements.instructionsButton.addEventListener("click", () => {
  const isExpanded = gameElements.instructionsButton.getAttribute("aria-expanded") === "true";
  gameElements.instructionsButton.setAttribute("aria-expanded", String(!isExpanded));
  gameElements.instructionsPanel.hidden = isExpanded;
});
document.addEventListener("pointerdown", unlockAudio, { once: true });
document.addEventListener("keydown", unlockAudio, { once: true });
document.addEventListener("keydown", handleArmKeydown);
canvas.addEventListener("pointerdown", handleArmPointerDown);
canvas.addEventListener("pointermove", handleArmPointerMove);
canvas.addEventListener("pointerup", endArmDrag);
canvas.addEventListener("pointercancel", endArmDrag);
canvas.addEventListener("lostpointercapture", endArmDrag);
canvas.addEventListener("pointerleave", () => canvas.classList.remove("is-arm-hover"));

initializeLevelLanes();
updateSoundControls();
updateHud();
updateOverlay();
window.addEventListener("resize", resizeCanvas);
resizeCanvas();
updatePathwayFeedback();
scheduleGameLoop();
