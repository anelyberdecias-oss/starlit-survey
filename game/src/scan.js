// scan.js — the survey pulse. A scan is the game's verb of curiosity: it
// costs a little fuel, reaches a fixed ring around the ship, and answers —
// worlds inside it are scanned (their traits named), and a relic inside it
// stops hiding. The Listening Stone relic doubles the ring.

export const SCAN = {
  baseRange: 330,
  cost: 1.6, // fuel per pulse
  surveyRange: 118, // drift this close to a scanned world and press on in
  cooldown: 0.9, // seconds between pulses
};

export function scanRange(state) {
  return SCAN.baseRange * (state.relics.lens ? 2 : 1);
}

// Fire one pulse. Returns a report the game turns into log lines and score:
// which worlds were newly scanned, and which relic (if any) answered.
export function fireScan(state) {
  const report = { scanned: [], relic: null, range: scanRange(state) };
  if (state.scanCooldown > 0 || state.fuel.amount < SCAN.cost) return report;
  state.fuel.amount -= SCAN.cost;
  state.scanCooldown = SCAN.cooldown;
  state.scanPulse = { x: state.ship.x, y: state.ship.y, t: 0, range: report.range };

  for (const planet of state.world.planets) {
    const d = Math.hypot(planet.x - state.ship.x, planet.y - state.ship.y);
    if (d <= report.range + planet.radius && !planet.scanned && !planet.surveyed) {
      planet.scanned = true;
      report.scanned.push(planet);
    }
  }
  for (const anomaly of state.world.anomalies) {
    if (anomaly.found) continue;
    const d = Math.hypot(anomaly.x - state.ship.x, anomaly.y - state.ship.y);
    if (d <= report.range) report.relic = anomaly;
  }
  return report;
}

// The world a survey action would land on right now: a scanned world whose
// edge the ship is resting against, or null when there is nothing to survey.
export function surveyTarget(state) {
  for (const planet of state.world.planets) {
    if (planet.surveyed || !planet.scanned) continue;
    const d = Math.hypot(planet.x - state.ship.x, planet.y - state.ship.y);
    if (d <= planet.radius + SCAN.surveyRange * 0.42) return planet;
  }
  return null;
}

export function nearStation(state) {
  const s = state.world.station;
  return Math.hypot(s.x - state.ship.x, s.y - state.ship.y) <= s.radius + 66;
}
