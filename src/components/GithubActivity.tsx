import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { GITHUB_USERNAME } from "../lib/constants";
import {
  buildWeeks,
  emptyYear,
  fetchContributions,
  formatDay,
  formatTotal,
  getCachedContributions,
  monthLabels,
  type Contributions,
  type Level,
} from "../lib/github";
import { layoutIntro } from "../lib/intro";
import { cn } from "../lib/utils";

/** A column is a 10px cell plus a 2px gap. */
const COLUMN_PX = 12;
/** Delay between neighbouring weeks in the left-to-right fill. */
const WAVE_STEP_MS = 6;
const PROFILE_URL = `https://github.com/${GITHUB_USERNAME}`;
const LEVELS = [0, 1, 2, 3, 4] as const;
const LEVEL_CLASS: Record<Level, string> = {
  0: "bg-neutral-900",
  1: "bg-neutral-700",
  2: "bg-neutral-500",
  3: "bg-neutral-400",
  4: "bg-neutral-100",
};

/** A picked day's place in the grid: its week (column) and weekday (row). */
type Cell = { w: number; d: number };

/** The day cell an event landed on, from its data attributes; null for a gap. */
function cellAt(target: EventTarget): Cell | null {
  if (!(target instanceof HTMLElement)) return null;
  const { w, d } = target.dataset;
  return w === undefined || d === undefined
    ? null
    : { w: Number(w), d: Number(d) };
}

function sameCell(a: Cell | null, b: Cell): boolean {
  return a !== null && a.w === b.w && a.d === b.d;
}

export function GithubActivity() {
  const [data, setData] = useState<Contributions | null>(
    () => getCachedContributions(GITHUB_USERNAME) ?? null,
  );
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState<Cell | null>(null);
  // Cached data (a return visit to the tab) shows at once. Fetched data waits
  // for the page intro, then fills in as a wave.
  const [revealed, setRevealed] = useState(data !== null);
  const [fetched] = useState(data === null);
  const reduceMotion = useReducedMotion();
  const scrollRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const lastPointer = useRef("mouse");

  const placeholder = useMemo(() => buildWeeks(emptyYear(new Date())), []);
  const weeks = useMemo(
    () => (data ? buildWeeks(data.days) : placeholder),
    [data, placeholder],
  );
  const labels = useMemo(() => monthLabels(weeks), [weeks]);
  const wave = fetched && !reduceMotion;

  // The cells don't depend on the picked day, so picking one re-renders the
  // ring and the footer, not all 371 cells.
  const cells = useMemo(
    () =>
      weeks.map((week, w) =>
        week.map((day, d) => (
          <span
            key={`${w}-${d}`}
            data-w={day ? w : undefined}
            data-d={day ? d : undefined}
            className={cn(
              "size-2.5 rounded-[2px]",
              day ? LEVEL_CLASS[revealed ? day.level : 0] : "bg-transparent",
              wave && "transition-colors duration-300 ease-out",
            )}
            style={
              wave ? { transitionDelay: `${w * WAVE_STEP_MS}ms` } : undefined
            }
          />
        )),
      ),
    [weeks, revealed, wave],
  );

  useEffect(() => {
    if (data) return;
    let cancelled = false;
    fetchContributions(GITHUB_USERNAME).then(
      (result) => {
        if (!cancelled) setData(result);
      },
      () => {
        if (!cancelled) setFailed(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [data]);

  useEffect(() => {
    if (!data || revealed) return;
    const wait = reduceMotion ? 0 : layoutIntro.remaining();
    const timer = setTimeout(() => setRevealed(true), wait);
    return () => clearTimeout(timer);
  }, [data, revealed, reduceMotion]);

  // A day picked by tap stays until the next tap: on the same day, another
  // day, or anywhere outside the grid.
  useEffect(() => {
    if (!active || lastPointer.current === "mouse") return;
    const clear = (e: PointerEvent) => {
      if (!gridRef.current?.contains(e.target as Node)) setActive(null);
    };
    document.addEventListener("pointerdown", clear);
    return () => document.removeEventListener("pointerdown", clear);
  }, [active]);

  // Narrow screens scroll the grid sideways. Start on the latest weeks and
  // keep them in view through resizes and rotation, unless the reader has
  // scrolled back to older ones.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let atEnd = true;
    const pin = () => {
      el.scrollLeft = el.scrollWidth;
    };
    const track = () => {
      atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
    };
    pin();
    const observer = new ResizeObserver(() => {
      if (atEnd) pin();
    });
    observer.observe(el);
    el.addEventListener("scroll", track, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", track);
    };
  }, [data]);

  if (failed) return null;

  // The total, the day readout and picking a day all wait for the grid to
  // fill in, so nothing in the footer runs ahead of the wave.
  const total = revealed && data ? formatTotal(data.total) : null;
  const activeDay =
    revealed && active ? (weeks[active.w]?.[active.d] ?? null) : null;

  return (
    // w-fit: as wide as the grid, so the legend ends where the grid ends;
    // max-w-full: on narrow screens the grid scrolls inside the column.
    <div className="w-fit max-w-full">
      {/* -m-px / p-px: room for the active cell's ring at the scroll edges */}
      <div
        ref={scrollRef}
        className="-m-px overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div className="relative w-max p-px">
          <div
            aria-hidden="true"
            className="relative h-4 overflow-hidden text-xs leading-4 text-neutral-600"
          >
            {labels.map(({ week, label }) => (
              <span
                key={week}
                className="absolute top-0"
                style={{ left: week * COLUMN_PX }}
              >
                {label}
              </span>
            ))}
          </div>
          <div
            ref={gridRef}
            role="img"
            aria-label={total ? `github activity: ${total}` : "github activity"}
            className="relative grid grid-flow-col grid-rows-[repeat(7,10px)] auto-cols-[10px] gap-0.5"
            onPointerDown={(e) => {
              lastPointer.current = e.pointerType;
            }}
            onPointerOver={(e) => {
              const cell = cellAt(e.target);
              if (!revealed || e.pointerType !== "mouse" || !cell) return;
              setActive((current) => (sameCell(current, cell) ? current : cell));
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") setActive(null);
            }}
            onClick={(e) => {
              // Touch and pen pick a day on tap, never on contact: a contact
              // may become a scroll, a click never does.
              const cell = cellAt(e.target);
              if (!revealed || lastPointer.current === "mouse" || !cell) return;
              setActive((current) => (sameCell(current, cell) ? null : cell));
            }}
          >
            {cells}
            {active && activeDay && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute size-2.5 rounded-[2px] ring-1 ring-neutral-300"
                style={{
                  left: active.w * COLUMN_PX,
                  top: active.d * COLUMN_PX,
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* Below xs the footer is always two lines, so it never changes height */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-neutral-600 max-xs:flex-col max-xs:items-start">
        {total ? (
          <a
            href={PROFILE_URL}
            target="_blank"
            rel="noreferrer noopener"
            className={cn(
              "tabular-nums transition-colors hover:text-neutral-300",
              activeDay && "text-neutral-300",
            )}
          >
            {activeDay ? formatDay(activeDay) : total}
          </a>
        ) : (
          <span>{" "}</span>
        )}
        <div aria-hidden="true" className="flex items-center gap-1.5">
          less
          <span className="flex gap-0.5">
            {LEVELS.map((level) => (
              <span
                key={level}
                className={cn("size-2.5 rounded-[2px]", LEVEL_CLASS[level])}
              />
            ))}
          </span>
          more
        </div>
      </div>
    </div>
  );
}
