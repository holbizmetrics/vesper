# VESPER · Avatar Studio

[Launch VESPER](https://holbizmetrics.github.io/vesper/) · [Download V8](https://raw.githubusercontent.com/holbizmetrics/vesper/main/downloads/Vesper-V8.zip) · [Download all eight versions](https://raw.githubusercontent.com/holbizmetrics/vesper/main/downloads/Vesper-Collection.zip)

A music visualizer and camera-controlled 3D performer. Start the demo with Play, or use **Load audio** to choose music on your device.

## Run locally

Open `docs/index.html` in a current desktop browser with WebGL 2. For all eight versions, keep the HTML files together and serve the folder locally with `python -m http.server 3000 --directory docs`. Open http://localhost:3000 in your browser.

## Perform

Use **Studio → Mirror face** for a close-up. Face the camera with relaxed lips for two seconds. Camera modes include facial mirroring, gaze following, upper-body dance and The Awakening. For dance mode, step back until both wrists and elbows are visible. Select reduced effects for less motion and flashing.

Audio and camera processing run locally. Camera and live audio require browser permission. Recording saves the rendered stage and active audio, which may include your microphone if you selected it.

## Host

The static GitHub Pages source is `/docs`. No build step is needed. HTTPS or localhost is recommended for camera access.

## Components

The HTML files include Three.js with its MIT notice where used. Camera-enabled versions bundle MediaPipe Tasks Vision and landmark models and include the Apache 2.0 license.
