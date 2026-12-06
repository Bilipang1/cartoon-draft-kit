# Effects, timing to words, captions and sound: 17 refs at 30 fps vs Churchill v5

Study 2026-11-03. Scratch: `ref2/timing/` (feat/tiles/caps/sync/pace/loud/bal/side .py + .json, strips). Word files
for all 17 in `ref2/words/`. Channels per this agent: 01-15 3D-world, 16-17 flatter 2D (transitions.md groups
01 and 06 as outliers; treat channel split as approximate).

## 1. Effect sprites (40 event strips hand-read; counts seen, not full tallies; sizes at 1080 wide)
- **Contact burst** (02 f54-75 spear): white ring r≈130 px at contact f54, ≈300 at f56, faint by f58 (~5 f life,
  grows ~2.3x). White-yellow spark streaks f55-66 (12 f), grey flakes fall f62-75. Flat 2D.
- **Radial star glow** (05 f1288-1301 "punched"): additive yellow-white star with orange rays, ~1.3 head widths, peaks
  at contact, rides the moving object, shrinks to ~0.3 over 13 f, fades only in its last 3 f.
- **Sparkles** (03 f1321-1333+): 2-3 white 4-point twinkles ~0.07 head, jump position every 1-2 f, ≥12 f.
- **Smoke puffs:** flat white clusters with grey edges. 05 f1791-1794 grow from muzzle to full frame in 3 f = a wipe,
  then a circular hole opens onto the next shot (f1797-1801). Beige dust at a crash 01 f730-732; snow puff 11 f343.
- **Fire:** muzzle = 1 f warm glow, then orange puffs + dark plank shards (01 f589-597). Big explosion is 3D volumetric,
  fills frame in ~6 f (13 f1929-1936).
- **Splinter star** with blue hole and flying sticks: 05 f201, f70.
- Others: one sweat drop (05 f901), emissive glows (05 f697), "NOM!" text pop (16 f1036). No ?/! marks or music notes seen.
- **No full-screen white flash in any of the 17** (luma-jump detector over all frames). Only whole-frame bright events:
  fuse-glow bloom into a dissolve (05 f905, +0.26 luma, 6 f) and the explosion. Ours has two (FLASH_AT 162 peak 1.0 7 f;
  f1283 6 f).

## 2. Impacts
Spear 02: f50→51 identical (held wind-up); contact f54, 1 f after "pierce" onset; local ring peaks on contact; no global
flash; shake ±2-4 px f56-62, sign flips every frame (matches motion.md). No slow-motion; hit-stop only as the 1-2 f hold
before contact.

## 3. Timing to words
- Caption swap − whisper onset: median −0.6 f, IQR −1.8..+0.6 (n=2744). Captions are the clock.
- 26 strong beats (cuts, whips, reveals, expression swaps, impacts): median −0.5 f, p25 −2.9, p75 0. Transitions start
  3-7 f early and finish on the word (01 iris f1560-1566 for "bright"@1567). Secondary FX (dust, sparkle, glint) trail
  +4..+8 f.
- New picture vs sentence start: begins median 4.6 f **before** the first word (per-video −6.6..+1). **Ours +7 f late**
  (IQR −12..+33).

## 4. Pace
| | Reference | Ours |
|---|---|---|
| Speech | 3.71 w/s (3.36-4.07) | 3.29 w/s |
| Pauses > 0.25 s total | 1.2 s median | **7.5 s** |
| Picture changes | 4.2 / 10 s, gap 58 f (p25-75 ≈40-90) | 5.5 / 10 s, gap 45 f |
| Per sentence | 1-2 (sentence median 3.6 s) | — |

## 5. Captions
| | Reference | Ours |
|---|---|---|
| Words/caption | 1: 69 %, 2: 27 %, 3: 4 % | 1: 57 %, 2: 42 % |
| Swap gap | median 8-9 f | 10 f |
| Animation | hard swap, no pop/fade (width ratio 1.000 f+0..+6, all 17; e.g. 01 f51→52) | hard swap |
| Blank time | 0-0.4 % (max 2 %): last caption holds across pauses | 4.1 % |
| Font | heavy geometric sans, Montserrat Black-like | Arial Rounded Bold 92 |
| Ascender | 54 px (03, 12, 17); x-height 34 px (01) | 68 px (+26 %) |
| Stem/cap | 0.27 | 0.18 |
| Outline | ≈4 px black + soft shadow ≈3-4 px down | 7 px ring |
| Centre y | 69-70.6 % | 70 % |
| One word width | 11-29 % of width | — |
| Colour | white only | white |

## 6. Sound (ebur128)
| | Reference | Ours |
|---|---|---|
| Integrated | −14.1 LUFS (−15.6..−14.0) | −15.3 |
| LRA | 2.1 LU (1.7-3.5) | 3.6 |
| True peak | −2.2 dBTP (−3.1..−1.3) | −1.0 |
| Bed in word gaps vs speech p75 | ≈15 dB under (12-19; 05 only 4 dB) | 15.5 dB (matched) |
| Side vs mid | −29 dB (near-mono bed) | −23 dB |
SFX density / SFX-on-event sync not measurable (voice masks it; side-channel lower bound 0-3.5 per 10 s). Music changes
at beats not measured. User preference (music −33 LUFS, SFX peaks −15 dBFS) already gives the ~15 dB gap: keep it.

## Recipe
- `Bridge.tsx` Subtitle: fontSize 92→73; Black-weight geometric TTF (e.g. Montserrat-Black in `public/<name>/`) instead
  of ARLRDBD; ring 7→4 px plus `0 4px 3px rgba(0,0,0,.55)`.
- `captions.ts`: `HOLD_GAP` 0.4→99 (hold until next caption); `MIN_S` 0.27→0.2 (~69 % one-word); keep hard swap on
  `round(s*30)`.
- `story.ts`: each new setup at its sentence's first-word onset −5 f; transitions start 3-7 f early, end on the word;
  setups hold ~58 f before the next big change.
- Flash: delete full-frame white flashes; use a local contact burst at the impact's screen position peaking 1 f after
  the word: ring r ×2.3 over 4 f alpha 1→0; additive star 1.3 heads, scale 1→0.3 over 13 f, fade last 3 f; sparks 12 f,
  debris 15 f. Keep KICKS. Hold 1-2 f before the strike.
- Sound: master to −14 LUFS (+1.3 dB), limiter to −2 dBTP (0.89→0.79), compress voice toward LRA 2. Keep music/SFX levels.

## Top 5
1. Captions: size 73, Black weight, 4 px outline + shadow, no blanks.
2. Picture lands ~5 f before the sentence, beats on the word (ours +7 f late).
3. Full-screen white flashes → local ring + star bursts.
4. Voice pacing: pauses 7.5 s → < 1.5 s, toward 3.7 w/s.
5. Loudness −14 LUFS, −2 dBTP, keeping the user's music/SFX levels.

Not checked: full per-type effect counts, SFX density, music changes at beats; our own impact shake (pan running at f957).
