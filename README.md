# A Very Nini Christmas

A tiny 8-bit Christmas ski game with a real present at the end.
Plain HTML, CSS and JavaScript. No libraries, no build step, no server code.

## Before you send it

The gift is signed from Gigi. To change the name, edit `js/config.js`:

```js
YOUR_NAME: 'GIGI'
```

Leave it empty and the game says "ME".

## Play it on your computer

Double-click `index.html`.

## Put it online with GitHub Pages (free)

1. On GitHub, create a new **public** repository, for example `a-very-nini-christmas`.
2. Choose **Add file > Upload files** and drag in everything **inside** this
   folder, so `index.html` sits at the top level of the repository. Then **Commit changes**.
3. Go to **Settings > Pages**. Under **Build and deployment** choose
   **Deploy from a branch**, then branch **main** and folder **/ (root)**, and **Save**.
4. Wait a minute or two. Your game is at
   `https://YOUR-USERNAME.github.io/a-very-nini-christmas/`

All paths are relative, so any repository name works. A public repository and
its page can be seen by anyone with the link.

## Controls

| | |
|---|---|
| Ski | Left and right arrows, or A and D. On a phone, hold the left or right side of the screen |
| Start, enter, replay | Space, Enter, click or tap |
| Join the dance | Left and right |
| Mute | M, or the speaker button |

The workshop scene cannot be skipped, so the present is always a surprise.

## What is where

```
index.html
css/style.css            page around the game
assets/                  favicon and background pattern
js/config.js             the name on the gift
js/gfx.js                palette, pixel drawing, the font, particles
js/audio.js              chiptune synth, original tunes, sound effects
js/sprites.js            Nini, Santa, the elves and all the props
js/scene-ski.js          loading screen, title, ski run
js/scene-village.js      outside the workshop
js/scene-workshop.js     Santa, the dance, the big present (edit script() to change lines)
js/scene-card.js         the final Christmas card
js/main.js               game loop, input, scaling
```

All artwork and music were made for this game.
