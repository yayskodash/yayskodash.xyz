/**
 * GitHub contribution data for the activity graph: fetched from the public
 * jogruber API (the source react-github-calendar uses), cached per username
 * for the life of the page, and laid out as Sunday-first weeks.
 *
 * Every date here is a `YYYY-MM-DD` calendar date. Weekdays and date math run
 * in UTC on purpose: parsing in local time moves days into the wrong weekday
 * row for visitors west of UTC and around DST switches.
 */

const API = "https://github-contributions-api.jogruber.de/v4";
const TIMEOUT_MS = 10_000;
const DAY_MS = 86_400_000;
const MONTHS = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
] as const;
/**
 * A month label is dropped when it sits closer than this many weeks to the
 * next label (a leading partial month) or to the grid's right edge.
 */
const MIN_LABEL_GAP = 3;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export type Level = 0 | 1 | 2 | 3 | 4;
export type ContributionDay = { date: string; count: number; level: Level };
export type Contributions = { total: number; days: ContributionDay[] };
/** Seven cells, index = weekday (0 = Sunday); `null` pads the first and last week. */
export type Week = (ContributionDay | null)[];
export type MonthLabel = { week: number; label: string };

const pending = new Map<string, Promise<Contributions>>();
const resolved = new Map<string, Contributions>();

function toLevel(value: unknown): Level {
  const n = Math.round(Number(value));
  return (Number.isFinite(n) ? Math.min(4, Math.max(0, n)) : 0) as Level;
}

export function parseContributions(json: unknown): Contributions {
  const data = json as {
    total?: { lastYear?: unknown };
    contributions?: unknown;
  } | null;
  // A real year always has its 365 days, even with nothing in them; an empty
  // list would draw a grid with no columns, so it is a bad payload too.
  if (
    !data ||
    !Array.isArray(data.contributions) ||
    data.contributions.length === 0
  ) {
    throw new Error("unexpected contributions payload");
  }
  const days = data.contributions.map((raw): ContributionDay => {
    const day = raw as { date?: unknown; count?: unknown; level?: unknown };
    const date = String(day.date);
    // A bad date would reach `Array(NaN)` in buildWeeks and crash the render;
    // throwing here takes the component's "render nothing" path instead.
    if (!ISO_DATE.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) {
      throw new Error(`unexpected contribution date: ${date}`);
    }
    return {
      date,
      count: Number(day.count) || 0,
      level: toLevel(day.level),
    };
  });
  const lastYear = data.total?.lastYear;
  const total =
    typeof lastYear === "number"
      ? lastYear
      : days.reduce((sum, day) => sum + day.count, 0);
  return { total, days };
}

export function fetchContributions(username: string): Promise<Contributions> {
  let request = pending.get(username);
  if (!request) {
    request = fetch(`${API}/${encodeURIComponent(username)}?y=last`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`contributions request failed: ${res.status}`);
        }
        return res.json();
      })
      .then((json) => {
        const data = parseContributions(json);
        resolved.set(username, data);
        return data;
      })
      .catch((error: unknown) => {
        // Forget the failed request so the next mount tries again.
        pending.delete(username);
        throw error;
      });
    pending.set(username, request);
  }
  return request;
}

export function getCachedContributions(
  username: string,
): Contributions | undefined {
  return resolved.get(username);
}

function weekday(iso: string): number {
  return new Date(Date.parse(`${iso}T00:00:00Z`)).getUTCDay();
}

export function buildWeeks(days: ContributionDay[]): Week[] {
  const first = days[0];
  if (!first) return [];
  const cells: (ContributionDay | null)[] = [
    ...Array<null>(weekday(first.date)).fill(null),
    ...days,
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: Week[] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/**
 * 365 empty days ending on `end`'s UTC date. The API's year ends on the UTC
 * date too, so the placeholder has the same columns as the data that
 * replaces it; the local date would differ for part of every day.
 */
export function emptyYear(end: Date): ContributionDay[] {
  const last = Date.UTC(
    end.getUTCFullYear(),
    end.getUTCMonth(),
    end.getUTCDate(),
  );
  return Array.from(
    { length: 365 },
    (_, i): ContributionDay => ({
      date: new Date(last - (364 - i) * DAY_MS).toISOString().slice(0, 10),
      count: 0,
      level: 0,
    }),
  );
}

export function monthLabels(weeks: Week[]): MonthLabel[] {
  const labels: MonthLabel[] = [];
  let previous = -1;
  weeks.forEach((week, index) => {
    const first = week.find((day): day is ContributionDay => day !== null);
    if (!first) return;
    const month = Number(first.date.slice(5, 7)) - 1;
    if (month !== previous) {
      labels.push({ week: index, label: MONTHS[month] ?? "" });
    }
    previous = month;
  });
  const [head, next] = labels;
  if (head?.week === 0 && next && next.week < MIN_LABEL_GAP) labels.shift();
  return labels.filter(({ week }) => weeks.length - week >= MIN_LABEL_GAP);
}

function noun(count: number): string {
  return count === 1 ? "contribution" : "contributions";
}

export function formatDay(day: ContributionDay): string {
  const [year, month, date] = day.date.split("-").map(Number) as [
    number,
    number,
    number,
  ];
  const when = `${MONTHS[month - 1]} ${date}, ${year}`;
  return day.count === 0
    ? `no contributions on ${when}`
    : `${day.count} ${noun(day.count)} on ${when}`;
}

export function formatTotal(total: number): string {
  return `${total.toLocaleString("en-US")} ${noun(total)} in the last year`;
}
