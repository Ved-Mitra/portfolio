import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { SiGithub, SiLeetcode } from "react-icons/si";
import HeatmapGrid from "@/components/HeatmapGrid";
import type { GitHubActivity, LeetCodeActivity } from "@/lib/activity";

export default function ActivitySection({
  github,
  leetcode,
}: {
  github: GitHubActivity;
  leetcode: LeetCodeActivity;
}) {
  return (
    <div className="flex flex-col divide-y divide-border bg-surface">
      {/* GitHub Contributions */}
      <div className="space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <SiGithub className="h-4 w-4 text-foreground" />
            <a
              href={`https://github.com/${github.username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-foreground transition-colors hover:text-accent"
            >
              <span>github.com/{github.username}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          {github.available && (
            <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-muted tabular-nums">
              <span>
                <strong className="font-semibold text-foreground">
                  {github.totalContributions.toLocaleString()}
                </strong>{" "}
                contributions (1y)
              </span>
              <span>·</span>
              <span>
                <strong className="font-semibold text-foreground">
                  {github.activeDays}
                </strong>{" "}
                active days
              </span>
            </div>
          )}
        </div>

        {github.available ? (
          <HeatmapGrid
            weeks={github.weeks}
            variant="github"
            unitLabel="contributions"
          />
        ) : (
          <div className="rounded-[3px] border border-border bg-background px-4 py-6 font-mono text-xs text-subtle">
            Unable to load live GitHub contributions right now.{" "}
            <a
              href={`https://github.com/${github.username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              View profile ↗
            </a>
          </div>
        )}
      </div>

      {/* LeetCode Submissions & Badges */}
      <div className="space-y-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <SiLeetcode className="h-4 w-4 text-[#FFA116]" />
            <a
              href={`https://leetcode.com/u/${leetcode.username}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-foreground transition-colors hover:text-accent"
            >
              <span>leetcode.com/u/{leetcode.username}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          {leetcode.available && (
            <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-muted tabular-nums">
              <span>
                <strong className="font-semibold text-foreground">
                  {leetcode.totalSubmissions.toLocaleString()}
                </strong>{" "}
                submissions (1y)
              </span>
              <span>·</span>
              <span>
                <strong className="font-semibold text-foreground">
                  {leetcode.totalActiveDays}
                </strong>{" "}
                active days
              </span>
              <span>·</span>
              <span>
                <strong className="font-semibold text-foreground">
                  {leetcode.streak}d
                </strong>{" "}
                max streak
              </span>
            </div>
          )}
        </div>

        {leetcode.available ? (
          <>
            <HeatmapGrid
              weeks={leetcode.weeks}
              variant="leetcode"
              unitLabel="submissions"
            />

            {leetcode.badges.length > 0 && (
              <div className="space-y-2.5 border-t border-border pt-4">
                <div className="font-mono text-[10px] uppercase tracking-widest text-subtle">
                  Badges Earned ({leetcode.badges.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  {leetcode.badges.map((badge) => (
                    <div
                      key={badge.id}
                      title={`${badge.displayName} (${badge.creationDate})`}
                      className="inline-flex items-center gap-2 rounded-[3px] border border-border bg-background px-2.5 py-1.5 transition-colors hover:border-foreground/30"
                    >
                      <Image
                        src={badge.iconUrl}
                        alt={badge.displayName}
                        width={22}
                        height={22}
                        unoptimized
                        className="h-[22px] w-[22px] object-contain"
                      />
                      <div className="flex flex-col">
                        <span className="font-mono text-[11px] font-medium text-foreground">
                          {badge.displayName}
                        </span>
                        <span className="font-mono text-[9px] text-subtle tabular-nums">
                          {badge.creationDate}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-[3px] border border-border bg-background px-4 py-6 font-mono text-xs text-subtle">
            Unable to load live LeetCode activity right now.{" "}
            <a
              href={`https://leetcode.com/u/${leetcode.username}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              View profile ↗
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
