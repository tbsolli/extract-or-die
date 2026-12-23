# Extract or Die

**Loot. Survive. Repeat.**

A single-player, mobile-first extraction roguelite. Choose your equipment, explore dangerous sectors, pack your loot and escape before the risk outweighs the reward.

**[▶ Play in browser](https://tbsolli.github.io/extract-or-die/)** · [Changelog](CHANGELOG.md) · [Roadmap](ROADMAP.md) · [Game design](GAME_DESIGN.md) · [All projects](https://tbsolli.github.io/)

<p align="center"><img src="docs/deployment.webp" alt="Extract or Die deployment artwork" width="720"></p>

## The raid loop

| Prepare | Deploy | Extract |
| --- | --- | --- |
| Choose gear and a sector | Search sites, manage encounters and pack valuables | Escape alive, sell or stash loot, and invest in the Hideout |

**Playing on mobile:** Open the game in Safari on iPhone or iPad. Add it to your Home Screen for easier access. Keep your local save intact when updating.

## Run

Serve with `python3 -m http.server 8070 --directory docs` and visit http://localhost:8070/. Run `node test.mjs` with Node 22.12+ for game rules and `node balance.mjs` for the fixed-seed balance baseline. Optional browser test with Python Playwright and Chromium installed: `python3 tests/mobile.py` starts a temporary loopback server, stops it after installation and checks offline recovery using disposable browser profiles. No build or backend required.

## GitHub Pages

After merging, select Settings → Pages → Deploy from a branch → main → /docs → Save. Wait for the Pages deployment to succeed. Open https://tbsolli.github.io/extract-or-die/ in Safari and use Share → Add to Home Screen. Launch from the icon online first. Saves are local to this browser or installation and can be lost when clearing site data.

## Updating

Use Check for updates or Update now under the game title. Stay online until the download completes. For a browser tab running V0.9.3 or earlier, open [the upgrade link](https://tbsolli.github.io/extract-or-die/update.html) in the same browser. For an old Home Screen installation, open online, allow the update to download, then fully close and reopen that installation. Safari and standalone saves can be separate. Never clear website data to update.

## Mobile smoke test

1. Select Pine Ridge, deploy with the free kit, choose Field pack, take items and search again. Reload at the encounter and verify the same options and backpack. Test bleeding and use a packed medkit after taking damage.
2. Rotate a rectangular item, move it to a highlighted cell, reload and verify its position. Fill the grid, collect a Vault key without dropping anything, swap items and extract via the forest trail or helicopter. Check Hideout requirements, sell surplus in Stash and verify reserved items remain. Build an upgrade and reload to verify consumption.
3. Buy equipment, check both pack sizes and night mode with optics and verify the emergency sale. Push deeper at Relay Station until failure and verify that only protected items and unequipped gear survive from that raid.
4. Cancel an exit and check cash and pack contents. Reopen and confirm. Check sound on and off during loot collection.
5. Close and reopen in airplane mode. Check cash and upgrades. Test portrait layouts on both phone and tablet. Vibration depends on browser support.

See [design](GAME_DESIGN.md), [roadmap](ROADMAP.md) and [changelog](CHANGELOG.md).
6. Reach the hidden site after four or five moves. Check item costs and cancellation. Reach the boss after six or seven moves. Extract with a trophy and verify the Hideout record after selling and reloading.
7. In Hideout, build the Workbench ($350 and one Bolts), start a Medkit with two Soap and one Tape, finish a two-move raid, and bring the result on your next deployment. Check offline reload with a pending order.
8. Check that an older stash above 60 items retains its contents. Sell or consume items or build Storage to resume deployment.
9. Open Stats → Profile. Rename your operator, choose a scene and display a stash item. Pin a medal in Awards. Create another operator, switch back via the local leaderboard and verify separate cash, records and displays after reload. Share opens the system sheet or a copy prompt.
10. Search once and reload offline. Verify the same case choices. Pack one, find its partner, then drop and recover either piece. Compare the exit preview with the actual payout and check Stats.
11. In Market accept Quiet route from Echo. Extract alive at Pine Ridge after two quiet moves. Check the $225 payout, reputation and 5% discount after an offline reload. Confirm stock refreshes only after at least two moves.
12. At Pine Ridge inspect Wolf den and engage. Reload offline during combat. Verify remaining ammunition and enemy HP. Defeat the guard, visit another site and extract. Check Scout in Stats and the vault shortcut on the next deployment.
13. Earn 30 operator XP, open Skills and learn a skill. Reload offline, verify it remains active and refund it. Check that locked skills require their parent and titles appear in the lobby and Hideout after equipping.
14. Enable Manhunt at Pine Ridge. Check the patrol forecast, drop timer and target. Reload offline during combat and after opening the drop. Kill Jackal and extract after four moves. Verify the $900 bonus, Stats and return to standard deployment.
15. Deploy at Pine Ridge. Inspect Lookout and Truck. Open Med crate, rotate, then search. Pack an item and reload offline. Check the same items and key slot, then continue to the tactical interface and extract. Check mute, reduced motion and both orientations.
16. Search the Infirmary, reload offline before the free search, then tap its marker. Drag the Medkit onto the final backpack cell and verify rejection. Try a free pair, drag back, tap to pack and reload. Check a Vault key with a full backpack. Check searches at Gun shed and Trailhead.
17. Compare a successful extraction, an emergency sale and a death after consecutive wins. Verify the record delta, sale payout, lost gear and safe box values, then return to the lobby on a narrow phone.
18. Engage Wolf den with and without Manhunt. Check single shot, burst, retreat and low-ammo controls. Rotate and reload offline during combat. Verify one action for a rapid double tap. Inspect a boss at move 6 or 7 and test reduced motion.
19. Open Map at South Ridge. Inspect a linked site, pinch, pan, reset and rotate. Confirm a move and verify the site opens automatically with the free search still available. Pack an item, switch to Intel and return to Map. Check an encounter, guard retreat, night mode and offline reload. Verify routes fit without page scrolling.
20. Open Hideout on a phone and tablet. Follow Medical Station to Generator, build and fuel it, then start a Workbench order. Rotate and reload offline. Check all eight rooms, power, order progress, Upgrades and Display.
21. Upgrade Generator from 3 to 4. Reload offline and compare Rooms with Build history. Check Storage at 7 and Bitcoin Farm at 10. Visit a site in each sector, open a container and pack an item. Check the meter against the occupied cells and rotate while moving loot.
22. Enable Manhunt, equip Night vision and switch to night. Defeat the target, pack the Black tag and visit the drop by move four. Check Intel and the extraction preview before and after move four. Extract offline, reload and verify the patch in Hideout / Display and the sector record in Stats. A later bronze win must preserve gold.
23. Visit all three sectors. Tap picture markers and matching search buttons, including a blue cache. Verify free objective loot, noise limits, empty spots, the next move and Stats. Reload offline mid-search and confirm unopened contents and spent searches persist. Rotate in Pine Ridge and verify the free search still yields the Black tag on a Manhunt kill.
24. Open Intel and expand the risk explanation. Check Attack patrol during Footsteps nearby. Review Forest trail at full health without armor and with Heavy armor. Verify the lethal warning or remaining health in both the route and confirmation.
25. Compare each level in Build history for Generator, Storage and Bitcoin Farm. Check the gold MAX badge at level ten and confirm all ten illustrations load offline.
26. Open Generator and tap the left arrow for Trophy Room. Cycle through all eight rooms, scroll, rotate and check Rooms returns to the overview offline.
27. Clear a site by tap and by drag. Verify outstanding cases appear above the pack, optional searches keep Next available, and a cleared site shows the next event or highlighted map routes without advancing time. Check an empty last search, full pack, manual rearrangement and offline play.
28. Check the footsteps warning with sound on and off. Preview the event from Loot and return without spending a move. Trade Tape and Wire, check ammo, reload offline and inspect the rare wreck reward. Verify three choices in portrait and landscape.
29. Deploy in each sector, preview the first destination and confirm the move. Rotate at the destination. Reload offline before tapping the free marker. Pack an item, return to the scene, finish any optional searches and verify map or event navigation. Check night, muted audio and reduced motion.
30. Pack all loose items and check that case choices remain. Auto-fit Fuel into four scattered cells. With a full pack and a key, swap four small items for Fuel. Check the preview, cancel, repeat and confirm. Rotate, reload offline and check both the pack and the items left on site.
31. Watch for a patrol radio or gunfire on arrival without a pending event. Compare the noise cost in the scene and Pack. Rotate, reload offline, search once and check noise and move count. Repeat with sound off and reduced motion.
32. Find a Scout, Medic or Courier. Watch the soldier walk and scan, then rotate and reload offline. Check that reduced motion shows a stationary soldier. Select a response and verify the displayed noise cost, unchanged move count and no remaining patrol. Gunfire alone should never show a soldier.
33. Upgrade from an older cache using update.html. Verify a manual check on the same version, try offline and reconnect. Stage another build during a raid. Check that the screen stays open, then return to the lobby and tap Update now. Verify the active profile and offline launch.
34. Open the marked patrol from both the field and Pack. Back out without spending anything. Try Hide at three noise, Sneak with Backtrack, and Engage with one or two rounds. Check the fatal warning at low health. Reload offline after success and verify one reward set, no repeat and the free search still available.
35. Check cargo previews, odds and loot for each patrol type. Resume a V0.9.5 radio patrol as a Scout. Pack a Courier key, reload offline and take the tunnel. Compare Stats and Log after Hide, successful Sneak and failed Engage. Earn Light fingers across three roles and check the debrief and Awards.
36. Check the forecast, reload offline, then move three times. Compare the arrival forecast with the scene and Intel. Check that spot searches never advance it. Check a storm, blackout and fog in both orientations.
37. Build an attachment, switch weapons and compare indoor and outdoor route odds. Check extra ammo on deployment, rotate, reload offline and verify no duplicate ammo. Lose the gun and check the attachment survives.
38. Check a wound in Intel. Compare route noise and combat odds. Cancel a dressing, then confirm and check both ingredients are gone. Verify concussion expiry, blocked healing and offline recovery.
39. Move a Battery next to a Radio and Sensor. Check both bonuses, rotate, reload offline and move it away. Verify diagonal and row-wrap cells stay disconnected. Compare healing with and without adjacent Soap.
40. Check Hideout / Finds offline. Find an exhibit, leave it behind, then collect another and escape. Verify the first location, sell it, reload and check that the story remains.
41. Try each operation, including an Ironman death with a full Safe box and Zero to Hero with gear and supplies. Check restoration after reload, score records and reset to Standard after settlement.
42. Start Lifeline at Market, switch to another campaign and return. Verify a brought Medkit cannot complete Cold chain. Compare Intel with the extraction preview. Check progress, payout and title after offline play.
43. Check all three destinations in portrait and landscape with sound on and off. Open Loadout and inspect the kit, then visit each footer tab. Check long names, reduced motion, offline art and Update now.
44. Run `node balance.mjs` and compare three and six moves by sector. Upgrade an older build in a test browser mid-raid, reload offline and compare the operator, map and bag. Corrupt only the primary test save and verify the recovery message and unchanged raid. Check reduced motion, focus and VoiceOver on device.
45. On Raid, open the chapter card and follow an objective. Extract with loot after moving, check the debrief and claim the first $350 and 10 XP. Reload offline and verify the claim cannot repeat. Check an established operator for retroactive credit and switch profiles to verify isolation.
46. Tap the net worth card on Raid. In Gear, buy or remove items and verify the character and equipped total. In Style, track a locked look, finish a raid and check progress. Switch profiles and reload offline. In Wealth, compare the chart with the debrief after a death, a stash sale and a successful extraction.
47. In Operator → Gear or sector Loadout, tap Inspect. Cycle through all five weapons offline, rotate, close and verify cash and gear are unchanged. Compare the equipped silhouette with the preview.

### Weapon art

The five WebPs are included in the repository. To regenerate the original artwork from the repository root, use `node tools/armory.mjs` with Inkscape and ImageMagick (`convert`) installed. This is optional and independent of hosting.
48. Check Skills with an existing level 10 operator and a profile with 11,200 XP. Verify points, linked refunds, stash capacity and Elite in Style. Track a guard trial, recover its device and extract. Reload offline, equip it in Operator → Field and compare its effect to the trial description. Check death, duplicate drops and Zero to Hero.
