/**
 * The homepage is a sequence of chapters. Each chapter names the field form it shows and where the camera stands.
 * Sections opt in with `data-chapter="<id>"`; the scene morphs to the chapter whose section holds the middle of the
 * viewport. `offset` shifts the picture sideways (fraction of the viewport width) so text and form share the screen.
 */
export type ChapterId = "hero" | "ecosystem" | "incident" | "arbiter" | "gatehub" | "stratscope" | "quiet";

export type Chapter = {
  id: ChapterId;
  form: number;
  camera: [number, number, number];
  target: [number, number, number];
  /** sideways shift of the rendered picture on wide screens, -0.5..0.5 of the viewport width */
  offset: number;
  /** overall brightness */
  intensity: number;
  /** on narrow screens the camera stands this many times further back along the same line of sight */
  narrow: number;
};

export const CHAPTERS: Chapter[] = [
  { id: "hero", form: 0, camera: [-4.5, 6.2, 28], target: [-4.5, 0.4, -8], offset: 0.2, intensity: 1, narrow: 1.65 },
  { id: "ecosystem", form: 1, camera: [0, 19, 31], target: [0, -0.8, -1.6], offset: 0.17, intensity: 1, narrow: 1.35 },
  { id: "incident", form: 2, camera: [3.5, 4.2, 17], target: [2, 1.1, 0], offset: 0.2, intensity: 1, narrow: 1.7 },
  { id: "arbiter", form: 3, camera: [3, 26, 18], target: [3, -1.2, 0], offset: -0.24, intensity: 1, narrow: 1.05 },
  { id: "gatehub", form: 4, camera: [-4, 37, 12], target: [-4, -1.6, 0], offset: 0.2, intensity: 1, narrow: 0.95 },
  { id: "stratscope", form: 5, camera: [0, 4.5, 24], target: [0, 0.2, 0], offset: -0.24, intensity: 1, narrow: 1.45 },
  { id: "quiet", form: 0, camera: [0, 16, 6], target: [0, -2, -14], offset: 0, intensity: 0.42, narrow: 1.2 },
];

export const CHAPTER_INDEX: Record<ChapterId, number> = Object.fromEntries(
  CHAPTERS.map((c, i) => [c.id, i]),
) as Record<ChapterId, number>;

export function chapterById(id: string | null | undefined): number {
  return id && id in CHAPTER_INDEX ? CHAPTER_INDEX[id as ChapterId] : 0;
}

/** One weight per form for a chapter, summing to 1 */
export function formWeights(chapter: number): number[] {
  const w = [0, 0, 0, 0, 0, 0];
  w[CHAPTERS[Math.max(0, Math.min(CHAPTERS.length - 1, chapter))].form] = 1;
  return w;
}
