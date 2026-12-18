# Extract or Die

**Loot. Survive. Repeat.**

Single-player mobile extraction roguelite inspired by Escape from Tarkov, Balatro and inventory management games. Target one to five minutes per raid. The central decision is whether another search is worth risking the current haul.

## V0.2 rules

| Location | Initial base hit chance | Increase per search |
| --- | --- | --- |
| Pine Ridge | 0% | 5 points |
| Iron Works | 10% | 6 points |
| Relay Station | 20% | 7 points |

Start with 100 HP. Choose a connected site on the sector map. Each site uses a field pack, car wreck, medic tent, arms crate or vault loot table. A vault guarantees a rare or better item. Noise ranges from zero to six and adds six percentage points per level to the hit chance. Each route shows its final hit chance and damage before selection. A hit has a 40% chance to cause bleeding. Bleeding costs five HP on each subsequent move, even when hiding. Packing and healing take no move. Consume a packed medkit to recover up to 40 HP and stop bleeding.

After two moves, one of nine encounters appears. After the boss window, further events roll after ordinary searches at 18% plus six percentage points per noise level. At zero HP the raid ends.

Each search replaces the site with three finds on survival. Higher-risk zones and deeper searches increase the chance of uncommon, rare and legendary items over common goods. Risk caps at 95%. The free backpack holds 12 cells. Swap freely with the current site. Only packed items can be extracted. Death loses unsecured items. Exit costs depend on the route.

Sell individually or in bulk from the permanent stash. Hideout upgrades cost $200, $600, $1,800 and $5,400 across four levels. Lookout subtracts two percentage points per level, Workshop adds 20% of base sale value per level and Safe box protects the most valuable packed item per level.

## Presentation and playtesting

Charcoal, olive, subdued location art and bright action controls. Short generated tones, optional device vibration and reduced-motion support. Track session length manually, when testers choose to extract and whether Safe box dominates other purchases. Tune before adding complexity.

## High Stakes

Choosing an exit opens a confirmation dialog. Confirm commits the route. Cancel returns to the exit list without rolling an ambush or spending resources.


Select a zone to buy and equip gear. One weapon reduces hit chance by 5–20 points, armor mitigates direct damage by 20–40%, and night vision enables optional night raids (+12 points of risk and double loot value). The free kit is always available by removing all equipment. Death destroys equipped assets even at maximum Safe box level. Unequipped purchases remain in storage.

Each new raid rolls clear conditions (50%), crossfire (+10 points of risk and 50% more value) or fog (−5 points and 10 points per noise unit). Night and crossfire multipliers stack. Each successful loot search has a separate 6% chance to replace its third item with a Vault key.

- Forest trail costs nothing. Ambush chance uses current danger plus 20 points, clamped to 10–95%. An ambush deals 100 damage before armor plus five if bleeding.
- Emergency evacuation instantly sells the pack for 70% rounded down. Extraction records use gross value.
- Underground tunnel consumes one Vault key. Collected keys stack in a separate raid slot even with a full pack. Tap the slot to drop one. Keys count toward loot value and follow normal sale and Safe box rules.
- Helicopter costs $1,000 cash. Like the tunnel and evacuation it guarantees survival.

Test whether equipment costs justify the risk of a night raid. Compare outcomes with and without max upgrades.

## V0.21 inventory

The free 4×3 pack can be replaced by a 4×4 Patrol pack ($600) or a 4×5 Expedition pack ($1,800). Purchased packs follow the same equip and loss rules as other gear. On death the free pack is available again.

Fuel takes 2×2 cells, Tools 3×1, Radio and Relic 1×2, and Battery, Medkit, Gold bar and Sensor 2×1. Other loot takes one cell except Vault keys. Tap a find to try the default orientation followed by a rotated fit. Dimmed finds require rearrangement or space. Tap a packed item, optionally rotate, then tap a plus to set the top left corner. Hold a plus to preview the footprint. Cancel leaves the old placement intact. Drop returns the item to the site.

A pre-grid raid gains temporary rows if its existing items would overflow. This preserves every item without changing future pack capacity.

## V0.21.1 materials

Level one is cash only. Upgrades consume the cheapest required copies in the stash alongside cash. Existing levels remain unlocked.

| Facility | Level 2 | Level 3 | Level 4 |
| --- | --- | --- | --- |
| Lookout | 2 Wire | 2 Battery, 1 Radio | 4 Wire, 2 Radio, 1 Lens |
| Workshop | 2 Bolts | 2 Tools, 1 Fuel | 5 Bolts, 3 Tools, 2 Fuel |
| Safe box | 2 Tape | 3 Tape, 1 Sensor | 4 Tape, 2 Battery, 2 Sensor |

The Hideout tag on site means the combined stash and backpack still lack that item for upcoming upgrades. Sell surplus reserves the combined requirements of the next level of each facility. Individual sales of reserved materials require confirmation. Emergency evacuation still sells all carried materials.

## V0.22 — Unpredictable Raids

The first encounter has a 5% chance to be a helicopter wreck. The other eight outcomes share the remaining probability equally. An airdrop offers a Medkit or a Vault key and rare loot. Pick Tools or Fuel and rare loot at a convoy. Spend a packed Medkit to help a wounded scout for a key or risk a hit to take the radio.

A hidden site appears after move four (65%) or five. Spend a Vault key for quiet entry and bonus rare loot or force the lock at a risk. A boss appears after move six if available and noise is at least three, otherwise on a 50% roll or after move seven. Resolving another event always takes priority. You can leave or retreat. Bleeding still applies to retreat.

| Zone | Hidden site | Cache | Boss | Consumed for safer tactic | Trophy | Base value |
| --- | --- | --- | --- | --- | --- | --- |
| Pine Ridge | Root cellar | Radio | The Ranger | Lens | Wolf pin | $650 |
| Iron Works | Furnace locker | Fuel | The Foreman | Tools | Iron seal | $900 |
| Relay Station | Signal vault | Sensor | The Operator | Radio | Cipher | $1,200 |

Survive either combat choice to reveal a trophy. Pack it and extract alive to complete the permanent Hideout entry, including via emergency sale. Safe box recovery after death does not count. Existing saves start with an empty collection.

## V0.23 — Base Building

One production cycle is a raid ending after at least two moves, whether survived or lost. No clock, connectivity or waiting is needed. A running Medical Station and Bitcoin Farm share one power unit per cycle. All cash and mining are fictional game mechanics.

| Room | Prerequisite | Benefit |
| --- | --- | --- |
| Generator | None | Fuel gives 2 + level power. Power Bank gives 6. |
| Workbench | None | One manual order at a time, paid when started. |
| Medical Station | Generator | One Medkit every three powered cycles. |
| Storage | None | 60 base stash slots plus 15 per level. Excess is retained but must be cleared before the next raid. |
| Armory | Workbench | Equipped guns reduce hit risk by three extra points. Spend a Repair Kit to recover the last lost gun unequipped. Buying it again clears the repair option. |
| Intel Center | Generator | Preview next conditions and allow one Signal Scanner per deployment for ten points less hit risk. |
| Bitcoin Farm | Intel Center | $120 per level each powered cycle. |
| Trophy Room | Storage | $60 per trophy after a successful qualifying raid. |

Storage, Generator and Bitcoin Farm reach level ten. Further upgrades require more basic materials. Filter (Pine Ridge), Rotor (Iron Works) and Chip (Relay Station) are guaranteed on successful secret site entry and have a 9% chance on other searches with loot.

| Order | Ingredients | Cycles |
| --- | --- | --- |
| Medkit | 2 Soap, 1 Tape | 1 |
| Power Bank | 2 Battery, 1 Wire | 1 |
| Repair Kit | 3 Bolts, 1 Tools | 2 |
| Signal Scanner | 1 Radio, 1 Sensor | 2 |

Orders deliver to stash. Select a Medkit or Scanner in loadout to bring one from stash on the next deployment. Sell surplus also protects materials for currently unlocked construction, one of each supply, one Fuel and one batch of each unlocked crafting order. Manual consumption can use these reserved materials.

## V0.23.1 — Operator records

Stats tracks finished raids with at least one move. The best haul and trophy records from existing saves carry over. Other totals begin when this version is installed. An active raid counts once when it ends. Current and longest streaks count consecutive successful tracked raids. The log retains the latest 30 while totals persist.

Hauls use the Workshop-adjusted value at extraction, before fees. The emergency payout appears in the log. Stash sales and base earnings are separate. Safe box recoveries are separate from extracted value and lost loot. Lost equipment uses replacement cost. Boss wins count even if the player dies later.

Fourteen medals use permanent milestones. Show up to three medals and three distinct replicas from stash. Replicas persist after selling the original and cannot be converted back to items. The three scenes reuse existing zone art. Sharing sends only a player-selected text summary through the system share sheet or a copy prompt.

Up to eight operators have separate local saves per browser installation. The leaderboard ranks these by personal best gross extraction. Slot zero uses the original save key. Reset only affects the active slot. No online accounts, public rankings or cross-device sync.

## V0.25 — Unique loot

The first search offers a choice of two one-cell items. Another case appears on move four if it yields loot. Other moves with loot have a 12% case chance. Choose one before moving. Cases exclude carried special items. Only packed items count, copies never stack and partners need not be adjacent.

| Item | Effect | Partner | Combined effect |
| --- | --- | --- | --- |
| Lucky Coin | Multiply rare and legendary roll thresholds by 1.5 | Watch | Multiply by 2 instead |
| Blood Diamond | +50% haul and +20 danger points | Tape | Reduce penalty to 5 points |
| Golden Skull | +100% haul, cannot use Medkits | Soap | Restore healing |
| Field Relay | −5 danger points | Wire | −15 instead |
| Geiger Counter | +20 points to regional salvage chance | Battery | +60 instead |

Danger affects search hits and forest ambushes. Haul bonuses add to a maximum of ×2.5 and apply only on survival, before the 30% emergency deduction. Carried-in Medkits are exempt. A case item's starting value is independent of weather and night. Death uses unboosted Safe box values. Stash items retain their extraction values without active effects.

Each move yielding loot from move two onwards independently has a 4% chance to reveal a bonus Gold bar and Diamond. Pack them normally. Stats counts jackpots discovered and successful extractions with at least one active pair.

## V0.3 — Traders and contracts

Market runs locally per operator. Doc handles medical supplies, Forge handles industrial parts and Echo handles intelligence. Each offers a four-contract sequence that repeats. Accept one per trader concurrently. Gaps between raids and deaths never erase banked progress.

Extract alive after at least two moves to advance accepted contracts. Objectives count the final haul before an emergency sale, excluding brought supplies. Items are retained under normal exit rules. Completion pays cash once and raises that trader's reputation by one. Each point reduces purchase prices by 5% up to 20%. At three points the specialty slot unlocks (Power Bank, Repair Kit or Signal Scanner). Earn Trusted supplier by reaching three with all traders.

Any raid of at least two moves refreshes offers, even on death. Each trader sells one of each listed item per cycle. Slot three rotates and prices vary from 85% to 115% of list before discounts. A trader buys one requested item per cycle for 150% of normal Workshop sale value rounded up. The highest-value copy is offered. Check the confirmation before selling reserved items. Stats tracks premium sales under stash sales and records mission income separately from loot and base earnings.

## V0.4 — Sector maps and mastery

Each sector has nine sites. Tap a connected site to inspect the route, then commit to move. Returning to a visited site adds 10 risk points. Encounters interrupt travel without moving the operator on the map.

Each map has an optional guarded position. Confirm engagement to leave loose loot behind. Each raid starts with six rounds for single shots (one round), bursts (three) or a flank (two). Weapons improve damage. A killing shot prevents return fire. Retreat spends a move without moving or looting and resets guard health. Victory spends a move, secures the position for the raid and grants rare or better loot. Bleeding ticks per move, not per shot.

Each operator earns XP separately per sector at raid end. Award 4 per distinct destination excluding spawn, 12 for the guard, 15 for the boss and 12 for surviving at least two moves and extracting. Only the extraction bonus requires survival. Unlocks apply on the next deployment.

- Scout (25 XP) can travel directly to the vault once per raid. Normal vault danger applies.
- Tracker (80 XP) can flank once per raid with reduced retaliation and no noise gain.
- Pathfinder (180 XP) finds an extra regional part on the first vault visit per raid.

Existing saves receive five XP per previous successful extraction in the sector, capped at 20 XP each. An active legacy raid resumes at the entry with its existing health, loot and encounter. Stats track site coverage and guard victories from this release onward.

## V0.5 — Operator progression

Operator XP spans all maps within a local profile. Existing profiles start with 5 XP per prior win up to 85. After at least two moves, earn 5 XP per move (maximum 30), 10 for the guard and 20 for a boss even on death. A successful exit adds 15 XP or 25 at night. Sector XP remains separate.

Levels 1–10 start at 0, 30, 85, 160, 260, 390, 550, 750, 1000 and 1300 XP. Earn a point at levels 2, 4, 7 and 10. Each branch requires the first skill before the second. Refund in reverse order for free between raids. Each deployment keeps its own skill selection.

- Medicine improves medkits to 50 HP, then prevents the first bleed.
- Combat reduces burst noise to 2, then adds 6 damage to single shots.
- Exploration reduces revisit risk to 4 extra points, then reduces vault route noise by 2.

Visit every site, defeat a guard in each sector, survive five night guard victories or reach level ten to earn permanent medals and selectable titles. Night victories count from V0.5 and require two moves. Titles are cosmetic.

## V0.6 — Dynamic raids

New deployments roll a moving patrol. Each move advances it by one link, including encounters and retreats. Entering its site adds 18 risk points plus 4 per threat level. Threat rises every three moves up to level 3, adding 3 global risk points per level. The map reports the current and next patrol positions. Patrols affect the route hit roll and do not consume combat ammunition.

Standard raids have a 40% chance of a marked supply drop two patrol moves ahead. Reach it in the first four moves for a Diamond and Vault key at 8 extra risk. The drop opens once and its items must be packed. This is separate from the Airdrop encounter. Blackout adds 6 risk and 25% loot value. Military surge adds 14 risk and 75% value.

A bounty target replaces the guard in 20% of standard raids. Jackal, Anvil and Specter have 24 extra HP, 5 extra power and 8 extra accuracy. Victory yields a legendary Black tag worth $600 before modifiers.

Manhunt is opt-in on the loadout screen and resets on deployment. It guarantees a bounty and a marked drop at 8 additional global risk. Defeat the target and extract after at least four moves for $900 independently of the tag. All exits qualify. Stats count opened drops and defeated targets even on death, but only successful Manhunts count as completed. Existing raids without operations data finish without new hazards.

## V0.7.1 — Living World

New Pine Ridge raids open at South Ridge. Inspect the medical crate for the Infirmary route or the truck for Gun shed. The lookout shows patrol and supply intelligence. Previewing costs nothing. Confirming a search performs one normal move with exactly the risk, loot and noise of the map route. The illustrated items are scenery. Actual finds appear in the backpack panel.

Map opens the tactical interface. Before moving, South Ridge can be reopened. Confirming a destination opens its full-screen search scene. Use Map or Next to plan another move. Existing saves do not require a migration.

The scene uses a WebP background with canvas weather and CSS fog and light. Reduced motion disables those effects. A filtered rain loop follows the game sound setting and stops when the scene is hidden. Rotation moves the drawer between the bottom and the right without starting another move.

## V0.7.2 — Physical Loot

For legacy saves with a single container, the site determines the container. Infirmary and Fire tower positions use a locker, vault, outpost and Gun shed positions use a crate, and other positions use a duffel. The same map positions apply across sectors. Opening costs no move. Dropping a packed item into closed storage also opens it. Contents are generated once by the normal move and saved before opening. Older loose finds stay visible.

Opening reveals the items in sequence, with a gold highlight for legendary finds. Reduced motion skips the sequence. Tap for automatic placement or drag to the intended top-left cell. New items try their standard orientation first, then rotate if needed. Packed items keep their orientation when moved. Tap a packed item to rotate manually. Drag back to the open container or use Drop to leave an item. A key always goes into its own slot. Leaving the site still abandons loose items.

## V0.7.2.1 — Raid debrief

A warm return to base and rising notes accompany extraction. Highlight personal records, close calls and streaks. Show the haul value or the actual emergency sale payout. Records still compare full haul values. Reduced motion skips the count-up and image transitions.

Death shows the abandoned pack with a descending sound cue. Capture the previous streak before applying the loss. List only unprotected packed loot and lost gear, priced at stash and equipment purchase values respectively. This estimate is not a cash deduction. Show protected items and earned progression separately. The itemized report lasts until navigation or reload. Existing history, rewards and save format are unchanged.

## V0.7.3 — Visual Combat

Each sector has a battlefield. Guards use a hooded scout, bounty targets use an armored mercenary and regional bosses share a heavy commander appearance. The free kit and Makarov use a pistol view. Other equipped weapons share a carbine view. Equipped weapon bonuses still come from the actual kit.

Guard combat presents each attack after it resolves. Single shot, burst and flank play one, three and two shots respectively. Surviving opponents duck into cover and return to their stance on the next turn. This reaction does not change their odds. The impact message reports actual health changes. Bosses retain their single encounter decision and item tactics. Their direct assault has a cinematic shot and does not consume guard ammunition.

Save before playing an exchange. Ignore repeat inputs while it plays. Reduced motion skips flashes, recoil and posture changes. Sound follows the game mute setting.

## V0.7.4 — Tactical Maps

Each sector has nine markers anchored to its illustrated terrain. The first Pine Ridge scene still opens on deployment. Use Map to enter the tactical view. Tap an outlined site to preview its route and tap the route card to travel. Only the second action commits a move. An encounter temporarily replaces route selection until resolved. Leave remains available outside combat.

The triangle marks the operator and checks mark prior visits. Bright links show available paths and blue dashes indicate a shortcut. Orange patrol dashes point from the current hazard to its next destination. Movement is turn-based even while the line animates. Night changes the terrain palette. Pinch or use the zoom buttons up to 300%, drag to pan and tap the percentage to reset. Zoom is local to the current map view.

Pack switches to Loot when finds or a sealed case are waiting. Intel holds conditions, patrols, jobs and logs. Heal and Leave stay in the navigation bar. Large landscape tablets also show a field report beside the map. Tactical navigation does not change the save format or raid odds.

After a move with loot, the tactical view opens Loot automatically. Containers stay closed until opened by the player. Pending encounters remain under Event. Previewing a route or retreating without finds does not open Loot.

## Living Hideout

Rooms shows eight stations in a two-column cutaway, switching to four columns on wide screens. Dim rooms are plans. An arrow marks an affordable build or upgrade with all parts available. Open a room to inspect requirements or jump to a missing prerequisite. A paused producer links to the generator. The Workbench keeps running without power. Upgrades and Display keep permanent bonuses and collectibles accessible without scrolling through stations.

## Visual progression and loot

Generator, Storage and Bitcoin Farm each have ten different interiors. Every upgrade replaces the equipment. Level 10 adds a gold MAX badge. A ten-segment light strip tracks individual upgrades. Build history shows unlocked designs from level 2 onward, derived from saved levels. No extra purchases or save migration are needed.

Container backdrops follow the current map site across all three sectors. Rare and legendary reveals use separate sound cues and a short glint. Reduced motion suppresses the reveal sequence. The pack meter counts occupied cells, excluding keys. The existing movement, loot odds and economy stay unchanged.

## Manhunt patches

A successful Manhunt awards a permanent sector patch. Bronze requires defeating the target and extracting alive after at least four moves. Carry the Black tag through extraction for silver. For gold, also deploy at night and reach the supply drop by move four. Visiting the drop counts even if its loot is left behind. Any successful exit counts, including an emergency sale. The cash bonus remains $900 regardless of grade.

Intel tracks objectives. The confirmation dialog previews the outcome if the player survives. Each sector displays its highest grade in Hideout / Display. Gold in all sectors unlocks the Night hunter achievement. Per-sector attempts, wins and gold completions count settled Manhunts from V0.7.7 onward, including immediate exits as failed attempts. Older saves retain lifetime completions without inferred grades.

## Living Raids — Site searches

Each arrival with loot stages three points on the site panorama. Their roles shuffle on arrival. Tap a marker or its matching button. Searches never advance moves, patrols or bleeding. The green point contains the complete original roll including objective items, cases and jackpots. Extra searches are optional and never consume a key. All revealed items share one loose pool until the next move. Search order, contents, noise and progress persist offline.

- The +1 point has a 30% chance of being empty when searched. A successful search has a 10% chance of a rare item.
- The +2 point has a 12% chance to become a blue hidden cache with guaranteed rare or legendary loot. Otherwise it has a 20% chance of being empty when searched and a 60% chance of a rare item on success.
- Each ordinary side point has an independent 18% chance to start visibly looted. These cannot be searched. An empty search still costs noise. Searches that would exceed six noise are blocked. Night and condition multipliers apply to side loot.
- Stats count paid searches, including empty results, and opened hidden caches. Extraction is required to keep unsecured finds.

## Raid language

Use risk for the chance the player gets hit. Show damage separately and color route risk by percentage. Intel explains bleeding and extraction. Attack patrol is a player action. Forest trail shows the enemy attack probability and the outcome of one hit using current health, armor and bleeding.

## Room navigation

The sticky room tabs include previous and next arrows in overview order. Navigation wraps in both directions, includes unbuilt rooms and never spends resources. Rooms returns directly to the overview.

## Leaving a cleared site

A successful pickup by tap or drag, a case choice or the last empty search returns the player to the map when no loose items, unclaimed case or affordable searches remain. Pending encounters take precedence. This also applies in the opening Ridge scene. No move is spent and no route is preselected. The player previews a highlighted destination before moving.

When items remain, keep the pack open for swaps. Once the free search is complete, highlight Next if nothing else fits or only optional searches remain. Show unclaimed case choices above the pack once loose items are gone. Suppress accidental second taps on newly revealed encounters or case choices for 350 ms.

## Living Encounters

The first encounter and later random encounters use the same pool. Exclude the previous event. If the previous encounter was a wreck, the eight regular outcomes share the entire roll. Secret doors and boss timing are unchanged. Footsteps announce a patrol, a distress tone signals a wreck and radio calls announce survivors or drops. The Loot banner remains visible when muted. Inspecting the event spends no move and leaves loose loot intact. Choosing a response spends a move, including retreat.

- A courier trades a Vault key for packed Tape. Following her trail instead risks a hit for a Medkit.
- A mechanic trades a Battery and three immediate rounds for packed Wire. Searching the workshop risks a hit for Tools and a rare or better item.
- The wreck cabin offers a Medkit. Opening the gold case adds three noise before the usual cap and risks a heavy hit for a Gold bar and Diamond.
- Surviving a trade or opening the gold case advances the corresponding statistic. Pack rewards from the free search and extract to secure them. The wounded scout exchange also counts as a trade.

## Immersive Raids

Pine Ridge retains its South Ridge opening. Iron Works and Relay Station open at South Gate and Landing Pad with three route previews. Select a marker and confirm its route to travel. The tactical map includes all reachable destinations, including earned shortcuts.

Arrival with loot opens the site scene. Portrait and landscape use different views of the same location with shared search IDs, labels, costs and contents. An item reveal opens the packing panel with compact search controls. View returns to the scene. Finishing available loot returns to remaining optional searches or the existing map and event flow. Switching views never rerolls loot or spends moves.

Outdoor scenes use rain, ash or snow. Sheltered spaces use dust. Particles respect reduced motion and ambience follows the sound setting. These effects do not modify risk, weather conditions or loot.

## Quick Packing

Pack all appears when two or more loose finds fit together. It leaves unopened searches and case choices alone. Try open cells first. If that fails, mark the action Auto-fit and allow rotations and rearrangement. Vault keys use their own slot.

When a find cannot fit, Swap lets players select carried items to leave on site. Show the projected haul including combo changes and warn about new healing restrictions, higher risk or leaving a Manhunt tag. Cancel keeps the entire layout. Confirm moves both sides together. Left items stay available until departure. Packing costs no move or noise.

## Living Raids

When a site has loot and no pending encounter, roll once on arrival. The first 24% of rolls replace an intact +1 search with an optional patrol with role-specific cargo if noise is at most three. The next 24% reduce an intact +2 search to +1 if noise is at most five. Gunfire preserves the original contents, including empty spots and hidden caches. Ineligible rolls leave the site unchanged.

Footsteps and a searchlight signal the radio. Distant shots and a warm glow signal cover. Neither cue starts a fight or a timer. The marked price lasts until the search, departure or noise cap. Both options keep the free search available. Reloading and rotating never reroll the site.

## Patrol silhouettes

Only an available site patrol triggers the soldier in the full-screen site view. The soldier walks behind search markers and pauses to scan. The loop is visual only. Waiting for the soldier to pass changes neither noise nor danger. The marker stays visible during the animation. Reduced motion uses a stationary pose. Resolving the patrol or losing access ends the cue.

## Updates

The lobby displays the running version. Check for updates requests the current release and reloads only if the same lobby is still open when the download finishes. Background checks on launch, resume and reconnection offer Update now. All game assets must finish caching before activation. An active raid stays on screen and the updater never writes profile data.

## Interactive Patrols

A site patrol is separate from the map patrol and the Footsteps encounter. Tap Patrol in the scene or Loot at noise 0–3. Back preserves all choices. Each response consumes the patrol once, without advancing time or changing the free search. Pack rewards before moving.

- Hide lets the patrol pass, removes up to two noise and yields no loot.
- Sneak starts at 78% success. Backtrack adds 12 points and night vision at night adds 10. Success reveals the displayed cargo without noise. Failure adds three noise with no damage or loot.
- Engage spends two rounds and adds three noise, or two with Controlled burst. Start at 84% plus the weapon rating and eight points for Deadeye. Success reveals the displayed cargo and a Sensor. Failure yields no loot and costs 25, 35 or 45 HP by sector before armor. Fatal damage ends the raid.

Both rolls lose seven points per current noise and eight per sector above Pine Ridge. Clamp final odds to 10–95%. All odds and costs use the same calculation for preview and resolution.

## Patrol Intel

Roll a role only when a site patrol appears. Save the role and cargo on arrival. Older patrols default to Scout. These adjustments apply before the final chance limits.

| Role | Share | Cargo | Sneak adjustment | Engage adjustment |
| --- | ---: | --- | ---: | ---: |
| Scout | 50% | Radio | 0 | 0 |
| Medic | 35% | Medkit | +10 points | +5 points |
| Courier | 15% | Vault key | −15 points | −10 points |

Cargo follows normal value multipliers and must be packed. The Vault key uses the key slot and can pay for the tunnel exit. The scene names the role and cargo. The response dialog previews the item and adjusted chances.

Stats count each resolved choice once, including fatal attempts. Viewing, cancelling or bypassing a patrol adds nothing. The raid log preserves each decision for the last 30 raids. Successful Sneak actions against all three roles earn Light fingers across raids, even if the operator later dies. No past decisions are inferred.

## Dynamic World

The forecast is saved on deployment. Every third completed move brings a different condition. The previous risk preview resolves first. The new condition prices arriving loot, including side searches. Existing items retain their value. Storms remove one noise after each arrival, including retreats. Waiting, fighting individual rounds, packing and searching spots never tick the forecast. Tap the weather in the status bar for details. Older raids start a forecast after the next move.

## Weapon Workshop

Makarov singles are silent. MP5 reduces indoor travel risk by 12 points. AK-74 adds 14 Burst damage. M4A1 reduces Burst and Engage noise by one. SVD adds 10 Single shot damage and reduces outdoor travel risk by 14 points. Terrain bonuses apply to map routes only. Build attachments in Loadout using stash materials and an Armory. One fitted attachment works on any equipped gun and stays unlocked after death.

## Field Medicine

A surviving hit in travel, guard combat or a site patrol has a 36% wound chance, split equally across three injuries. One injury can coexist with bleeding. A leg wound adds one noise to ordinary travel. An arm wound reduces guard damage dealt by eight and Engage odds by ten points. Concussion hides upcoming forecasts for two moves. Treatment costs no move. One Soap and one Tape restore 15 HP and remove wounds. Medkits clear wounds too. Healing restrictions still apply.

## Inventory Synergies

Shared grid edges activate links, including rotated multi-cell pieces. Radio + Battery reduces route and forest risk eight points, with the usual exit floor. Medkit + Soap heals 15 extra HP, consuming a linked Medkit first. Sensor + Battery previews side search contents. Tools + Bolts adds six guard damage. Bonuses do not stack with duplicates. Moving or dropping pieces immediately recalculates links. Swaps preview lost links. Existing relic effects remain independent of placement.

## Collection Room

One roll per new primary search can add a collectible without replacing normal loot. Antique Compass 2%, Golden Dog Tag 1%, Classified Documents 0.5%, Prototype Weapon 0.2%, Black Diamond 0.1%. Values scale with conditions. Pack and survive, including emergency evacuation, to record the first location, raid number and lifetime count in Hideout / Finds. Death never counts, even for safe box items. Selling an exhibit leaves the record intact. All five unlock Archivist in Skills.

## Hardcore Operations

Select one operation in Loadout. Manhunt and these modes are mutually exclusive. Lockdown adds 12 risk, 20 guard HP and 40% loot value. Blackout holds its condition through the raid. Ironman disables Safe box and multiplies found value by 1.35. Zero to Hero keeps gear and supplies at home, restores the loadout even on death and awards $850 for surviving four or more moves. Endless increases risk by three points per move. Newly found value rises by 15% per move up to triple. Normal risk caps still apply. Stats record attempts after one move and track best successful depth and haul.

## Faction Campaigns

Doc represents Lifeline, Forge represents Foundry and Echo represents Nightwatch. Start a campaign from Market. One faction is active at a time, alongside normal contracts. Switching preserves completed chapters. Each chapter requires a successful exit after at least two moves in a single raid. Brought supplies never count. Pay $350, $700 and $1,400 in order, then unlock a wearable service title. Intel and the extraction screen track the current objective.

## Deployment

Show the three raid destinations and use the existing Market tab for contract access. The operator name stays in the header. Wide screens place operator information beside the locations. Area-specific sound cues play on selection. Respect the device motion preference.

## Web release

Sector bonuses multiply newly generated site loot before rounding, including side searches and patrols. Existing inventory keeps its prices. The free kit should make short Pine Ridge trips viable and long Relay Station trips hazardous. The balance simulation measures a random route without gear or healing. It is a regression baseline, not a player win-rate target. Each operator mirrors the current turn locally, including death and reset. Both copies share one browser storage area. Clearing site data loses both.

### 1.0 balance baseline

Run `node balance.mjs` to repeat the simulation. For each row, 1,000 fresh operators choose randomly among available non-boss routes, open only the free search, pack in order without rearranging, skip medical treatment and take the forest trail. Value is the mean stash value among survivors, excluding cash rewards. The low number of survivors on long Relay Station routes makes that estimate especially uncertain.

| Sector | Moves | Escapes | Before bonus | After bonus |
| --- | ---: | ---: | ---: | ---: |
| Pine Ridge | 3 | 464 | $678 | $678 |
| Iron Works | 3 | 339 | $635 | $794 |
| Relay Station | 3 | 209 | $649 | $1,135 |
| Pine Ridge | 6 | 156 | $750 | $750 |
| Iron Works | 6 | 75 | $792 | $989 |
| Relay Station | 6 | 16 | $654 | $1,144 |

Short free-kit raids still favor Pine Ridge on expected stash value per deployment. Test whether better weapons, treatment and alternate exits make riskier raids attractive to experienced operators.

## Operator chapters

Eight chapters guide each operator from First Steps to Veteran. All objectives count from existing records, including progress made out of order. Only consecutive completed chapters are payable. A single claim pays all outstanding cash and operator XP and saves the highest paid chapter on that operator. An old save starts with no claims. A reset starts over. No existing area, operation or trader is locked.

The Raid card shows the next unfinished objective. Expand it for links to the relevant loadout, Stash, Market or Hideout. The debrief suggests the next objective or flags chapter completion. Faction campaigns remain independent. Historic weapon ownership is inferred from owned weapons and the Armory repair record.

## The Operator Update

The Raid screen links to a full-body locker. Gear uses the same purchase, equip and death rules as Loadout. The Makarov occupies the weapon slot. Zero to Hero still leaves owned equipment at base. The locker depicts the base kit, including stored-for-deployment items only when equipped.

The Field uniform is free. Woodland and Desert require 10 and 25 escapes. Black Ops requires 20 successful night raids. Winter requires Relay Station mastery. Record three boss trophies for the Ghost mask and reach $1 million for the Gold watch. Cosmetics stay with the operator, have no combat effect and can be tracked one at a time on Raid and in the debrief.

Net worth equals cash, current stash sale value, equipped and stored gear at purchase price and the cumulative cash costs of rooms and facilities. Exclude loose loot, consumed components, cosmetic exhibits, broken guns and crafted attachments. Buying or storing a weapon simply moves its value. Death removes the lost gear. Show the change from the last base snapshot before deployment, including fees, sales, protected items and rewards.

Peak wealth unlocks permanent ranks at $10k, $50k, $100k, $250k, $500k, $1M, $5M and $10M. Peak and the rolling series start with observed balances. The chart shows a starting sample and up to 20 raid-end balances. A legacy save loaded mid-raid has no reliable starting sample. Its first settlement starts the series without a fabricated delta. History and style goals belong to each local operator.

## Weapon profiles

Each side profile uses its own proportions, surface finish and silhouette. The operator wears the same illustration as the item list, mirrored and rotated without stretching. Select the thumbnail in Gear or Loadout to inspect profiles, including unaffordable items. The neighboring purchase or equip control remains separate. The first-person combat view continues to use its existing sidearm and carbine illustrations.

## Operator progression and guard trials

The original ten thresholds remain unchanged. Level 11 costs another 150 XP. Each subsequent step costs 5 more, reaching level 50 at 11,200 cumulative XP. Higher XP remains recorded. Existing operators use their saved total. Levels 2, 4, 7, 10, 15, 25, 35 and 45 grant one skill point each. Each of six branches has two linked skills. Free refunds and an eight-point limit allow different builds. Levels 20, 30, 40 and 50 each grant five permanent stash slots. Level 50 unlocks the Elite uniform in Style.

Select a trial in Skills for a shortcut to the deployment screen. Tracking marks a sector without restricting other goals. Each defeated guard rolls its sector's equipment once at 25%. Three consecutive misses guarantee a drop on the next victory in that sector. A drop resets misses even if lost later. A found device occupies no pack cells. All living exits bring it home, including emergency sale. A duplicate grants 30 XP. Devices have no cash value. They cannot be purchased or sold.

| Sector and guard site | Device | Base effect | Condition on that extraction | Permanent upgrade and title |
| --- | --- | --- | --- | --- |
| Pine Ridge, Wolf den | Rescue injector | +10 HP per Medkit | 70+ HP | +15 HP, Lifeguard |
| Iron Works, Gantry | Belt loader | +2 initial rounds | 2+ rounds left | +3 rounds, Steel nerves |
| Relay Station, Uplink | Signal jammer | −8 trail ambush risk | 0–2 noise | −12 risk, Radio silence |

One device can be fitted in Operator → Field. Death loses the fitted device and any new drop even with a Safe box. Stored devices and earned mastery survive. Zero to Hero leaves the fitted device at base. Existing raids continue without a retroactive device roll.
