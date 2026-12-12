"use client";

import { useState } from "react";
import type { HeatmapDay } from "@/lib/activity";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function getMonthLabels(weeks: (HeatmapDay | null)[][]): { colIdx: number; label: string }[] {
  const labels: { colIdx: number; label: string }[] = [];
  let prevMonth = -1;

  weeks.forEach((col, colIdx) => {
    const firstValid = col.find((d) => d !== null);
    if (!firstValid) return;
    const month = Number(firstValid.date.slice(5, 7)) - 1;
    if (month !== prevMonth) {
      labels.push({ colIdx, label: MONTH_NAMES[month] ?? "" });
      prevMonth = month;
    }
  });

  return labels;
}

export default function HeatmapGrid({
  weeks,
  variant,
  unitLabel,
}: {
  weeks: (HeatmapDay | null)[][];
  variant: "github" | "leetcode";
  unitLabel: string;
}) {
  const [hovered, setHovered] = useState<HeatmapDay | null>(null);
  const monthLabels = getMonthLabels(weeks);
  const prefix = variant === "github" ? "gh-cell" : "lc-cell";

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-full flex-col gap-1.5">
          {/* Month markers */}
          <div className="relative h-3.5 text-[10px] font-mono text-subtle">
            {monthLabels.map(({ colIdx, label }) => (
              <span
                key={`${colIdx}-${label}`}
                style={{ left: `${colIdx * 13}px` }}
                className="absolute top-0"
              >
                {label}
              </span>
            ))}
          </div>

          {/* 52-week grid */}
          <div
            className="flex gap-[3px]"
            onMouseLeave={() => setHovered(null)}
          >
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-[3px]">
                {week.map((day, dIdx) =>
                  day ? (
                    <button
                      key={day.date}
                      type="button"
                      onMouseEnter={() => setHovered(day)}
                      onFocus={() => setHovered(day)}
                      onBlur={() => setHovered(null)}
                      aria-label={`${day.count} ${unitLabel} on ${day.date}`}
                      className={`h-[10px] w-[10px] rounded-[2px] transition-transform hover:scale-125 focus:outline-none focus:ring-1 focus:ring-accent ${prefix}-${day.level}`}
                    />
                  ) : (
                    <span
                      key={`empty-${wIdx}-${dIdx}`}
                      className="h-[10px] w-[10px]"
                      aria-hidden="true"
                    />
                  )
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive readout + Native legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-subtle">
        <span className="tabular-nums">
          {hovered ? (
            <>
              <span className="text-foreground">{hovered.count}</span>{" "}
              {hovered.count === 1 ? unitLabel.replace(/s$/, "") : unitLabel} on{" "}
              <span className="text-foreground">{hovered.date}</span>
            </>
          ) : (
            "Hover any cell for daily count"
          )}
        </span>

        <div className="flex items-center gap-1.5">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((lvl) => (
            <span
              key={lvl}
              className={`h-[10px] w-[10px] rounded-[2px] ${prefix}-${lvl}`}
              aria-hidden="true"
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
