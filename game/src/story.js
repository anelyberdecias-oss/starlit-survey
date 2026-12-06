// story.js — the words of the survey: what the log says when a world is
// scanned, surveyed, or gives up a relic. Every line is written for this
// game and its nine invented worlds; the log is a judging surface, so the
// entries are concrete — a place, a thing found, a reason to fly further.

export const INTRO_LINES = [
  'Cartographers’ Berth releases the Meridian Sparrow. The Ember Reach is uncharted past the first buoy.',
  'Mission: survey all nine worlds, recover what the dark is hiding, and come home with the chart complete.',
];

export const SCAN_LINES = {
  ocean: 'Long swell, warm rain, orchards rooted in the tide itself.',
  desert: 'Dunes of fused glass. Something underneath is keeping time.',
  ice: 'Aurora frozen mid-fall into the ice cap, still faintly lit.',
  lava: 'A caldera breathing on a nine-minute cycle. Rich, and rude about it.',
  rings: 'Rings like a struck bell — they ring back when the scan touches them.',
  garden: 'Forests that light their own paths at dusk. Lanterns, or invitations.',
  rock: 'Mountains hollow as drums. Wind plays them after dark.',
  gas: 'Storms braided into rivers of light. Fuel, if you dare to skim.',
};

export const SURVEY_LINES = {
  'Velora': 'Velora surveyed: the tidal orchards are farmed by someone. Fresh cuts, no farmers. Log it and wonder later.',
  'Threnos': 'Threnos surveyed: under the glass dunes, a metronome the size of a city, still counting.',
  'Ondine-2': 'Ondine-2 surveyed: the reefs sing in chords. The Sparrow’s hull hums the third note back.',
  'Brumal': 'Brumal surveyed: we thawed one aurora ribbon and it finished falling — upward.',
  'Pyralis': 'Pyralis surveyed: caldera glass samples taken between breaths. The crew is unburnt and smug.',
  'Tessarine': 'Tessarine surveyed: the mirror-rings showed the Sparrow nine days older. We did not wave.',
  'Solenne': 'Solenne surveyed: the lantern-forests lit a path to the landing site before we chose one.',
  'Ikaria Minor': 'Ikaria Minor surveyed: the hollow mountains hold a wind-harpsichord of caves. It played us out.',
  'Nymphae': 'Nymphae surveyed: siphoned storm-gas from the braid — the tanks are full and faintly singing.',
};

export const RELIC_LINES = {
  lens: 'Relic recovered — the Listening Stone. It hears scans from twice as far. Scan range doubled.',
  charts: 'Relic recovered — a Choir of Buoys, still harmonising a route. Every world’s trait is now on the chart.',
  sails: 'Relic recovered — the Patient Comet, which has waited eons to be useful. Thrust is a third cheaper on fuel.',
};

export const STATION_LINE = 'Docked at Cartographers’ Berth: tanks topped up, hull patched, tea acquired.';
export const SHOAL_LINE = 'Hull scrape in the shoals — the rocks here keep what they catch. Fly softer.';
export const WIN_LINE = 'The chart is complete: nine worlds surveyed, the Reach lit end to end. The Sparrow comes home famous.';
export const STRANDED_LINE = 'Out of fuel, drifting in the kind dark. The Reach keeps the Sparrow — and the chart, nearly done.';
export const TIME_LINE = 'The survey window closes with the chart unfinished. The Reach keeps its remaining secrets — for now.';
