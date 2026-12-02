"use strict";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const scene = {
  width: 0,
  height: 0,
  elapsed: 0
};

const orbitRadii = [0.16, 0.28, 0.4, 0.52];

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
  scene.elapsed += deltaTime;
}

function drawOrbit(centerX, centerY, radius, rotation) {
  context.save();
  context.translate(centerX, centerY);
  context.rotate(rotation);
  context.beginPath();
  context.ellipse(0, 0, radius, radius * 0.38, 0, 0, Math.PI * 2);
  context.strokeStyle = "rgba(204, 198, 180, 0.19)";
  context.lineWidth = 1;
  context.stroke();
  context.restore();
}

function drawStar(x, y, radius, alpha) {
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fillStyle = `rgba(239, 222, 187, ${alpha})`;
  context.fill();
}

function render() {
  const { width, height, elapsed } = scene;
  if (!width || !height) return;

  context.clearRect(0, 0, width, height);

  const centerX = width / 2;
  const centerY = height / 2;
  const orbitScale = Math.min(width * 0.43, height * 1.08);

  for (let index = 0; index < 38; index += 1) {
    const x = ((index * 97 + 31) % 997) / 997 * width;
    const y = ((index * 193 + 17) % 991) / 991 * height;
    drawStar(x, y, index % 7 === 0 ? 1.5 : 0.8, 0.2 + (index % 4) * 0.1);
  }

  orbitRadii.forEach((scale, index) => {
    const rotation = (index % 2 === 0 ? 1 : -1) * elapsed * 0.025 + index * 0.3;
    drawOrbit(centerX, centerY, orbitScale * scale, rotation);
  });

  const glow = context.createRadialGradient(centerX, centerY, 2, centerX, centerY, 35);
  glow.addColorStop(0, "rgba(255, 224, 164, 0.95)");
  glow.addColorStop(0.25, "rgba(230, 177, 105, 0.38)");
  glow.addColorStop(1, "rgba(230, 177, 105, 0)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(centerX, centerY, 35, 0, Math.PI * 2);
  context.fill();
  drawStar(centerX, centerY, 4, 1);
}

function gameLoop(timestamp) {
  const deltaTime = Math.min((timestamp - (gameLoop.lastTimestamp || timestamp)) / 1000, 0.05);
  gameLoop.lastTimestamp = timestamp;

  update(deltaTime);
  render();
  window.requestAnimationFrame(gameLoop);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
window.requestAnimationFrame(gameLoop);
