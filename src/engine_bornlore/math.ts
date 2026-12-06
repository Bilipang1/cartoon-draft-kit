// Shared constants and easing used by every engine module and every story (moved from catarmy/story.ts 2026-11-11).
export const FPS = 30;
/** output frame size (2026-11-20, Niko long form): default the 1080x1920 Shorts frame; a short sets it with plug.frame */
export const FRAME = { W: 1080, H: 1920 };
export const D0 = 0; // ground height (kept for the shared engine files)
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * clamp01(k);
