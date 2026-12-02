"use strict";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const gameElements = {
  status: document.querySelector("#machine-status"),
  statusText: document.querySelector("#machine-status-text"),
  objective: document.querySelector("#objective-value"),
  objectiveCaption: document.querySelector("#objective-caption"),
  temperature: document.querySelector("#temperature-value"),
  temperatureMeter: document.querySelector(".temperature-track"),
  temperatureFill: document.querySelector("#temperature-fill"),
  elixirCount: document.querySelector("#elixir-count"),
  elixirPips: document.querySelectorAll(".elixir-pips i"),
  timer: document.querySelector("#game-timer"),
  message: document.querySelector("#game-message"),
  heatButton: document.querySelector("#heat-button"),
  coolButton: document.querySelector("#cool-button"),
  collectButton: document.querySelector("#collect-button"),
  pauseButton: document.querySelector("#pause-button"),
  instructionsButton: document.querySelector("#instructions-button"),
  instructionsPanel: document.querySelector("#instructions-panel"),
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
const gameState = {
  started: false,
  paused: false,
  completed: false,
  temperature: 20,
  elixirs: 0,
  elapsed: 0,
  lastDisplayedSecond: -1
};

const orbitRadii = [0.19, 0.3, 0.41];
const targetTemperature = 72;
const targetTolerance = 2;
const requiredElixirs = 3;

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;

  canvas.width = Math.round(bounds.width * pixelRatio);
  canvas.height = Math.round(bounds.height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  scene.width = bounds.width;
  scene.height = bounds.height;
  render();
}

function update(deltaTime) {
  if (!gameState.paused) scene.elapsed += deltaTime;
  if (gameState.started && !gameState.paused && !gameState.completed) {
    gameState.elapsed += deltaTime;
    const displayedSecond = Math.floor(gameState.elapsed);
    if (displayedSecond !== gameState.lastDisplayedSecond) {
      gameState.lastDisplayedSecond = displayedSecond;
      updateHud();
    }
  }
}

function isTemperatureReady() {
  return Math.abs(gameState.temperature - targetTemperature) <= targetTolerance;
}

function isGameActive() {
  return gameState.started && !gameState.paused && !gameState.completed;
}

function getObjectiveText(ready) {
  if (ready) {
    const remaining = requiredElixirs - gameState.elixirs;
    return `Collect ${remaining} more elixir drop${remaining === 1 ? "" : "s"}.`;
  }
  return gameState.temperature > targetTemperature + targetTolerance
    ? `Cool the flask to ${targetTemperature}°C.`
    : `Warm the flask to ${targetTemperature}°C.`;
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

function updateHud() {
  const ready = isTemperatureReady();
  const complete = gameState.completed;
  gameElements.temperature.textContent = gameState.temperature;
  gameElements.temperatureMeter.setAttribute("aria-valuenow", gameState.temperature);
  gameElements.temperatureFill.style.width = `${gameState.temperature}%`;
  gameElements.elixirCount.textContent = gameState.elixirs;
  gameElements.timer.textContent = formatTime(gameState.elapsed);
  gameElements.elixirPips.forEach((pip, index) => {
    pip.classList.toggle("is-collected", index < gameState.elixirs);
  });

  if (complete) {
    gameElements.objective.textContent = "The elixir is balanced. Study complete.";
    gameElements.objectiveCaption.textContent = "All three drops collected";
    gameElements.statusText.textContent = "Study complete";
    gameElements.status.dataset.state = "complete";
  } else if (gameState.paused) {
    gameElements.objective.textContent = getObjectiveText(ready);
    gameElements.objectiveCaption.textContent = "Experiment paused";
    gameElements.statusText.textContent = "Paused";
    gameElements.status.dataset.state = "paused";
  } else if (!gameState.started) {
    gameElements.objective.textContent = `Warm the flask to ${targetTemperature}°C.`;
    gameElements.objectiveCaption.textContent = `Target range: ${targetTemperature - targetTolerance}–${targetTemperature + targetTolerance}°C`;
    gameElements.statusText.textContent = "Standby";
    gameElements.status.dataset.state = "idle";
  } else {
    gameElements.objective.textContent = getObjectiveText(ready);
    gameElements.objectiveCaption.textContent = ready
      ? "The flask is in its golden range"
      : `Target range: ${targetTemperature - targetTolerance}–${targetTemperature + targetTolerance}°C`;
    gameElements.statusText.textContent = ready
      ? "Ready to distill"
      : gameState.temperature > targetTemperature + targetTolerance
        ? "Cooling required"
        : "Warming";
    gameElements.status.dataset.state = "active";
  }

  gameElements.heatButton.disabled = !isGameActive() || gameState.temperature >= 100;
  gameElements.coolButton.disabled = !isGameActive() || gameState.temperature <= 0;
  gameElements.collectButton.disabled = !isGameActive() || !ready || gameState.elixirs >= requiredElixirs;
  gameElements.pauseButton.disabled = !gameState.started || complete;
  gameElements.pauseButton.textContent = gameState.paused ? "Resume" : "Pause";
}

function showOverlay(mode) {
  const copy = {
    paused: {
      eyebrow: "Clockwork suspended",
      title: "Experiment paused",
      description: "Take a moment. Your temperature, elixir progress, and timer are preserved.",
      action: "Resume experiment"
    },
    complete: {
      eyebrow: "A successful distillation",
      title: "Study complete",
      description: "The three drops are aligned. Begin another experiment whenever you are ready.",
      action: "Run experiment again"
    }
  }[mode];

  gameElements.overlayEyebrow.textContent = copy.eyebrow;
  gameElements.overlayTitle.textContent = copy.title;
  gameElements.overlayDescription.textContent = copy.description;
  gameElements.overlayAction.textContent = copy.action;
  gameElements.overlay.hidden = false;
  gameElements.overlayAction.focus();
}

function startExperiment() {
  gameState.started = true;
  gameState.paused = false;
  gameState.completed = false;
  gameState.temperature = 20;
  gameState.elixirs = 0;
  gameState.elapsed = 0;
  gameState.lastDisplayedSecond = -1;
  gameElements.overlay.hidden = true;
  gameElements.message.textContent = "The clockwork is turning. Tune the flask.";
  updateHud();
  gameElements.pauseButton.focus();
}

function handleOverlayAction() {
  if (gameState.paused) {
    togglePause();
    return;
  }

  startExperiment();
}

function togglePause() {
  if (!gameState.started || gameState.completed) return;

  gameState.paused = !gameState.paused;
  gameElements.message.textContent = gameState.paused
    ? "Experiment paused."
    : "Experiment resumed.";
  updateHud();

  if (gameState.paused) {
    showOverlay("paused");
  } else {
    gameElements.overlay.hidden = true;
    gameElements.pauseButton.focus();
  }
}

function adjustTemperature(amount) {
  if (!isGameActive()) return;

  gameState.temperature = Math.max(0, Math.min(100, gameState.temperature + amount));
  gameElements.message.textContent = `Flask temperature: ${gameState.temperature}°C.`;
  updateHud();
}

function collectElixir() {
  if (!isGameActive() || !isTemperatureReady() || gameState.elixirs >= requiredElixirs) return;

  gameState.elixirs += 1;
  gameElements.message.textContent = `Elixir gathered: ${gameState.elixirs} of ${requiredElixirs}.`;
  if (gameState.elixirs === requiredElixirs) {
    gameState.completed = true;
    gameElements.message.textContent = "The first alignment is complete.";
    updateHud();
    showOverlay("complete");
    return;
  }

  updateHud();
}

function getLiquidColor(temperature) {
  const warmth = Math.max(0, Math.min(temperature / 100, 1));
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

function drawFlask(x, y, size, liquidColor, elapsed, scale) {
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
  context.moveTo(-27, 62);
  context.quadraticCurveTo(0, 57, 27, 62);
  context.lineTo(26, 73);
  context.quadraticCurveTo(18, 81, 0, 81);
  context.quadraticCurveTo(-20, 81, -26, 73);
  context.closePath();
  context.clip();
  const liquid = context.createLinearGradient(0, 58, 0, 82);
  liquid.addColorStop(0, liquidColor);
  liquid.addColorStop(1, "rgba(22, 47, 54, 0.92)");
  context.fillStyle = liquid;
  context.fillRect(-30, 59, 60, 25);

  for (let index = 0; index < 4; index += 1) {
    const bubbleY = 76 - ((elapsed * 18 + index * 17) % 26);
    const bubbleX = Math.sin(elapsed * 1.2 + index * 2.4) * 10;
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

function drawOrrery(width, height, scale, elapsed) {
  const centerX = width * 0.5;
  const centerY = height * 0.405;
  const radiusX = Math.min(width * 0.235, height * 0.47);
  const radiusY = Math.min(height * 0.3, width * 0.14);

  orbitRadii.forEach((orbit, index) => {
    context.save();
    context.translate(centerX, centerY);
    context.rotate((index % 2 === 0 ? 1 : -1) * elapsed * (0.05 + index * 0.018));
    context.beginPath();
    context.ellipse(0, 0, radiusX * orbit / 0.41, radiusY * orbit / 0.41, 0, 0, Math.PI * 2);
    context.strokeStyle = index === 2
      ? "rgba(225, 180, 103, 0.86)"
      : "rgba(219, 195, 149, 0.62)";
    context.lineWidth = (index === 2 ? 2 : 1.4) * scale;
    context.stroke();

    const angle = elapsed * (index % 2 === 0 ? 0.32 : -0.25) + index * 1.7;
    const planetX = Math.cos(angle) * radiusX * orbit / 0.41;
    const planetY = Math.sin(angle) * radiusY * orbit / 0.41;
    const planetGlow = context.createRadialGradient(planetX, planetY, 1, planetX, planetY, 14 * scale);
    planetGlow.addColorStop(0, "rgba(255, 224, 157, 0.9)");
    planetGlow.addColorStop(1, "rgba(238, 164, 77, 0)");
    context.fillStyle = planetGlow;
    context.beginPath();
    context.arc(planetX, planetY, 14 * scale, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(planetX, planetY, (index + 2.5) * scale, 0, Math.PI * 2);
    context.fillStyle = index === 1 ? "#83c6bd" : "#f0cc82";
    context.fill();
    context.strokeStyle = "rgba(255, 246, 214, 0.9)";
    context.lineWidth = scale;
    context.stroke();
    context.restore();
  });

  const coreGlow = context.createRadialGradient(centerX, centerY, 2, centerX, centerY, 56 * scale);
  coreGlow.addColorStop(0, "rgba(255, 241, 190, 0.98)");
  coreGlow.addColorStop(0.12, "rgba(255, 198, 95, 0.82)");
  coreGlow.addColorStop(1, "rgba(255, 177, 80, 0)");
  context.fillStyle = coreGlow;
  context.beginPath();
  context.arc(centerX, centerY, 56 * scale, 0, Math.PI * 2);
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

  drawGear(width * 0.12, height * 0.25, 48 * scale, 12, elapsed * 0.12, scale);
  drawGear(width * 0.88, height * 0.23, 39 * scale, 10, -elapsed * 0.16, scale);
  drawGear(width * 0.15, height * 0.56, 27 * scale, 9, -elapsed * 0.2, scale);
  drawGear(width * 0.85, height * 0.55, 30 * scale, 10, elapsed * 0.14, scale);

  drawOrrery(width, height, scale, elapsed);
  drawFlask(width * 0.29, height * 0.49, 66 * scale, getLiquidColor(gameState.temperature), elapsed, scale);
  drawFlask(width * 0.71, height * 0.48, 72 * scale, "rgba(218, 112, 71, 0.82)", elapsed + 1.4, scale);

  drawWalkway(width, height, scale);
  drawGear(width * 0.5, height * 0.7, 17 * scale, 8, -elapsed * 0.24, scale);
}

function gameLoop(timestamp) {
  const deltaTime = Math.min((timestamp - (gameLoop.lastTimestamp || timestamp)) / 1000, 0.05);
  gameLoop.lastTimestamp = timestamp;

  update(deltaTime);
  render();
  window.requestAnimationFrame(gameLoop);
}

gameElements.heatButton.addEventListener("click", () => adjustTemperature(4));
gameElements.coolButton.addEventListener("click", () => adjustTemperature(-4));
gameElements.collectButton.addEventListener("click", collectElixir);
gameElements.pauseButton.addEventListener("click", togglePause);
gameElements.overlayAction.addEventListener("click", handleOverlayAction);
gameElements.instructionsButton.addEventListener("click", () => {
  const isExpanded = gameElements.instructionsButton.getAttribute("aria-expanded") === "true";
  gameElements.instructionsButton.setAttribute("aria-expanded", String(!isExpanded));
  gameElements.instructionsPanel.hidden = isExpanded;
});

updateHud();
window.addEventListener("resize", resizeCanvas);
resizeCanvas();
window.requestAnimationFrame(gameLoop);
