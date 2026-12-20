# Smart Angklung

A redesigned angklung (bamboo shaking instrument) for SKM4314 Multimodal Interaction.

A traditional angklung plays one fixed note. Ours is a handphone mounted on a bamboo frame.
Each player touches a pad to choose one of four notes, then shakes to play it. How they shake
changes the sound. Four players together cover G3 to E5.

**New to the project? Start with the [group guide (PDF)](Smart_Angklung_Group_Guide.pdf).**
It has all 14 steps, from lecturer approval to the concert.

## Status

- [x] Concept and note layout
- [x] 16 angklung sounds prepared
- [x] Lecturer's approval for the web app
- [x] Main branch configured as the shared source
- [x] Web app: pads play the notes
- [x] Web app: shake-to-play interaction implemented; phone testing pending
- [ ] Shake limits tuned for all four players
- [ ] Extras: tilt, mute area, colours, vibration
- [ ] Four bamboo frames with phone holders
- [ ] Song, rehearsal and write-up

## Repository setup

- The `main` branch is the shared source branch.
- The `dev` branch is available for feature development.
- Lecturer approval and team tool/access setup are confirmed.
- New browser application files belong in the repository root.
- All playback audio belongs in `angklung_samples_ready/`.
- Fetch and pull `dev` before starting feature work; push completed changes to `dev`.
- Merge `dev` into `main` only after the change is reviewed and verified.
- Do not commit assignment briefs, downloaded source packs, or temporary local test files.

## How it works

Player -> phone sensors -> web app -> speaker

The app will be a web page that opens from a link, so there is nothing to install on the phones.

| Player's action | Phone part | Effect |
|---|---|---|
| Touch a pad | Touchscreen | Chooses the note |
| Shake harder | Accelerometer | Louder and brighter |
| Shake faster | Accelerometer | Faster rattle |
| Tilt | Gyroscope | Echo |
| Hold the mute area | Touchscreen | Short, muted note |

## Note layout

| Player | Pad 1 | Pad 2 | Pad 3 | Pad 4 (extra) |
|---|---|---|---|---|
| 1 | G3 | D4 | A4 | E5 |
| 2 | A3 | E4 | B4 | A#4 |
| 3 | B3 | F4 | C5 | A#3 |
| 4 | C4 | G4 | D5 | F#4 |

In the file names, `As` means A# and `Fs` means F#. For example, A#4 is `As4.wav`.

The samples sound one octave higher than their names. All notes shift together, so melodies
and chords are not affected.

## Files

| File or folder | Contents |
|---|---|
| `Smart_Angklung_Group_Guide.pdf` | The idea, the 14 steps, jobs and concert checklist |
| `project-development-plan.md` | The detailed phase-by-phase development plan |
| `angklung_samples_ready` | The 16 notes for the app, plus listening tests |
| `angklung_pd` | Optional: plays the notes from a laptop keyboard using [Pure Data](https://puredata.info/downloads/pure-data). Not tested yet, and not needed for the app |

The app files (`index.html`, `style.css` and `app.js`) are in the main folder.

## Working together

1. Click **Fetch origin** in GitHub Desktop before you start, then **Pull origin** if it appears.
2. Commit with a short message that says what you changed or tested.
3. Click **Push origin** when you finish.

## Credits

Angklung samples by Parking Sun, [Freesound pack 4799](https://freesound.org/people/Parking%20Sun/packs/4799/),
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Samples were edited;
see [CREDITS.txt](angklung_samples_ready/CREDITS.txt) for the changes.
