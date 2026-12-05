/**
 * A tiny shared state between the page and the 3D field. The page writes (which chapter is in view, which product
 * card is hovered, which step of a product flow is selected); the scene reads it every frame. Nothing here causes
 * React re-renders, so scrolling never re-renders the page.
 */
type FieldState = {
  chapter: number;
  /** ecosystem highlight: 0 none, 1 Incident Agent, 2 Arbiter, 3 GATE HUB, 4 StratScope */
  highlight: number;
  /** selected step inside the current product chapter, -1 for none */
  step: number;
  /** pointer position, -1..1 */
  pointer: [number, number];
};

const state: FieldState = { chapter: 0, highlight: 0, step: -1, pointer: [0, 0] };
const listeners = new Set<() => void>();

export const fieldStore = {
  get: () => state,
  set(patch: Partial<FieldState>) {
    let changed = false;
    for (const k of Object.keys(patch) as (keyof FieldState)[]) {
      if (state[k] !== patch[k]) {
        (state as Record<string, unknown>)[k] = patch[k];
        changed = true;
      }
    }
    if (changed) listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};
