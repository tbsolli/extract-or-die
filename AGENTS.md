# Extract or Die

The owner designs and playtests from iPhone and iPad. Communicate in Norwegian. Keep code, docs and UI in English.

- Prioritize fun decisions in short portrait sessions. Use original assets, muted tactical colors and readable touch targets. Avoid forced ads and pay-to-win features.
- Serve static files from docs/ with relative paths. Keep rules in game.js, world.js, maps.js, operations.js, operator.js, gear.js, base.js, events.js, market.js, relics.js and grid.js, statistics in stats.js, profile views in report.js, Manhunt patch presentation in patches.js, DOM and storage in app.js, scene rendering in ridge.js, ridge.css, field.js, patrol.js and field.css, Hideout presentation in hideout.js and hideout.css, encounter presentation in encounters.js and encounters.css, map controls in tactical.js and tactical.css, combat presentation in combat.js and combat.css, raid outcomes in debrief.js, loot interactions in loot.js, packing.js and packing.css, site search rules in scavenge.js and landmarks in searchView.js and search.css, illustrations in art.js and sound in audio.js. Preserve existing saves when changing the schema.
- Update GAME_DESIGN.md, ROADMAP.md, CHANGELOG.md and setup instructions as affected by each significant change.
- Keep the release label in app.js and the build IDs in sw.js and updates.js in sync. Bump all three for changed releases and list all runtime assets. Keep update.html network-only for legacy installs. Run node test.mjs and check narrow phones, tablets, offline reload and save recovery before delivery.
- The owner wants completed, tested game updates published to GitHub Pages by default. Merge the tested pull request into main, verify the live version and report the result. Respect any later instructions to hold a release.
