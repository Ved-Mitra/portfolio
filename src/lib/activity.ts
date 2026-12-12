export interface HeatmapDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GitHubActivity {
  username: string;
  totalContributions: number;
  activeDays: number;
  weeks: (HeatmapDay | null)[][];
  available: boolean;
}

export interface LeetCodeBadge {
  id: string;
  displayName: string;
  iconUrl: string;
  creationDate: string;
}

export interface LeetCodeActivity {
  username: string;
  totalSubmissions: number;
  totalActiveDays: number;
  streak: number;
  weeks: (HeatmapDay | null)[][];
  badges: LeetCodeBadge[];
  available: boolean;
}

function toIsoDateUTC(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function buildWeeksFromDayMap(
  dayMap: Map<string, { count: number; level: 0 | 1 | 2 | 3 | 4 }>,
  endDate: Date,
  weekCount = 52
): (HeatmapDay | null)[][] {
  const endUTC = new Date(
    Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), endDate.getUTCDate())
  );
  const startSun = new Date(endUTC);
  startSun.setUTCDate(startSun.getUTCDate() - (weekCount - 1) * 7 - startSun.getUTCDay());

  const weeks: (HeatmapDay | null)[][] = [];
  const cursor = new Date(startSun);

  for (let w = 0; w < weekCount; w++) {
    const col: (HeatmapDay | null)[] = [];
    for (let d = 0; d < 7; d++) {
      if (cursor > endUTC) {
        col.push(null);
      } else {
        const iso = toIsoDateUTC(cursor);
        const found = dayMap.get(iso);
        col.push({
          date: iso,
          count: found?.count ?? 0,
          level: found?.level ?? 0,
        });
      }
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    weeks.push(col);
  }

  return weeks;
}

export async function fetchGitHubActivity(
  username = "Ved-Mitra"
): Promise<GitHubActivity> {
  try {
    const res = await fetch(
      `https://github.com/users/${encodeURIComponent(username)}/contributions`,
      {
        headers: {
          "User-Agent": "portfolio-activity-fetcher",
        },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(6000),
      }
    );

    if (!res.ok) {
      return {
        username,
        totalContributions: 0,
        activeDays: 0,
        weeks: [],
        available: false,
      };
    }

    const html = await res.text();

    const tooltipCounts = new Map<string, number>();
    const tooltipRe = /<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g;
    let tipMatch: RegExpExecArray | null;
    while ((tipMatch = tooltipRe.exec(html)) !== null) {
      const id = tipMatch[1];
      const text = tipMatch[2];
      const countMatch = /^(\d+)\s+contribution/.exec(text.trim());
      tooltipCounts.set(id, countMatch ? Number(countMatch[1]) : 0);
    }

    const dayMap = new Map<string, { count: number; level: 0 | 1 | 2 | 3 | 4 }>();
    const tdRe = /<td\b([^>]*data-date="([^"]+)"[^>]*)>/g;
    let tdMatch: RegExpExecArray | null;
    let maxDateStr = "";
    let activeDays = 0;
    let summedCount = 0;

    while ((tdMatch = tdRe.exec(html)) !== null) {
      const attrs = tdMatch[1];
      const date = tdMatch[2];
      const levelExec = /data-level="([0-4])"/.exec(attrs);
      const idExec = /id="([^"]+)"/.exec(attrs);
      const level = (levelExec ? Number(levelExec[1]) : 0) as 0 | 1 | 2 | 3 | 4;
      const count = idExec ? (tooltipCounts.get(idExec[1]) ?? (level > 0 ? 1 : 0)) : 0;

      dayMap.set(date, { count, level });
      if (date > maxDateStr) maxDateStr = date;
      if (count > 0 || level > 0) activeDays++;
      summedCount += count;
    }

    const headingMatch = /([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i.exec(html);
    const totalContributions = headingMatch
      ? Number(headingMatch[1].replace(/,/g, ""))
      : summedCount;

    const endDate = maxDateStr ? new Date(`${maxDateStr}T00:00:00Z`) : new Date();
    const weeks = buildWeeksFromDayMap(dayMap, endDate, 52);

    return {
      username,
      totalContributions,
      activeDays,
      weeks,
      available: dayMap.size > 0,
    };
  } catch {
    return {
      username,
      totalContributions: 0,
      activeDays: 0,
      weeks: [],
      available: false,
    };
  }
}

function normalizeLeetCodeBadgeUrl(icon: string): string {
  if (icon.startsWith("http://") || icon.startsWith("https://")) {
    return icon;
  }
  return `https://leetcode.com${icon.startsWith("/") ? "" : "/"}${icon}`;
}

function countToLeetCodeLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

export async function fetchLeetCodeActivity(
  username = "Ved_Mitra_Verma"
): Promise<LeetCodeActivity> {
  const empty: LeetCodeActivity = {
    username,
    totalSubmissions: 0,
    totalActiveDays: 0,
    streak: 0,
    weeks: [],
    badges: [],
    available: false,
  };

  try {
    const prevYear = new Date().getUTCFullYear() - 1;
    const res = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Referer: "https://leetcode.com",
      },
      body: JSON.stringify({
        query: `query getUserProfile($username: String!, $prevYear: Int!) {
          matchedUser(username: $username) {
            curr: userCalendar {
              streak
              totalActiveDays
              submissionCalendar
            }
            prev: userCalendar(year: $prevYear) {
              submissionCalendar
            }
            badges {
              id
              displayName
              icon
              creationDate
            }
          }
        }`,
        variables: { username, prevYear },
      }),
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) return empty;

    const json = (await res.json()) as {
      data?: {
        matchedUser?: {
          curr?: {
            streak?: number;
            totalActiveDays?: number;
            submissionCalendar?: string;
          };
          prev?: {
            submissionCalendar?: string;
          };
          badges?: {
            id: string;
            displayName: string;
            icon: string;
            creationDate: string;
          }[];
        };
      };
    };

    const user = json.data?.matchedUser;
    if (!user) return empty;

    const rawDayCounts = new Map<string, number>();
    const calendars = [
      user.prev?.submissionCalendar,
      user.curr?.submissionCalendar,
    ];

    for (const raw of calendars) {
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw) as Record<string, number>;
        for (const [tsStr, count] of Object.entries(parsed)) {
          const ts = Number(tsStr);
          if (!Number.isFinite(ts)) continue;
          const iso = toIsoDateUTC(new Date(ts * 1000));
          rawDayCounts.set(iso, (rawDayCounts.get(iso) ?? 0) + Number(count || 0));
        }
      } catch {
        // Ignore malformed calendar chunk
      }
    }

    const dayMap = new Map<string, { count: number; level: 0 | 1 | 2 | 3 | 4 }>();
    for (const [date, count] of rawDayCounts.entries()) {
      dayMap.set(date, {
        count,
        level: countToLeetCodeLevel(count),
      });
    }

    const endDate = new Date();
    const weeks = buildWeeksFromDayMap(dayMap, endDate, 52);

    let totalSubmissions = 0;
    for (const col of weeks) {
      for (const day of col) {
        if (day) totalSubmissions += day.count;
      }
    }

    const badges: LeetCodeBadge[] = (user.badges ?? []).map((b) => ({
      id: b.id,
      displayName: b.displayName,
      iconUrl: normalizeLeetCodeBadgeUrl(b.icon),
      creationDate: b.creationDate,
    }));

    return {
      username,
      totalSubmissions,
      totalActiveDays: user.curr?.totalActiveDays ?? 0,
      streak: user.curr?.streak ?? 0,
      weeks,
      badges,
      available: weeks.length > 0,
    };
  } catch {
    return empty;
  }
}
