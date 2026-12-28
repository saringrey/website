# Scroll and motion

Serve the repository root with a static HTTP server. The page has no build step.

## Input and layout

- The opening holds the name for 1.2 seconds, then uses a 0.85 second arrival and 1.25 second flights. The six featured stops follow home in the order of `FRONT` in `worlds.js`. The project list also works with arrow keys, Enter and Escape.
- A quick vertical flick on the opening canvas changes stops. Horizontal strokes turn or tear the artwork. The page itself never scrolls.
- The main screen is the whole site. The deck under the picture holds the project's name and line, All projects, one main button ("see the work" at home, "look inside" at a project with a file) and a thread of thin bars. Each stop runs through its own options, five seconds each (`DWELL` and `advance` in `showcase.js`, `kit` in `worlds.js`). The label beside the bars names the current option; pressing it, or keys 1 to 9, skips ahead. The cycle waits during a drag, under a resting pointer, on keyboard focus and behind All projects. It makes no sound of its own outside the music stops. The microphone and camera options wait for a press.
- What is inside a project is an `<article class="case">` in `index.html` whose id is the stop's `key`. `files.js` opens it in one dialog over the stage. To give another project a file, add an article with that id; the button appears by itself. Links to `#<id>` open files, the Back button closes them, and the old chapter addresses (`#uplink`, `#artifacts`) still lead somewhere: see `OLD`.
- On wide windows the sheet sits beside the stage, which steps aside. In a window up to 900px wide and taller than wide, the stage stays above the sheet, and stops drawing once the sheet covers it. The query is in `styles.css`, `showcase.css` and `stacked` in `files.js`; keep them the same.
- The sheet scrolls, not the window. `overflow: hidden` on a picture frame would make it the scroller for `view()` animations, so frames use `overflow: clip`.
- `--ink` on `<html>` is the current project's colour. Buttons, bars, numbers and the progress line all use it.
- Photo, camera, save, clip and the terminal are at the foot of All projects.
- The text about sarin shows whole on large windows. Up to 1150px wide or 760px high it shows one line at a time, turning with the objects on home. The query is in `showcase.css` and in `single` in `showcase.js`; keep them the same.
- Some iPhone browsers float their bar over the page without reporting an inset. `clearBar` in `showcase.js` spots them by the page's height and adds `is-under`, which keeps the controls above the bar.
- Horizontal drags turn specimens and smear images. A sideways swipe in the screenshot viewer changes frames. Vertical panning and pinch zoom remain native. The terminal listens to visual viewport changes only while open so the input stays above the software keyboard.

## Motion preference

`main.js` combines the operating system's reduced motion preference with the manual choice in `localStorage['portfolio.motion']`. System reduction takes precedence. The button at the end of sarin's own file (about) remembers a manual pause across page loads.

Read `document.documentElement.dataset.motion` at startup. Its values are `full` and `reduced`. Listen for `portfolio:motion` on `window` and read `event.detail.reduced` when it changes. The opening jumps directly between stops in reduced mode, and options change only on a press. Files open and close at once, pictures stay whole, and the models render on demand. Audio still requires a user gesture.

## Regression checks

1. Try the opening at 320 × 568, 390 × 844 and 568 × 246. Rotate mid-project and check the current stop, indicator, All projects and Enter.
   In phone and iPad layouts with controls below the art, check that the canvas ends 44 CSS pixels below the top of the controls' fade in both WebKit and Chromium.
2. At 768 × 1024, 1024 × 768 and in a narrow split window, open a file, scroll it to the end, go on to the next one and close it with the button, Escape, Back and a press on the stage.
3. Scroll over an image, then drag across it. Pinch in the viewer. Try the terminal with a reduced viewport height and both embedded apps in landscape.
4. Open `/#mari` and `/#uplink` directly. Back should reach the stage.
5. Test both motion states and reload.
6. With JavaScript disabled the files follow the stage as a page. Without WebGL the names on the main screen open them.
