# The Invitation Game: progress

## Done
1. Project folder and GitHub repository.
2. **25 guests**: 6 rivers, 6 winds, 6 ancestors, 7 small gods. Each has tastes, a first visit with a choice, two later visits, a first uncalled visit, their own goodbye, a gift that stays in the house and changes on a later visit, and a line for the last night. 12 pairs can also turn up together.
3. **Rules**, tuned by simulating thousands of games.
4. **Real sky**: Pretoria's hour, the Moon worked out from the date (checked against published eclipse and full Moon times), weather from Open-Meteo.
5. **The house and screens**: every gift is drawn, the sky follows the real hour and weather, the save happens after every step, sound is optional.
6. **Playtesting**: whole games played through the real buttons at computer and phone size, and transcripts read from start to end.
7. **Online** at https://wehancoombs.com/invitation-game/ (GitHub Pages, updates by itself about a minute after each push).

8. **"Seems broken" fix, 24 December 2026.** The live page itself could not be made to fail. Two real faults turned up:
   - `index.html` opened on its own, as in the Claude app's file preview, was an empty green page, because the preview doesn't load the separate files. The game is now a single file.
   - On shorter windows the buttons sat below the edge of the screen, so the game could look stuck. The buttons now stay in view, and "More below" shows when there are more words.
   - Also: text no longer fades in from invisible, and a slow weather reply says "Looking up at the sky" and gives up after 3 seconds, not 5.

## What playtesting changed
- Attentive players never had an empty night, so they never met the cat. Now about one night in eight is empty for them.
- After a few empty nights in a row, someone becomes easier to please.
- The first night you leave the pen alone with a friend on the road, somebody always comes.
- Guests who know the way stop answering general letters, so new people get a turn.
- Goodbyes were shared between guests, and Lull, who never speaks, was speaking. Everyone has their own now.
- Signs, waiting lines and evening openings repeated too much. There are now more of each, and the things guests leave behind have lines too.
- Someone who politely wrote every single night never made the house loud. Letters night after night now always build up.
- On a phone the house scrolled out of sight. It now stays at the top.

## How long it is
About 14 to 23 evenings for someone paying attention, 22 to 48 for someone clicking at random. Someone who writes every night never reaches the ending, on purpose; the game tells them why, kindly.

## Next (ideas, none needed)
- Let a few people play it and see where they get stuck.
- A drawing or two for the empty nights.
- More pairs of guests.

## Decisions
- **One file, no libraries, no accounts.** `index.html` is made from `src/` by `node build.js`. Change `src/`, never `index.html`.
- **Everything is invented.** Nothing comes from existing myth, or from any of the owner's other projects.
- **You can't win by insisting.** The most desperate letter is never the best one.
- **The house keeps its own evening.** If it's really daytime in Pretoria, daytime people are on the road.
- **Any sky can reach the ending.** `tests/check.js` tries 2,100 kinds of weather, hour and Moon.
- **The Moon is drawn as seen from Pretoria**, so a growing Moon is lit on the left.
- **Commits use GitHub's private email alias**, so no personal address is in the public history.
