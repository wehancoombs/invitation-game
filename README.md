# The Invitation Game

A small, quiet browser game. You keep a house at the edge of a town. Each evening you have a few hours to get it ready (sweep, light lamps, cook, sing, sit still). Then you write an invitation, or don't, and wait.

You can't make a guest come. Letters carry, and too many of them make the house so loud that guests pass by. There's no score, no timer and nothing to buy. It ends when guests come without being called.

**Play it:** https://wehancoombs.github.io/invitation-game/

## How it works
- The guests are rivers, winds, ancestors and small gods. All of them were invented for this game.
- The real hour, Moon phase and weather over Pretoria East decide who is about tonight, wherever you're playing from.
- Your place is saved in your own browser after every step. Nothing about you is collected.
- Weather data by [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0). Like any website, Open-Meteo sees the internet address of whoever asks. If it can't be reached, the game carries on without weather.

## For anyone changing it
Plain HTML, CSS and JavaScript. No build step and no libraries: open `index.html`.

| File | What's in it |
|---|---|
| `js/guests.js` | The guests: tastes, words, gifts, and the visits two of them make together |
| `js/words.js` | Everything the house says |
| `js/engine.js` | The rules. The numbers to tune are at the top |
| `js/sky.js` | Hour, Moon, weather |
| `js/figures.js`, `js/scene.js` | The drawings |
| `js/main.js` | The screens |

Tests (need Node.js): `node tests/check.js`, `node tests/offline.js`, `node tests/simulate.js`. `tests/play.js` plays the real game in a browser by pressing its buttons. To try another sky, add for example `?sky=night,full,storm,hot` to the address.
