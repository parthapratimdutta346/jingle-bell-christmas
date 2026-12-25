# Jingle Bell — Interactive 3D Merry Christmas Greeting

An interactive Three.js 3D Merry Christmas greeting card featuring a cozy snowy alpine cottage, a grand decorated Christmas tree with presents, snowmen, candy canes, northern lights (Aurora Borealis), festive bokeh orbs, two-layer falling snow, interactive cursor-burst colorful sky firecrackers, and **Santa Claus soaring across the sky pulled by 5 white antlered reindeer**!

**Live Demo (Vercel):** https://jingle-bell-christmas.vercel.app

## Features
- **3-Stage Interactive Ritual:** Light the brass lantern → Light the decorated Christmas tree → Tap the wishing star to summon Santa & his 5 white reindeer.
- **Cinema Bloom & Midnight Lighting:** `EffectComposer` + `UnrealBloomPass` tuned for warm amber windows and rich moonlit snow contrast.
- **Interactive Sky Firecrackers:** Move your mouse cursor (or drag on mobile) across the upper sky to burst colorful fireworks.
- **Chase Santa Camera:** Toggle between **`Village view`** and **`Chase Santa view`** in the finale.
- **Personalize & Share:** Use the top-left **`Set name`** button or **`Add your name & share`** in the finale to generate a shareable personalized URL (`/?w=<token>`) displaying **`Merry Christmas / from <Your Name>`** in golden sky particles.
- **Procedural Audio:** Built-in Web Audio API winter wind, chimes, sleigh bells, fireworks pops, and a music-box *Jingle Bells* melody.

## Run Locally
```bash
node server.js
```
Then open `http://localhost:5173`.
