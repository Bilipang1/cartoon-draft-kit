import React from 'react';
import {Composition} from 'remotion';
import {BridgeShort, BRIDGE_FRAMES} from './videos/bridge/Bridge';
import {BridgeShort as Ww2Timeline, BRIDGE_FRAMES as WW2_FRAMES} from './videos/ww2/Bridge';
import {JackSheet, SHEET_W, SHEET_H} from './videos/churchill/Sheet';
import {BridgeShort as SniperShort, BRIDGE_FRAMES as SNIPER_FRAMES} from './videos/sniper/Bridge';
import {BridgeShort as JackShort, BRIDGE_FRAMES as JACK_FRAMES} from './videos/churchill/Bridge';
import {BridgeShort as BenchShort, BRIDGE_FRAMES as BENCH_FRAMES} from './videos/bench/Bridge';
import {BenchSheet, SHEET_W as BENCH_SHEET_W, SHEET_H as BENCH_SHEET_H} from './videos/bench/Sheet';
import {BridgeShort as EgyptShort, BRIDGE_FRAMES as EGYPT_FRAMES} from './videos/egyptcat/Bridge';
import {BenchSheet as EgyptSheet, EgyptCast, SHEET_W as EG_SHEET_W, SHEET_H as EG_SHEET_H} from './videos/egyptcat/Sheet';
import {WalkTest} from './videos/catarmy/Sheet';
import {BridgeShort as CatArmy, BRIDGE_FRAMES as CAT_FRAMES} from './videos/catarmy/Bridge';
import {BridgeShort as MotionTest, BRIDGE_FRAMES as MOTION_FRAMES} from './videos/motion/Bridge';
import {BridgeShort as Weinsberg, BRIDGE_FRAMES as WB_FRAMES} from './videos/weinsberg/Bridge';
import {WbCast, SHEET_W as WB_SHEET_W, SHEET_H as WB_SHEET_H} from './videos/weinsberg/Sheet';
import {BridgeShort as HaraldWorld, BRIDGE_FRAMES as HW_FRAMES} from './videos/harald/Bridge';
import {HaraldCast, SHEET_W as HC_SHEET_W, SHEET_H as HC_SHEET_H, CAST as HARALD_CAST} from './videos/harald/Sheet';
import * as haraldToon from './videos/harald/toon';
import {makeTurnSheet} from './TurnSheet';
import {BridgeShort as PeegunShort, BRIDGE_FRAMES as PEEGUN_FRAMES} from './videos/peegun/Bridge';
import {BridgeShort as FasttoyShort, BRIDGE_FRAMES as FASTTOY_FRAMES} from './videos/fasttoy/Bridge';
import {BridgeShort as FastshotsShort, BRIDGE_FRAMES as FASTSHOTS_FRAMES} from './videos/fastshots/Bridge';
import {BridgeShort as BunkerShort, BRIDGE_FRAMES as BUNKER_FRAMES} from './videos/bunker/Bridge';
import {BridgeShort as GhostShort, BRIDGE_FRAMES as GHOST_FRAMES} from './videos/ghost/Bridge';
import {BridgeShort as BellShort, BRIDGE_FRAMES as BELL_FRAMES} from './videos/bell/Bridge';
import {GhostCast, SHEET_W as GH_SHEET_W, SHEET_H as GH_SHEET_H, TURN_CAST as GHOST_TURN_CAST} from './videos/ghost/Sheet';
import {MooseCast, SHEET_W as MO_SHEET_W, SHEET_H as MO_SHEET_H, TURN_CAST as MOOSE_TURN_CAST} from './videos/moose/Sheet';
import {BellSheets, SHEET_W as BELL_SHEET_W, SHEET_H as BELL_SHEET_H, PAGES as BELL_PAGES, BellTurnSheet, BELL_TURN} from './videos/bell/Sheet';
import {RocketSheets, SHEET_W as RK_SHEET_W, SHEET_H as RK_SHEET_H, PAGES as RK_PAGES, RocketTurnSheet, ROCKET_TURN, RocketMotion, MOTION_W as RK_MW, MOTION_H as RK_MH, MOTION_FRAMES as RK_MF} from './videos/rocket/Sheet';
import {BunkerSheets, SHEET_W as BK_SHEET_W, SHEET_H as BK_SHEET_H, PAGES as BK_PAGES, BunkerTurnSheet, BUNKER_TURN} from './videos/bunker/Sheet';
import {HeistSheets, SHEET_W as HS_SHEET_W, SHEET_H as HS_SHEET_H, PAGES as HS_PAGES, HeistTurnSheet, HEIST_TURN, HeistMotion, MOTION_W as HS_MW, MOTION_H as HS_MH, MOTION_FRAMES as HS_MF, HeistWalkAB, WALK_W as HS_WW, WALK_H as HS_WH, WALK_FRAMES as HS_WF} from './videos/heist/Sheet';
import {ContactOff, ContactOn, CONTACT_FRAMES} from './videos/contact/Bridge';
import {BridgeShort as LongyearbyenShort, BRIDGE_FRAMES as LONGYEARBYEN_FRAMES} from './videos/longyearbyen/Bridge';
import {BridgeShort as EdisonShort, BRIDGE_FRAMES as EDISON_FRAMES, EdisonC, EdisonD, EdisonE, EdisonF, EdisonG, EdisonH, EdisonI, EdisonJ, EdisonK, EdisonL, CHUNKS as EDISON_CHUNKS} from './videos/edison/Bridge';
import {EdisonWorld, WORLD_FRAMES as EDISON_WORLD_FRAMES, EdisonWorldC, WORLD_C_FRAMES} from './videos/edison/World';
import {BridgeShort as EngineTemplate, BRIDGE_FRAMES as TPL_FRAMES} from './videos/_template/Bridge'; // the new-short template
import {CarTest, CAR_TEST_FRAMES} from './videos/pudding/CarTest';
import {PuddingWorld, WORLD_FRAMES as PW_FRAMES} from './videos/pudding/World';
import {PuddingStory, STORY_FRAMES as PS_FRAMES} from './videos/pudding/TestRun';
import {PuddingHook, HOOK_FRAMES as PH_FRAMES} from './videos/pudding/HookTest';
import {PuddingSceneA, SCENE_A_FRAMES, PuddingSceneB, SCENE_B_FRAMES} from './videos/pudding/Scene1Test';
import {PuddingScene1, SCENE1_FRAMES} from './videos/pudding/Scene1Comp';
import {PuddingFull, FULL_FRAMES} from './videos/pudding/FullComp';
import {PuddingS12, S12_FRAMES} from './videos/pudding/S12Comp';
import {PuddingCast, SHEET_W as PC_SHEET_W, SHEET_H as PC_SHEET_H, CAST as PUDDING_CAST} from './videos/pudding/Sheet';
import * as puddingToon from './videos/pudding/toon';

import {BridgeShort as Goon, BRIDGE_FRAMES as GOON_FRAMES} from './videos/goon/Bridge';
import {HeroCard, HERO_W, HERO_H} from './videos/hero/Sheet';
import {GoonCast, SHEET_W as GC_SHEET_W, SHEET_H as GC_SHEET_H, CAST as GOON_CAST} from './videos/goon/Sheet';
import {EdisonCast, SHEET_W as ED_SHEET_W, SHEET_H as ED_SHEET_H, CAST as EDISON_CAST} from './videos/edison/Sheet';
import * as edisonToon from './engine/toon';
const EdisonTurn = makeTurnSheet(edisonToon, EDISON_CAST);
const GhostTurn = makeTurnSheet(edisonToon, GHOST_TURN_CAST);
const MooseTurn = makeTurnSheet(edisonToon, MOOSE_TURN_CAST);
import {EdisonCastC, SC_W as ED_SC_W, SC_H as ED_SC_H, CAST_C as EDISON_CAST_C} from './videos/edison/SheetC';
const EdisonTurnC = makeTurnSheet(edisonToon, EDISON_CAST_C);
import {TeslaFaceTest, FT_W, FT_H} from './videos/edison/TeslaFaceTest'; // TEST ONLY (user's Tesla photo head)
import {EdisonGoon, GS_W, GS_H, GOON_CELLS} from './videos/edison/GoonSheet';
const EdisonGoonTurn = makeTurnSheet(edisonToon, GOON_CELLS);
import * as goonToon from './videos/goon/toon';
const GoonTurn = makeTurnSheet(goonToon, GOON_CAST);
const HaraldTurn = makeTurnSheet(haraldToon, HARALD_CAST);
const PuddingTurn = makeTurnSheet(puddingToon, PUDDING_CAST);
import * as engineToon from './engine/toon';
import {TURN_CAST} from './engine/turnCheck';
const EngineTurn = makeTurnSheet(engineToon, TURN_CAST); // the shared engine's 360 check (scripts/engine_check.sh)
import {BenchSheet as CatSheet, EgyptCast as CatCast, SHEET_W as CAT_SHEET_W, SHEET_H as CAT_SHEET_H} from './videos/catarmy/Sheet';

export const Root: React.FC = () => (
	<>
		<Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Ww2Timeline" component={Ww2Timeline} durationInFrames={WW2_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="JackSheet" component={JackSheet} durationInFrames={1} fps={30} width={SHEET_W} height={SHEET_H} />
		<Composition id="JackShort" component={JackShort} durationInFrames={JACK_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="SniperShort" component={SniperShort} durationInFrames={SNIPER_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="BenchShort" component={BenchShort} durationInFrames={BENCH_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="BenchSheet" component={BenchSheet} durationInFrames={1} fps={30} width={BENCH_SHEET_W} height={BENCH_SHEET_H} />
		<Composition id="EgyptShort" component={EgyptShort} durationInFrames={EGYPT_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="EgyptSheet" component={EgyptSheet} durationInFrames={1} fps={30} width={EG_SHEET_W} height={EG_SHEET_H} />
		<Composition id="EgyptCast" component={EgyptCast} durationInFrames={1} fps={30} width={EG_SHEET_W} height={EG_SHEET_H * 1.5} />
		<Composition id="WalkTest" component={WalkTest} durationInFrames={40} fps={30} width={1500} height={600} />
		<Composition id="EngineTemplate" component={EngineTemplate} durationInFrames={TPL_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Edison" component={EdisonShort} durationInFrames={EDISON_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="EdisonC" component={EdisonC} durationInFrames={EDISON_CHUNKS.C[1] - EDISON_CHUNKS.C[0]} fps={30} width={1080} height={1920} />
		<Composition id="EdisonD" component={EdisonD} durationInFrames={EDISON_CHUNKS.D[1] - EDISON_CHUNKS.D[0]} fps={30} width={1080} height={1920} />
		<Composition id="EdisonE" component={EdisonE} durationInFrames={EDISON_CHUNKS.E[1] - EDISON_CHUNKS.E[0]} fps={30} width={1080} height={1920} />
		<Composition id="EdisonF" component={EdisonF} durationInFrames={EDISON_CHUNKS.F[1] - EDISON_CHUNKS.F[0]} fps={30} width={1080} height={1920} />
		<Composition id="EdisonG" component={EdisonG} durationInFrames={EDISON_CHUNKS.G[1] - EDISON_CHUNKS.G[0]} fps={30} width={1080} height={1920} />
		<Composition id="EdisonH" component={EdisonH} durationInFrames={EDISON_CHUNKS.H[1] - EDISON_CHUNKS.H[0]} fps={30} width={1080} height={1920} />
		<Composition id="EdisonI" component={EdisonI} durationInFrames={EDISON_CHUNKS.I[1] - EDISON_CHUNKS.I[0]} fps={30} width={1080} height={1920} />
		<Composition id="EdisonJ" component={EdisonJ} durationInFrames={EDISON_CHUNKS.J[1] - EDISON_CHUNKS.J[0]} fps={30} width={1080} height={1920} />
		<Composition id="EdisonK" component={EdisonK} durationInFrames={EDISON_CHUNKS.K[1] - EDISON_CHUNKS.K[0]} fps={30} width={1080} height={1920} />
		<Composition id="EdisonL" component={EdisonL} durationInFrames={EDISON_CHUNKS.L[1] - EDISON_CHUNKS.L[0]} fps={30} width={1080} height={1920} />
      <Composition id="EdisonWorld" component={EdisonWorld} durationInFrames={EDISON_WORLD_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EdisonWorldC" component={EdisonWorldC} durationInFrames={WORLD_C_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="EdisonCast" component={EdisonCast} durationInFrames={1} fps={30} width={ED_SHEET_W} height={ED_SHEET_H} />
		<Composition id="TeslaFaceTest" component={TeslaFaceTest} durationInFrames={2} fps={30} width={FT_W} height={FT_H} />
		<Composition id="EdisonGoon" component={EdisonGoon} durationInFrames={1} fps={30} width={GS_W} height={GS_H} />
		<Composition id="EdisonGoonTurn" component={EdisonGoonTurn.Sheet} durationInFrames={EdisonGoonTurn.frames} fps={30} width={EdisonGoonTurn.width} height={EdisonGoonTurn.height} />
		<Composition id="EdisonCastC" component={EdisonCastC} durationInFrames={1} fps={30} width={ED_SC_W} height={ED_SC_H} />
		<Composition id="EdisonTurnC" component={EdisonTurnC.Sheet} durationInFrames={EdisonTurnC.frames} fps={30} width={EdisonTurnC.width} height={EdisonTurnC.height} />
		<Composition id="EdisonTurn" component={EdisonTurn.Sheet} durationInFrames={EdisonTurn.frames} fps={30} width={EdisonTurn.width} height={EdisonTurn.height} />
		<Composition id="Longyearbyen" component={LongyearbyenShort} durationInFrames={LONGYEARBYEN_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Ghost" component={GhostShort} durationInFrames={GHOST_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Bell" component={BellShort} durationInFrames={BELL_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="GhostCast" component={GhostCast} durationInFrames={1} fps={30} width={GH_SHEET_W} height={GH_SHEET_H} />
		<Composition id="GhostTurn" component={GhostTurn.Sheet} durationInFrames={GhostTurn.frames} fps={30} width={GhostTurn.width} height={GhostTurn.height} />
		<Composition id="MooseCast" component={MooseCast} durationInFrames={1} fps={30} width={MO_SHEET_W} height={MO_SHEET_H} />
		<Composition id="MooseTurn" component={MooseTurn.Sheet} durationInFrames={MooseTurn.frames} fps={30} width={MooseTurn.width} height={MooseTurn.height} />
		<Composition id="BellSheets" component={BellSheets} durationInFrames={BELL_PAGES} fps={30} width={BELL_SHEET_W} height={BELL_SHEET_H} />
		<Composition id="BellTurn" component={BellTurnSheet} durationInFrames={BELL_TURN.frames} fps={30} width={BELL_TURN.width} height={BELL_TURN.height} />
		<Composition id="RocketSheets" component={RocketSheets} durationInFrames={RK_PAGES} fps={30} width={RK_SHEET_W} height={RK_SHEET_H} />
		<Composition id="RocketMotion" component={RocketMotion} durationInFrames={RK_MF} fps={30} width={RK_MW} height={RK_MH} />
		<Composition id="RocketTurn" component={RocketTurnSheet} durationInFrames={ROCKET_TURN.frames} fps={30} width={ROCKET_TURN.width} height={ROCKET_TURN.height} />
		<Composition id="BunkerSheets" component={BunkerSheets} durationInFrames={BK_PAGES} fps={30} width={BK_SHEET_W} height={BK_SHEET_H} />
		<Composition id="BunkerTurn" component={BunkerTurnSheet} durationInFrames={BUNKER_TURN.frames} fps={30} width={BUNKER_TURN.width} height={BUNKER_TURN.height} />
		<Composition id="HeistSheets" component={HeistSheets} durationInFrames={HS_PAGES} fps={30} width={HS_SHEET_W} height={HS_SHEET_H} />
		<Composition id="HeistMotion" component={HeistMotion} durationInFrames={HS_MF} fps={30} width={HS_MW} height={HS_MH} />
		<Composition id="HeistTurn" component={HeistTurnSheet} durationInFrames={HEIST_TURN.frames} fps={30} width={HEIST_TURN.width} height={HEIST_TURN.height} />
		<Composition id="HeistWalkAB" component={HeistWalkAB} durationInFrames={HS_WF} fps={30} width={HS_WW} height={HS_WH} />
		<Composition id="ContactOff" component={ContactOff} durationInFrames={CONTACT_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="ContactOn" component={ContactOn} durationInFrames={CONTACT_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Bunker" component={BunkerShort} durationInFrames={BUNKER_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Fastshots" component={FastshotsShort} durationInFrames={FASTSHOTS_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Fasttoy" component={FasttoyShort} durationInFrames={FASTTOY_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Peegun" component={PeegunShort} durationInFrames={PEEGUN_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="CatArmy" component={CatArmy} durationInFrames={CAT_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="MotionTest" component={MotionTest} durationInFrames={MOTION_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="CatSheet" component={CatSheet} durationInFrames={1} fps={30} width={CAT_SHEET_W} height={CAT_SHEET_H} />
		<Composition id="CatCast" component={CatCast} durationInFrames={1} fps={30} width={CAT_SHEET_W} height={CAT_SHEET_H * 2} />
		<Composition id="Weinsberg" component={Weinsberg} durationInFrames={WB_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="WbCast" component={WbCast} durationInFrames={1} fps={30} width={WB_SHEET_W} height={WB_SHEET_H} />
		<Composition id="PuddingS12" component={PuddingS12} durationInFrames={S12_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="PuddingFull" component={PuddingFull} durationInFrames={FULL_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="PuddingScene1" component={PuddingScene1} durationInFrames={SCENE1_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="PuddingSceneB" component={PuddingSceneB} durationInFrames={SCENE_B_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="PuddingSceneA" component={PuddingSceneA} durationInFrames={SCENE_A_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="PuddingHook" component={PuddingHook} durationInFrames={PH_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="PuddingStory" component={PuddingStory} durationInFrames={PS_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="PuddingWorld" component={PuddingWorld} durationInFrames={PW_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="PuddingCast" component={PuddingCast} durationInFrames={1} fps={30} width={PC_SHEET_W} height={PC_SHEET_H} />
		<Composition id="PuddingTurn" component={PuddingTurn.Sheet} durationInFrames={PuddingTurn.frames} fps={30} width={PuddingTurn.width} height={PuddingTurn.height} />
		<Composition id="PuddingCarTest" component={CarTest} durationInFrames={CAR_TEST_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Harald" component={HaraldWorld} durationInFrames={HW_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="HaraldCast" component={HaraldCast} durationInFrames={1} fps={30} width={HC_SHEET_W} height={HC_SHEET_H} />
		<Composition id="EngineTurn" component={EngineTurn.Sheet} durationInFrames={EngineTurn.frames} fps={30} width={EngineTurn.width} height={EngineTurn.height} />
		<Composition id="HaraldTurn" component={HaraldTurn.Sheet} durationInFrames={HaraldTurn.frames} fps={30} width={HaraldTurn.width} height={HaraldTurn.height} />
		<Composition id="Goon" component={Goon} durationInFrames={GOON_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="HeroCard" component={HeroCard} durationInFrames={1} fps={30} width={HERO_W} height={HERO_H} />
		<Composition id="GoonCast" component={GoonCast} durationInFrames={1} fps={30} width={GC_SHEET_W} height={GC_SHEET_H} />
		<Composition id="GoonTurn" component={GoonTurn.Sheet} durationInFrames={GoonTurn.frames} fps={30} width={GoonTurn.width} height={GoonTurn.height} />
	</>
);
