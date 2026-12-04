"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Pin } from "lucide-react";
import type { LivePlatform, LivePost } from "@/types/cms";

interface LiveFeedClientProps {
  posts: LivePost[];
}

const FILTERS: Array<"All" | LivePlatform> = ["All", "X", "Substack", "Note"];

export function LiveFeedClient({ posts }: LiveFeedClientProps) {
  const [filter, setFilter] = useState<"All" | LivePlatform>("All");

  const sortedPosts = useMemo(() => {
    const filtered =
      filter === "All" ? posts : posts.filter((post) => post.platform === filter);
    return [...filtered].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.publishedAt.localeCompare(a.publishedAt);
    });
  }, [posts, filter]);

  function countFor(platform: "All" | LivePlatform): number {
    if (platform === "All") return posts.length;
    return posts.filter((p) => p.platform === platform).length;
  }

  return (
    <div>
      {/* Platform Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-8">
        {FILTERS.map((item) => {
          const active = filter === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`min-h-[40px] px-4 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                active
                  ? "bg-ink text-obsidian border-ink"
                  : "bg-elevated text-ink-secondary border-rule hover:border-rule-strong hover:text-ink"
              }`}
            >
              <span>{item}</span>
              <span
                className={`ml-2 font-mono text-[10px] ${
                  active ? "text-obsidian/75" : "text-ink-muted"
                }`}
              >
                {countFor(item)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Dispatches List */}
      {sortedPosts.length === 0 ? (
        <div className="mbm-card rounded-2xl p-10 text-center text-ink-secondary text-sm">
          No entries published under {filter} yet.
        </div>
      ) : (
        <div className="space-y-4">
          {sortedPosts.map((post) => (
            <article
              key={post.id}
              className={`mbm-card rounded-2xl p-6 sm:p-7 ${
                post.pinned ? "border-gold/50" : ""
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`mbm-m px-2.5 py-1 rounded-full border ${
                      post.platform === "X"
                        ? "bg-recessed border-rule-strong text-ink"
                        : post.platform === "Substack"
                          ? "bg-gold-soft border-gold/40 text-gold"
                          : "bg-deep border-rule text-ink-secondary"
                    }`}
                  >
                    {post.platform}
                  </span>

                  {post.pinned && (
                    <span className="inline-flex items-center gap-1 mbm-m text-gold">
                      <Pin className="w-3 h-3" />
                      <span>Pinned</span>
                    </span>
                  )}
                </div>

                <span className="mbm-m text-ink-muted">{post.publishedAt}</span>
              </div>

              {post.title && (
                <h2 className="text-xl font-medium tracking-tight text-ink mb-2.5">
                  {post.title}
                </h2>
              )}

              <p className="text-[15px] sm:text-base text-ink-secondary leading-[1.7] whitespace-pre-line">
                {post.content}
              </p>

              {post.url && (
                <div className="mt-5 pt-4 border-t border-rule">
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-gold hover:text-gold-bright transition-colors"
                  >
                    <span>Open original on {post.platform}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
