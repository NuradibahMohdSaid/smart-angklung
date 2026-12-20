# Smart Angklung Project Development Plan

## 1. Project Goal

Develop four phone-mounted angklung instruments for **SKM4314 Multimodal Interaction**.

The completed system will let four players:

- Choose from four assigned notes using their phone screens.
- Shake to trigger and shape the selected note.
- Perform together through speakers or a mixer.
- Demonstrate web, touchscreen, accelerometer, and optional gyroscope interaction.

The final concert performance will be 3 to 5 minutes long and will use 16 prepared angklung sound samples.

## 2. Scope

### In Scope

- One browser-based web application shared by all four phones.
- Four-player note menu and 16 playback pads.
- Accelerometer-based shake strength and shake speed.
- Shake hysteresis with separate start and stop thresholds.
- Player-specific pads and screen colours.
- GitHub Pages deployment over HTTPS.
- Loudspeaker or mixer playback with wired connections.
- Four bamboo frames, phone holders, and safety straps.
- Song selection, rehearsal, and 3-to-5-minute concert.
- Written report covering:
  - Concept.
  - Interaction modalities.
  - Sensor use and data processing.
  - Note mapping.
  - Testing results.
  - Team roles and responsibilities.
- Optional tilt-based echo, mute area, and vibration where supported.

### Out of Scope

- A native Android or iOS application.
- ESP32 or Arduino sensors.
- Bluetooth speakers as the primary audio connection.
- Additional notes beyond the 16 prepared samples.
- Advanced instrument construction beyond four safe, playable phone mounts.

### Minimum Complete Concert Scope

If time is limited, the following are mandatory:

1. Pads play the assigned notes.
2. Shake starts and stops sound without flickering.
3. Hard shakes are louder and brighter than soft shakes.
4. All four phones perform in the selected song.
5. The physical mounts safely hold the phones.
6. Wired audio and a rehearsal plan are ready.

Tilt, mute, vibration, and other enhancements can be omitted if they interfere with core reliability.

## 3. Planned System

```text
Player -> Touchscreen / Accelerometer / Gyroscope
       -> Browser Web App
       -> Shake and Volume Processing
       -> Speaker or Mixer
       -> Audience
```

| Player | Pad 1 | Pad 2 | Pad 3 | Pad 4 |
|---|---|---|---|---|
| 1 | G3 | D4 | A4 | E5 |
| 2 | A3 | E4 | B4 | A#4 |
| 3 | B3 | F4 | C5 | A#3 |
| 4 | C4 | G4 | D5 | F#4 |

## 4. Team Roles

Recommended role allocation:

- **App and Interface**
  - Player menu.
  - Four large pads.
  - Player colours.
  - GitHub Pages deployment.
  - System diagram contribution.
- **Motion and Interaction**
  - Motion permission handling.
  - Accelerometer shake detection.
  - Start and stop thresholds.
  - Gyroscope echo.
  - Sensor and data-processing report contribution.
- **Sound**
  - Loading and playing all 16 WAV samples.
  - Volume and brightness control.
  - Speaker, cable, and mixer testing.
  - Sound-mapping report contribution.
- **Frame and Music**
  - Bamboo frames and phone holders.
  - Safety straps and cable clearance.
  - Song selection and arrangement.
  - Concept, modality, and testing report contribution.

All four team members perform and should understand the complete app and instrument.

## 5. Development Phases

### Phase 1: Approval and Repository Setup

**Goal:** Confirm the project approach and establish a shared working environment.

Tasks:

- Obtain lecturer approval for the phone sensors.
- Confirm that accelerometer, gyroscope, and touchscreen use is accepted.
- Confirm VS Code, GitHub Desktop, Chrome, Safari, and GitHub access.
- Use the main branch as the shared source.
- Add the web application files to the repository.
- Keep all sound assets in `angklung_samples_ready/`.

Verification:

- Lecturer decision is recorded.
- Every team member can fetch and push repository changes.
- The repository contains no conflicting or accidental local test files.

### Phase 2: Minimal Web Application

**Goal:** Build a reliable tap-controlled prototype.

#### Implementation Plan

Complete the work in this order so audio and note mapping are proven before polishing the interface:

1. **Verify the audio assets**
   - Inventory the 16 intended note samples and confirm their filenames, formats, and mappings.
   - Resolve any mismatch between note names in the player table and filenames before wiring playback.
2. **Build the page structure (`index.html`)**
   - Add a player selector, Start button, status area, and four large note pads.
   - Give each pad an accessible name that includes its note.
3. **Add the responsive interface (`style.css`)**
   - Make the pads easy to tap in portrait orientation and while holding the frame.
   - Apply a clear player-specific colour and provide visible pressed/playing states.
4. **Implement app state and audio (`app.js`)**
   - Map each player’s four pads to the correct samples.
   - Require the Start action to initialize browser audio before pad playback.
   - Make repeated taps predictable: retrigger that pad’s note, and stop any previous note playback if it is still active.
   - Update the status area with the selected player, note, and audio state; report unavailable or failed audio clearly.
5. **Verify locally before deployment**
   - Test every player/pad mapping and all 16 notes in a desktop browser.
   - Check the layout at phone-sized portrait dimensions and reload for missing-asset errors.
   - Record any browser or asset issues before moving on to Phase 3.

#### Phase 2 Checklist

Update this checklist at the end of each Phase 2 work response. Mark an item complete only after its verification passes; note blockers beside the relevant item.

- [x] Confirm the 16 sample files, filenames, formats, and note mapping.
- [x] Create `index.html` with player selection, Start, status, and four note pads.
- [x] Create `style.css` with responsive portrait layout, large touch targets, and player-specific styling.
- [x] Create `app.js` with player/pad mapping and Start-gated audio playback.
- [x] Implement and verify predictable stop/retrigger behaviour and visible audio/note status.
- [x] Test all 16 notes and player mappings in a desktop browser.
- [x] Check phone-sized portrait layout and confirm reload produces no missing-sample errors.
- [x] Phase 2 acceptance passed; ready to begin Phase 3 deployment.

Verification:

- All 16 notes play in desktop browser testing.
- The Start button is required for each phone before audio playback.
- Pads remain usable in portrait orientation.
- Pad touch targets are large enough for use while holding a frame.
- Reloading the app does not produce missing-sample errors.

### Phase 3: Online Deployment

**Goal:** Make the app accessible through the phones over a secure connection.

#### Implementation Plan

Complete the release and checks in this order:

1. **Prepare the release**
   - Confirm Phase 2 acceptance checks are complete.
   - Review and push the tested app and its sample assets from `dev`.
   - Merge the reviewed changes into `main`; publish only the verified `main` branch.
2. **Enable GitHub Pages**
   - In the repository's Pages settings, choose deployment from the `main` branch root.
   - Wait for the Pages deployment to finish successfully and copy its HTTPS URL.
3. **Smoke-test the deployed site**
   - Open the HTTPS URL in a desktop browser and reload it.
   - Confirm the page, styles, script, and all sample files load; check the browser console for errors.
   - Start audio and test the player selector and pads.
4. **Test on phones**
   - Open the HTTPS URL on all four phones; test Chrome on Android and Safari on iPhone as applicable.
   - Select each phone's assigned player, tap Start, and test all four pads.
   - Check the portrait layout, audio playback, and browser console/network errors.
   - Record the device, browser, result, and any issue below before closing the phase.

#### Phase 3 Checklist

Update this checklist at the end of each Phase 3 work response. Check an item only after its verification passes; record any blocker or test details beside the relevant item.

- [x] Document the Phase 3 sequence and acceptance checks.
- [x] Confirm Phase 2 acceptance; locally test all 16 player/pad mappings and sample loads; push the release candidate from `dev`.
- [x] Open a `dev` to `main` review PR: [PR #1](https://github.com/NuradibahMohdSaid/smart-angklung/pull/1).
- [x] Merge the reviewed release into `main` through [PR #1](https://github.com/NuradibahMohdSaid/smart-angklung/pull/1).
- [ ] Enable GitHub Pages from the `main` branch root and confirm deployment succeeds. **Blocked:** current GitHub access is `WRITE`, not `ADMIN`; the Pages API returns 404. A repository admin must enable Pages.
- [ ] Record the published HTTPS URL in the README. **Blocked until Pages is enabled.**
- [ ] Smoke-test the deployed page, styles, script, samples, and audio in a desktop browser. **Blocked until Pages is enabled.**
- [ ] Test the deployed app on all four phones using Chrome on Android and Safari on iPhone as applicable. **Blocked until there is a live HTTPS URL and device access.**
- [ ] Confirm each phone can start audio and play all four pads for its assigned player. **Blocked until there is a live HTTPS URL and device access.**
- [ ] Confirm there are no unresolved asset, script, or browser errors; record device/browser results. **Blocked until deployment testing.**
- [ ] Phase 3 acceptance passed; ready for on-device Phase 4 testing.

**Deferred to Phase 4:** Motion permission prompts are not a Phase 3 acceptance requirement because shake detection has not been implemented yet. Request and test motion permission after an explicit Start action during Phase 4.

**Phase 3 acceptance:** The published HTTPS app loads on all four phones without installation, each phone can start audio and play its assigned notes, and no unresolved deployment or asset errors remain.

**Scheduling note:** Pages setup may be deferred while app development continues. Keep Phase 3 open until the live HTTPS site and phone checks pass; real sensor-permission and shake tests on phones still require HTTPS.

### Phase 4: Shake Detection

**Goal:** Replace tap-only playback with controlled shake interaction.

Tasks:

- Request motion permission only after an explicit Start action.
- Read acceleration magnitude or acceleration change.
- Calculate a shake-strength value.
- Use separate high and low thresholds:
  - High threshold starts or retriggers the selected note.
  - Low threshold stops or fades the selected note.
- Apply hysteresis and an entry delay to reduce accidental flicker.
- Map shake strength to volume and brightness.
- Map faster shaking to faster rattle or retrigger intervals.

Verification:

- Staying still produces no sound.
- Soft, medium, and hard shakes produce clearly different behaviour.
- Typical accidental movement does not trigger repeated notes.
- Sound stops within a defined and consistent delay after shaking stops.
- Both Android and iPhone tests pass.

#### Implementation and Verification Plan

Phase 4 development can continue in the CDE without completing the administrative Phase 3 deployment work. The current app already implements shake playback; the remaining work is to verify it and tune it against real devices.

1. **Confirm the local baseline**
   - Recheck Start-gated audio and motion access, note selection, permission denial, and tap-preview fallback.
   - Exercise synthetic motion for stillness, sustained start, direction-change retriggers, release, and player/note changes; check the console and mobile-width layout.
   - Record the browser and results; fix and re-test any CDE-reproducible issues.
2. **Prepare real-phone testing**
   - Arrange a secure HTTPS origin accessible to the phones and Android Chrome and iPhone Safari devices. The repository admin handles the deferred Phase 3 Pages setup; do not treat deployment as completed until verified.
   - Record each phone model, OS, browser version, player assignment, orientation, and permission result. Test granted and denied motion access where the device permits, including retry and tap-preview fallback.
3. **Check real shake behaviour**
   - For each phone, verify all four note selections, quiet stillness and normal handling, soft/medium/hard response, shake-speed retriggers, and stopping after motion ends.
   - Starting acceptance targets: 30 seconds each of stillness and normal handling without unintended playback, and sound stopping within 500 ms after intentional shaking ends. Record failures and measured stop delays rather than assuming the implementation's 180 ms release timer is the complete delay.
4. **Tune and repeat**
   - Use the initial thresholds below as starting points. Adjust only when supported by device results, then repeat the local regression and affected phone checks on both platforms.
   - Make a preliminary check with all four players; record device-specific observations and any remaining issues. Phase 7 contains the formal player-by-player calibration and its 90% success criterion.
5. **Close Phase 4**
   - Record evidence and resolve or explicitly defer issues; pass Phase 4 only after both platforms and all four players have been checked. Keep Phase 3 deployment acceptance separate.

#### Phase 4 Checklist

Update this checklist at the end of each Phase 4 work response. Mark implementation items complete after local verification; keep device-specific items open until tested on real phones.

- [x] Document the Phase 4 sequence, proposed phone checks, and acceptance targets.
- [x] Request motion permission only after Start; denied permission leaves tap-preview playback available.
- [x] Implement touch note selection, separate start/stop thresholds, entry delay, and hysteresis.
- [x] Implement shake-strength volume/filter mapping and direction-change retriggers with a minimum interval.
- [x] Verify synthetic motion start, retrigger, stop, permission denial, preview fallback, and mobile-width layout in a desktop browser.
- [x] Recheck the local baseline, including player/note changes and console errors; record results and address any regressions.
- [ ] Obtain access to a secure HTTPS origin and Android and iPhone test devices. **Pending deployment/access; admin handles Pages.**
- [ ] Test motion permission, retry, preview fallback, and live shake response on Android Chrome and iPhone Safari; record device and browser details.
- [ ] Test all four note selections, stillness, normal handling, shake strength/speed, and stop delay on both platforms against the targets above.
- [ ] Perform preliminary soft, medium, and hard shake checks for all four players; tune and repeat regression tests if needed. **Formal calibration remains in Phase 7.**
- [ ] Phase 4 acceptance passed; ready for Phase 5 enhancements.

**Local recheck (20 December 2026):** Desktop Electron/Chromium 150 on localhost passed Start gating, simulated permission denial and retry, tap preview, synthetic stillness, entry delay, start, direction-change retrigger, stop, and player/note changes. A 390 × 844 viewport had no horizontal overflow; no sample-load or console errors were observed. Fixed a prematurely cleared playing indicator and stale player-change status; `node --test tests/phase4.test.js` passes both regression tests. Synthetic events do not establish real-phone performance or calibration.

Initial shake thresholds are 3.0 m/s² to start and 1.5 m/s² to stop; treat them as starting values, not calibrated settings.

### Phase 5: Expressive and Optional Features

**Goal:** Add the enhancement features only after the core interaction is stable.

Tasks:

- Add gyroscope-based tilt echo.
- Add a touch-held mute area.
- Add player-specific colours.
- Add vibration if supported and if time remains.
- Re-test the core shake interaction after every enhancement.

Verification:

- Optional features do not delay note playback.
- Optional features do not cause accidental shake retriggers.
- Safari behaviour is recorded for unsupported vibration.

### Phase 6: Physical Instrument and Audio Integration

**Goal:** Prepare four safe, playable, synchronized instruments.

Tasks:

- Build four lightweight bamboo frames.
- Add tight phone holders.
- Add safety straps.
- Keep touch pads within thumb reach.
- Keep the speaker and charging port clear.
- Test each frame above a cushion before testing in the performance area.
- Use wired cables instead of Bluetooth.
- Select the required phone adapters.
- Use an audio mixer for a shared speaker if necessary.
- Match the loudness of all four phones.

Verification:

- A hard shake cannot move or eject the phone.
- Straps, holders, cables, and charging connections remain secure.
- Audience-facing volume is usable and balanced.
- Audio begins with no noticeable delay.

### Phase 7: Shake Calibration

**Goal:** Establish thresholds that work for all four players.

Tasks:

- For each player, perform 10 soft shakes.
- For each player, perform 10 medium shakes.
- For each player, perform 10 hard shakes.
- Record:
  - Missed intended notes.
  - Accidental notes.
  - Duplicate retriggers.
  - Soft, medium, and hard sensor readings.
  - Phone model and orientation.
- Adjust thresholds.
- Repeat testing until almost every intended shake works.

Verification:

- At least 90 percent intended-response success for the final player-by-player test.
- No repeated false activation during normal holding or standing still.
- Thresholds are saved or documented for the demo device setup.

### Phase 8: Song, Rehearsal, and Concert Preparation

**Goal:** Achieve a stable repeatable performance.

Tasks:

- Choose a song that fits the assigned note ranges.
- Create a clear note and timing arrangement.
- Rehearse slowly first.
- Increase tempo only after all players can trigger notes reliably.
- Target a 3-to-5-minute performance.
- Rehearse the complete piece twice without stopping.
- Prepare an offline or hotspot-based network fallback.
- Build a concert checklist.

Verification:

- One complete rehearsal can be repeated twice.
- Every player knows the selected player number and pads.
- Sound, cables, mounts, and motion access are confirmed before performance.

### Phase 9: Report and Final Demonstration

**Goal:** Complete the project documentation and demonstrate the full system.

Tasks:

- Document the concept and inspiration.
- Include the system diagram.
- Explain all modalities and sensor signals.
- Include the note layout.
- Describe audio processing and sound mapping.
- Add shake-calibration results.
- Credit Parking Sun and CC BY 4.0.
- Describe the bamboo construction and safety measures.
- Include the team role split.
- Create a final concert checklist.

Verification:

- Every team member reviews the report.
- Audio credits and sample modifications are accurate.
- Every major status claim is supported by test evidence.
- All four instruments work on stage.

## 6. Testing Strategy

### Desktop Testing

- Verify all 16 notes.
- Verify the player mapping.
- Verify that two notes cannot unintentionally share an incorrect file.
- Verify Start, stop, retrigger, and volume controls.
- Verify layout at phone-like viewport sizes.

### Android and iPhone Testing

- Test HTTPS loading.
- Test motion permission prompts.
- Test orientation and browser rotation lock.
- Test touch pads while holding and shaking.
- Compare loudness and shake behaviour.
- Test with silent mode off and audio volume up.

### Physical Testing

- Perform hard-shaking tests above a cushion.
- Verify holder tension, straps, cable clearance, charging access, and frame balance.
- Check that the phone does not become loose during repeated performance.

### Concert Rehearsal Testing

- Run one complete timed rehearsal.
- Repeat a complete rehearsal without a pause.
- Confirm cable, mixer, and phone backup readiness.
- Confirm Do Not Disturb and screen sleep settings.

## 7. Deliverables

1. Browser application:
   - `index.html`
   - `style.css`
   - `app.js`
2. Deployed GitHub Pages URL.
3. Four bamboo frames and phone holders.
4. 16-sample audio setup.
5. Motion calibration data.
6. Selected song arrangement.
7. Final written report.
8. Completed live performance.

## 8. Schedule

Use the following target sequence; exact dates should be agreed between the team members:

| Phase | Target |
|---|---|
| 1. Approval and setup | Immediate |
| 2. Tap web prototype | Early |
| 3. Deployment and phone testing | After prototype |
| 4. Shake detection | After deployment |
| 5. Optional features | Only after core app is stable |
| 6. Physical and audio integration | Parallel with shake testing |
| 7. Calibration | Before first full rehearsal |
| 8. Song and rehearsals | Final project period |
| 9. Report and performance | Immediately before concert |

## 9. Risk Register

| Risk | Impact | Response |
|---|---|---|
| Browser motion permissions fail | Core shake interaction unavailable | Require explicit Start; test HTTPS; handle denial clearly |
| iPhones differ from Android devices | Calibration may not transfer | Separate thresholds and test on all phones |
| Accidental shaking retriggers samples | Performance becomes unreliable | Use hysteresis, thresholds, retrigger delay, and low-pass processing |
| Phone slips out of frame | Injury or equipment damage | Safety strap, tight holder, cushion testing, hard-shake test |
| Audio delay or volume mismatch | Ensemble timing is poor | Use cables, mixer, and loudness calibration |
| GitHub Pages or Internet failure | App may be unavailable | Hotspot, backup phone, and cached local server plan |
| One team member misses work | App or report becomes blocked | Keep roles small and cross-train all members |
| Optional features delay the core app | Concert scope becomes unstable | Drop tilt, mute, and vibration when needed |

## 10. Concert Checklist

Before the performance:

- Phones are fully charged.
- One spare phone is available.
- The app is open and tested on every phone.
- Motion permission is granted.
- Do Not Disturb is enabled.
- Silent mode is off.
- Screen lock timer is off.
- Rotation is locked.
- Volume is set appropriately.
- Cables and adapters are secure.
- Mixer levels are balanced.
- Safety straps are secured.
- Internet or a hotspot is available.
- The song arrangement is available to every player.
- The final rehearsal is complete.

## 11. Definition of Done

The project is complete when:

- All four phones run the deployed web app.
- All 16 notes can be selected and played.
- Holding a pad and shaking plays the selected sound.
- Staying still is silent.
- Soft and hard shakes have distinguishable output.
- Core shake calibration has been tested with every player.
- Four safely mounted phones are used on stage.
- Wired audio is stable.
- The 3-to-5-minute performance is rehearsed twice.
- The report covers implementation, modalities, sensors, testing, and credits.
- The team performs successfully at the concert.
