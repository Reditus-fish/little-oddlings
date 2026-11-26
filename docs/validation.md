# Validation — v0.2, 30 October 2026

`npm test`: 11 tests passed on the development Mac, using the Node test runner and
a temporary local HTTP server. The HTTP tests require permission to bind localhost.

- Rapid pats trigger distress; repeated pats cannot extend recovery; comfort heals.
- All friends start available; care credit is limited to one action per three seconds.
- Time away does not reduce fullness; clock rollback does not reverse saved time.
- Invalid actions and malformed save structures are rejected without mutating input.
- v1 migration preserves care, bond, outfits, and existing progress. The HTTP test
  verifies the original v1 file is preserved before startup writes v2.
- All 15 personality/object reactions execute, including naps, snacks, and gathering.
- Furniture movement bounds, quiet-mode suppression, and no ambient-message backlog.
- Real HTTP malformed JSON/origin validation, concurrent actions, persistence,
  restart recovery, furniture state, and private-file isolation.

`npm run build`: succeeded. The output uses browser storage and excludes the old
UI archive. The local HTTP server and user data are outside the distribution.

Browser-only preview checked in the Codex in-app browser:

- Garden and bedroom rendered with all three creatures and five objects.
- Miso's notebook interaction displayed the expected personality line.
- Quiet mode, bedroom selection, soft artwork selection, and keyboard furniture
  movement survived reload. The plant moved from x=74 to x=72 and retained x=72.
- Both live art renderers worked; cartoon restored as the preferred presentation.
- PNG export produced a 1200×760 image, opened and visually inspected successfully.
- The narrow viewport layout was visually inspected. No cross-device claim is made.

Limitations: no packaged desktop binary, always-on-top overlay, public hosting,
Steam integration, cross-platform device matrix, full localization, or player study.
Public release readiness is not evidence of audience traction. The original v0.1
checks and art history are superseded by this validation for the current engine;
prior concept art remains preserved. The archive is a visual reference, not a
separately supported release.


## v0.3 — 3 November 2026

- Verified the copied v0.2 target repository first: all 11 prior tests passed.
- Updated suite: 15 tests pass, including reciprocal playdates, sleeping boundaries,
  the animation's cause/reaction/repair sequence, and finite deterministic state for
  all 625 frame boundaries from 0 to 26 seconds.
- The MP4 contains 624 frames at 24 fps (26 seconds), 1080×1080, without audio.
  Also exported a 480×480 GIF, poster, and eight-frame storyboard; inspected the
  grumpy and shared-nap frames and the complete storyboard visually.
- Browser check: playback starts, chapter buttons seek and pause, and scrubbing
  reaches the grumpy reaction. The player presents the concept-footage disclosure.
- Actual habitat check: Invite a friend produced two animated residents and the
  expected shared line. No browser warning/error logs appeared during these checks.
- Existing user data was not replaced by the isolated browser-test save.
- No public deployment, announcement, or upload to social platforms was performed.

## v0.4 — 4 November 2026

- 17 automated tests passed in the working source, including deterministic nonverbal
  audio, bounded amplitudes, legless artwork, and the wordless desktop surface.
- Built a native macOS application using Swift, AppKit, and WKWebView. Its JavaScript
  bundle passed syntax validation. The app loads bundled files and runs without a server.
- Native UI checks confirmed rest pose, character switching, hopping toggle, and sound
  toggle. A separate QA save stored the selected character and care progress.
- The film was re-exported without words, subtitles, dialogue balloons, or feet.
  It remains authored concept choreography, with an original nonverbal soundtrack.
- Current native build is for this Apple Silicon Mac. Multi-monitor, other macOS
  versions, Intel builds, and distribution notarization remain unverified.
- Final native relaunch restored the previously selected green creature from the
  independent QA save. Rest displayed its closed eye and flattened body; sound
  restarted muted. Saved a screenshot of this native window.
