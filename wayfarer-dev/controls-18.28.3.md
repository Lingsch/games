# Wayfarer Build 18.28.3

December 27, 2026 CT. The PC build now reads standard browser gamepads. The gamepad uses the existing rules for movement, combat, object interaction and menus. The System page lists the bindings. Title and paused cards accept controller focus and confirmation.

## Coverage

- [Controller input](t443_pad.json) supplies a standard-mapped gamepad over the browser API. The scenario checks title and news, stick dead zones and walking, camera input, attacks, block, sprint, cast, jump, dodge, object use, pack navigation, unplugging and reconnecting, focus loss, and ignoring unknown mappings. Movement and attacks require neutral input after reconnect or returning focus.
- [Controller with the title renderer running](t443_pad_frame.json) uses the normal animation loop and checks selecting, opening and closing the news panel from the title. The controller is still simulated.
- [Title rendering](t423_backdrop.json) and [keyboard and menu performance](t424_pc.json) exercised paused cards, keyboard tabs, resize and return to play. The measurements use Chromium with software WebGL and partial art.
- The mixed bandit, archer and chanter fight left one opponent standing in the group combat test both before and after this update. The other three fights passed in both runs. The same 17 targeted group-combat assertions passed. The mixed fight needs another balance pass.

A physical controller, gamepad rebinding and full-art graphics performance have not been verified. Name and seed entry still use the keyboard or touch input. The campaign acceptance run remains open after early earned-money checks.
