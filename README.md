# Smart Angklung

A redesigned angklung (bamboo shaking instrument) for SKM4314 Multimodal Interaction.
A traditional angklung plays one fixed note. Ours lets each player choose between four
notes, and how they shake changes the sound. Four players together cover G3 to E5.

## Status

- [x] Concept and note layout
- [x] Angklung samples prepared
- [x] Pure Data keyboard patch written
- [ ] Patch tested in Pure Data
- [ ] One ESP32 + MPU6050 prototype
- [ ] Touch pads, grip sensor and LEDs
- [ ] Four finished angklungs
- [ ] Write-up and performance

## Planned system

Sensors -> ESP32 -> laptop (Pure Data) -> speaker, with LEDs driven by the ESP32.

| Player's action | Sensor | Effect |
|---|---|---|
| Shake harder | MPU6050 | Louder and brighter |
| Shake faster | MPU6050 | Faster rattle |
| Touch a pad | Capacitive touch | Chooses the note |
| Squeeze the handle | Force-sensitive resistor | Short, muted note |
| Tilt | MPU6050 | Echo or reverb |

## Try the keyboard test

1. Install [Pure Data](https://puredata.info/downloads/pure-data) (free).
2. Download this whole repository. Keep the folders side by side.
3. Open `angklung_pd/Smart_Angklung.pd`. It should show 16 notes loaded.
4. Click the window and press the keys below.

| Player | Pad 1 | Pad 2 | Pad 3 | Pad 4 |
|---|---|---|---|---|
| 1 | `1` G3 | `2` D4 | `3` A4 | `4` E5 |
| 2 | `Q` A3 | `W` E4 | `E` B4 | `R` A#4 |
| 3 | `A` B3 | `S` F4 | `D` C5 | `F` A#3 |
| 4 | `Z` C4 | `X` G4 | `C` D5 | `V` F#4 |

The samples sound one octave higher than their names. All notes shift together, so
melodies and chords are not affected.

## Folders

| Folder | Contents |
|---|---|
| `angklung_pd` | Pure Data patches |
| `angklung_samples_ready` | 16 notes used by the patch, plus listening tests |

## Credits

Angklung samples by Parking Sun, [Freesound pack 4799](https://freesound.org/people/Parking%20Sun/packs/4799/),
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Samples were edited;
see `angklung_samples_ready/CREDITS.txt` for the changes.
