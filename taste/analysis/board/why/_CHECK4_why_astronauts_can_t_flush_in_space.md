# CHECK 4: why_astronauts_can_t_flush_in_space (fresh, judged on the video; earlier _CHECK files not opened)

**Summary: 26 of 28 rows OK, 2 need fixing (r04, r14). Joins file: agrees with my own verdicts on all 10 measured cuts. _whymd: 5 NEW items hold, header count right. User rule: clean.**

Frames pulled from the mp4 (cv2, 1080x1920), every 3-8 frames over the whole video, full-size crops where a claim turned on detail; red-light levels measured per frame 764-803; voice level measured 25.5-27.5 s.

## Must-fix

1. **r04 "the new guy in the middle holding up a booklet" is false.** From 306 on he holds the MEGA SIP drink pouch at his chest with its red straw in his mouth (crops 306, 312, 318, 324: light-blue back of the pouch, straw to his mouth; 330, 336: the MEGA SIP label turns to the front). There is no booklet. The paper/checklist is the navigator's (right, 312-342). This also contradicts r05, which calls it the pouch "he has held at his chest (340-386)". He holds it from at least 306, so r05's range should start at 306 or earlier.
2. **r14 "a red OFF COURSE screen with a dropping line" is false.** The screen is labelled "FIDO TRAJ PLAN VS ACTUAL". A red PLANNED line and a dashed ACTUAL line both rise to the right, and the dashed line pulls away from the red one while the readout climbs DEV 0.0 DEG (804) to 4.1 (825) to 4.7 (845-865). Nothing drops. Say instead: a dashed line pulling away from the planned path, the deviation counting up.

## Joins (my verdict first, from 8 frames round each join, then compared)

| row | frame | mine | joins file | |
|---|---|---|---|---|
| r02 | 35 | no cut: a fast pull back through the bathroom wall/porthole (34 bathroom, 35 porthole with the same room inside, 36-38 hull) | no break, through something | agree |
| r11 | 772 | no cut: same radio, the light turns red (768-771 are the tail of the star-chart cross-fade) | no join | agree |
| r14 | 803 | hard cut | hard cut | agree |
| r15 | 867 | hard cut | hard cut | agree |
| r19 | 1203 | no cut: the lens leaves the hose mouth, whose ring is still at the frame edge at 1203 | no break, through something | agree |
| r24 | 1561 | hard cut | hard cut | agree |
| r25 | 1672 | hard cut | hard cut | agree |
| r26 | 1737 | hard cut | hard cut | agree |
| r27 | 1782 | hard cut | hard cut | agree |
| r28 | 1804 | hard cut | hard cut | agree |

No disagreements. The "_" line's 7 real hard cuts (803, 867, 1561, 1672, 1737, 1782, 1804) and "no hard cut in the first 26 s" check out.

## Checked and true (where a row makes a hard claim)

- Red light flashing (r11-r13): R-level bright 772 (59), dark 780 (27), bright 786-787 (58), dark 793 (28.5), bright 800 (58). The "about every 14 frames" claim and the "dark points" reading of the soft joins at 780/794 are right.
- r13 "no words are spoken": the word file runs 'crackles.' to 26.7 s (801), but the voice level drops to background from about 26.45 s to 26.87 s. So the claim holds on the audio.
- GO on 'flush' (228), NO GO on 'order' (264/265), FLUSH WINDOW label (190), HEAD sign, Earth small behind the drifting ship (943-999), drop / bubbles / cloudy ball / hexagon crystal / many crystals on boils / freezes / millions / crystals (1382 / 1400 / 1418 / 1460), the sun entering at about 1490, the captain's wink at 1671, phone banners red / yellow / red (1693 / 1711 / 1717), the phone thrown to the left and gone by 1727, sextant brackets going green with LOCK by 1798, blue engine flames already at 1804. All true.
- Every big move (r01-r05, r08-r09, r15-r16, r17-r18, r20-r23) has a reason for the MOVE in its WHY.

## _whymd

- **Header:** five NEW items, three of them in part (items 2, 4, 5). One is in a single row (item 4, r25). The count matches.
- **1. Answer in the mystery's own line:** absent from WHY.md. Section 2's "The same framing or the same move comes back with one change" covers pictures, not a repeated voice line. The only "same line" in other notes is Bell r04, where the line is a string. Evidence true: words at 646-696 and 1500-1553.
- **2. Doubter is also the culprit:** its parts are in WHY.md (7 "The doubter gets the joke line", 6 "The viewer's question is said by a character"). In every other ref's notes the doubter is never the one who does the act (Mirror r04 heckler, Tickets r22, Burglar r08, Sniper r10, Samurai r05, Storm Oil r04, Bell r09, Prisoner r11). So the combination is new. Evidence true: sweat drop 514-526 and 867-870, smirk 1645-1663.
- **3. The person who first sees the problem fixes it:** absent from WHY.md. Evidence true: wide eyes from about 590, sextant at 1755-1780.
- **4. Failed option thrown out of the frame:** WHY.md section 2 has only the motion half (quoted correctly). The reason is absent. Evidence true (1716-1729).
- **5. The ending echoes the opening's event:** section 8 has "The first frame or the first prop comes back with one change" (quoted correctly). No part of the r01 bathroom returns. Evidence true: flare from about 95-100, the ship leaving 100-120; flames at 1804, full burn by 1812.
- "Repeats" and "Rows that only repeat" lists: the quotes match WHY.md, and the frame claims I checked hold (r24 = 111 f = 3.7 s; radio cross-fade 766-771).

## User rule (one of 25 equal refs)

Clean. The _whymd says "weighed the same as the others" and "one more example, not a ground for changing any existing WHY.md rule". No "best / standard / should" wording, and no rule changes proposed in the json or the md.

## Minor (wording / precision, not false enough to block)

- "_": "Blue night everywhere" overclaims. The cabin at r04-r05 is a lit grey room, and the bathroom at r01, r07 and r17 is bright. Blue is the night cabin (r06), space and Mission Control.
- r05: "(340-386)" for holding the pouch should start at 306 or earlier (fix together with must-fix 1).
- r07: the sly grin and sweat drop come just after 'flushes' (502-514): 502 grimace, 508 wide eyes, grin 514-526. "on 'flushes'" is about half a word early.
- r08: white specks are around the glass from the start of the shot (550-606). On 'hundreds' they thicken; they do not first appear. "fill the glass on 'hundreds'" is fine only if read as "thicken".
- _whymd item 4 is labelled plain "NEW:" although it is one of the three partial items. The label differs from items 2 and 5; the count is still right.
