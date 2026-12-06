// Stands in for "remotion" in the VideoHub live bundle (esbuild --alias:remotion=...; scripts/live.mjs). Only what the
// engine and short files call outside React: staticFile (files under public/), getInputProps (no test switches =
// everything on), delayRender/continueRender (the live page waits on its own promises instead).
const base = (globalThis as { STATIC_BASE?: string }).STATIC_BASE ?? "public/";
export const staticFile = (p: string) => base + p.replace(/^\//, "");
export const getInputProps = () => ({});
export const delayRender = (_label?: string) => 0;
export const continueRender = (_handle: number) => {};
