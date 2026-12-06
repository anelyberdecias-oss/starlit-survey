// ship.js — the Meridian Sparrow: thrust-and-drift flight. The ship keeps
// its velocity when the engine cuts, so a good pilot burns once and coasts;
// a careless one pays for every correction in fuel. That single rule is
// what makes a route a decision.

export const SHIP = {
  thrustAccel: 175, // px per second^2 while the engine burns
  turnRate: 3.1, // radians per second
  drag: 0.12, // gentle space drag so a drifting ship eventually rests
  maxSpeed: 340,
  radius: 13,
};

export function createShip(x, y) {
  return {
    x, y,
    vx: 0, vy: 0,
    angle: -Math.PI / 2,
    thrusting: false,
    fuelUsed: 0,
  };
}

// Advance the ship one step. `input` is {turn: -1|0|1, thrust: bool,
// brake: bool}; `fuel` is the game's resource object, spent here so the
// cost of flying can never drift out of sync with the flying itself.
export function stepShip(ship, input, dt, fuel, fuelCost) {
  if (input.turn !== 0) ship.angle += input.turn * SHIP.turnRate * dt;

  ship.thrusting = false;
  if (input.thrust && fuel.amount > 0) {
    const burn = Math.min(fuel.amount, fuelCost * dt);
    const scale = fuelCost > 0 ? burn / (fuelCost * dt) : 0;
    ship.vx += Math.cos(ship.angle) * SHIP.thrustAccel * scale * dt;
    ship.vy += Math.sin(ship.angle) * SHIP.thrustAccel * scale * dt;
    fuel.amount -= burn;
    ship.fuelUsed += burn;
    ship.thrusting = burn > 0;
  }

  if (input.brake) {
    const damp = Math.max(0, 1 - 2.6 * dt);
    ship.vx *= damp;
    ship.vy *= damp;
  }

  const dragScale = Math.max(0, 1 - SHIP.drag * dt);
  ship.vx *= dragScale;
  ship.vy *= dragScale;

  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }

  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  return ship;
}

export function shipSpeed(ship) {
  return Math.hypot(ship.vx, ship.vy);
}
