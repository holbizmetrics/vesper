# V19.1 Isolation

Run `python -B isolation/build.py` from the repository root. This reuses the Foundation templates and player, with separate HTML and ZIP outputs. The initial poster was rendered from Vesper V19.0. No camera frames are included.

The deck offers a native player connected to the same media element as the concert controls. Users can choose a song, seek and upload files before loading Three.js. Selecting Start 3D stage activates scripts stored in a template. The stage still shares the main thread. A single expensive draw or script can delay interaction. The scheduler lowers render resolution after a costly draw and pauses the stage after three consecutive draws over 180 ms. This also stops visual updates to recordings. Audio can continue. Player opens the deck again.

Use the Foundation test prerequisites and local server. Set BROWSER to the target Chromium-based browser. Run each command with the URL of the local build.

```sh
url=http://127.0.0.1:3910/isolation.html
python tests/gestures.py "$url" --gpu
python tests/isolation.py "$url"
python tests/stage-load.py "$url"
python tests/playback.py "$url"
```

Gestures checks actual foreground input and playback position. Isolation injects graphics failure. Stage-load exercises the real renderer with a deliberately slow canvas. The playback suite samples the audio graph. These checks do not establish what reached a particular physical speaker.
