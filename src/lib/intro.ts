/**
 * The layout's entrance: five children staggered 0.25 s apart, 0.8 s each,
 * done about 2.05 s after the layout first mounts. Pages time their own
 * entrance effects against this clock rather than against their own mount,
 * which can come later (a tab switch in the middle of the intro).
 */
export const INTRO_MS = 2100;

export type IntroClock = {
  /** Starts the clock. Only the first call counts. */
  start(now?: number): void;
  /** Milliseconds until the intro ends: all of it before start, 0 once over. */
  remaining(now?: number): number;
};

export function createIntroClock(duration = INTRO_MS): IntroClock {
  let endsAt: number | null = null;
  return {
    start(now = performance.now()) {
      endsAt ??= now + duration;
    },
    remaining(now = performance.now()) {
      return endsAt === null ? duration : Math.max(0, endsAt - now);
    },
  };
}

/** Started by the layout's first mount (see layout.tsx). */
export const layoutIntro = createIntroClock();
