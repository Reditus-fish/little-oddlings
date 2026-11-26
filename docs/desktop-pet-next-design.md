# Little Oddlings desktop pet · next design

## Desktop design · 12 November 2026

### Direction

**A tiny creature that has a place on your desk and a personality when you play.** Give it a home it reliably returns to. Make the toy ball the quickest way to see what makes Miso, Moss and Pip different.

v0.10 already has a floating macOS pet, corner rest, cursor play, shared snacks, illustrated emotions, hidden scenes and a toy invitation. The toy currently gives each pet the same short round. The next iteration can show character through that existing interaction and make ordinary work sessions more predictable.

## What informed the design

- **The character makes the clip.** On X, [QUBI’s Manato download post](https://x.com/qubi_arts/status/2120329582486356048) showed about 16.5K views and 18 replies, including short reactions and interest in other characters. [Shark N](https://x.com/Bunix_Studios/status/2119753606211547602) showed about 8K views and 9 replies. [Wiwa](https://x.com/OneEndlessWorld/status/2120138983426732528) showed about 3.4K views and led with a hop and changing ears. These fan-made pets also have recognizable characters and a shared platform, BUG Clicker. For Little Oddlings, a distinctive movement is a way to establish attachment to original characters.
- **A calm pet can have a surprising reaction.** [Silvervale’s launch on X](https://x.com/_Silvervale_/status/1823622452871618851) put head pats and plushies next to a gag about flinging the pet. It showed about 501K views when checked. That post had an established creator and a longer time to accumulate views than the recent examples. The design cue is the readable contrast between a calm baseline and a brief, chosen action.
- **Give the pet a predictable footprint.** [Desktop Mate](https://store.steampowered.com/app/3301060/Desktop_Mate/) uses the desktop as part of its staging by letting characters sit on windows. [Rusty’s Retirement](https://store.steampowered.com/app/2666510/Rustys_Retirement/) sets aside a screen edge and offers a slower Focus Mode. In the [Michitop classroom study](https://edwardyi.me/pdf/Michitop_Paper.pdf), 13 people completed a follow-up after a three-day macOS trial. Some wanted richer interaction while also asking for less intrusive roaming and a return to the starting spot. That small study gives us a usability question to test directly.
- **Keep the reason to interact clear.** [Bongo Cat](https://store.steampowered.com/app/3419430/Bongo_Cat/) connects typing to an immediate visual response and cosmetic rewards. [VPet](https://store.steampowered.com/app/1920960/VPet/) offers broader care and Workshop support. Our equivalent short loop is deliberate: roll a ball, see a character-specific response, then get back to whatever you were doing.

The X counts are snapshots from a small, engagement-filtered set of posts. Views and replies show that a clip reached people. They do not tell us which motion caused that reach, how many people installed the pet, or whether they kept using it.

## 1. Remember a home perch

Use the existing home control and explicit dragging. In quiet desk mode, dragging an ordinary, idle pet to a new spot saves that as its perch. The home control parks at the saved spot. First launch uses the existing lower-corner placement until the user places the pet. Store the perch in desktop preferences, separate from creature care.

- Quiet desk mode is the default on a fresh install. Resting, breathing and blinking continue. Automatic invitations and roaming wait until the user turns on Lively mode in the existing menu.
- The pet can still be patted or invited to play at its perch. After a manual round, it settles at the same place. Keep the existing sound toggle and click-through recovery in the menu.
- If the monitor is removed or its visible area changes, fit the perch inside a visible display and respect the Dock and menu bar. Repositioning from a display change does not silently replace the saved preference.
- A hidden, paused, or cursor-following pet keeps its existing rules. Returning to the perch never takes keyboard focus. Reduced Motion uses a stationary settle.

## 2. One ball, three reactions

Reuse the patterned ball, current click or Enter interaction, and the existing invitation lifecycle. Keep the ball visually identical across every beat. Use the eyes and body as the main cue, with nonverbal sound only when enabled. One deliberate nudge gets one short scene.

- **Miso, the careful catcher.** Leans in and tracks the ball. It taps the shell and stops. Miso squashes slightly, then peeks over it and blinks in relief.
- **Moss, the overeager jumper.** Crouches, hops too early, and misses the ball. It lands with a soft squash while the ball rolls past. Moss looks back a beat late, then settles.
- **Pip, the quiet thief.** Looks away until the ball draws close. Pip glances sideways, scoots it under the brim of its hat, and tries to look innocent with the ball still peeking out.

Target about 3–4 seconds from nudge to settled pose. Leave a brief beat between anticipation, contact and reaction. Keep the motion inside the current pet window; the punch line should read in a crop around the pet. Preserve the no-response path: an ignored invitation expires without a mood or care penalty. Escape, hide, pause, dragging, and cursor-follow mode interrupt a round cleanly. Reduced Motion shows equivalent anticipation and outcome poses without the hop or rolling sweep.

## 3. Make it easy to try and show

Use the existing first-launch controls to make the ball discoverable. The ball button starts a round on demand, so a player can swap pets and repeat it without waiting for an idle timer. Use the same beats in the browser pet preview to test the animations and make a short capture on a clean background.

For the first preview, show the same ball nudged toward all three pets and hold each reaction long enough to see it. A local recording from the preview is enough to test whether the clip makes sense. A clip exporter and downloadable costumes can wait until players ask for them.

## What to validate before shipping

1. Build Moss’s reaction and the return to the perch first. Use them on a normal work session to check whether the pet obscures clicks, takes focus, wanders from its perch, or makes sound unexpectedly. Check position after relaunch and when the saved monitor is unavailable.
2. Add Miso and Pip once Moss reads cleanly. Show the three clips muted and without labels. Ask viewers what happened and which creature they would try again. If viewers miss the action, fix staging and timing before adding effects.
3. Verify manual start, keyboard nudge, timeout, cancel, Reduced Motion, and changes of pet or mode in the browser preview and the packaged macOS app. Reuse the existing scene exclusion rules so snacks and toy play cannot run together.
4. Compare quiet and lively modes in a few short play sessions. Ask whether participants found the ball by themselves and whether they wanted the pet nearby while working. Record observations before making claims about retention or deciding to build a larger habitat game.
