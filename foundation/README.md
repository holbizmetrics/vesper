# Building Foundation

Run `python foundation/build.py` from the repository root. Use Python 3.10 or later. The builder verifies the V18.2 HTML and ZIP before extracting the embedded assets, libraries and vocal analysis worker. Edit the sources in this directory. Both generated files are release artifacts.

* Playlist owns the current selection, upload queue, object URLs and cancellation.
* PlaybackController receives commands and observes one browser media element. It discards stale play failures. The recording and analysis graph belongs to AudioEngine.
* PlaybackView connects the controls. The player starts before the 3D stage loads. The stage adapter coordinates track changes and asynchronous analysis.
* The large legacy stage still owns choreography, drawing, tracking and effects. Keep its future refactoring separate from transport fixes.

## Checks

Install Python packages `playwright` and `aiohttp` and provide Chromium on PATH or set BROWSER to the executable. Run `python tests/serve.py` in another terminal.

```sh
url=http://127.0.0.1:3910/foundation.html
python tests/playback.py "$url"
python tests/idle.py "$url"
python tests/startup.py "$url"
python tests/failures.py "$url"
python tests/playback.py "$url" --gpu --cycles 1
python tests/playback.py http://127.0.0.1:3910/acid-reactor.html --baseline
```

The main suite checks the media clock and samples the recording output. It disables WebGL to isolate playback. The shorter GPU test runs with animation and permits software WebGL. The failure tests deliberately block specific requests on the web build.

Extract downloads/Vesper-V19.zip into an empty directory. Serve that directory alone on localhost and run tests/playback.py with the URL ending in /Vesper-V19.html. Also check native speaker output and file opening on the target device. Browser automation cannot verify physical speakers.
