# Status — Porchlight (working title)

## Request (as typed)
/gamegen I want a game about Halloween in which you select from a small collection of costumes and go trick or treating around a large down, probably pixely, maybe 3/4 overhead view. The town should have dozens of houses. Each house likes a given costume more/less and you get more/better candy the more they like your costume. A bunch of other kids are also trick-or-treating. You can bribe other kids to swap costumes if you have enough candy, and once you gain a costume its in your initial set next time you play. Costumes have powers and some costumes cost more than othes. There should probably be like 50 total costumes, though maybe any given run of the game only includes 20-50 with more as levels get harder. Costumes can repeat a bit, maybe with color swaps in a given run. Not every house has candy every game. The streets should probably layout differently each game. Any house with candy has a pumpkin in the yard, and once you trick-or-treat there with the costume that house likes best, it becomes a jack-o-lantern so you know, and you get that jack-o-lantern in your jack collection. For a given run you can solve it by properly matching up enough houses. In early runs you may only need 10, but as you do better there are more. More houses offer candy on future runs, but you need more jack-o-lanterns to solve that board. it's fundamentally a puzzle game in which you're trying to match the costume to the house while keeping the most candy and there should always be the right costumes on the board to fulfill enough houses and you can always get more candy by re-trick-or-treating a house after a while, so you can always solve a board, but it gets harder as there are more kids and you need more houses. There should be music and effects and some costumes should have fun powers. Once you've gotten a house's jack-o-lantern instead of having a pumpkin it starts with that jack, just not lit yet, and if you go near it it'll let you just switch to the right costume, so you don't have to resolve every house every time if you don't want. In the final run you use every costume and match it to the right house and all the kids dance with you Thriller style and you all share the massive candy haul or something.

## Later requests
- `/gamegen --feedback on --publish --no-confirm` (run for the owner on 2026-11-13): add "Report a bug" (player bug reports as GitHub issues) and publish the update.
- 2026-11-14: Report a bug: updated to the fixed form (gh-feedback 2026.11.14)
- `/gamegen:gamegen --fix all --publish --no-confirm --out porchlight` (2026-12-08) — #1: The Cinders show as "the Cinderss" (https://github.com/zeveck/porchlight/issues/1)
- `--gamepad` ("Do --gamepad everywhere"; 2026-12-11)
- `--fix` (2026-12-11) — #2: The closet can't reach its last row of costumes (https://github.com/zeveck/porchlight/issues/2)
- `/gamegen --fix #3 --publish --no-confirm` (2026-12-12) — #3: How to play, page 2: the pink badge covers part of the title (https://github.com/zeveck/porchlight/issues/3)

## Settings
- Platform: both (default) · Target: web (default) · Scope: medium (default; the request is content-heavy, so 50 costumes are made in sprite sheets) · Budget: $20 (default) · Rounds: 2
- Feedback: on (shortcut Ctrl+Shift+F)
- Gamepad: yes
- Folder: gg-test1 (was essentially empty)

## Available
- OpenAI (imagegen2, anim8gen): ok · Gemini (nanogen): ok · ElevenLabs (audiogen): ok, restricted key; plan settled by first sound = PAID (128 kbps worked), no credit line
- Python3 + Pillow (installed during preflight) · playwright-cli: ok · node: ok

## Phases
- [x] Preflight
- [x] 1 Brief — design/BRIEF.md written
- [x] 2 Design — GAME_DESIGN.md
- [x] 3 Design review — round 1 (player, builder, art/sound): 30 findings, all fixed by the refiner; converged (no open must/should), round 2 skipped
- [x] 4 Assets — anchor, 50 costumes (5 sheets), houses, props, title, icon, 4 songs, 27 sfx: $5.80 total
- [x] 5 Build — game/src/*.js (ES modules): town generator, world sim, renderer, UI, finale; finale BPM measured 116 / 0.04 s
- [x] 6 Play-test — nights 1 (fresh save, tutorial), 4 (seed 4001) and 8 (seed 8001, full collection) finished by the real-key driver (design/solutions/driver.js); rules-test.js checks knocks/powers/float; phone landscape+portrait, touch stick + 2-finger A; save/mute persist; offline ?sw=1 OK; 1600-seed generator test 0 failures. Fixed: lit-house priority over kids, door-step priority, dropped key presses on frames with no update, tutorial prompt position on touch.
- [x] 7 Final review — 2 must-fix + 15 others fixed and re-verified (see REVIEW_LOG.md)
- [x] 8 Wrap up — social card, README, Pages workflow, game served

## Fix (2026-12-08): issue #1, then publish

- [x] #1 household plural: a family name ending in s takes no second s (data.js; 9608b7f). Text-only proof: collection screen with the Cinders focused ("The Cinders love the Knight. Jack collected!"), no console errors; the porch prompt uses the same name. Random draws unchanged, so no replays. Fresh review: no defects.
- [x] pages.yml moved to the current two-job template (cache exclusions kept); published 2026-12-08, live check desktop + phone, issue closed by the push.

## Change (2026-12-11): controller support (`--gamepad`)

- [x] The whole game by controller, PlayStation names first (game/src/gamepad.js; the buttons' jobs are in main.js, "controller"). Play-tested with a pretend controller: every screen and menu, night 1 and The Big Night to the end. Without one, play is identical except the title's "Press any key or button, or click". Published.

## Fix (2026-12-11): issue #2

- [x] #2 closet scrolling (ui.js, drawWardrobe): the view keeps the focused costume off the edge rows, so the next row is always shown, and the rows just outside the view stay reachable by keys and the controller; when there are more rows than fit, a column gives way to up/down arrows for the mouse and touch. Proof, all 50 costumes, desktop 1280x720, phone upright 390x844 and sideways 844x390: the last costume picked by keys before a night, by mouse/touch with the arrows, and by controller in the closet at home; keys back up to the first. A closet that fits looks the same as before (screenshots compared; only the moving street differs). Fresh review: one finding, fixed (after scrolling with the arrows the focus stayed on a hidden costume, so the next key press scrolled back; the focus now moves along with the view), re-tested: arrows then keys reach the last costume at all three sizes.

## Fix (2026-12-12): issue #3, then publish

- [x] #3 How to play, page 2: the kid's badge moves beside the kid's head when the panel is wide, or stays above it with the picture moved down on a narrow phone, so it never covers the title. On the same screen, a paragraph that wraps to three lines (narrow phones) no longer runs into the next one, and the panel fits its text and the controller hints: taller where there's room, wider on a sideways phone, and on the shortest screens (740x360) the picture shrinks so the text never runs into the buttons. Text/menu proof: all three pages at 1280x720, 800x600, 844x390, 740x360, 667x375, 390x844 and 360x640, with and without a controller (standard and not), no console errors. No play code touched, so no replays.

- [x] Change (2026-12-27): "Report a bug" files reports itself through the shared report server, with the screenshot, Speak and the controller in the form, on gamegen's report.js. Holding Create for a second opens it from anywhere (Create did nothing before). The controller in use is the one being pressed, not the first listed.
- [x] Fix (2026-12-30): sound comes back after the computer's sound fails. The game used to stay silent until it was reloaded; now the next key press, click or controller press starts it again. Found while looking into gamegen #101; checked by making the sound really fail in Chrome (one failure, and failing again as it restarts), with the keyboard and with only a controller.
