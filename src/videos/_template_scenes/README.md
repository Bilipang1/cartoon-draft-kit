# Short template: ONE FILE PER SCENE (fast pipeline, 2026-11-21)

Create: `node scripts/new_short.mjs <name> --scenes`. Then `node scripts/scenes.mjs <name> --plan` makes one stub per
PLAN row (`scenes/sNN.ts`), the scene list (`scenes/index.ts`) and a solo view per scene (`src/videos/<name>_sNN/`).

| file | whose | what |
|---|---|---|
| `world.ts` | built once, before the scenes | every place, the marks (`MARK`), the solids |
| `people.ts` | built once (cast sheet) | one outfit per character |
| `base.ts`, `voice.ts` | set up once | `TOTAL`, the VO, what all scenes share |
| `scenes/sNN.ts` | ONE scene agent each | that scene's shots, cameras (recipes), staging, own props / effects |
| `scenes/index.ts`, `plug.ts`, `live.ts`, `Bridge.tsx` | scripts | never edited by hand |

A scene file exports `scene: Scene<World>` (`../_fast/film.ts` has the type; `../_fast/shots.ts` has the 10 camera
recipes; `src/videos/fastshots/scenes/` has one worked scene per recipe).

Per scene: `node scripts/scene.mjs <name> <NN> gate` (tsc for this file, camcheck, bugcheck, framecheck on the solo view)
and `node scripts/scene.mjs <name> <NN> look` (rebuilds the solo page, grabs every frame, sheets + pixel pass).
Whole film: `node scripts/scene.mjs <name> all gate|look`.
