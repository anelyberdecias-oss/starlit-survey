// main.js — the shell around the mission: it owns the canvas, the keys,
// the title and ending veils, the full-chart view (M), and the loop that
// ties flying (game.js) to drawing (render.js) and instruments (hud.js).
// It also stages the ?shot= scenes the maker's screenshots are taken from:
// each is the real game, set into a real mid-flight moment, never a mock-up.

import { createGame, updateGame, doScan, doSurvey, promptFor, score, MISSION } from './game.js';
import { drawWorld } from './render.js';
import { createHud, logLine, refreshHud, drawMinimap } from './hud.js';
import { ensureAudio, soundScan, soundDiscovery, soundDock, soundScrape } from './audio.js';
import * as story from './story.js';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const hud = createHud(document.querySelector('#hud'));
const veil = document.querySelector('#veil');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 20261204) || 20261204;
const state = createGame(seed);

function emit(event) {
  if (event.type === 'log') logLine(hud, event.text, event.kind);
  if (event.type === 'sound') {
    if (event.name === 'scan') soundScan();
    if (event.name === 'discovery') soundDiscovery();
    if (event.name === 'dock') soundDock();
    if (event.name === 'scrape') soundScrape();
  }
  if (event.type === 'end') showEnd(event.phase);
}

for (const line of story.INTRO_LINES) logLine(hud, line);

// ---- input -------------------------------------------------------------
addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
  ensureAudio();
  if (key === 'enter') {
    if (state.phase !== 'flying') startRun();
    return;
  }
  state.keys.add(key === ' ' ? 'space' : key);
  if (key === ' ' && state.phase === 'flying') doScan(state, emit);
  if (key === 'e' && state.phase === 'flying') doSurvey(state, emit);
  if (key === 'm') chartOpen = !chartOpen;
});
addEventListener('keyup', (e) => {
  const key = e.key.toLowerCase();
  state.keys.delete(key === ' ' ? 'space' : key);
});
canvas.addEventListener('pointerdown', () => {
  ensureAudio();
  if (state.phase !== 'flying') startRun();
});
veil.addEventListener('pointerdown', () => {
  ensureAudio();
  if (state.phase !== 'flying') startRun();
});

let chartOpen = false;

function startRun() {
  const fresh = createGame(seed);
  Object.assign(state, fresh);
  for (const line of story.INTRO_LINES) logLine(hud, line);
  veil.classList.add('hidden');
  state.phase = 'flying';
}

function showEnd(phase) {
  const done = state.world.planets.filter((p) => p.surveyed).length;
  const title = phase === 'won' ? 'THE CHART IS COMPLETE' : phase === 'stranded' ? 'ADRIFT IN THE REACH' : 'THE WINDOW CLOSES';
  veil.innerHTML = `
    <div class="veil-card">
      <h1>${title}</h1>
      <p class="veil-sub">${phase === 'won' ? 'Nine worlds surveyed. The Ember Reach is lit end to end.' : 'The Sparrow’s chart, as far as it got:'}</p>
      <div class="veil-stats">
        <div><b>${state.data}</b><span>data</span></div>
        <div><b>${done} / 9</b><span>worlds</span></div>
        <div><b>${Object.values(state.relics).filter(Boolean).length} / 3</b><span>relics</span></div>
        <div><b>${score(state)}</b><span>score</span></div>
      </div>
      <p class="veil-again">Press Enter to fly the Reach again</p>
    </div>`;
  veil.classList.remove('hidden');
}

// ---- screenshot staging --------------------------------------------------
// ?shot=cover|chart|discovery|finale puts the live game into the moment the
// maker's screenshots show. The state is played into shape with the game's
// own rules (surveys done through doSurvey's bookkeeping, by hand here so
// the scene is exact), then rendered by the same loop as real play.
function stageShot(name) {
  state.phase = 'flying';
  veil.classList.add('hidden');
  const P = state.world.planets;
  const markSurveyed = (planet, withLog) => {
    planet.scanned = true;
    planet.surveyed = true;
    state.data += planet.data;
    if (withLog) logLine(hud, story.SURVEY_LINES[planet.name], 'good');
  };
  if (name === 'cover') {
    markSurveyed(P[0], true);
    logLine(hud, `${P[1].name} scanned — ${story.SCAN_LINES[P[1].kind]}`, 'scan');
    P[1].scanned = true;
    state.ship.x = P[1].x - 300;
    state.ship.y = P[1].y + 170;
    state.ship.angle = -0.5;
    state.ship.vx = 66;
    state.ship.vy = -30;
    state.ship.thrusting = true;
    state.fuel.amount = 78;
    state.scanPulse = { x: state.ship.x, y: state.ship.y, t: 0.52, range: 330 };
    state.camera.x = state.ship.x + 170;
    state.camera.y = state.ship.y;
  }
  if (name === 'chart') {
    markSurveyed(P[0], false);
    markSurveyed(P[2], false);
    P[1].scanned = true;
    P[3].scanned = true;
    state.fuel.amount = 64;
    chartOpen = true;
  }
  if (name === 'discovery') {
    markSurveyed(P[0], true);
    markSurveyed(P[1], true);
    const relic = state.world.anomalies[2];
    state.ship.x = relic.x - 210;
    state.ship.y = relic.y + 120;
    state.ship.angle = 0.6;
    state.ship.thrusting = true;
    relic.hinted = true;
    state.fuel.amount = 47;
    state.scanPulse = { x: state.ship.x, y: state.ship.y, t: 0.5, range: 330 };
    state.camera.x = state.ship.x + 120;
    state.camera.y = state.ship.y - 40;
    logLine(hud, 'Scan answer, faint and old — something near the Patient Comet is listening back.', 'relic');
  }
  if (name === 'finale') {
    for (const p of P) markSurveyed(p, false);
    state.data = MISSION.dataGoal + 27;
    state.relics = { lens: true, charts: true, sails: true };
    state.fuel.amount = 38;
    state.phase = 'won';
    logLine(hud, story.WIN_LINE, 'relic');
    showEnd('won');
    state.camera.x = P[5].x;
    state.camera.y = P[5].y;
    state.ship.x = P[5].x - 190;
    state.ship.y = P[5].y + 130;
    state.ship.angle = -0.9;
  }
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else showTitle();

function showTitle() {
  veil.innerHTML = `
    <div class="veil-card">
      <p class="veil-kicker">a survey of the Ember Reach</p>
      <h1>STARLIT SURVEY</h1>
      <p class="veil-sub">Nine uncharted worlds. One small ship, the Meridian Sparrow.<br>
      Burn fuel wisely, scan the dark, and bring the chart home complete.</p>
      <div class="veil-stats">
        <div><b>9</b><span>worlds</span></div>
        <div><b>3</b><span>relics</span></div>
        <div><b>100</b><span>fuel</span></div>
        <div><b>6:00</b><span>window</span></div>
      </div>
      <p class="veil-again">Press Enter to launch — W thrust · A/D steer · Space scan · E survey · M chart</p>
    </div>`;
  veil.classList.remove('hidden');
}

// ---- the loop --------------------------------------------------------------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const time = now / 1000;

  if (!shot) updateGame(state, dt, emit);
  else if (state.scanPulse) state.scanPulse.t = Math.min(0.8, state.scanPulse.t + dt * 0.12);

  drawWorld(ctx, state, { width: canvas.width, height: canvas.height }, time);
  if (chartOpen) drawChart();
  refreshHud(hud, state, promptFor(state));
  drawMinimap(hud, state);
  requestAnimationFrame(frame);
}

// The full chart (M): the whole Reach at once, surveyed and scanned worlds
// named, unknown ones honest question marks — the route-planning view.
function drawChart() {
  const w = canvas.width;
  const h = canvas.height;
  ctx.save();
  ctx.fillStyle = 'rgba(5,8,20,0.94)';
  ctx.fillRect(0, 0, w, h);
  const sx = (w - 160) / 4600;
  const sy = (h - 160) / 3200;
  const ox = 80;
  const oy = 80;
  ctx.strokeStyle = 'rgba(139,233,255,0.25)';
  ctx.strokeRect(ox, oy, 4600 * sx, 3200 * sy);
  ctx.font = '600 20px Georgia, serif';
  ctx.fillStyle = '#dfe8ff';
  ctx.textAlign = 'center';
  ctx.fillText('THE EMBER REACH — SURVEY CHART', w / 2, 48);
  for (const p of state.world.planets) {
    const x = ox + p.x * sx;
    const y = oy + p.y * sy;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(5, p.radius * sx), 0, Math.PI * 2);
    ctx.fillStyle = `hsl(${p.hue}, 62%, ${p.surveyed ? 62 : 42}%)`;
    ctx.fill();
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = p.surveyed ? '#9fe8b1' : p.scanned ? '#ffe9a8' : 'rgba(214,226,255,0.75)';
    ctx.fillText(p.surveyed ? `${p.name} ✓` : p.scanned ? p.name : `${p.name} · ?`, x, y - Math.max(9, p.radius * sx) - 5);
  }
  const st = state.world.station;
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(ox + st.x * sx - 4, oy + st.y * sy - 4, 8, 8);
  ctx.font = '12px Georgia, serif';
  ctx.fillText('Cartographers’ Berth', ox + st.x * sx, oy + st.y * sy - 10);
  ctx.beginPath();
  ctx.arc(ox + state.ship.x * sx, oy + state.ship.y * sy, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}

requestAnimationFrame(frame);
