# Wayfarer Build 18.28.2

December 27, 2026 CT. [Loose-goods regression](t442_shelf.json) uses Odda's existing shelf with art disabled, an isolated Chromium save, and test positioning. It does not modify the public save or require the renderer to finish a frame.

The test buys one apple for two coins before opening Trade. In the earlier build, the player paid and received the apple, but Odda had no till entry. The new build starts her ordinary till and credits the two coins, for 302. The saved apple stays taken. Upon closing the shop in the fixture, the old build continued to quote and accept payment. The new build shows that the shop is shut, refuses a previously obtained quote, and leaves the bread in place during a normal Use action. A deliberately sneaking player can still take it. Its ownership mark says Odda. A visit after five days leaves the purchased apple absent while the shop is closed. Reopening restores the purchased apple. The stolen bread remains absent.

[Nearby and the detailed art](t415_nearby.json) covers the real Odda room, the Saltmarrow market stalls and Salter House. [Merchant shortages and timed deliveries](t429_trade.json) covers purse limits, replacement goods, returning a marked item through a fence and a delayed delivery. These tests use partial art and some staged positions, time and loss. A supplier carrying goods between settlements is still open.

The older t366 shelf fixture selects a potion from the room entrance. It failed its reach assertion on both the 18.28 baseline and the candidate. Its later shelf refill and object checks passed. The new fixture moves the player into reach before interacting.
