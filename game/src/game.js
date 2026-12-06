// game.js — the rules of the survey: what things cost, what they pay, and
// when the flight is won or lost. Rendering and flying live elsewhere;
// this file is the mission itself, kept small enough to argue with.
//
// The shape of a run: fuel is both your engine and your clock's teeth.
// Every world surveyed pays data; gas worlds and the Berth refill the
// tank; relics bend the rules (wider scans, cheaper thrust, a full chart).
// Survey all nine worlds before the window closes to win outright —
// or limp home scored on whatever the chart holds.

import { buildWorld, WORLD } from './world.js';
import { createShip, stepShip, shipSpeed } from './ship.js';
import { fireScan, surveyTarget, nearStation, SCAN } from './scan.js';
import * as story from './story.js';

export const MISSION = {
  startFuel: 100,
  fuelMax: 100,
  thrustCost: 3.4, // fuel per second of burn (before the comet's gift)
  timeLimit: 360, // the survey window, in seconds
  dataGoal: 117, // the nine worlds' full yield
  scrapeDamage: 9,
};

export function createGame(seed = 20261204) {
  const world = buildWorld(seed);
  const ship = createShip(world.station.x + 120, world.station.y + 90);
  return {
    world,
    ship,
    camera: { x: ship.x, y: ship.y },
    fuel: { amount: MISSION.startFuel },
    data: 0,
    hull: 100,
    timeLeft: MISSION.timeLimit,
    elapsed: 0,
    scanCooldown: 0,
    scanPulse: null,
    relics: { lens: false, charts: false, sails: false },
    phase: 'title', // title -> flying -> won | stranded | timeup
    log: [],
    scrapeCooldown: 0,
    keys: new Set(),
  };
}

export function thrustCost(state) {
  return MISSION.thrustCost * (state.relics.sails ? 2 / 3 : 1);
}

// One frame of the mission. `emit` carries log lines and sounds out to the
// shell (main.js), so the rules never touch the DOM directly.
export function updateGame(state, dt, emit) {
  if (state.phase !== 'flying') return;
  state.elapsed += dt;
  state.timeLeft -= dt;
  state.scanCooldown = Math.max(0, state.scanCooldown - dt);
  state.scrapeCooldown = Math.max(0, state.scrapeCooldown - dt);
  if (state.scanPulse) {
    state.scanPulse.t += dt;
    if (state.scanPulse.t > 0.85) state.scanPulse = null;
  }

  const input = {
    turn: (state.keys.has('a') || state.keys.has('arrowleft') ? -1 : 0) + (state.keys.has('d') || state.keys.has('arrowright') ? 1 : 0),
    thrust: state.keys.has('w') || state.keys.has('arrowup'),
    brake: state.keys.has('s') || state.keys.has('arrowdown'),
  };
  stepShip(state.ship, input, dt, state.fuel, thrustCost(state));
  keepInReach(state.ship);
  checkShoals(state, emit);

  // The camera leans toward where the ship is heading, so speed is felt.
  const lead = 0.32;
  const tx = state.ship.x + state.ship.vx * lead;
  const ty = state.ship.y + state.ship.vy * lead;
  state.camera.x += (tx - state.camera.x) * Math.min(1, dt * 4.5);
  state.camera.y += (ty - state.camera.y) * Math.min(1, dt * 4.5);

  // Relics glimmer once the ship is near enough to wonder at them.
  for (const anomaly of state.world.anomalies) {
    if (!anomaly.found && !anomaly.hinted) {
      const d = Math.hypot(anomaly.x - state.ship.x, anomaly.y - state.ship.y);
      if (d < 560) anomaly.hinted = true;
    }
  }

  if (state.timeLeft <= 0) endRun(state, 'timeup', emit);
  else if (state.fuel.amount <= 0 && shipSpeed(state.ship) < 4) endRun(state, 'stranded', emit);
}

function keepInReach(ship) {
  ship.x = Math.max(30, Math.min(WORLD.width - 30, ship.x));
  ship.y = Math.max(30, Math.min(WORLD.height - 30, ship.y));
}

function checkShoals(state, emit) {
  if (state.scrapeCooldown > 0) return;
  for (const shoal of state.world.shoals) {
    for (const rock of shoal.rocks) {
      const d = Math.hypot(rock.x - state.ship.x, rock.y - state.ship.y);
      if (d < rock.r + 11 && shipSpeed(state.ship) > 40) {
        state.hull -= MISSION.scrapeDamage;
        state.scrapeCooldown = 1.4;
        // Bounce off, slower and wiser.
        state.ship.vx *= -0.35;
        state.ship.vy *= -0.35;
        emit({ type: 'log', text: story.SHOAL_LINE, kind: 'bad' });
        emit({ type: 'sound', name: 'scrape' });
        if (state.hull <= 0) endRun(state, 'stranded', emit);
        return;
      }
    }
  }
}

// The scan key: pulse out, learn what answers, pocket any relic.
export function doScan(state, emit) {
  const report = fireScan(state);
  if (report.scanned.length === 0 && !report.relic) return;
  emit({ type: 'sound', name: 'scan' });
  for (const planet of report.scanned) {
    emit({ type: 'log', text: `${planet.name} scanned — ${story.SCAN_LINES[planet.kind]}`, kind: 'scan' });
  }
  if (report.relic) collectRelic(state, report.relic, emit);
}

function collectRelic(state, anomaly, emit) {
  anomaly.found = true;
  state.relics[anomaly.gift] = true;
  state.data += 9;
  if (anomaly.gift === 'charts') {
    for (const planet of state.world.planets) planet.scanned = planet.scanned || !planet.surveyed;
  }
  emit({ type: 'log', text: story.RELIC_LINES[anomaly.gift], kind: 'relic' });
  emit({ type: 'sound', name: 'discovery' });
}

// The survey/dock key: land on a scanned world, or take on fuel at home.
export function doSurvey(state, emit) {
  if (nearStation(state) && state.fuel.amount < MISSION.fuelMax - 1) {
    state.fuel.amount = MISSION.fuelMax;
    state.hull = Math.min(100, state.hull + 25);
    emit({ type: 'log', text: story.STATION_LINE, kind: 'good' });
    emit({ type: 'sound', name: 'dock' });
    return;
  }
  const planet = surveyTarget(state);
  if (!planet) return;
  planet.surveyed = true;
  state.data += planet.data;
  if (planet.kind === 'gas') state.fuel.amount = Math.min(MISSION.fuelMax, state.fuel.amount + 30);
  if (planet.kind === 'ocean') state.fuel.amount = Math.min(MISSION.fuelMax, state.fuel.amount + 8);
  emit({ type: 'log', text: story.SURVEY_LINES[planet.name], kind: 'good' });
  emit({ type: 'sound', name: 'discovery' });
  if (state.world.planets.every((p) => p.surveyed)) endRun(state, 'won', emit);
}

// What the prompt line should tell the pilot right now: always the next
// useful action, never a riddle.
export function promptFor(state) {
  if (state.phase === 'title') return 'Press Enter to launch the survey — or click the chart.';
  if (state.phase !== 'flying') return 'Press Enter to fly the Reach again.';
  const target = surveyTarget(state);
  if (target) return `E — survey ${target.name} (+${target.data} data)`;
  if (nearStation(state)) return 'E — dock at the Berth: refuel and patch the hull';
  const nearest = nearestUnsurveyed(state);
  if (nearest) {
    const d = Math.round(Math.hypot(nearest.x - state.ship.x, nearest.y - state.ship.y));
    return nearest.scanned
      ? `Fly to ${nearest.name} — ${d} km, surveyed worlds pay data`
      : `Space — scan the dark (nearest unknown world ${d} km)`;
  }
  return 'Return to the Berth and come home famous.';
}

function nearestUnsurveyed(state) {
  let best = null;
  let bestD = Infinity;
  for (const p of state.world.planets) {
    if (p.surveyed) continue;
    const d = Math.hypot(p.x - state.ship.x, p.y - state.ship.y);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}

export function score(state) {
  const worlds = state.world.planets.filter((p) => p.surveyed).length;
  const relics = Object.values(state.relics).filter(Boolean).length;
  return state.data * 10 + worlds * 60 + relics * 90 + Math.round(state.fuel.amount) * 2;
}

function endRun(state, phase, emit) {
  if (state.phase !== 'flying') return;
  state.phase = phase;
  const line = phase === 'won' ? story.WIN_LINE : phase === 'stranded' ? story.STRANDED_LINE : story.TIME_LINE;
  emit({ type: 'log', text: line, kind: phase === 'won' ? 'relic' : 'bad' });
  emit({ type: 'end', phase });
}
