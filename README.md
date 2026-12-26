# EVOLVE

A single-player 3D daily adventure built with Three.js, TypeScript and Vite.

Run `npm ci`, then `npm run dev`. Open the local URL in a WebGL 2 browser.
Use WASD or the arrow keys to move, Space to jump and E to travel.
You can also tap the ground to walk and use the travel button.

Finish a five-minute focus session, a movement break or a reflection to unlock Moonfall.
Collect all seven shards for a daily bonus. Missions reset at local midnight.
Only progress, timer and sound preferences are saved in localStorage. Reflection text is discarded.
Progress is device and browser specific and is not suitable for competitive scoring.

Run `npm test` with Chrome installed and the dev server on port 5173.
Use `npm run build` to type-check and generate dist for Netlify.
No account, database, paid APIs or environment variables are required.

## Shadow arena and outfits

Open Battle on Dawn Island. Use left/right or A/D for lane changes. Space or the center button dodges a threatened lane and shoots from a safe lane. Dodge in the last 0.48 seconds for a double-strength shot. Each mission gives one extra heart for the day. The first win against each opponent unlocks headwear permanently. XP rewards refresh at midnight.

Save your hood, scarf and headwear in Outfit. Complete at least one daily mission per local day to grow your streak. A missed day preserves your best streak. Existing saves can credit the most recent saved mission day only.

With Node 24 and Chrome, run npm test while Vite is serving on port 5173 to check streaks, Moonfall and battles.
