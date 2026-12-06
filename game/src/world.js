// world.js — seeded generation of the Ember Reach: the star chart the player
// explores. One seed always builds the same reach, so a route a player plans
// is the route they fly. Everything here is data; drawing lives in render.js
// and the rules that spend this data live in game.js.

// A small deterministic random source (mulberry32): same seed, same stars.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const WORLD = { width: 4600, height: 3200 };

// The nine surveyed worlds of the Ember Reach. Names, palettes and tempers
// are this game's own. `kind` drives both the drawing and what a survey
// finds there; `data` is the science a full survey pays out.
export const PLANET_DEFS = [
  { name: 'Velora', kind: 'ocean', radius: 64, hue: 199, data: 14, trait: 'tidal-orchards' },
  { name: 'Threnos', kind: 'desert', radius: 52, hue: 32, data: 11, trait: 'glass-dunes' },
  { name: 'Ondine-2', kind: 'ocean', radius: 46, hue: 174, data: 12, trait: 'singing-reefs' },
  { name: 'Brumal', kind: 'ice', radius: 58, hue: 210, data: 13, trait: 'frozen-aurora' },
  { name: 'Pyralis', kind: 'lava', radius: 50, hue: 14, data: 16, trait: 'ember-caldera' },
  { name: 'Tessarine', kind: 'rings', radius: 56, hue: 262, data: 15, trait: 'mirror-rings' },
  { name: 'Solenne', kind: 'garden', radius: 60, hue: 128, data: 14, trait: 'lantern-forests' },
  { name: 'Ikaria Minor', kind: 'rock', radius: 42, hue: 84, data: 10, trait: 'hollow-mountains' },
  { name: 'Nymphae', kind: 'gas', radius: 72, hue: 318, data: 12, trait: 'siphon-storms' },
];

// Hand-placed chart positions keep the opening view readable and the far
// worlds worth the fuel: near worlds are cheap lessons, far ones pay more.
const PLANET_SPOTS = [
  { x: 760, y: 620 },
  { x: 1420, y: 420 },
  { x: 1150, y: 1330 },
  { x: 2050, y: 760 },
  { x: 2620, y: 430 },
  { x: 2980, y: 1180 },
  { x: 1880, y: 1980 },
  { x: 3380, y: 2050 },
  { x: 3920, y: 900 },
];

// Build one reach: planets, the home station, asteroid shoals, drifting
// anomalies (the relics the survey is really hunting) and the starfield.
export function buildWorld(seed) {
  const rng = makeRng(seed);
  const planets = PLANET_DEFS.map((def, i) => ({
    ...def,
    id: i,
    x: PLANET_SPOTS[i].x,
    y: PLANET_SPOTS[i].y,
    surveyed: false,
    scanned: false,
    wobble: rng() * Math.PI * 2,
  }));

  const station = { name: 'Cartographers’ Berth', x: 430, y: 430, radius: 34 };

  // Asteroid shoals: pretty to cross, costly to hit. Circles the ship must
  // thread or go around on the long legs.
  const shoals = [];
  const shoalSpots = [
    { x: 1680, y: 980, r: 210 },
    { x: 2380, y: 1520, r: 240 },
    { x: 3150, y: 620, r: 180 },
    { x: 1250, y: 2150, r: 200 },
  ];
  for (const spot of shoalSpots) {
    const rocks = [];
    const count = 26 + Math.floor(rng() * 10);
    for (let i = 0; i < count; i++) {
      const ang = rng() * Math.PI * 2;
      const dist = Math.sqrt(rng()) * spot.r;
      rocks.push({
        x: spot.x + Math.cos(ang) * dist,
        y: spot.y + Math.sin(ang) * dist * 0.72,
        r: 5 + rng() * 13,
        spin: rng() * Math.PI * 2,
      });
    }
    shoals.push({ ...spot, rocks });
  }

  // Three relics hide off the charted lanes. A scan pulse near one answers;
  // each relic, once recovered, changes how the rest of the survey plays.
  const anomalies = [
    { id: 0, name: 'The Listening Stone', x: 3520, y: 2620, found: false, gift: 'lens' },
    { id: 1, name: 'A Choir of Buoys', x: 620, y: 2680, found: false, gift: 'charts' },
    { id: 2, name: 'The Patient Comet', x: 4180, y: 1780, found: false, gift: 'sails' },
  ];

  // Two layers of stars for parallax, plus three soft nebula clouds.
  const starsFar = [];
  const starsNear = [];
  for (let i = 0; i < 1500; i++) starsFar.push({ x: rng() * WORLD.width, y: rng() * WORLD.height, r: rng() * 1.1 + 0.3, tw: rng() * 6.28 });
  for (let i = 0; i < 620; i++) starsNear.push({ x: rng() * WORLD.width, y: rng() * WORLD.height, r: rng() * 1.7 + 0.8, tw: rng() * 6.28 });
  const nebulae = [
    { x: 1500, y: 900, r: 720, hue: 258 },
    { x: 3300, y: 1500, r: 820, hue: 196 },
    { x: 900, y: 2300, r: 640, hue: 322 },
  ];

  return { planets, station, shoals, anomalies, starsFar, starsNear, nebulae, seed };
}
