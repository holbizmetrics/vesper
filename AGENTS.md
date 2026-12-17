# Vesper engineering agreements

Preserve released pages, archives and their assets. V18.2 at 05a68c6 is the
visual and behaviour reference for Foundation. Give each release its own
URL and ZIP. Keep private recordings, test media and camera frames local.

## Change one responsibility at a time

1. Write a reproducible regression test first. Record how the baseline behaves.
2. Name the state owner and the rule it protects. Keep pure calculations simple.
   Compose small components. Use classes when they enforce a real invariant.
3. Route all playback requests through the controller. Browser events determine
   actual playback. Keep user intent separate. Only the latest selection may
   affect state. Pause preserves position. Stop rewinds. Analysis is optional.
4. Keep views and renderers as consumers. The stage may read the media clock.
   A graphics or analysis failure must leave the player usable. Retain error
   names, operation and actionable recovery without logging private file paths.
5. Keep unrelated behaviour stable. When a regression is found, narrow the
   change, document what was reproduced and retest the original failing path.

## Verification

Run the browser suite against the served page and extracted standalone file.
Check actual media, position and signal after resume. Exercise the visible
controls with animation running too. Compare identical poses and timestamps
when changing visual output. Record browser and hardware limitations.

Run the PCLA structural drift check on changed source modules when available.
Inspect warnings manually, especially around closures, generated bundles and
third-party code. Preserve the reason when handling failures. A class count
cannot establish encapsulation.

Keep maintainable sources separate from generated releases. Build both outputs
from the same playback modules. Review the staged file list before publishing.
