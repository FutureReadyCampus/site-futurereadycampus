# Future Ready Campus — approved C final

The approved C concept is extended from 15 to 20 seconds. Published videos and posters are in `../../public/assets/motion/` (filenames prefixed with `frc-c-`).

## Deliverables

- `desktop.mp4`: 1920×1080, 20 seconds, 30 fps, 600 frames.
- `mobile.mp4`: 1080×1350 (4:5), 20 seconds, 30 fps, 600 frames.
- `desktop-poster.jpg`, `mobile-poster.jpg`: 10-second tool scene.
- `preview.html`: editable deterministic HTML/CSS motion source.
- `preview.html?mobile`: mobile composition.
- `render.cjs`: sequential Puppeteer frame capture.
- `assets/`: FRC cube outline logo, original FRC mark, and licensed SUIT font.

## Final ending

From 12.3 to 13 seconds, fade into the final ending. Hold fully visible from 13 to 19.2 seconds. Crossfade from 19.2 to 20 seconds to the exact initial background, masthead, stage indicator and footer, preserving a soft loop.

Exact approved wording (line wrapping changes by aspect ratio):

> 바이브코딩부터 AI 에이전트까지.
>
> 호기심이 배움으로, 만드는 재미가 자신감으로 이어지는 AI 교육을 지향합니다.
>
> Future Ready Campus
>
> 퓨쳐레디캠퍼스

## Mobile composition

This is a dedicated layout, not a crop: copy moves above the dimensional object, the camera origin and rotations change, the code phase moves up to clear its stage indicator, screen typography grows, and the ending uses a two-line heading and three-line description.

## Rendering

Requires Node.js, Chrome/Chromium, and FFmpeg. From this directory:

```sh
npm install --no-save puppeteer-core@25.19.0
# macOS Chrome is the default. On Linux or another install, set:
# export CHROME_PATH=/usr/bin/google-chrome
# To reuse an existing Puppeteer install instead of the package above:
# export PUPPETEER_MODULE=/absolute/path/to/node_modules/puppeteer-core
node render.cjs
node render.cjs --mobile
ffmpeg -y -framerate 30 -i desktop-frames/%04d.jpg -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -movflags +faststart -an desktop.mp4
ffmpeg -y -framerate 30 -i mobile-frames/%04d.jpg -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -movflags +faststart -an mobile.mp4
```

Frame folders are created automatically; existing frames are skipped. Delete `desktop-frames` and `mobile-frames` before rebuilding after source edits. Add `--stills` for the seven verification frames only. Only one browser is launched at a time. The first 369 unchanged desktop frames were reused from the approved C source. Remaining desktop frames and every mobile frame were freshly rendered. Capture waits for fonts, two animation frames, and compositor settling before screenshots.

## Reference

https://www.youtube.com/watch?v=H7vcFRCs13w&t=887 (14:47–19:25): independently editable layers, parallax, layered shadows, camera movement, and matched shape transitions. Original code-created paper/code/notebook assets adapt those principles; no third-party animal collage assets are used. The example is explicitly labeled a training prototype and never actually sends email.
