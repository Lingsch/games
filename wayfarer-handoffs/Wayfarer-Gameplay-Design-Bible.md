# Wayfarer Gameplay Design Bible

**Edition 1 · December 15, 2026 · Jon’s Games · Internal design reference**  
Owner [03 Gameplay & Engineering](Wayfarer-03-Gameplay.md) · [Director](Wayfarer-01-Director.md) · [Art](Wayfarer-02-Art.md) · [Writing](Wayfarer-04-Writing.md) · [Start Here](Wayfarer-Start-Here.md)

> **Spoilers.** This document includes the secret Vale outcome and endgame triggers. Keep hidden conditions out of public patch notes, tutorials, achievement lists and unearned dialogue.

**How to use this document.** Sections 1–9 consolidate Rod’s answers to questions 1–180. They describe intended play. Items marked **Open** need a decision. Sections 10–12 distinguish verified source behavior from recommended implementation and tests. A design decision alone does not establish that a feature has shipped. New explicit directions from Rod supersede older entries. Preserve the question references when revising a rule.

[Player experience](#1-player-experience) · [Objects](#2-objects-and-controls) · [Daily life](#3-daily-life-and-crafting) · [Economy](#4-ownership-and-economy) · [Restoration](#5-magic-destruction-and-restoration) · [Vale](#6-the-vale) · [World](#7-the-far-lands-and-competing-powers) · [Government](#8-settlements-and-government) · [Endgame](#9-endgame-and-replay) · [Source](#10-source-baseline) · [Delivery](#11-delivery-plan) · [Decisions](#12-open-decisions)

## 1. Player experience

**Q54, 120, 133, 136–165.** Wayfarer is a single-player RPG. PC is the primary target. Keep browser play practical where possible. Preserve simulation depth when a platform tradeoff arises. Multiplayer is outside the current plan.

The player starts as an individual in the Vale. A forced departure opens the wider game. While the player explores the surrounding lands, recruits displaced people and establishes a nation, rival powers compete for the finite world. They can conquer territory without the player present. An adventurer who ignores politics may return to find a familiar town under different laws. That changes the story and difficulty. It does not cause an automatic defeat.

The first priority is a world where the player can interact with ordinary objects. Picking up one apple should have consequences for the display, the seller’s inventory and the person who owns it. The same rules should survive a change of government.

## 2. Objects and controls

**Q1–11, 13–15, 31–35, 43–46, 48–54, 55–62, 92–93.** Apply these rules across buildings, settlements and wilderness. Halwick is the reference case.

| Player action | Expected result |
|---|---|
| Aim | Precisely select one apple among several. Identify the target by name, weight, value, owner and available actions. Never highlight every nearby object at once. |
| Tap | Perform the contextual action. An item for sale offers purchase in ordinary play. Sneaking permits theft. |
| Hold | Lift and carry the object in the world without adding it to inventory. Rotate, position, release or throw it. Strength governs lifting separately from inventory capacity. Companions can help. |
| Examine | Rotate and zoom the HD object. A player can discover a password, hidden object, clue or quest lead through close inspection. |
| Use Far Hand | Move objects at a distance according to weight, distance and magical skill. Witnesses can recognize theft by magic. |

Anything a person could reasonably pick up is a candidate for collection. Give it a material, description, weight and economic value. Separate each visible item in open containers. Closed storage has accessible contents governed by its lid, lock and permissions. Nested containers include the contents’ weight.

Objects collide, stack and fall. Players can reach higher surfaces by stacking objects, barricade a door with a table or attract attention by throwing a loose object. Impacts can cause damage. Fragile objects can break and produce recoverable material. NPCs investigate sounds and can clear obstacles. Furniture can move. Appropriate surfaces, ladders and buildings can be climbed. Windows, shutters, gates and doors operate independently.

Placement persists through travel and reloads. NPCs use the same dishes to serve customers, clear tables and put things away. An abandoned goblet may remain on a sill, its owner may recognize and retrieve it, or a passerby may steal it. Deliberately placed possessions survive resource resets. A player can furnish a home and claim an abandoned building.

## 3. Daily life and crafting

**Q7–11, 13–32, 63–68, 98–99.** Each example defines a reusable interaction wherever the same kind of object appears.

| Reference location | Expected play |
|---|---|
| The Wrong Cat | Collect individual dishes, food, utensils and bottles. Move chairs and tables. Work curtains, sit or sleep in accessible beds. Cook, add fuel, light a torch or put out the hearth. |
| Odda’s General Goods | Select individual fruit. Use scales to weigh goods, harvest hanging herbs and use ordinary merchandise such as cloth, baskets or pottery in crafting. Removing stock changes the display. |
| Coalhand’s Smithy | Read order tags and find work. Collect tools, materials and unfinished commissions. A project can be finished elsewhere. |
| Watch-House | Read warrants and evidence records. Maps and pins may reveal patrols, locations or quests. Keep evidence storage subject to its actual access rules. |
| Temple of the Four | Remove, replace or extinguish individual candles. Offerings can be stolen. Statues and relics can have histories, blessings and consequences for disturbance. |
| Mott & Nephew | Ledgers reflect actual accounts. Displayed valuables represent real property that can be taken. |
| Any settlement | Operate individual lamps. NPCs use the same furnishings and objects as the player. Both can enchant ordinary possessions and recognize unusual magical effects. |

**Smithing.** Tools are required. Most smithies supply them. Enchanted versions exist. The forge, anvil, wheel and quenching tub perform distinct functions within one combined minigame. The player need not walk between stations for each step. Each smith sets access terms through trust and personal rules, including free use or a fee. Missing equipment affects what the smith can produce.

**Food and drink.** Containers have volume. Players can pour, refill, drink and mix liquids, including potions and alcohol. Intoxication affects players and NPCs. Only Hardcore enables spoilage and preservation through methods such as drying, salting and smoking. Retain the optional hunger, thirst and fatigue settings.

## 4. Ownership and economy

**Q12–15, 23, 37–47, 69–84, 112–113.** Track ownership by individual, household, business, faction or nobody. Distinguish ownership from who currently holds an object. Players can select an owned item and ask to buy it. Warn about unauthorized handling before ordinary movement becomes theft. An explicit sneak action allows deliberate theft.

Owners remember possessions and where they last saw them. NPCs can investigate noise, identify conspicuous stolen goods, search for missing property, recover it and report losses. Poverty can increase the incentive to steal. NPCs clean and reorganize spaces. Companions form opinions about trespass, theft and vandalism. Trust applies universally, including to fences and the Thieves Guild. Players can found a criminal organization. The fence profession belongs to NPCs. **Open** — how a fence changes legal status and recognition of unique goods.

Merchants have finite personal and business funds. Display, stock and sale must agree. Suppliers travel. Shortages affect neighboring markets. Businesses can fail, close permanently or be bought by the player. Owners may hire managers. NPCs pay for replacements from an actual economy.

**Marta’s week.** If the inn is stripped, Marta raises prices across her offerings to finance replacement purchases. Target a week for restocking. A shortage of funds or goods can leave the inn understocked beyond that week. If the player sells her replacement plates, money changes hands and the plates appear at the inn. The original stolen plates remain wherever they went.

## 5. Magic, destruction and restoration

**Q31–36, 43–47, 85–100, 106–119, 122.** Wood, stone, plants and mineral deposits are usable resources. Damage to furnishings, glass, doors and buildings persists. Fire spreads between combustible objects. Water magic is the primary way to extinguish it. Frost also puts out fires and freezes liquids. Electricity interacts with water and conductive materials. Magic can repair damage. NPCs fight fires and may die permanently in accidents.

| What changed | Recovery rule |
|---|---|
| Harvested resources, including trees, plants and mines | Vary recovery time by resource. All ordinary renewal windows fit within 29 game days. Preserve the opportunity to harvest twice before the regional deadline. |
| Cleared dungeons | Renewal can include ordinary enemies, bosses and unique treasure within the same 29-day limit. Keep story consequences distinct from repeatable encounters. |
| Placed belongings, structures and settlements | Excluded from monthly replenishment. Elaborate player construction qualifies as a homestead and suppresses respawns within a protected radius. |
| Destroyed buildings | Magical foremen undertake reconstruction after a week. Labor, supplies and financing matter. A wealthy town may fund repairs. A small hamlet may have to find a sponsor. |
| Lost population or institutions | Survivors can relocate. Someone may eventually take over a dead character’s profession. A successor has a separate identity. Too few survivors can leave a settlement abandoned. |

A machine uses ancient magic to restore the world’s renewable resources. Its name remains open. Rod rejected “The Recount.” The workings and how people discover them are available for Writing to develop.

A foreman who trusts the player may ask the player whether to rebuild the original design or choose a different one. The player can work as a magical foreman, develop housing and even profit from rebuilding a place they destroyed. Survivors remember responsibility permanently. Reconstruction preserves the calamity’s influence on the region.

## 6. The Vale

**Q90, 100–110, 119–122, 128–135, 144. Timing clarified directly by Rod on December 15.** Use elapsed game days in the examples below. A displayed calendar that starts at day one needs an explicit conversion.

| Event | Standard rule |
|---|---|
| First major Vale storyline completed | Start the seven-day countdown. Preserve the current distinction between the route earned and the unresolved threat that takes the Vale. |
| Countdown expires | The Vale’s fall is unavoidable. Force the player out through one of four directions. The fall starts one shared 30-day regional clock. |
| No Vale quest trigger | The wizard calamity occurs after 37 days. **The 37-day rule applies only when the player fails to trigger the quests.** |
| Thirty days after the actual fall | Unprevented disasters in the other three directions transform their territories in their leaders’ images. Players can prevent those later disasters. Visiting another region neither pauses nor restarts this shared clock. |

**Timing tests.** Complete a line on day 5, lose the Vale on day 12 and resolve the outstanding regions on day 42. Under the clarified rule, complete on day 34 and the expected dates are 41 and 71. With no trigger, the wizard takes the Vale on day 37 and the same regional rule yields day 67. A save on either side of a deadline must resolve each event once. **Open** — define the behavior of a started but unfinished line at day 37 and simultaneous triggers. Keep those cases separate from the confirmed examples.

The four existing threads concern the Choir and the dead, Gharro and the Folly, Harron and the tower, and Dunmere and the river. Track what the player resolved, who survived, who fled and what each survivor knows. Writing can revise the cast without changing the clock. Link the exact cast and site IDs before scripting the secret outcome.

**Secret fifth outcome.** The player becomes the calamity by killing the four central storyline NPCs, destroying their associated homes, buildings or locations, and destroying the Vale’s population hubs. Keep the conditions secret. Incidental environmental causes are a possible later extension. The ruined region reflects the player’s actions, skills, alignment and magic. Include beneficial and harmful consequences. Play continues. The Vale can later be reclaimed and its new government and economy shaped by the player.

## 7. The Far Lands and competing powers

**Q102–105, 119–121, 124–125, 127–153, 166–172.** The Vale opens onto four surrounding lands and the seeded Far Lands. Use the existing world size choices. Each world is finite. Independent settlements can resist, submit, help an invader or grow into great powers. Displaced NPCs can found settlements without the player.

Choose one of ten personalities per calamity from the world seed. Preserve the calamity’s nature. The dragon remains particularly destructive. A leader’s personality and the other party’s disposition affect recruitment, subordination, alliances and destruction. Store a stable result across reloads. Ten specific personality descriptions per leader remain to be written.

Calamity leaders govern populations, operate economies, conquer regions, fight one another and can permanently eliminate or subordinate rivals. Multiple calamities may occupy one region, combine their effects, spread or fight over a crossing. The victors reshape local life. A holy knight and a necromancer can experience the same necropolis very differently.

Players can negotiate with, serve, betray, replace or ally with calamity leaders, and cause further calamities. Independent governments can become serious rivals. News travels with refugees, merchants, messengers and travelers. Delivery takes time. Keep the actual event distinct from what a given NPC has heard.

**Pacing.** On the first run, unlock the speed slider at the first regional calamity wave. In later runs make it available from the start so the player can change the early timetable too. The latest timing clarification ties that first wave to the Vale’s fall. **Open** — exact multipliers, how to handle a fully prevented wave and which ordinary simulation clocks scale with it.

## 8. Settlements and government

**Q44–45, 71–72, 106–118, 123–131, 146–147, 151–157, 178–180.** Let a player develop a home into a settlement and ultimately a nation. Recruit survivors, employ workers and invite specialists. The people saved in the Vale can change what a distant settlement is able to produce. Residents may leave if conditions deteriorate. Player settlements face the same regional risks as their neighbors.

Players can name a nation, select colors and an emblem, customize a capital, choose a government, set taxes and laws, define crimes and appoint officials. Allow extensive delegation so exploration can continue. Officials can become corrupt, disloyal or rebellious. Players can found guilds, religions, magical schools and criminal organizations.

Marriage and children are supported. Time moves too slowly for a mandatory dynasty system or a life cycle built around death from old age. Inheritance rules, aging rates and playable heirs have no approval.

## 9. Endgame and replay

**Q130–135, 145, 154–180.** There are many routes to victory. Conquest, diplomacy, economic influence, magic and defeating every calamity leader without governing their former territories are supported directions. The specific conditions and rewards for each route still need design.

**Any power reaching 70% world control triggers the final Makers storyline.** Count vassal territories and qualifying formal alliances. A player can delay the event by maintaining a balance of power. Once reached, the threshold remains triggered even after territory changes hands. The leading power can be a rival. Crossing the threshold begins the final story and does not automatically award victory or end play.

Both the Makers and their automated creation can oppose the player. Former enemies can cooperate against them. The player can negotiate, side with the Makers against the world or gain control of the restoration machine. Continue play after the ending.

**Replay.** Victory routes can confer different permanent benefits. New Game Plus supports selected carryover of equipment, skills, spells and companions. Discoveries can unlock races, professions and magic schools. Later runs can begin outside the Vale, including as citizens of calamity territories. Alternative starts need their own initialization rules for past events and clocks.

## 10. Source baseline

**Source review only, December 15.** Both release branches pointed to [d22778c](https://github.com/Lingsch/games/commit/d22778c1c32406df7ced4189014af100775ffae9). [News](https://github.com/Lingsch/games/blob/d22778c1c32406df7ced4189014af100775ffae9/wayfarer/js/news.js) identifies Build 16.14. Use the current production branch for later implementation checks. The handoff branch contains older game files.

| Area | What the reviewed source establishes | Next engineering check |
|---|---|---|
| [Fall logic](https://github.com/Lingsch/games/blob/d22778c1c32406df7ced4189014af100775ffae9/wayfarer/js/vfall.js) | The first completed line starts seven days. The tick uses the earlier of that due date and the 37-day limit. It can defer the transition indoors. | Remove the active-countdown cap when implementing the approved timing. Persist the actual fall date and derive the shared deadline from it. Decide how late quest starts behave. |
| [Interaction](https://github.com/Lingsch/games/blob/d22778c1c32406df7ced4189014af100775ffae9/wayfarer/js/game.js) | Focus scores nearby objects and entities. Taking an authored pickup can set `S.world.taken[o.id]`. Picking up a dropped item removes its drop entry. | Test two identical items with different owners. Keep a quest record’s identity through transfer, sale, loss and reload. |
| [HD art](https://github.com/Lingsch/games/blob/d22778c1c32406df7ced4189014af100775ffae9/wayfarer/js/art.js) | The room loader switches between the model and the drawn room. Existing gameplay objects have separate logic. | Verify individual geometry, prompts, collisions and fallback agree when a single prop moves. |
| [Far Lands](https://github.com/Lingsch/games/blob/d22778c1c32406df7ced4189014af100775ffae9/wayfarer/js/farland.js) and [Makers’ Ground](https://github.com/Lingsch/games/blob/d22778c1c32406df7ced4189014af100775ffae9/wayfarer/js/farmakers.js) | Seeded exploration and a hand-authored destination already exist. | Preserve existing saves and routes when adding territory changes and the threshold event. |

Earlier handoffs describe older release states. A model on screen, a dialogue draft or a planned system is insufficient evidence of a working interaction. Mark a feature live only after checking the release revision and its behavior.

## 11. Delivery plan

**Recommended sequence.** These are engineering and content proposals. This document does not authorize a build or publication.

| Priority | Owners and dependency | Test that demonstrates completion |
|---|---|---|
| 1. Preserve individual objects | Gameplay and Art agree on stable identities, movable parts and placement. Director coordinates the next model batch. | Select one apple at Odda’s. Move it and save. The original slot stays empty after reload and art mode changes. Its neighbors remain selectable. |
| 2. Target, examine and manipulate | Gameplay uses the object identities. Writing supplies one approved clue. | Distinguish purchase from theft. Rotate the object, discover the clue, place it elsewhere and retrieve it with Far Hand. Verify normal doors and NPC conversations still work. |
| 3. Ownership, daily use and economy | Gameplay connects inventory, ownership, trust and funds. Art supplies tool and furniture parts. | A sold apple leaves the display exactly once. Removing an essential tool changes available work. Marta can fund a replacement or remain short. |
| 4. Damage, restoration and housing | Gameplay separates renewal, reconstruction and player placements. | Advance through day 29. A mined deposit recovers. A homestead stays clear. A borrowed object stays with its holder. A rebuilt house retains the town’s changed allegiance. |
| 5. Vale and regional outcomes | Director resolves edge cases. Gameplay implements clocks. Writing supplies conditional outcomes. | Run the timing examples, cross regions, prevent one disaster, reload and verify the remaining outcomes. Check the hidden fifth route without exposing a warning. |
| 6. Nations and replay | Gameplay models distant decisions. Writing and Art reflect leadership changes. | A rival alliance crosses 70% once, loses territory and still triggers the Makers. Finish, continue, then start another seed with the selected unlocks. |

### Art handoff

Use the [Interactive Object Standards](Wayfarer-Interactive-Object-Standards.md) v1 for new batches. It specifies editable parts, persistent placement IDs, pivots, collision, upgrade variants and the example handoff for Odda’s. The game does not yet load these manifests.

Retain editable parts for objects players can remove or operate. Record the asset, placement ID, origin, hinge or grip, collision shape and supporting surface. Mark contents separately from their vessel. A combined distant model is acceptable if the nearby version and saved state agree. Avoid a permanent decorative copy of a collectible. Check empty shelves, opened shutters, removed furniture and the drawn fallback.

### Writing handoff

For an examinable record, identify its physical copy, owner, clue, discovery condition and who can learn it. Separate possession from reading and reading from telling another person. A replacement copy must not silently grant a clue twice or erase a fact someone learned. Keep the fate of an original witness separate from a professional successor. Track information carried by refugees and delayed messages. Use the actual fall date plus 30 days. Keep the fifth outcome and Makers trigger secret until earned.

### Gameplay and Director handoff

Use a stable ID per placed object and a separate item type. Preserve location, holder, owner, condition, contents and relevant event history. Test migration from existing saves. Simulate nearby physics in detail and reconcile distant changes when the player returns. Record a single authoritative transfer so the merchant display, NPC and inventory cannot each create a copy.

Gameplay should give Writing a tested answer for original documents, replacements and destroyed evidence before enabling record-dependent dialogue. Director should keep approved design, proposed content, tested builds and public releases visibly distinct.

## 12. Open decisions

| Decision | Current boundary |
|---|---|
| World control | The 70% trigger is approved. The proposed 40% territory, 35% population and 25% settlements formula remains unapproved. Define overlap between vassals and alliances so a region cannot count twice. |
| Clocks and secret outcome | Define the partial-quest case, tie order, alternate starts, exact NPC and settlement identifiers, and consequences if the player causes the fall personally. |
| Restoration | Name the machine. Set resource intervals within 29 days, define homestead qualification and radius, and distinguish renewed treasure from one-time quest rewards. |
| Economy | Decide how fences affect provenance, how merchants prioritize purchases during a shortage, and how an item becomes abandoned. |
| Content and replay | Approve the ten personalities for each leader, precise victory conditions, carryover limits and progression speed presets. |

**Maintenance.** Record the decision date, affected question numbers and the relevant source revision when a rule changes. Preserve superseded decisions in Git history. Keep proposed names and numeric tuning visibly provisional.

[Wayfarer](https://lingsch.github.io/games/wayfarer/) · [Game Hub](https://lingsch.github.io/games/) · [MMO](https://lingsch.github.io/games/mmo/)
