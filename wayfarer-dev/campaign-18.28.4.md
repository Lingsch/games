# Wayfarer 18.28.4

December 27, 2026 CT. This pass used isolated saves in the Node test harness. It covers the game's quest actions, inventory, reward gates and save restoration.

A new character receives a sealed quest parcel for Harron. The ordinary jam recipe still makes food. An existing stage-10 save can deliver its old jar, or return to Sister Maren for a replacement if the jar is missing. Last Ember counts edible provisions and leaves quest items in the pack. Maren's reward and Harron's gift can only be collected once.

## Earned-money replay

| Quest or event | Purse afterwards |
| --- | ---: |
| New human Sellsword | 30 |
| Report the toll-house to Ilse | 70 |
| Finish the jam errand | 100 |
| Collect the Old Greymane bounty | 160 |
| Give the second ledger to Edwin | 240 |
| Give the coin die to Ilse | 640 |

The game quoted 263 coins for the steel sword and kite shield. The scenario checks prices and affordability. It supplies the bounty kill and quest-item pickups to the quest system, so travel, obtaining the ledger and defeating the Ossuary encounters still need a Fair playthrough. It supplies no coins, equipment upgrades or experience. The previous browser's Rowan save was unavailable. This replay reconstructs the earlier milestones through the starting game rules and dialogue actions.

Run `node wayfarer-dev/t444_campaign.mjs` from the game repository. The test checks the standard opening purse, three independent save slots, lost- and retained-jar cases, repeat callbacks, ration exclusion and the Warden's coin-die choice after reload.
