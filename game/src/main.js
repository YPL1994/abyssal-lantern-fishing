// ABYSSAL LANTERN bootstrap: canvas, keyboard/mouse input, frame loop.
// Shot mode (?shot=...) renders one frozen deterministic frame and stops,
// so screenshots are byte-stable for a given seed.

import { SoundBank } from './audio.js';
import { Game } from './game.js';
import { drawScene } from './render.js';
import { seedFromUrl, shotFromUrl } from './random.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

const sound = new SoundBank();
const game = new Game(seedFromUrl(), sound, (msg) => { statusEl.textContent = msg; });

const shot = shotFromUrl();
if (shot) {
  statusEl.style.display = 'none';   // canvas fills the 1280x720 frame exactly
  game.applyShot(shot);
  drawScene(ctx, game);
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.update(dt);
    drawScene(ctx, game);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('mousemove', (event) => {
  game.setAimFromX(canvasPos(event).x);
});

canvas.addEventListener('mousedown', (event) => {
  canvas.focus();
  sound.ensure();
  const pos = canvasPos(event);
  const baitHit = (game.baitRects || []).find(
    (r) => pos.x >= r.x && pos.x <= r.x + r.w && pos.y >= r.y && pos.y <= r.y + r.h,
  );
  if (baitHit && game.phase === 'aim') {
    game.selectBait(baitHit.id);
    return;
  }
  const shopHit = game.shopRects.find(
    (r) => pos.x >= r.x && pos.x <= r.x + r.w && pos.y >= r.y && pos.y <= r.y + r.h,
  );
  if (shopHit && game.phase === 'aim') {
    game.buy(shopHit.id);
    return;
  }
  game.setAimFromX(pos.x);
  game.press();
});

window.addEventListener('mouseup', () => game.release());

const held = new Set();
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if ([' ', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(key)) event.preventDefault();
  if (event.repeat) return;
  sound.ensure();
  if (key === ' ') game.press();
  else if (key === 'arrowleft' || key === 'a') game.nudgeAim(-0.07);
  else if (key === 'arrowright' || key === 'd') game.nudgeAim(0.07);
  else if (key === 'q') game.selectBait('glow');
  else if (key === 'w') game.selectBait('blood');
  else if (key === 'e') game.selectBait('silver');
  else if (key === '1') game.buy('line');
  else if (key === '2') game.buy('reel');
  else if (key === '3') game.buy('lantern');
  else if (key === '4') game.buy('bait');
  else if (key === '5') game.buy('battery');
  else if (key === '6') game.buy('sonar');
  else if (key === 'p') game.togglePause();
  else if (key === 'h') game.toggleHelp();
  else if (key === 'm') game.toggleMute();
  else if (key === 'r') { game.reset(); }
  held.add(key);
});

window.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  held.delete(key);
  if (key === ' ') game.release();
});

canvas.focus();
