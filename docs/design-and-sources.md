# Prototype design and online research

Researched 29 October 2026 (Hong Kong). This is an implementation note, not a revenue forecast.

## Relevant references

- [Wobbledogs on Steam](https://store.steampowered.com/app/1424330/Wobbledogs/): a pet sandbox built around unusual creatures and surprising simulation outcomes. Useful genre precedent, not evidence this prototype will sell. We are not copying its assets, genetics, or physical simulation.
- [Goat Simulator developer postmortem](https://www.gamedeveloper.com/business/goat-simulator-post-mortem): an early gameplay video demonstrated demand before the full product. Applied as a small vertical-slice strategy, not a promise of virality.
- [Untitled Goose Game developer Q&A](https://www.gamedeveloper.com/design/behind-the-honk-an-i-untitled-goose-game-i-q-a): behavior understandable as a funny video can reach beyond game-trailer audiences. Applied through immediate character reactions and shareable postcards.
- [Godot saving games](https://docs.godotengine.org/en/stable/tutorials/io/saving_games.html): serialize only the state needed to restore play. The current implementation uses Node and JSON; a later Godot port should use its writable `user://` location.
- [MDN prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion): honor operating-system reduced-motion preferences. Implemented in CSS.
- [Steam Content Survey](https://partner.steamgames.com/doc/gettingstarted/contentsurvey): generated art consumed by players falls within pre-generated AI content disclosure. Keep the generation record and re-check the current survey before any Steam submission.

## Current design decisions

- A local web interface provides a quick playable prototype on the user's Mac without selecting a production engine prematurely. This is a deliberate prototype choice, not a claim that the project is Steam-ready.
- A pure game-state module supports deterministic tests and a future interface or engine port.
- In v0.2 all three companions are available immediately. Gentle care is optional; causing distress earns no care progression. No permanent damage, monetized rescue, or absence penalties. See `companion-direction.md` for the free-companion direction.
- Fast touching crosses stress thresholds (48: overwhelmed, 90: cracked). Cracks recover in 30 seconds, with a 6-second recovery after comfort. Additional pokes cannot extend the deadline.
- Recovery uses elapsed wall-clock time and works after restarting. Ordinary stat updates cap elapsed time at eight hours; clock rollback never creates negative growth. This is local single-player behavior, not an anti-cheat system.
- Miso's office humor, Moss's 社恐 wordplay, and Pip's radical definition of conservative are handcrafted prototype dialogue. English/Chinese writing needs native-player testing; full localization is not implemented.
- Save-on-action writes are serialized and atomically renamed; save files never enter Git. Read polling also updates saved time. Disk errors surface to the player.

## What to validate with players

Can a new player understand the creature without instructions? Do they choose to comfort it? Which reaction makes them laugh or take a screenshot? Does watching a clip make them want to try their own interaction? These are research questions, not validated outcomes.
