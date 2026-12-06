# CARTOON STORY VOICE DNA (for any niche)

Built 2026-11-03 from the 17 reference transcripts (`.claude/skills/cartoon-refined-production/references/ref2/transcripts.txt`,
word timings in `ref2/words/`). This file holds the reference channel's STRUCTURE, RHYTHM and SENTENCE FRAMES so any
niche can be written in the same voice. It is a recipe, not a source of lines.

**RULES LIVE IN `VOICE-CORE.md`, which wins on any conflict with this file (since 2026-11-11).** This file is the
reference material: hooks, templates, frames, joke mechanics. Fix a conflicting line here in place; never append.

## Hard laws
1. **Follow ONE reference's beats in order** (current rule in VOICE-CORE §3: one line per ref line doing the same job,
   wording fitted to our situation; a strict word-for-word mirror only when the user asks). Original 11-03 method:
   Pick the reference transcript closest to our story and follow its sentences in order, keeping their frame words
   ("Imagine you're…, hunting a guy everyone calls…", "He hasn't even…, and your commander just laughs and says…",
   "…harder than you've ever looked at anything in your life, yet… before you even…", "The only weird thing anyone
   ever notices is that…", "…never hides. He just…") and swapping in our content. The channel does this itself
   (01 and 15 are the same frame). Never copy their story content, characters or jokes.
   **Do NOT mirror refs 01 (Red Baron), 02 (spear and shield) or 15 (Slow Eddie)** (user: "the two war scripts
   from reference videos are not the one to take the scripts from"). Good sources: 04, 07, 08, 13 and 14 (story mode),
   05, 16 and 17 ("If you"), 06 and 11 (fable). Put an alignment table
   (ref sentence ↔ ours) under each script.
   **User-approved 2026-11-03** ("Yes, they match") on all eight WW2 scripts in `ww2-batch-01.md` (v6). This is THE
   method: pick the closest allowed reference, mirror it sentence for sentence, keep the user's hook, never 1-2 word
   sentences, no binary contrasts, length within ~±30 words of the reference.
2. **Made-up elements are allowed, like theirs** (user, 2026-11-03: "we are not some historical documentary channel").
   Invent everyman characters, dialogue, scenes, jabs, exaggerations, or whole fables (theirs include the button town
   and the furniture burglar). Real events can be bent for the story. Never sound like a documentary.
6. **Hook = 3 short sentences, ~25-30 words: the strange act, someone laughing, his calm reply** (VOICE-CORE §2; replaced the
   11-03 "10-13 words with a stakes clause" rule). Their best hooks are 9 words in 2.5 s and 12 words in
   3.0 s. Long hooks like "A blacksmith sold a spear … to his worst enemy" (23 words, 6 s) are banned for us.
7. **No sentence of 1-2 words** (user rule), dialogue included: no "Fake." / "No." / "Her photo." / "Then twenty." /
   "Easy." Rhythm drops start at 3 words ("Then nobody moved.").
3. **No binary contrasts** ("isn't X. It's Y.", "that window isn't part of the hall. It's a shop."). User ban. State Y
   directly. "He isn't even fast." on its own (no "It's…" after it) is fine: it debunks, it does not contrast.
4. **No CTA, no moral, no "follow for more".** The video ends on the last story word.
8. **No comma-stacked broken clauses** (user, 2026-11-05: "straight line, full speed, I don't like such broken clauses").
   Even when the reference stacks them ("end-to-end, perfectly smooth,"), write one full clause with a verb: "race
   away at full speed and get a whole day ahead". No verbless fragments like "By the third, close enough to…". Real
   lists ("a fat husband, then a skinny husband, then a grandpa") are fine. Run the no-ai-slop skill before handing
   over a script.
9. **End on the reveal when the stakes die there** (user, 2026-11-05: "the stakes are dead after the revealing so why
   would someone watch? Don't extend if you don't have anything to say"). Once the secret is out, add nothing that
   only explains or restates it, even if the reference keeps going. One more line is allowed only if it brings a new
   turn the viewer didn't see coming.
5. No fact-check notes in the output.

## THE 14 REFERENCE HOOKS (read these before writing any hook; war refs 01, 02, 15 left out)
Source: `.claude/skills/cartoon-refined-production/references/ref2/transcripts.txt`. Copy ONE of these clause for clause. These are the only gold standard (user, 2026-11-05).
Approved 2026-11-05: `He nailed palm trees onto a warship every three feet.` (ref 13, swap word for word). The closer the mirror, the better it lands.
| Ref | Hook | Words | Frame |
|---|---|---|---|
| 03 | Look at these two scratch cards. (+ One's a winner and one's garbage, yet there's a way to tell without scratching either of them.) | 6 | Look at these [two things]. |
| 04 | He bet his life savings on the slowest horse in the race. | 12 | He [risked his most valuable thing] on [the worst choice]. |
| 05 | If your ship got hit by a cannonball, you'd actually be one of the lucky ones. | 16 | If your [X] got [disaster], you'd actually be [opposite]. |
| 06 | For over 60 years, Russian soldiers guarded an empty patch of grass, and nobody could explain why. | 17 | For [time], [group] [did a pointless act], and nobody could explain why. |
| 07 | He put a bronze ball in a dragon's mouth, and told the emperor, if this ever falls out, run. | 19 | He put [object] in [object], and told [boss], if this ever [X], run. |
| 08 | A man snuck into a family's house every night and moved every single thing one inch to the left. | 19 | A man [sneaky act] every night and [tiny absurd change]. |
| 09 | There's a button in the middle of town, and nobody's allowed to press it. | 14 | There's a [thing] in [place], and nobody's allowed to [verb] it. |
| 10 | Gambling is illegal in Japan, yet there's a gambling hall on almost every street. | 14 | [Rule], yet [the rule broken everywhere]. |
| 11 | They buried a man alive with a bell tied to his finger. | 12 | They [did act to] a man with [object] [attached]. |
| 12 | If you ever fake a number, there's a way to tell a human made it up. | 16 | If you ever [X], there's a way to tell [Y]. |
| 13 | He sawed gaps into a railroad every 39 feet. | 9 | He [damaged] [valuable thing] every [exact measure]. |
| 14 | He poured cooking oil into the sea, with a pirate ship so close behind them, he could hear the pirates laughing. | 21 | He [odd act], with [danger] so close, he could hear [them laughing]. |
| 16 | If you took your brain out and put it in a jar, you'd die. (+ But your brain wouldn't.) | 14 | If you [X], you'd [Y]. |
| 17 | If you fall asleep holding two steel balls, you might wake up a genius. | 14 | If you [odd act with object], you might [big payoff]. |
What they all do (learned 2026-11-05, after two rejected hook sets):
- The doer is a bare **He / They / A man / you**, never a named person and rarely a nationality. The picture shows who.
- One concrete object plus an exact detail: "every 39 feet", "one inch to the left", "two steel balls", "tied to his finger".
- **The trick is never named.** A mirror, oil, gaps, a bell: you see the odd act, never why it works. A hook that
  says "pretending to be an island" or "disguised as" is dead.
- Plain spoken words, no stacked clauses, no time openers like "Every morning,", and no adjectives doing the work.
- About half are "If you / If your…" second-person setups (05, 12, 16, 17). They are the most playful frame.
The user's 10-13 word cap still applies, so trim long frames (06, 07, 08, 14) and keep the clause order.
**The hook is a 2-3 sentence unit, not one line** (user, 2026-11-05: "some of the hooks needed the rest of the
sentences to be understood"). Checked on all 14:
- Line 1 makes no sense alone and line 2 completes it: 03 (`Look at these two scratch cards.` → `One's a winner and
  one's garbage, yet…`), 16 (`…you'd die.` → `But your brain wouldn't.`).
- Line 2 adds the crowd laughing or the stakes: 04 (`The whole betting room is laughing at him, because all day long,
  he hasn't bet a single dollar.`), 07 (`The whole court burst out laughing.`).
- Line 2 is an early `You see,` that gives context, never the trick: 11, 13, 17.
- Lines that stand alone: 05, 06, 08, 09, 10, 12, 14.
So the 10-13 word cap is for line 1 only. The stakes go into line 2, not into line 1, and line 2 is mirrored from
the same reference. Show the user the whole unit (line 1 + the lines that finish it), never line 1 alone.

## HOOKS THAT LAND (user rejected every v1-v3 hook: "none of the hooks land")
What the 17 reference hooks do:
- **A scene, not a headline.** One person physically does something to a concrete object: `He bet his life savings on
  the slowest horse in the race.` / `He sawed gaps into a railroad every 39 feet.` / `He poured cooking oil into the
  sea…` / `They buried a man alive with a bell tied to his finger.`
- **The act fights its own stakes.** Life savings vs the *slowest* horse. A railroad vs sawing gaps in it. Pirates
  right behind vs pouring cooking oil. The *fastest* gun vs *never draw first*. Hit by a cannonball vs *lucky*. The
  viewer's question is "why would anyone do that?"
- **No outcome, no "once".** 0/17 say "once". None states the result (won, fooled, saved, beat).
- **The why can't be guessed in 3 s.** If the viewer can call it, the hook is dead (a tank four men can lift = fake
  tank, called at once).
Our dead hooks: `A dead man once fooled the entire German army.` (headline + outcome + once) / `Germany once taught its
officers to fear dead rats.` (summary) / `A dentist wanted to win the war with bats.` (intention, not an act) /
`Four soldiers once picked up a tank and carried it.` (guessable).
**Older picks from 2026-11-03. The user said on 2026-11-05 these are NOT gold: the reference hooks above are the only standard. Do not model new hooks on this list.**
- `Two spies spent weeks writing love letters to a dead man.`
- `They dressed a dead man as an officer and sent him to Spain.`
- `Germany's best spy in London had never been to London.`
- `Two spies stuffed a hundred dead rats with explosives.`
- `A dentist told the President he could win the war with bats.`
- `One soldier kept fighting in the jungle 29 years after the war ended.` (after word fixes)
- `One soldier in the army drank beer, smoked cigarettes, and was a bear.` ("could be better")
- `The army sent a bunch of art students to war with rubber tanks.`
- `The deadliest sniper ever was a farmer barely five feet tall.`
What they share: **a clear WHO with an identity** (two spies, a dentist, Germany's best spy), **one plain complete
sentence** a normal person would say and understand on first hearing, and **war-sized stakes carried by ordinary
words** (a dead man, the President, a hundred rats).
**REJECTED:**
- "Makes sense but I wouldn't use it": `Every night, his unit played tank noises to an empty field.` / `The deadliest
  sniper in the war kept snow in his mouth.` The subject is vague ("his unit", "he"), or the act is only mildly weird.
- "Random phrases some drunk guy would say" (v4.1): `They bet the whole invasion on a dead man's overdraft.` /
  `He fought a finished war for 29 years, all over a typo.` / `The war's toughest unit paid a bear in beer and
  cigarettes.` Stakes are crammed into noun phrases nobody says ("the whole invasion", "a finished war").
- Headlines and outcomes (v3): `A dead man once fooled the entire German army.`
When unsure, offer the user 2-3 options per story, each copied from a different reference hook.

(Superseded by THE 14 REFERENCE HOOKS where they conflict.) **Depth = a stakes clause** (user, v4: "they land but feel less emphasized or deep"). The bare act lands thin;
attach what's at risk or the clash that makes it insane: `They bet the whole invasion on a dead man's overdraft.` /
`At forty below, the deadliest sniper ever kept his mouth full of snow.` / `A dentist packed a thousand sleeping bats
into a bomb meant for Japan.` Use "whole / entire / every single", a cost, a danger, or who's doing it. 10-13 words
(about 2.6-3.3 s at the reference hook pace of ~3.9 words/s).
**Hook test, all five must pass:** (1) it can be drawn as one picture of someone doing something; (2) the act works
against its own stakes; (3) no outcome word and no "once"; (4) the why can't be guessed; (5) 10-13 words, carrying a stakes clause.
If the strange act belongs to the other side of the story, tell the story from that side.

## The numbers (17 transcripts)
| Measure | Value |
|---|---|
| Length | 145-247 words, median 219 (≈ 60 s at 3.7 words/s); range 39-65 s |
| Speech rate | 3.4-4.1 words/s; write for 3.7 |
| Hook sentence | 6-23 words, median 14 (1.5-6.1 s). OUR TARGET: 10-13 words, ~3 s |
| Sentence length | median 13 words (p25 7, p75 19, max 40). Alternate long run-ons joined by "and / but / so" with 2-6 word punches. |
| Last sentence | 6-33 words, median 17 |
| Questions | 0-3 per script, median 1 (the mystery beat) |
| "You see," | in 12/17. Late (61-86 % through) = the reveal pivot. Early (4-11 %) = "here's the setup you need" |
| Dialogue | 1-4 short spoken lines per story script, nearly always mockery or disbelief |
| Tense | story mode is present tense ("He sits by the window"), with past tense allowed in the reveal |

## The four templates
Pick the one the topic fits. Don't force a topic into a template.

### T1. The laughed-at genius (most common: horse race, jar, railroad, storm oil, furniture)
1. **Hook (1 sentence):** the absurd act stated flat as fact, with stakes. `He [did a strange thing] [with/into X].`
   No setup, no year, no "did you know".
2. **Setting (1-2 sentences):** who's watching and why it looks dumb. Concrete numbers, place, time.
3. **Mockery + escalation (3-6 beats):** others laugh, doubt, bet against him. One in-character jab per beat, said
   with "goes," or "says,". Stakes climb each beat. One or two exaggeration jokes.
4. **Mystery beat:** `Wait, [the obvious question]?` or `So what does he do?`
5. **The turn:** the moment arrives. Short sentences. Time markers: `Then, one night,` / `The next morning,` /
   `On the hottest day anyone can remember,`.
6. **"You see," + mechanism:** the real cause in plain words, often through an everyday analogy.
7. **Ironic payoff (1-2 sentences):** the mockers get what they mocked. Callback to the hook or the jab.

### T2. Second-person mystery opponent (pilot, gunfighter)
1. `The [superlative] [role] in [place] had one rule. [Rule as an order].`
2. `Imagine you're [time + place], [facing] a guy everyone calls [ironic nickname].`
3. Something about him looks harmless or careless. Your side laughs it off.
4. `So you [try harder than you ever have], yet [you lose] before you even [perceive it].`
5. `How is that possible?`
6. He's not even talented, with a comic proof (`He'd lose a race to [absurd thing].`).
7. `But [people] [come from far away] to [challenge] him, and [every one fails the same way].`
8. `The only weird thing anyone ever notices is that he never [X]. He just [Y].`
9. `You see, think about the last time you [everyday moment].` Then the analogy, and how it maps onto your defeat.
10. Payoff: he never [X], he just waits for [Y] and lets your own [body/eyes/instinct] beat you.
The references use this exact template twice with near-identical wording. It works as a series format, but our
wording must differ.

### T3. "If you X, you'd Y" explainer (cannonballs, brain jar, steel balls, random numbers)
1. `If you [vivid action], you'd [surprising result].` Optional twist line: `But [the other thing] wouldn't.`
2. Escalating levels or steps, each with one funny aside (`which is a fancy word for literal garbage`, `Well, unless
   someone trips over the power cable.`).
3. Signposts: `Here's the weird part.` / `The catch?` / `On top of that,` / `Not to be outdone,`
4. The proof, a real case or study: `And it's already happening.` / `[Person] was rumored to do it on purpose.`
5. Payoff: a callback flip (`so you wake up holding the idea instead of the balls`) or, rarely, a question to the viewer.

### T4. Unsolved-then-solved fable (empty lawn, grave bell, spear and shield)
1. Hook: an ongoing strange fact plus "and nobody could explain why".
2. People try to find out: questions get dead-end answers. Very short sentences (median 5 words in the lawn one).
3. `Then [a witness] comes forward.` / `Wait, [word]?` `Well,` + the hidden truth.
4. Payoff: one dark or absurd image that reframes everything (`a flower that wasn't there`).

## Sentence frames (slots in brackets; use freely, never the full reference sentence)
- **Pivot:** `You see,` (the only reveal pivot. Not "Here's the thing", not "Turns out").
- **Analogy openers:** `think about the last time you [X].` / `Ever [X]?` / `picture [a building with 19 floors].`
  The analogy is a home or phone moment everyone has had (soup, a sunset photo, a dropped phone, an elevator).
- **Mystery:** `How is that possible?` / `Wait, what's [X] going to do?` / `Wait, [repeated word]?` + `Well,` /
  `So what does he do?` / `But who [did X]?`
- **Irony setups:** `So he does what any sane person would do.` (then something insane) / `instead of [normal
  reaction] like a normal person, he [odd reaction].`
- **Signposts:** `Here's the weird part.` / `The catch?` / `It all started when` / `Which means` / `Except` /
  `Meanwhile,` / `At this point,` / `By the end of the [week/month],`
- **Dialogue tags:** `goes,` / `just laughs and says,` / `yells that` / `and all he gets back is,`
- **Rhythm drops:** a long run-on, then 3-5 words alone (never 1-2): `Then nobody moved.` / `Rail touching rail.` /
  `Three short, then one long.`
- **Endings:** `And that's how [result].` / `and by the time [X], nobody's [laughing] anymore.` / `the buyer is him.`
  The ending is a turn of the hook's own words when possible.

## Joke mechanics (1-3 per script)
- **So-X-that exaggeration:** `so far behind it's practically in the parking lot.`
- **Insult-by-comparison with a double twist:** `lost a race to [slow thing], and it was [even worse detail].`
- **Mocking jab in the crowd's voice**, short, with a nickname: `Hey, [Nickname], maybe try [dumb fix].`
- **Deadpan undercut** after a big claim: `Well, unless [mundane disaster].` / `Sounds like the worst nap ever.`
- **Plain-English gloss of jargon:** `[term], which is a fancy word for [blunt thing].`
- Jokes are about the situation, never meta, never puns on the topic's name.

## WORD CHOICE (measured; the first WW2 batch failed here)
The channel talks like a guy telling a story to a friend, never like a documentary. Measured per 1000 words, from the
reference transcripts compared with our first draft (`ww2-batch-01` v1, which the user rejected as "not using their words"):
| Measure | Reference | v1 draft | Rule |
|---|---|---|---|
| Capitalised names/places/labels per 100 words (not counting sentence starts) | 1.2 | 5.5 | ≤ 3. People are `a guy`, `the dentist`, `his old boss`, `the bear`; use a real name once at most. Places: one or two, then `the island`, `the town`. No unit numbers, operation names, ranks or official titles. |
| "just" | 6.4 | 3.3 | use it: `He just sits by the window.` `he just stares at your hand` |
| "even" | 3.6 | 0.6 | `He hasn't even tried to hide it.` `before you even see a wing` |
| "right" | 3.6 | 0.6 | `right over the hill`, `right in your eyes`, `right underneath them` |
| "all" / "the whole" | 4.2 / 2.8 | 1.1 / 2.8 | `the whole town`, `all day long`, `all the way back up the hill` |
| "every (single)" | 5.6 | 6.1 | `every single rail`, `every gas station in the state` |
| "a little" / "tiny" / "giant" / "huge" | 1.7 / 1.1 / 0.8 | 0.6 / 1.7 / 0.6 | size words make it drawable |
| "guy" | 2.5 | 1.1 | `a guy`, `the guy behind the counter`, `the toy guy` |
| Sentences starting "But" | ~7 % | ~1 % | `But by the end of the week, …` |
| Sentences starting "So" | ~7 % | ~5 % | `So he does …` |
| "Wait," | 3 in 17 videos | 6 in 8 | at most one per script, and not in every script; prefer `But why …?` / `So what does he do?` |
- **Kid-level words.** If a 10-year-old wouldn't say it, swap it: `intelligence officers` → `two guys in British
  intelligence`; `enlist` → `sign him up`; `neutral` → `stayed out of the war`; `refrigerate` → `put them in the fridge`;
  `ammunition` → `boxes of shells`; `artillery` → `the big guns`.
- **Talk in their glue phrases:** `all the way`, `in the middle of`, `the next morning`, `wakes up`, `half the
  [crew/town]`, `full of`, `a few`, `like a normal person`, `couldn't be happier`, `for free`, `out of nowhere`,
  `the exact same way`, `clean them out`, `skip town`, `steal it by a nose`.
- **People talk, in direct speech, with attitude:** at least 2 spoken lines per story, introduced by `goes,` or
  `says,` or bare: `Hey, Mirror Man, maybe try wiping it.` / `You're wrecking my railroad!` Reported speech
  ("he said that he was…") is a v1 tell.
- **Numbers:** round and felt (`five bucks`, `half the price`, `a hundred years`). At most one year per script.

## Register
- Plain spoken American English: `a guy`, `his buddy`, `five bucks`, `pal`, `goes`. Contractions everywhere.
- Concrete over abstract: name the object, the number, the time (`at 3am`, `every 39 feet`, `47 scratches`).
- Every sentence must be drawable (the video illustrates each line literally).
- No jargon unless glossed in the same sentence. No hedging (`arguably`, `some say`) except to frame folklore.
- Calm narrator, amused, never shouting. Exclamation marks: rare (0-2 per script).

## Structure failures from WW2 batch v1 (never again)
- **Telling the plan up front.** v1 opened the rats script with "spies stuffed rats with explosives" and opened Mincemeat
  with the dead officer being a plant. Show the strange thing **from the outside**: the people who meet it, the people
  who laugh. The plan or mechanism appears only after `You see,`.
- **Early pivot.** `You see,` sat at 31-57 % in v1. Keep the reveal pivot at **60-85 %** of the words. Before it, there
  should be escalation beats only.
- **Calling it T1 without the mockery.** T1 needs people laughing in direct speech, beat after beat, and a payoff
  that turns on them. If nobody mocks, call it T4 and write it as a mystery.
- **A year in the hook.** No year or date anywhere in the hook unit (user, 2026-11-10).
- **Tense drift.** The story is told in the present tense. Past tense belongs only inside the reveal.

## Checklist (run before handing a script over)
- [ ] `You see,` (reveal) lands at 60-85 % of the words, and nothing before it explains the trick.
- [ ] Capitalised names ≤ 3 per 100 words. At least 2 direct-speech lines. Glue words present (just / even / right /
      the whole / every single).
- [ ] One template, beats in order, ~180-200 words.
- [ ] Hook = 3 short sentences (~25-30 words): visible strange act, someone laughing, his calm reply; no date, no outcome word, no "once".
- [ ] No sentence of 1-2 words anywhere, dialogue included.
- [ ] At least one mocking/disbelieving line in a character's voice (T1/T2/T4).
- [ ] One mystery question before the reveal.
- [ ] `You see,` introduces the real mechanism; the mechanism uses an everyday analogy if it's physics/biology.
- [ ] Ends on the plain plot result ("And that's how…"), true facts only. No gag kicker, no emotional closer, no CTA, no moral.
- [ ] 1-3 jokes from the mechanics above.
- [ ] No reference sentence reused; no binary contrast; reads as a story, not a documentary.
- [ ] Every sentence can be shown as one picture.
- [ ] The line right before the reveal is the peak threat or climax, shown big (sniper v12 lost viewers at 40 s on a
      calm sunrise line). The reveal's pictures use characters and places already in the story, no sub-1 s montage,
      no anatomy cutaway, and the story picture returns within ~8 s.
