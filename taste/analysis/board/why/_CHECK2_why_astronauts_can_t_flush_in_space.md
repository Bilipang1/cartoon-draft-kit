# CHECK 2: why_astronauts_can_t_flush_in_space (fresh, judge only)

Checked 2026-11-25 against the mp4 (frames pulled with cv2, 1080x1920, 1836 f), the shots json, both sheets and the
camera md. Earlier `_CHECK_*` file not opened. Nothing else changed.

**Summary: 25 of 28 rows OK, 3 need fixing (r04, r12, r13). The whole-video line and _whymd NEW item 1 need one
fix each. Joins: all 10 agree with mine. No wording makes this video a standard.**

## Must fix

1. **r04 WHY: "end low on his face for the eye roll on 'eyes'" is false.** The lens comes out of the monitor and
   passes his head in the foreground on 'flushing' (297-303), then keeps pulling back. By 312-318 it is a wide shot
   of all three at chest height. The eye roll (318-342, on 'rolls' and 'eyes') plays in that wide shot. It does not
   end low on his face. Keep "makes room for the doubter"; drop "end low on his face".
2. **r12 and r13: the radio shot is not still. The red alarm light flashes.** Mean red level of the lower frame:
   772 = 60, 780 = 28, 786 = 59, 793 = 29, 800 = 59. It goes on, off, on, off, on, about every 14 frames. The tool's
   soft joins at 780 (r12) and 794 (r13) are the dark points of that flashing. r12's "Nothing changes at the joins
   the tool measured ... it split one slow drift" is wrong. "A held still frame" (r12) and "Still the radio, red"
   (r13) are also wrong. The flashing light is the thing that moves; the lens only drifts. The "stillness before a
   jolt" reason does not fit what is on screen. The _whymd line "3. / 2. Standing still: a held machine before a shout
   (r11-r13)" has the same fault. (r11 SHOWN, "the cabin light goes red", is true at 772 but should add that it starts
   flashing.)
3. **The whole-video line ("over a picture that matches the first one") and _whymd NEW item 1 ("over a matching
   picture", "the picture half is already WHY.md section 2") overclaim.** In r09 (648-702) the specks sit round a
   tilted glass pod and there is no sun. In r23 (1496-1559) the sun is at the top and a white jet of crystals streams
   along the hull. Only the subject matches: white specks beside the ship. The framing and the move differ, so WHY.md
   section 2 ("the same framing or the same move comes back with one change") does not cover the picture half. r23's
   own row already says the two pictures differ. The repeated voice line is real (r09 'glittering right beside the
   ship', r23 'glitter right beside the ship') and is the new part. Say "a similar picture (white specks beside the
   ship)" and drop the section 2 claim.

## Joins (my verdicts, made from 8 frames round each before I opened the joins file)

| row | frame | mine | joins file |
|---|---|---|---|
| r02 | 35 | no break: the pull back leaves the bathroom through the porthole (34 room, 35 porthole frame, 36-38 hull) | same |
| r11 | 772 | no join: same framing, the radio's bars switch to red COMM INCOMING and the red light comes on | same |
| r14 | 803 | hard cut, radio to Mission Control | same |
| r15 | 867 | hard cut, Mission Control to the porthole face | same |
| r19 | 1203 | no break: the ring at the hose end grows and leaves the frame (1199-1203) | same |
| r24 | 1561 | hard cut, ice plume to the crew in the glass pod | same |
| r25 | 1672 | hard cut, pod to the phone | same |
| r26 | 1737 | hard cut, stars to the navigator | same |
| r27 | 1782 | hard cut straight into the round eyepiece view (no iris opens, so not "a round view opens") | same |
| r28 | 1804 | hard cut to the ship wide | same |

No disagreements.

## _whymd NEW items

- **Item 1 (answer in the mystery's own line):** truly absent from WHY.md. No section mentions a repeated voice line.
  The evidence for the line is true. The picture claim is wrong; see must-fix 3.
- **Item 2 (the doubter is also the culprit):** absent as a combination. The parts it quotes exist: section 7 "The
  doubter gets the joke line" and section 6 "The viewer's question is said by a character" (Mirror r04 "what's a
  mirror going to do?"). The evidence for r05, r07 and r15 is true. The r24 face is weak evidence: at 1641-1661 it is
  a raised-brow smirk, not clearly guilty. The item names a pattern but never says why the maker would do it (minor).
- **Item 3 (the one who sees the problem fixes it):** absent from WHY.md. The evidence is true: the purple navigator
  sees the specks at 588-606 and lifts the sextant at 1760-1780. "Problem and fix go to the same face" restates the
  pattern; it gives no reason for the viewer (minor).
- **Item 4 (the failed option thrown out of frame):** the reason is absent from WHY.md. Only the motion half is
  there (section 2, "Something fast crossing a still frame does the work of a move"), and the item says so
  correctly. The evidence is true: 'No GPS Signal' at 1696, 'Searching' 1708-1712, lifted about 1700-1704, flung up
  and left out of frame 1720-1728, stars alone on 'the only way'.
- The "Repeats" items are fine, except the two in minor points 4 and 5 below.

## User rule (one of 23 refs)

Passes. The _whymd opens with "One reference of 23, weighed the same as the others" and says the NEW items are "one
more example, not a ground for changing any existing WHY.md rule". No row or line calls the video a standard, a best
case or a model. One fact for the caller: WHY.md's own name table already lists 23 videos, and Astronauts is not one of
them. "One of 23" therefore does not match WHY.md's count. This is not a wording fault in these files.

## Minor

1. **Whole-video line:** "Hard cuts come only for the alarm exchange (radio, Mission Control, the guilty face)". The
   radio comes in by a cross-fade (766-771) plus a light change (772). The hard cuts are only into Mission Control
   (803) and into the guilty face (867).
2. **Whole-video line and _whymd:** "evening to night". Nothing on screen shows evening; it comes only from the word
   'tonight'. Say "before the night".
3. **r04 SHOWN:** "the soft join the tool measured at 268 is this text change". The board switches GO to NO GO at
   263-264 and changes the text at 271-277; the 10-frame soft join covers both. The main point stands: the picture
   does not change.
4. **_whymd "2. Camera (the same move comes back)" for r02/r28:** the ending echoes the launch in what happens, not
   in the framing or the move. The r02 ship sits over a big Earth; r28 shows the ship below two stars. Calling it a
   section 2 "same move" overstates it. Calling it an echo is fine.
5. **_whymd "3. Joins": "the quick steps of the fix (crew, phone ...)".** r24 (the crew, 3.7 s) is a reaction, not a
   step of the fix, and it is not quick.
6. **r21 SHOWN:** "a single drop comes out on 'spray'". Several small drops leave the nozzle on 'spray' (1342-1350).
   The lens follows one of them, which is big by 'space' (1360).
7. **r24 SHOWN:** "calm, slightly guilty face" is a reading. At 1641-1661 the face is a raised-brow smirk. The captain
   on the left winks at 1671, and the row does not mention it.
8. **r06 WHY:** "He floats slowly". The lens slide is the fastest steady move in the video (typical 1.45 %/f; no other
   shot's typical speed is above 0.92). "Keeps pace" is fine; "slowly" is doubtful.

## Checked true (no action)

- r01: hand on hip, the other hand on the flush handle, and the paper unrolling across the bowl (12-30).
- r02: engine flare and the ship leaving (96-120); it shrinks into the Mission Control wall screen (120-138).
- r03: countdown 3-2-1 (196-220), GO on 'flush' (226), NO GO on 'order' (264).
- r05: the laugh and the cross-fade (414-420).
- r07 to r10: sweat drop and grin; descent onto the navigator with the mug; eyes wide on 'the window' (588); specks on
  'hundreds' (606); chart cross-fade (708-714); chart with the red ring and no drawn star inside it.
- r14 to r20: all true, including the cross-fades at 1216-1220 and 1277-1286.
- r22 and r23: boils, freezes, snowflake on 'into' (1415), millions; the sun enters on 'the sun' (1496).
- r25 to r28: true, including the brackets closing at 1786-1794 and turning green about 1796.
- The sextant as the warmest frame is measured: 63 % of its pixels are warm (1782-1803); the next highest anywhere
  is 25 % (the red NO GO board, 264).
- Every big move (shots 1, 2, 3, 6, 12, 13, 15, 16) has a reason for the MOVE in its WHY.
