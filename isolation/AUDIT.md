# Playback audit

| Date | Target | Pass | Findings | Disposition |
|---|---|---|---|---|
| 2026-12-17 | V19.0 | Prior result verification | Partial. The earlier seek test set media time directly. A clean Brave Linux run with software WebGL took 13.41 seconds for the automated Playlist click. The local rewind measurement was 18.6% against a 15% target during playback. Elapsed time can affect that measurement. | Replaced direct time assignment as the sole seek evidence with an additional gesture test. The persistent missing menu and wrong audio on the reported device remain unexplained. |
| 2026-12-17 | V19.1 | Workflow and failure checks | Song selection, local file selection, real timeline drags and pause/resume are independently testable. A slow first frame can occur during startup. | Keep a native player available and wait for repeated slow frames before suspending graphics. User experience on the original device remains unverified. |

The person operating the player needs predictable controls during the show. Listeners need uninterrupted audio. A paused stage during sustained overload preserves playback at the cost of visual motion. Future maintainers should keep the high-load and no-stage checks separate and report both. A simulated media clock cannot establish audible output or acceptable latency on every machine.
