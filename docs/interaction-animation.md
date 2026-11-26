# The Nap Committee — interaction-first animation

Created 3 November 2026. A 26-second, square promotional concept with original nonverbal sound in the
Japanese-inspired cartoon direction. It uses original, editable vector drawings,
with the same Miso/Moss/Pip identities, patterns, and accessories as the prototype.

## The story

- 0–2.5s: Miso sleeps. Moss looks toward Pip and invites a little play.
- 2.5–8s: Pip hops, Moss returns a seed, and Pip's overenthusiastic volley wakes Miso.
- 8–12s: Miso startles and gets grumpy. Both friends stop and back away.
  The response is shown through a startled hop, a frown, and the others stopping.
- 12–18s: Moss brings a leaf blanket; Pip offers a snack. Miso softens.
- 18–22s: All three settle into a shared nap. Being together can also mean being quiet.
- 22–26s: Hold on the three friends sleeping together, without a title card.

The action is reciprocal: gaze follows the other character or seed; play causes a
reaction; the reaction changes both friends' behavior; the repair ends in a shared
state. Different independent idle loops would not tell this story.

## What's implemented versus proposed

The promotional scene is authored choreography, documented as a concept,
not gameplay footage. The exported film contains no text. It is not generative video, a physics simulation, or evidence
that the companions independently decide to play, apologize, or share a blanket.
The SVG source is deterministic, so it can be revised and exported consistently.

The actual habitat now also offers **Invite a friend**: two available creatures
move together and alternate little hops for six seconds. Both gain a little bond.
A sleeping, overwhelmed, recovering, or occupied friend is not recruited; a resting
initiator declines. Quiet mode and reduced-motion settings suppress the hop motion.
The longer seed/blanket/apology story is still a concept for deeper future behaviors.

## Player and exports

Open `/animation.html` on the local server or browser build. It has play/pause,
replay, a timeline, and an optional sound toggle. The visible interface uses icons. Reduced-motion users
start paused. It pauses its clock while the tab is hidden. It does not alter saves.

- MP4: 1080 × 1080, 24 fps, 26 seconds, H.264/yuv420p, with AAC nonverbal sound.
- GIF: 480 × 480, 10 fps, full story, looping, no audio.
- Poster: the shared nap.
- Contact sheet: eight frames showing the story progression.

The square composition leaves space around the action for common feed layouts.
No licensed music, downloaded assets, paid model calls, or external runtime service
is required. Publishing or sending it to creators is a separate step.

## Editing and reproducing

`public/promo/scene.js` owns the timeline, expressions, positions, and artwork.
`public/promo/player.js` is the browser transport. Gameplay's optional social action
is separate in `public/core/game.js`. The game remains dependency-free.

For optional offline video export, install Sharp in an authoring environment and
make FFmpeg available, then run:

```sh
node scripts/render-promo.mjs /absolute/output/folder
```

The script accepts `AUDIO_PATH` for a soundtrack WAV and `SHARP_MODULE_PATH` and `FFMPEG_PATH` environment variables if
the tools are installed outside normal resolution paths. This export used the
bundled Sharp runtime and FFmpeg 7.1 from imageio-ffmpeg 0.6.0. The helper packages
are not copied into the repository or distributed with the game. FFmpeg encodes the
frames; it does not generate the artwork.

References for the export tooling:
- https://sharp.pixelplumbing.com/api-constructor/
- https://github.com/imageio/imageio-ffmpeg

## Next animation iteration

The v0.4 revision removes all captions, dialogue, title text, and feet. Keep the
interaction readable through gaze, anticipation, and response timing; do not add
human-language dialogue. The exported soundtrack contains only original soft cues. A future vertical cut should
recompose the three actors rather than crop off a friend at either edge.
