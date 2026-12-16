# VESPER V9 · Vocal Sync

[Launch VESPER](https://holbizmetrics.github.io/vesper/) · [Download V9](https://raw.githubusercontent.com/holbizmetrics/vesper/main/downloads/Vesper-V9.zip) · [Download all nine versions](https://raw.githubusercontent.com/holbizmetrics/vesper/main/downloads/Vesper-Collection-V9.zip)

A music visualizer and camera-controlled 3D performer. Start the demo with Play, or use **Load audio** to choose music on your device.

## Sing with an isolated vocal track

1. Open **Studio · V9** and choose **Load full song**. Select the final mix.
2. Select **Load isolated vocals**. Use the vocal stem exported from the same timeline, including any lead-in silence.
3. When the analysis finishes, select **Play from start**. For a close-up, choose **Avatar** in the View menu.

The mix plays and drives the concert. The isolated stem is analyzed locally, stays silent, and is excluded from recording. Loading another song clears the stem. The main **Load audio** button queues songs, so use the two Studio buttons to pair a mix with a vocal stem.

Use **Earlier** and **Later** for timing corrections or adjust **Mouth opening** to taste. With lip sync enabled the stem controls the mouth while the webcam can still control head movement and blinks. Turn off lip sync to mirror your mouth. The classifier estimates mouth shapes from audio. Sustained notes and layered voices may produce less precise shapes.

## Run locally

Open `docs/index.html` in a current desktop browser with WebGL 2. For all nine versions, keep the HTML files together and serve the folder locally with `python -m http.server 3000 --directory docs`. Open http://localhost:3000 in your browser.

## Perform

Use **Studio → Mirror face** for a close-up. Face the camera with relaxed lips for two seconds. Camera modes include facial mirroring, gaze following, upper-body dance and The Awakening. For dance mode, step back until both wrists and elbows are visible. Select reduced effects for less motion and flashing.

Audio and camera processing run locally. Camera and live audio require browser permission. Recording saves the rendered stage and active audio, which may include your microphone if you selected it.

## Host

The static GitHub Pages source is `/docs`. No build step is needed. HTTPS or localhost is recommended for camera access.

## Components

The HTML files include Three.js with its MIT notice where used. Camera-enabled versions bundle MediaPipe Tasks Vision and landmark models and include the Apache 2.0 license.

V9 includes the MIT-licensed [HeadAudio](https://www.npmjs.com/package/@met4citizen/headaudio) 1.1.0 classifier, MFCC and ring buffer modules and mixed English model by Mika Suominen. The offline worker uses these components to generate time-aligned mouth shapes. The license is embedded in the HTML.
