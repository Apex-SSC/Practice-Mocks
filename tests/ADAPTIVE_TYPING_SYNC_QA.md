# Go with Growth — synchronized interactive coach (24 Dec 2026)
## User acceptance feedback
Previous voice was disconnected from the next highlighted key and practice felt insufficiently interactive. Replaced periodic speech polling with a one-cue controller. Keystroke, physical finger, current target, voice, and feedback are coordinated.

- Beginner introduction: 3 interactive stages; each requires at least 60 seconds and 8 correct actions. The stage remains until the learner qualifies. Old unfinished intro drafts restart; completed qualification and other sessions remain.
- A correct key entered while its cue is speaking is captured once; the screen keeps that key until the voice ends, then advances. Wrong keys during listening are not penalized. Stale end/error callbacks cannot advance a later cue. Voice failure or absent language voice switches to visual guidance; replay retries. Voice is browser/OS speech, not recorded audio.
- Short, distinct practice missions include F/J, left/right hand, alternating hands, spacing, words, weak keys, and rhythm. Complete with at least 80% to advance; otherwise repeat. Progress, streak, and truthful encouragement visible. Voice/hints fade on sustained control and return on difficulty; independent practice/assessment are silent. Physical keydown is primary and beforeinput fallback supports virtual keyboard. Existing cloud schema unchanged; no production changes.
- Shifted symbols map to the physical key; correct/incorrect visual feedback; no per-keystroke network writes. Student script cache version updated.

## Verified test evidence
- 18 engine suites: PASS, including staged timing, mission progression and repeat, hold while cue active, 12 curriculum levels, 1,200 passages, 60,000 simulated strokes at 200 WPM with zero lost.
- 8 voice controller suites: PASS, including delayed start/end, early buffered response, old callbacks, language switching, timeout/error fallback, pause and repeated key.
- 3 mocked DOM interaction suites: PASS. Includes real event-handler dispatch, 1,000 physical keydown events in silent practice, Hindi selection, voice toggle, exact target, correct edits and disposal.
- Real-browser test script updated. Chromium binary unavailable and remote cloud browser could not access the local host in prior acceptance, so actual device sound/latency and live authenticated sync are NOT claimed as verified. Test package contains in-browser checks and interactive preview.
- Existing earlier access and lifecycle regression evidence preserved. No database migration in this patch. No Production, main, Restore-QA or Razorpay changes.
