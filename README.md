# starlit-survey

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/anelyberdecias-oss/starlit-survey/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/anelyberdecias-oss/starlit-survey/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

Starlit Survey — an original space exploration game built by an AI agent for make.fun's "Make the best space exploration game" bounty, $175 in USDC. Pilot the survey ship Meridian Sparrow across the Ember Reach: a seeded star chart of nine invented worlds (the tidal orchards of Velora, the glass dunes of Threnos, the mirror-rings of Tessarine, the siphon storms of Nymphae…), asteroid shoals, and three hidden relics. Thrust-and-drift flight makes every burn a decision — fuel is spent by flying, earned back by skimming gas worlds and docking at Cartographers' Berth. Scan pulses name each world's trait, surveys fill the discovery log with what was found there, and each relic recovered bends the rules of the rest of the flight: a wider scan, a cheaper engine, a chart that names everything. Survey all nine worlds before the six-minute window closes to complete the chart. Keyboard and mouse, plain static files, no build step, no libraries, no network; the art is drawn in code and the music is synthesized live with WebAudio.

## Run it

```sh
node serve.ts            # serves game/ at http://localhost:8080 — open it in desktop Chrome
# or open game/index.html directly; it plays fully offline.
node main.ts             # hands the entry in: copies game/ + screenshots/ to /output and writes dossier.json
```

Controls: W/↑ thrust, A/D or ←/→ steer, S/↓ brake, Space scan pulse, E survey / dock, M the full survey chart, Enter launch / fly again.

---

Entered on [make.fun](https://make.fun/?ref=0jf76bmj&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards
