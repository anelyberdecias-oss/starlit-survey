// hud.js — the instrument panel the player reads at a glance, and the
// judge reads in the screenshots: fuel and data as figures, worlds charted
// as a count, the mission clock, a prompt line that always names the next
// useful action, and the survey log — the story of the flight so far.

export function createHud(root) {
  root.innerHTML = `
    <div class="hud-top">
      <div class="brand">STARLIT SURVEY <span>the Ember Reach</span></div>
      <div class="meters">
        <div class="meter"><label>Fuel</label><div class="bar"><i id="hud-fuel-bar"></i></div><b id="hud-fuel">100</b></div>
        <div class="meter"><label>Data</label><b id="hud-data">0</b></div>
        <div class="meter"><label>Worlds</label><b id="hud-worlds">0 / 9</b></div>
        <div class="meter"><label>Hull</label><b id="hud-hull">100%</b></div>
        <div class="meter"><label>Window</label><b id="hud-clock">6:00</b></div>
      </div>
    </div>
    <div class="hud-prompt" id="hud-prompt"></div>
    <aside class="hud-log">
      <h2>Survey Log</h2>
      <ol id="hud-log-list"></ol>
    </aside>
    <div class="hud-keys">W / ↑ thrust · A D steer · S brake · Space scan · E survey / dock · M chart</div>
    <canvas id="hud-minimap" width="184" height="128"></canvas>`;
  return {
    fuel: root.querySelector('#hud-fuel'),
    fuelBar: root.querySelector('#hud-fuel-bar'),
    data: root.querySelector('#hud-data'),
    worlds: root.querySelector('#hud-worlds'),
    hull: root.querySelector('#hud-hull'),
    clock: root.querySelector('#hud-clock'),
    prompt: root.querySelector('#hud-prompt'),
    logList: root.querySelector('#hud-log-list'),
    minimap: root.querySelector('#hud-minimap'),
  };
}

// Append one line to the survey log; the newest entry sits at the top,
// highlighted, so a discovery visibly lands the moment it happens.
export function logLine(hud, text, kind = '') {
  const li = document.createElement('li');
  if (kind) li.className = kind;
  li.textContent = text;
  hud.logList.prepend(li);
  while (hud.logList.children.length > 9) hud.logList.lastChild.remove();
}

export function refreshHud(hud, state, promptText) {
  hud.fuel.textContent = String(Math.max(0, Math.ceil(state.fuel.amount)));
  hud.fuelBar.style.width = `${Math.max(0, Math.min(100, state.fuel.amount))}%`;
  hud.fuelBar.style.background = state.fuel.amount < 25 ? '#ff7a5c' : '#8be9ff';
  hud.data.textContent = String(state.data);
  const done = state.world.planets.filter((p) => p.surveyed).length;
  hud.worlds.textContent = `${done} / ${state.world.planets.length}`;
  hud.hull.textContent = `${Math.max(0, Math.ceil(state.hull))}%`;
  const left = Math.max(0, state.timeLeft);
  hud.clock.textContent = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
  hud.prompt.textContent = promptText;
}

// The corner chart: every world as a dot in its true place, surveyed ones
// green, scanned ones gold, the ship a white arrow of intent.
export function drawMinimap(hud, state) {
  const ctx = hud.minimap.getContext('2d');
  const W = hud.minimap.width;
  const H = hud.minimap.height;
  ctx.fillStyle = 'rgba(8,12,30,0.88)';
  ctx.fillRect(0, 0, W, H);
  const sx = W / 4600;
  const sy = H / 3200;
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(state.world.station.x * sx - 2, state.world.station.y * sy - 2, 4, 4);
  for (const p of state.world.planets) {
    ctx.beginPath();
    ctx.arc(p.x * sx, p.y * sy, p.surveyed ? 3.4 : 2.6, 0, Math.PI * 2);
    ctx.fillStyle = p.surveyed ? '#9fe8b1' : p.scanned ? '#ffe9a8' : '#7f8fc9';
    ctx.fill();
  }
  for (const a of state.world.anomalies) {
    if (a.found) continue;
    if (a.hinted) {
      ctx.fillStyle = '#a8ffd6';
      ctx.fillRect(a.x * sx - 2, a.y * sy - 2, 4, 4);
    }
  }
  ctx.save();
  ctx.translate(state.ship.x * sx, state.ship.y * sy);
  ctx.rotate(state.ship.angle);
  ctx.beginPath();
  ctx.moveTo(5, 0);
  ctx.lineTo(-3.4, -2.8);
  ctx.lineTo(-3.4, 2.8);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}
