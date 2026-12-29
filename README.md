# Last Chopper Out

A pixel art getaway race for two players on one keyboard, with split screen and computer racers. A homage to Getaway Shootout, with its own art, crooks and maps.

![The title screen](screenshot.png)

## Playing

There is nothing to build. Start any small web server in this folder and open the address it gives you:

```
python3 -m http.server
```

It works without the internet: the physics library and the typeface are in `lib`.

| | Lean and leap (a tap goes up, a long hold goes low and far) | Weapon |
|---|---|---|
| Player 1 | hold W or E, let go to leap | R |
| Player 2 | hold I or O, let go to leap | P |

A, D, S and the arrow keys work too. Esc pauses and M switches the sound off and on. The first time you play, a short lesson teaches the leap.

Controllers work everywhere, in the menus too: press any button to join. One player can use a controller while the other stays on the keyboard, and the game shows the buttons or keys for whatever each of you is holding. Settings has music, effects and screen shake separately, and you can change the keys.

- **The Big Score:** for one, or for two together. You have robbed the bank and everybody wants the bag. Six getaways and a last roof: after each getaway you can spend some of the money and choose one of two ways on. Hits spill money and anybody can pick it up. Miss a ride and half the bag is gone; miss three and it is over. The crooks remember who robbed them. The last chopper has one seat.
- **Race:** fourteen maps, first to 3. The first crook aboard sets the ride moving straight away, and anyone quick enough to catch it scores too. A tie is played on until somebody is ahead.
- **Duel:** ten arenas, first to 5. Knock the other player off.
- **Brawl:** a platform fighter for one keyboard. Ten fighters with their own special moves, six stages, 2 to 4 fighters. The more damage somebody has, the further they fly. Player 1: WASD, F attack, G special, H shield. Player 2: arrow keys, K, L and ; On a phone or tablet there is a stick and four buttons on the screen.

- **Practice:** any map, no rivals, and the whole path of your leap is drawn.
- **Time trial:** one player against the ghost of their best run.
- **Watch:** in The Big Score, the game plays a whole run by itself. It also starts after a while on the title screen.

The targets for Race and Duel can be changed in Settings.

## The code

- `js/maps.js`, `js/acts.js`: the maps, arenas and moving parts
- `js/sim.js`: rules, physics, weapons and computer racers
- `js/art.js`, `js/scenery*.js`, `js/stage.js`, `js/light.js`: all the drawing, made in code
- `js/view.js`, `js/fx.js`, `js/critters.js`, `js/replay.js`: camera, display, effects, sound and replays
- `js/brawl.js`, `js/brawlart.js`, `js/brawlview.js`: the Brawl mode (rules, painting, display and screens)
- `js/score.js`, `js/scoreview.js`, `js/finale.js`: The Big Score (rules, the shop's pictures and the front page, the last roof)
- `js/input.js`: keys, controllers and the prompts for them
- `js/lesson.js`: the lesson
- `js/trial.js`: time trial and the ghost of your best run
- `js/type.js`: the pixel lettering
- `js/title.js`, `js/ui.js`: the menus, keys and main loop

## The 3D test

`brawl-3d` is a separate test of Brawl in 3D. It has to be built once, with Node:

```
cd brawl-3d
npm install
./build.sh
```

Then open `/brawl-3d/` on the same web server. `bake.sh`, `models.sh` and `sim.sh` are only for changing it; each says what it does in its first lines.

## Credits

- Physics: [Planck.js](https://github.com/piqnt/planck.js) 1.5.0 (MIT, license in `lib`)
- Typefaces: Silkscreen in the game (SIL Open Font License, in `lib`), Lilita One in the 3D test, both from Google Fonts
- 3D test: Three.js, and animations by Quaternius (CC0)
- Sounds: some made in code, the rest edited from CC0 packs on OpenGameArt by rubberduck, Kenney and aquinn
- Main tune: Jetstream Joyride by Technodono (CC0)
