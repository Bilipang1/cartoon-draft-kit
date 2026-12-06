# CHECK: why_astronauts_can_t_flush_in_space (checker, 2026-11-25)

**Verdict: 21 of 28 rows OK, 7 rows need fixing (r01, r08, r09, r19, r20, r27, r28), and so do the "_" line and 3 lines of the _whymd.md. Joins file: all 10 correct. Equal-weight wording: OK.**

Evidence: all 1836 frames pulled with cv2. One frame every 15 frames over the whole video, 8 frames round every measured cut (3 before, 4 after), and denser strips at 0-31, 108-143, 256-301, 526-554, 696-722, 768-810, 918-1002, 1122-1174, 1208-1230, 1262-1298, 1334-1362, 1712-1736 and 1782-1835. Also the mean frame-to-frame difference round each join. Scratch: `~\AppData\Local\Temp\claude\d55fc53ca845f046\6f0383ce-6787-45a6-aee4-25dc8cfb49fe\scratchpad\check_astronauts\`.

## Must fix

1. **r01, shown/moves: the lid flap is invented.** On frames 0-28 the toilet lid does not flap. What moves is a toilet-paper roll floating beside the tank, which unrolls and drifts across the bowl (frames 8-28). That is the zero-gravity gag, and the note leaves it out.
   - WHY: "never on a standing figure" is contradicted. He stands still with one hand on his hip and the other on the tank. The act is a hand on the lever plus the floating roll. Drop that phrase, or say what actually shows the act.
2. **r08, shown/moves: the camera direction is wrong.** After the cross-fade (534-538) the lens starts above the glass pod and comes DOWN onto her (538 to 554: the pod grows and her face centres). Then it holds on her. The pull back only starts on 'hundreds' (about 610) and belongs mostly to r09. The measured "pull back x2.69" is the whole of shot 6.
   - WHY: "A soft join from the dark bathroom to a lighter morning sky" is backwards. The bathroom is the bright frame (mean brightness 87 at f520: white floor, lit toilet). The morning frame is dark (36-54 at f540-560), the same black star field as before. The morning is told by the word only.
3. **r09, shown/moves + WHY: the move does not end on the star chart.** The pull back ends wide on the tilted glass pod (696-706). The taped chart arrives by a cross-fade at 708-712: at 708 it hangs faint, already at full size, over the pod. That is the measured soft join at 711.
   - So "at the end a star chart ... fills the frame" and "The move ends on the star chart so the next shot can test the new stars" are false. Rewrite this as a cross-fade that hands over to the chart: the specks the viewer just saw, then the map that lacks them.
4. **r19, shown/moves: "then it swings to the outlet on the hull" is false.** At 1216-1220 the spray cloud cross-fades into the hull outlet: both pictures are visible at once at 1218. That is the measured soft join at 1220. There is no swing.
5. **r20, shown/moves: "a nozzle swings out on an arm" is invented.** At 1277-1286 the hull dissolves into r21's upright ship: the grey cylinder with the yellow collar and the yellow truss. That is the measured soft join at 1283. Nothing on the hull swings out. Replace it with the cross-fade.
6. **r27, shown/moves: the stars do not move.** From 1782 to 1803 the two stars and the Earth stay at the same spots (frame difference 0.2 a frame). What moves is a set of corner brackets that slide in from the edge of the eyepiece and close on the two stars (1786-1794). They turn green, and LOCK appears at about 1797 on 'up the', not on 'real' ('real' appears at 1801).
   - The stars sit just below the crosshair line, not on it.
   - WHY "The warm brass is the only warm frame in a cold blue video" is overclaimed. In r18 yellow-gold insulation fills most of the frame (1138-1170), and the hull's orange stripe is big in r20-r23 (1325-1440). Say "the only frame filled with warm brown/brass" or "the warmest frame". The same fix applies to the "_" line ("the one warm frame is the brass sextant") and to the _whymd "5. Light" line.
7. **r28, WHY: "The first frame comes back with one change" is contradicted.** The first frame is a bathroom interior with a man and a toilet. r28 is the ship outside in space with its engines firing. Nothing of r01's framing returns.
   - The real echo is r02: at 100-120 the ship's engines flare and it shoots away from a big Earth on "never make it back". At 1808-1835 the engines fire toward a tiny Earth between two stars. Either cite r02 for this, or drop the claim.
   - The same fix applies to the _whymd "8. Endings" line ("the first frame back with one change ... r01 and r28"). As written, that line puts this video under WHY.md section 8's "first frame comes back" rule on false evidence.
8. **"_" line**, three wrong facts:
   - "paid off at 50 s with the SAME words": r09 says "glittering right beside the ship" and r23 says "glitter right beside the ship". The same line, not the same words.
   - "The mystery is held for 25 seconds" against "shown at 20 s and paid off at 50 s": that is 30 s (about 27 s from 'glittering' at 22.5 s).
   - "the one warm frame": see item 6.
9. **_whymd NEW item "doubter is also the culprit"**: "his face shows guilt ... every time the cost is told" is overclaimed.
   - When the cost is told, the screen shows the flight director (r14) and the ship (r16, r20-r23), not his face.
   - In r17 he grins and shrugs, which is not guilt.
   - His guilty face is on screen at r07 (sweat drop), r15 (porthole, sweat, ducks) and r24. Say "his face comes back guilty at r15 and r24" and drop "every time".

## Joins (item 3)

I gave my verdicts before reading the joins file:

| row | frame | my verdict | what the frames show |
|---|---|---|---|
| r02 | 35 | no break: the lens goes through something | Continuous pull back out through the bathroom porthole: the bathroom from 34 is the picture inside the porthole at 35. Frame difference stays 55-60 from 32 to 36 with no spike. |
| r11 | 772 | no join: the picture does not change | Same radio framing. The screen goes from green bars to COMM INCOMING and the room turns red. The spike is only 14, from the light. |
| r14 | 803 | hard cut | |
| r15 | 867 | hard cut | |
| r19 | 1203 | no break: the lens goes through something | The lens leaves the end of the hose; the rim leaves the corners at 1203. |
| r24 | 1561 | hard cut | |
| r25 | 1672 | hard cut | |
| r26 | 1737 | hard cut | |
| r27 | 1782 | hard cut | |
| r28 | 1804 | hard cut | |

The joins file agrees on all 10, using house category names. **No disagreements.**

**r12-r13 (measured soft at 780 and 794): there is no join at all.** Frames 772-802 are one continuous shot of the radio in red light with a slow drift. The frame difference is a steady 3-7 with no rise at 780 or 794. The note's verdict (one held second) is right. Its cause ("the radio's flicker") is a guess: no flicker event is visible at those frames. Write "nothing changes; the tool split a slow drift".

## Item 4: are the NEW items in _whymd.md really new?

- **Answer said in the mystery's own words over a matching picture (r09/r23): NEW for the words.** WHY.md has no repeated voice line. The picture half is already WHY.md section 2: "The same framing or the same move comes back with one change, so two things can be compared" (Sniper r03 and r31). Fix "word for word" (glittering / glitter).
  - "both pictures are white specks beside the hull" is loose. r09 is specks round the glass cockpit pod; r23 is a stream of crystals along the hull with the sun.
- **Doubter is also the culprit: NEW as a combination.** Its parts already exist:
  - Section 7: "The doubter gets the joke line."
  - Section 6: "The viewer's question is said by a character", with Mirror r04 "what's a mirror going to do?", nearly the same line as r05.
  - WHY.md never has the doubter then commit the act. Fix "every time" (item 9).
- **The person who first sees the problem fixes it (r08, r26-r27): truly absent.** Nothing in section 7 or anywhere else in WHY.md.
- **Failed option thrown out of the frame (r25): absent as a reason.** The motion half is already section 2: "Something fast crossing a still frame does the work of a move". The _whymd lists the same row there too, which is fine.

The "Repeats" item (pulling OUT of a screen = section 2 "Going into or through a thing", Pink r19) is correctly filed as a repeat.

## Item 5: equal weight

OK. The _whymd says "One reference of 23, weighed the same as the others ... each is one more example, not a ground for changing any existing WHY.md rule". I searched both files for standard-setting words (better, best, standard, should, always, must, replace, rule change). The only hit is "the viewer must read the chart" (r10), which is harmless. Nothing calls this video a model or suggests rewriting a rule.

The one real risk is item 7: the wrong "first frame comes back" claim would add false evidence to an existing rule.

## Minor

- r04: the measured soft join at 268 is not a join. NO GO holds from 263 to 271, then the board's text fades to NO FLUSHING TONIGHT (271-277) inside the same Mission Control picture. The lens then pulls out of the monitor (283-301). Not stated anywhere.
- r06: "The sneak is slow because it is a sneak." The lens track has the highest typical speed in the video (1.45 %/f, steady across the shot). He floats slowly; the lens does not move slowly.
- r21: "The ship is seen whole": only its upper part is in the frame (1286-1298); the bottom runs off the frame edge.
- r25: the measured upward peak (48 % of shot 18, about f1703) is the phone being lifted. The fling comes later, at about 1720-1726, up and to the left. The verdict "not the lens" stands.
  - The phone shows No GPS, then Searching, then No GPS again (1695 / 1710 / 1716). The note gives only the first two.
- r28: "it shoots away toward home". It rises a little with its engines firing and is still in the frame at 1835.
- r23: same "word for word" overclaim as the "_" line.
- "_": "red only for NO GO and the alarm": the captain's uniform and the cockpit seats are red throughout. True only for screens and lights.

Not checked: whether the dialogue words match the audio (I used the burned-in captions), the r03 count "1", or the r17 "shrug" (not settled on 15-frame spacing).
