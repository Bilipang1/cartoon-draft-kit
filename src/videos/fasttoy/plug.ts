// Everything this short hands the shared engine: the scene files merged by _fast/film.ts. Nothing to edit here.
import { makeFilm } from "../_fast/film";
import { SCENES } from "./scenes";
import { base } from "./base";

export const { STORY, SOLIDS, airOf, floorOf, FRAMED, FACE, ROWS, SCENES: SCENE_LIST } = makeFilm(SCENES, base);
