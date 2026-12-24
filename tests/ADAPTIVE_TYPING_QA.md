# Go with Growth — adaptive typing coach consolidation, 24 Dec 2026

## Development & Test only
Branch: development/adaptive-typing-tutor. Student.html is explicitly configured for the existing Test Supabase project using its publishable client configuration, never a service credential. Do not merge the Test config into Production. main and Restore-QA untouched; Razorpay HOLD. Previous checkpoint: 1cef1c819a4eb6b2d273128bcce4f4ea7d7a6043.

## Reproduce
- Node: `node tests/adaptive-typing-coach.test.cjs`, `node tests/adaptive-typing-dom.test.cjs`.
- Real browser (where Playwright and Chromium are installed): `CHROMIUM_PATH=/path/to/chromium node tests/adaptive-typing-browser.cjs`.
- On the authenticated Test Student portal, open Typing Studio → Personal Typing Coach. Verify physical English keyboard; English / Hindi spoken instructions depend on the OS/browser installed voices. Existing Hindi-script IME/InScript/Remington route is unchanged, not a newly implemented Hindi-script adaptive coach.
- Complete 3 active foreground minutes and interactive keys; then guided 10+ minutes with at least 80% overall and recent accuracy and minimum 30 attempts. Try weak and confident students. Guided hints/voice fade on mastery, resume if accuracy drops. Individual independent practice and assessment are silent. Assessment is a self-practice estimate; the legacy premium/SSC examination gates and scoring are not changed.
- Complete 15-minute practice; reopen portal and verify same history. On a second device with the same Test account verify cloud history. Different account must not see it. Try offline then reopen online. Completed history persists (latest 100 on client); unfinished session is checkpointed on this device approximately every 15 seconds and on pause/navigation, and resumes paused; cross-device sync is for completed sessions. Browser focus/visibility pauses current session.
- Preserve published module guides without video, existing separate module guided practice, course modules, free/premium tests and existing Hindi-script keyboard route.

## Observed
- Engine: 14 suites passed; 1,200 generated passages checked; 60,000 simulated strokes at 200 WPM over four virtual 15-minute sessions, no stroke loss. Engine CPU timing is not a device responsiveness guarantee.
- Synthetic DOM: 3 suites passed, including 1,000 dispatched input events, bilingual speech API calls, pause, disposal, assessment edit and silence.
- Static Student.html inline JS: 10 scripts syntax checked, only typing integration, test client config, and coach-specific activity-write throttling changed.
- Test Supabase: migration installed; transactional SQL checks passed own insert/read, idempotent duplicate retry, denied update, denied forged ownership, invalid guided completion, denied cross-user read, staff and anon. Rolled back synthetic rows. Security advisor contained no finding naming the new table.
- Real Chromium launch unavailable here (/usr/lib/chromium/chromium missing), so visual layout, actual OS speech, authenticated end-to-end Data API and real-time hardware latency/manual full-duration QA remain **not verified**. Browser script provided; do not call these tests passed.
- Existing master acceptance register is not re-certified; adjacent feature end-to-end regression is still required before Production. No production release requested or performed.

## Recovery / deployment boundary
Revert the development branch change to prior checkpoint if required; do not overwrite main. Test migration creates only a new telemetry table and role-check helper. To retire it, archive data first, revoke access, then remove the new table/function via an explicitly approved migration. Never restore the production database for this feature. This client-written telemetry cannot grant access, roles, premium or official scores. Production migration/release needs separate safety checks and approval.
