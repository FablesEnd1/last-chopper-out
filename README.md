# Last Chopper Out

A pixel art getaway race for two players on one keyboard, with split screen and computer racers. A homage to Getaway Shootout, with its own art, crooks and maps.

![The title screen](screenshot.png)

## Playing

There is nothing to build. Start any small web server in this folder and open the address it gives you:

```
python3 -m http.server
```

You need to be online, because the physics library loads from the web.

| | Lean and leap (a tap goes up, a long hold goes low and far) | Weapon |
|---|---|---|
| Player 1 | hold W or E, let go to leap | R |
| Player 2 | hold I or O, let go to leap | P |

A, D, S and the arrow keys work too. Esc pauses and M changes the sound.

- **Race:** fourteen maps, first to 3. The first crook aboard sets the ride moving straight away, and anyone quick enough to catch it scores too. A tie is played on until somebody is ahead.
- **Duel:** ten arenas, first to 5. Knock the other player off.
- **Brawl:** a platform fighter for one keyboard. Ten fighters with their own special moves, six stages, 2 to 4 fighters. The more damage somebody has, the further they fly. Player 1: WASD, F attack, G special, H shield. Player 2: arrow keys, K, L and ; On a phone or tablet there is a stick and four buttons on the screen.

Both targets can be changed in Settings.

## The code

- `js/maps.js`, `js/acts.js`: the maps, arenas and moving parts
- `js/sim.js`: rules, physics, weapons and computer racers
- `js/art.js`, `js/scenery*.js`, `js/stage.js`, `js/light.js`: all the drawing, made in code
- `js/view.js`, `js/fx.js`, `js/critters.js`, `js/replay.js`: camera, display, effects, sound and replays
- `js/brawl.js`, `js/brawlart.js`, `js/brawlview.js`: the Brawl mode (rules, painting, display and screens)
- `js/trial.js`: time trial and the ghost of your best run
- `js/type.js`: the pixel lettering
- `js/title.js`, `js/ui.js`: the menus, keys and main loop

## Credits

- Physics: [Planck.js](https://github.com/piqnt/planck.js)
- Typefaces: Jersey 10 and Silkscreen, from Google Fonts
- Sounds: some made in code, the rest edited from CC0 packs on OpenGameArt by rubberduck, Kenney and aquinn
- Main tune: Jetstream Joyride by Technodono (CC0)
