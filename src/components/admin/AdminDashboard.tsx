"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Database,
  Download,
  Loader2,
  Lock,
  LogOut,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { MbmMark } from "@/components/brand/MbmMark";
import { ThumbnailImage } from "@/components/ui/ThumbnailImage";
import { extractYouTubeVideoId, resolveYouTubeThumbnail, slugify } from "@/lib/youtube";
import type {
  CmsData,
  Episode,
  LivePlatform,
  LivePost,
  Partner,
  PromptPlaybook,
  PromptStep,
  StorageStatus,
} from "@/types/cms";

type AdminTab = "episodes" | "prompts" | "live" | "partners" | "inbox" | "channel";

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  authConfigured: boolean;
  isDevFallback: boolean;
  initialData: CmsData | null;
  initialStorage: StorageStatus | null;
}

const TAB_LIST: Array<{ id: AdminTab; label: string }> = [
  { id: "episodes", label: "Episodes" },
  { id: "prompts", label: "Prompts" },
  { id: "live", label: "Live" },
  { id: "partners", label: "Partners" },
  { id: "inbox", label: "Inbox" },
  { id: "channel", label: "Channel" },
];

function formatDateToday(): string {
  return new Date().toISOString().slice(0, 10);
}

export function AdminDashboard({
  initialAuthenticated,
  authConfigured,
  isDevFallback,
  initialData,
  initialStorage,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [data, setData] = useState<CmsData | null>(initialData);
  const [storage, setStorage] = useState<StorageStatus | null>(initialStorage);
  const [activeTab, setActiveTab] = useState<AdminTab>("episodes");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<{ type: "ok" | "err"; text: string } | null>(
    null,
  );

  function updateCms(updater: (prev: CmsData) => CmsData) {
    setData((prev) => (prev ? updater(prev) : prev));
    setDirty(true);
    setSaveNotice(null);
  }

  async function handleLogin(event: FormEvent) {
    event.preventDefault();
    setLoginError("");
    setLoggingIn(true);

    try {
      const loginRes = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const loginJson = (await loginRes.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!loginRes.ok || !loginJson.ok) {
        setLoginError(loginJson.error || "Sign-in failed.");
        return;
      }

      const cmsRes = await fetch("/api/admin/cms", { cache: "no-store" });
      if (!cmsRes.ok) {
        setLoginError("Signed in, but could not load CMS records.");
        return;
      }

      const cmsJson = (await cmsRes.json()) as { data: CmsData; storage: StorageStatus };
      setData(cmsJson.data);
      setStorage(cmsJson.storage);
      setAuthenticated(true);
      setPassword("");
      setDirty(false);
    } catch {
      setLoginError("Network error while verifying studio passcode.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => null);
    setAuthenticated(false);
    setData(null);
    setDirty(false);
    setSaveNotice(null);
  }

  async function handleSave() {
    if (!data) return;
    setSaving(true);
    setSaveNotice(null);

    try {
      const res = await fetch("/api/admin/cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        data?: CmsData;
        storage?: StorageStatus;
        error?: string;
      };

      if (!res.ok || !payload.ok || !payload.data) {
        setSaveNotice({
          type: "err",
          text: payload.error || "Could not persist updates.",
        });
        return;
      }

      setData(payload.data);
      if (payload.storage) setStorage(payload.storage);
      setDirty(false);
      setSaveNotice({
        type: "ok",
        text: "Published changes saved across all pages.",
      });
    } catch {
      setSaveNotice({
        type: "err",
        text: "Network error while saving CMS data.",
      });
    } finally {
      setSaving(false);
    }
  }

  function handleExportJson() {
    if (!data) return;
    const blob = new Blob([`${JSON.stringify(data, null, 2)}\n`], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cms-data-${formatDateToday()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  /* ---------- Unauthenticated Vault Gate ---------- */
  if (!authenticated || !data) {
    return (
      <div className="py-20 sm:py-28">
        <div className="mbm-wrap max-w-md">
          <div className="mbm-card rounded-2xl p-8 sm:p-9">
            <div className="flex items-center justify-between mb-6">
              <MbmMark size={28} />
              <span className="inline-flex items-center gap-1.5 mbm-m px-2.5 py-1 rounded-full bg-recessed border border-rule text-gold">
                <Lock className="w-3 h-3" />
                <span>Restricted</span>
              </span>
            </div>

            <h1 className="text-2xl font-medium tracking-tight text-ink">
              Studio Admin Console
            </h1>
            <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
              Manage channel episodes, step-by-step build prompts, live dispatches, partners, and contact inbox.
            </p>

            {!authConfigured && (
              <div className="mt-5 rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-xs text-red-200 leading-relaxed">
                Production lock active: set the <code>ADMIN_PASSWORD</code> environment variable in your deployment settings to sign in.
              </div>
            )}

            {authConfigured && isDevFallback && (
              <div className="mt-5 rounded-xl border border-gold/40 bg-gold-soft p-3.5 text-xs text-gold leading-relaxed">
                Local development fallback is active because <code>ADMIN_PASSWORD</code> is not set in <code>.env.local</code>. Configure a strong secret before deploying.
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-password" className="block mbm-m text-ink-muted mb-2">
                  Studio Passcode
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin passcode"
                  className="w-full min-h-[46px] rounded-xl bg-deep border border-rule px-4 text-sm text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none"
                />
              </div>

              {loginError && (
                <p role="alert" className="text-xs text-red-300">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn || !authConfigured}
                className="w-full mbm-btn bg-gold text-obsidian font-semibold hover:bg-gold-bright disabled:opacity-60"
              >
                {loggingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Unlocking...</span>
                  </>
                ) : (
                  <span>Unlock Studio</span>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- Mutations Helpers ---------- */
  const unreadMessagesCount = data.messages.filter((m) => !m.read).length;

  function addEpisode() {
    const nextNum = String(data!.episodes.length + 1).padStart(2, "0");
    const newEpisode: Episode = {
      id: `ep-${Date.now()}`,
      slug: `episode-${nextNum}-${Date.now().toString().slice(-4)}`,
      number: nextNum,
      season: "S01",
      title: `Episode ${nextNum} — New Channel Build`,
      summary: "Concise two-line overview of the software architecture and decisions.",
      description: "Full description covering what we designed, engineered, and verified.",
      takeaways: ["Key architectural takeaway"],
      youtubeUrl: data!.channel.youtubeUrl,
      videoId: "",
      thumbnailUrl: "/brand/channel-banner.jpg",
      duration: "15:00",
      publishedAt: formatDateToday(),
      tags: ["Build", "Workflow"],
      featured: true,
    };
    updateCms((prev) => ({ ...prev, episodes: [newEpisode, ...prev.episodes] }));
  }

  function addPlaybook() {
    const nextNum = String(data!.prompts.length + 1).padStart(2, "0");
    const firstEp = data!.episodes[0];
    const newPlaybook: PromptPlaybook = {
      id: `prm-${Date.now()}`,
      slug: `playbook-${nextNum}-${Date.now().toString().slice(-4)}`,
      episodeSlug: firstEp?.slug,
      number: nextNum,
      title: `Build Playbook ${nextNum}`,
      subtitle: "Step-by-step prompts used in this episode",
      summary: "Run these short copyable steps in sequence using the linked tools.",
      youtubeUrl: firstEp?.youtubeUrl || data!.channel.youtubeUrl,
      thumbnailUrl: firstEp?.thumbnailUrl || "/brand/channel-banner.jpg",
      stack: ["Cursor", "Next.js"],
      publishedAt: formatDateToday(),
      steps: [
        {
          id: `step-${Date.now()}`,
          stepNumber: 1,
          title: "Define the clean starting scope",
          prompt: "Outline the files, types, and UI layout rules before generating any code.",
          toolName: "Cursor",
          toolUrl: "https://www.cursor.com",
          note: "Keep prompts specific to one deliverable per step.",
        },
      ],
    };
    updateCms((prev) => ({ ...prev, prompts: [newPlaybook, ...prev.prompts] }));
  }

  function addLivePost() {
    const newPost: LivePost = {
      id: `live-${Date.now()}`,
      platform: "X",
      title: "",
      content: "Short insight drafted in the studio.",
      url: data!.channel.xUrl,
      publishedAt: formatDateToday(),
      pinned: false,
    };
    updateCms((prev) => ({ ...prev, livePosts: [newPost, ...prev.livePosts] }));
  }

  function addPartner() {
    const newPartner: Partner = {
      id: `prt-${Date.now()}`,
      name: "New Partner",
      category: "Software Platform",
      description: "Describe how this partner collaborates with Minds Behind Making.",
      websiteUrl: "https://example.com",
      logoUrl: "",
      monogram: "NP",
      featured: true,
    };
    updateCms((prev) => ({ ...prev, partners: [newPartner, ...prev.partners] }));
  }

  return (
    <div className="py-10 sm:py-14">
      <div className="mbm-wrap">
        {/* Sticky Admin Control Bar */}
        <div className="mbm-card rounded-2xl p-5 sm:p-6 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="mbm-m text-gold">Studio Vault · Admin</p>
              {storage && (
                <span
                  className={`inline-flex items-center gap-1.5 mbm-m text-[10px] px-2.5 py-0.5 rounded-full border ${
                    storage.writable
                      ? "bg-deep border-rule-strong text-ink-secondary"
                      : "bg-red-500/10 border-red-400/30 text-red-200"
                  }`}
                >
                  <Database className="w-3 h-3 text-gold" />
                  <span>{storage.mode}</span>
                </span>
              )}
              {dirty && (
                <span className="mbm-m text-[10px] px-2.5 py-0.5 rounded-full bg-gold-soft border border-gold/40 text-gold">
                  Unsaved Edits
                </span>
              )}
            </div>
            <h1 className="text-2xl font-medium text-ink mt-1.5">
              {data.channel.channelName} CMS
            </h1>
            {storage && (
              <p className="text-xs text-ink-muted mt-1">{storage.note}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportJson}
              className="mbm-btn bg-deep border border-rule text-ink-secondary hover:text-ink min-h-[40px] px-4 text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="mbm-btn bg-gold text-obsidian font-semibold hover:bg-gold-bright min-h-[40px] px-5 text-xs disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save & Publish</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="mbm-btn bg-elevated border border-rule-strong text-ink-secondary hover:text-ink min-h-[40px] px-4 text-xs"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Lock</span>
            </button>
          </div>
        </div>

        {saveNotice && (
          <div
            role="status"
            className={`mb-6 rounded-xl border px-4 py-3 text-sm flex items-center gap-2.5 ${
              saveNotice.type === "ok"
                ? "border-gold/40 bg-gold-soft text-ink"
                : "border-red-400/40 bg-red-500/10 text-red-200"
            }`}
          >
            {saveNotice.type === "ok" && <Check className="w-4 h-4 text-gold shrink-0" />}
            <span>{saveNotice.text}</span>
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-8 border-b border-rule pb-5">
          {TAB_LIST.map((tab) => {
            const active = activeTab === tab.id;
            const count =
              tab.id === "episodes"
                ? data.episodes.length
                : tab.id === "prompts"
                  ? data.prompts.length
                  : tab.id === "live"
                    ? data.livePosts.length
                    : tab.id === "partners"
                      ? data.partners.length
                      : tab.id === "inbox"
                        ? unreadMessagesCount
                        : null;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[40px] px-4 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? "bg-ink text-obsidian border-ink"
                    : "bg-elevated text-ink-secondary border-rule hover:border-rule-strong hover:text-ink"
                }`}
              >
                <span>{tab.label}</span>
                {count !== null && (
                  <span
                    className={`ml-2 font-mono text-[10px] ${
                      active ? "text-obsidian/80" : "text-gold"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* 1. EPISODES TAB */}
        {activeTab === "episodes" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-ink-secondary">
                Paste a YouTube link to auto-extract the video ID and 16:9 thumbnail preview.
              </p>
              <button
                type="button"
                onClick={addEpisode}
                className="mbm-btn bg-recessed border border-rule-strong text-ink hover:border-gold min-h-[40px] px-4 text-xs"
              >
                <Plus className="w-3.5 h-3.5 text-gold" />
                <span>Add Episode</span>
              </button>
            </div>

            {data.episodes.map((ep, idx) => (
              <div key={ep.id} className="mbm-card rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-4">
                  <div className="flex items-center gap-3">
                    <span className="mbm-m px-2.5 py-1 rounded-full bg-gold-soft text-gold">
                      EP {ep.number}
                    </span>
                    <span className="text-sm font-medium text-ink">{ep.title}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateCms((prev) => ({
                        ...prev,
                        episodes: prev.episodes.filter((item) => item.id !== ep.id),
                      }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs text-red-300 hover:text-red-200 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-4 space-y-3">
                    <div className="aspect-video rounded-xl overflow-hidden border border-rule bg-deep">
                      <ThumbnailImage
                        src={ep.thumbnailUrl}
                        alt={ep.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <label className="block mbm-m text-ink-muted">
                      Thumbnail URL (Auto / Custom)
                    </label>
                    <input
                      type="text"
                      value={ep.thumbnailUrl}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateCms((prev) => ({
                          ...prev,
                          episodes: prev.episodes.map((item, i) =>
                            i === idx ? { ...item, thumbnailUrl: val } : item,
                          ),
                        }));
                      }}
                      className="w-full min-h-[40px] rounded-lg bg-deep border border-rule px-3 text-xs text-ink font-mono"
                    />
                  </div>

                  <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block mbm-m text-ink-muted mb-1.5">
                        YouTube Video URL (Auto-updates Thumbnail)
                      </label>
                      <input
                        type="text"
                        value={ep.youtubeUrl}
                        onChange={(e) => {
                          const url = e.target.value;
                          const extractedId = extractYouTubeVideoId(url);
                          updateCms((prev) => ({
                            ...prev,
                            episodes: prev.episodes.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    youtubeUrl: url,
                                    videoId: extractedId || item.videoId,
                                    thumbnailUrl: extractedId
                                      ? resolveYouTubeThumbnail(extractedId)
                                      : item.thumbnailUrl,
                                  }
                                : item,
                            ),
                          }));
                        }}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full min-h-[42px] rounded-lg bg-deep border border-rule px-3 text-sm text-ink"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block mbm-m text-ink-muted mb-1.5">Title</label>
                      <input
                        type="text"
                        value={ep.title}
                        onChange={(e) => {
                          const title = e.target.value;
                          updateCms((prev) => ({
                            ...prev,
                            episodes: prev.episodes.map((item, i) =>
                              i === idx
                                ? { ...item, title, slug: item.slug || slugify(title) }
                                : item,
                            ),
                          }));
                        }}
                        className="w-full min-h-[42px] rounded-lg bg-deep border border-rule px-3 text-sm text-ink"
                      />
                    </div>

                    <div>
                      <label className="block mbm-m text-ink-muted mb-1.5">URL Slug</label>
                      <input
                        type="text"
                        value={ep.slug}
                        onChange={(e) => {
                          const slug = slugify(e.target.value);
                          updateCms((prev) => ({
                            ...prev,
                            episodes: prev.episodes.map((item, i) =>
                              i === idx ? { ...item, slug } : item,
                            ),
                          }));
                        }}
                        className="w-full min-h-[40px] rounded-lg bg-deep border border-rule px-3 text-xs font-mono text-ink"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block mbm-m text-ink-muted mb-1.5">No.</label>
                        <input
                          type="text"
                          value={ep.number}
                          onChange={(e) =>
                            updateCms((prev) => ({
                              ...prev,
                              episodes: prev.episodes.map((item, i) =>
                                i === idx ? { ...item, number: e.target.value } : item,
                              ),
                            }))
                          }
                          className="w-full min-h-[40px] rounded-lg bg-deep border border-rule px-2.5 text-xs text-ink"
                        />
                      </div>
                      <div>
                        <label className="block mbm-m text-ink-muted mb-1.5">Duration</label>
                        <input
                          type="text"
                          value={ep.duration}
                          onChange={(e) =>
                            updateCms((prev) => ({
                              ...prev,
                              episodes: prev.episodes.map((item, i) =>
                                i === idx ? { ...item, duration: e.target.value } : item,
                              ),
                            }))
                          }
                          className="w-full min-h-[40px] rounded-lg bg-deep border border-rule px-2.5 text-xs text-ink"
                        />
                      </div>
                      <div>
                        <label className="block mbm-m text-ink-muted mb-1.5">Date</label>
                        <input
                          type="date"
                          value={ep.publishedAt}
                          onChange={(e) =>
                            updateCms((prev) => ({
                              ...prev,
                              episodes: prev.episodes.map((item, i) =>
                                i === idx ? { ...item, publishedAt: e.target.value } : item,
                              ),
                            }))
                          }
                          className="w-full min-h-[40px] rounded-lg bg-deep border border-rule px-2 text-xs text-ink"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block mbm-m text-ink-muted mb-1.5">
                        Short Summary (Card)
                      </label>
                      <textarea
                        rows={2}
                        value={ep.summary}
                        onChange={(e) =>
                          updateCms((prev) => ({
                            ...prev,
                            episodes: prev.episodes.map((item, i) =>
                              i === idx ? { ...item, summary: e.target.value } : item,
                            ),
                          }))
                        }
                        className="w-full rounded-lg bg-deep border border-rule p-3 text-sm text-ink"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block mbm-m text-ink-muted mb-1.5">
                        About This Video (Full Episode Page)
                      </label>
                      <textarea
                        rows={3}
                        value={ep.description}
                        onChange={(e) =>
                          updateCms((prev) => ({
                            ...prev,
                            episodes: prev.episodes.map((item, i) =>
                              i === idx ? { ...item, description: e.target.value } : item,
                            ),
                          }))
                        }
                        className="w-full rounded-lg bg-deep border border-rule p-3 text-sm text-ink"
                      />
                    </div>

                    <div>
                      <label className="block mbm-m text-ink-muted mb-1.5">
                        Key Takeaways (One per line)
                      </label>
                      <textarea
                        rows={3}
                        value={ep.takeaways.join("\n")}
                        onChange={(e) => {
                          const takeaways = e.target.value.split("\n");
                          updateCms((prev) => ({
                            ...prev,
                            episodes: prev.episodes.map((item, i) =>
                              i === idx ? { ...item, takeaways } : item,
                            ),
                          }));
                        }}
                        className="w-full rounded-lg bg-deep border border-rule p-2.5 text-xs text-ink"
                      />
                    </div>

                    <div>
                      <label className="block mbm-m text-ink-muted mb-1.5">
                        Tags (Comma separated)
                      </label>
                      <input
                        type="text"
                        value={ep.tags.join(", ")}
                        onChange={(e) => {
                          const tags = e.target.value
                            .split(",")
                            .map((t) => t.trim())
                            .filter(Boolean);
                          updateCms((prev) => ({
                            ...prev,
                            episodes: prev.episodes.map((item, i) =>
                              i === idx ? { ...item, tags } : item,
                            ),
                          }));
                        }}
                        className="w-full min-h-[40px] rounded-lg bg-deep border border-rule px-3 text-xs text-ink"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 2. PROMPTS PLAYBOOK TAB */}
        {activeTab === "prompts" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-ink-secondary">
                Link a prompt playbook directly to an episode thumbnail and build sequential step cards.
              </p>
              <button
                type="button"
                onClick={addPlaybook}
                className="mbm-btn bg-recessed border border-rule-strong text-ink hover:border-gold min-h-[40px] px-4 text-xs"
              >
                <Plus className="w-3.5 h-3.5 text-gold" />
                <span>Add Prompt Playbook</span>
              </button>
            </div>

            {data.prompts.map((playbook, pIdx) => (
              <div key={playbook.id} className="mbm-card rounded-2xl p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-4">
                  <div className="flex items-center gap-3">
                    <span className="mbm-m px-2.5 py-1 rounded-full bg-gold-soft text-gold">
                      Playbook {playbook.number}
                    </span>
                    <span className="text-sm font-medium text-ink">{playbook.title}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateCms((prev) => ({
                        ...prev,
                        prompts: prev.prompts.filter((item) => item.id !== playbook.id),
                      }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs text-red-300 hover:text-red-200 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Playbook</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-4 space-y-3">
                    <div className="aspect-video rounded-xl overflow-hidden border border-rule bg-deep">
                      <ThumbnailImage
                        src={playbook.thumbnailUrl}
                        alt={playbook.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <label className="block mbm-m text-ink-muted">
                      Sync Thumbnail & URL From Episode
                    </label>
                    <select
                      value={playbook.episodeSlug || ""}
                      onChange={(e) => {
                        const matched = data.episodes.find((ep) => ep.slug === e.target.value);
                        updateCms((prev) => ({
                          ...prev,
                          prompts: prev.prompts.map((item, i) =>
                            i === pIdx
                              ? {
                                  ...item,
                                  episodeSlug: e.target.value || undefined,
                                  youtubeUrl: matched?.youtubeUrl || item.youtubeUrl,
                                  thumbnailUrl: matched?.thumbnailUrl || item.thumbnailUrl,
                                }
                              : item,
                          ),
                        }));
                      }}
                      className="w-full min-h-[40px] rounded-lg bg-deep border border-rule px-3 text-xs text-ink"
                    >
                      <option value="">Custom / Standalone Video</option>
                      {data.episodes.map((ep) => (
                        <option key={ep.id} value={ep.slug}>
                          EP {ep.number}: {ep.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block mbm-m text-ink-muted mb-1.5">Title</label>
                      <input
                        type="text"
                        value={playbook.title}
                        onChange={(e) =>
                          updateCms((prev) => ({
                            ...prev,
                            prompts: prev.prompts.map((item, i) =>
                              i === pIdx ? { ...item, title: e.target.value } : item,
                            ),
                          }))
                        }
                        className="w-full min-h-[40px] rounded-lg bg-deep border border-rule px-3 text-sm text-ink"
                      />
                    </div>
                    <div>
                      <label className="block mbm-m text-ink-muted mb-1.5">Subtitle</label>
                      <input
                        type="text"
                        value={playbook.subtitle}
                        onChange={(e) =>
                          updateCms((prev) => ({
                            ...prev,
                            prompts: prev.prompts.map((item, i) =>
                              i === pIdx ? { ...item, subtitle: e.target.value } : item,
                            ),
                          }))
                        }
                        className="w-full min-h-[40px] rounded-lg bg-deep border border-rule px-3 text-sm text-ink"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block mbm-m text-ink-muted mb-1.5">Summary</label>
                      <textarea
                        rows={2}
                        value={playbook.summary}
                        onChange={(e) =>
                          updateCms((prev) => ({
                            ...prev,
                            prompts: prev.prompts.map((item, i) =>
                              i === pIdx ? { ...item, summary: e.target.value } : item,
                            ),
                          }))
                        }
                        className="w-full rounded-lg bg-deep border border-rule p-3 text-sm text-ink"
                      />
                    </div>
                    <div>
                      <label className="block mbm-m text-ink-muted mb-1.5">
                        Stack Tools (Comma separated)
                      </label>
                      <input
                        type="text"
                        value={playbook.stack.join(", ")}
                        onChange={(e) => {
                          const stack = e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean);
                          updateCms((prev) => ({
                            ...prev,
                            prompts: prev.prompts.map((item, i) =>
                              i === pIdx ? { ...item, stack } : item,
                            ),
                          }));
                        }}
                        className="w-full min-h-[40px] rounded-lg bg-deep border border-rule px-3 text-xs text-ink"
                      />
                    </div>
                    <div>
                      <label className="block mbm-m text-ink-muted mb-1.5">Slug</label>
                      <input
                        type="text"
                        value={playbook.slug}
                        onChange={(e) =>
                          updateCms((prev) => ({
                            ...prev,
                            prompts: prev.prompts.map((item, i) =>
                              i === pIdx ? { ...item, slug: slugify(e.target.value) } : item,
                            ),
                          }))
                        }
                        className="w-full min-h-[40px] rounded-lg bg-deep border border-rule px-3 text-xs font-mono text-ink"
                      />
                    </div>
                  </div>
                </div>

                {/* Sequential Steps Editor */}
                <div className="pt-4 border-t border-rule space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="mbm-m text-gold">
                      Steps ({playbook.steps.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const nextStep: PromptStep = {
                          id: `step-${Date.now()}`,
                          stepNumber: playbook.steps.length + 1,
                          title: `Step ${playbook.steps.length + 1}`,
                          prompt: "Write crisp prompt text here...",
                          toolName: "Cursor",
                          toolUrl: "https://www.cursor.com",
                          note: "",
                        };
                        updateCms((prev) => ({
                          ...prev,
                          prompts: prev.prompts.map((item, i) =>
                            i === pIdx
                              ? { ...item, steps: [...item.steps, nextStep] }
                              : item,
                          ),
                        }));
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-deep border border-rule hover:border-gold text-xs text-ink cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 text-gold" />
                      <span>Add Step</span>
                    </button>
                  </div>

                  {playbook.steps.map((step, sIdx) => (
                    <div
                      key={step.id || `${playbook.id}-s-${sIdx}`}
                      className="rounded-xl bg-deep border border-rule p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="mbm-m text-gold">
                          Step {String(sIdx + 1).padStart(2, "0")}
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={sIdx === 0}
                            aria-label="Move step up"
                            onClick={() => {
                              updateCms((prev) => ({
                                ...prev,
                                prompts: prev.prompts.map((item, i) => {
                                  if (i !== pIdx) return item;
                                  const nextSteps = [...item.steps];
                                  [nextSteps[sIdx - 1], nextSteps[sIdx]] = [
                                    nextSteps[sIdx],
                                    nextSteps[sIdx - 1],
                                  ];
                                  return { ...item, steps: nextSteps };
                                }),
                              }));
                            }}
                            className="p-1.5 rounded border border-rule text-ink-secondary disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            disabled={sIdx === playbook.steps.length - 1}
                            aria-label="Move step down"
                            onClick={() => {
                              updateCms((prev) => ({
                                ...prev,
                                prompts: prev.prompts.map((item, i) => {
                                  if (i !== pIdx) return item;
                                  const nextSteps = [...item.steps];
                                  [nextSteps[sIdx], nextSteps[sIdx + 1]] = [
                                    nextSteps[sIdx + 1],
                                    nextSteps[sIdx],
                                  ];
                                  return { ...item, steps: nextSteps };
                                }),
                              }));
                            }}
                            className="p-1.5 rounded border border-rule text-ink-secondary disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              updateCms((prev) => ({
                                ...prev,
                                prompts: prev.prompts.map((item, i) =>
                                  i === pIdx
                                    ? {
                                        ...item,
                                        steps: item.steps.filter((_, k) => k !== sIdx),
                                      }
                                    : item,
                                ),
                              }))
                            }
                            className="text-xs text-red-300 hover:text-red-200 px-2 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={step.title}
                          placeholder="Step title"
                          onChange={(e) =>
                            updateCms((prev) => ({
                              ...prev,
                              prompts: prev.prompts.map((item, i) =>
                                i === pIdx
                                  ? {
                                      ...item,
                                      steps: item.steps.map((st, k) =>
                                        k === sIdx ? { ...st, title: e.target.value } : st,
                                      ),
                                    }
                                  : item,
                              ),
                            }))
                          }
                          className="min-h-[38px] rounded-lg bg-elevated border border-rule px-3 text-xs text-ink"
                        />
                        <input
                          type="text"
                          value={step.toolName}
                          placeholder="App / Website Name"
                          onChange={(e) =>
                            updateCms((prev) => ({
                              ...prev,
                              prompts: prev.prompts.map((item, i) =>
                                i === pIdx
                                  ? {
                                      ...item,
                                      steps: item.steps.map((st, k) =>
                                        k === sIdx ? { ...st, toolName: e.target.value } : st,
                                      ),
                                    }
                                  : item,
                              ),
                            }))
                          }
                          className="min-h-[38px] rounded-lg bg-elevated border border-rule px-3 text-xs text-ink"
                        />
                        <input
                          type="text"
                          value={step.toolUrl}
                          placeholder="https://tool-url.com"
                          onChange={(e) =>
                            updateCms((prev) => ({
                              ...prev,
                              prompts: prev.prompts.map((item, i) =>
                                i === pIdx
                                  ? {
                                      ...item,
                                      steps: item.steps.map((st, k) =>
                                        k === sIdx ? { ...st, toolUrl: e.target.value } : st,
                                      ),
                                    }
                                  : item,
                              ),
                            }))
                          }
                          className="min-h-[38px] rounded-lg bg-elevated border border-rule px-3 text-xs text-ink"
                        />
                      </div>

                      <textarea
                        rows={3}
                        value={step.prompt}
                        onChange={(e) =>
                          updateCms((prev) => ({
                            ...prev,
                            prompts: prev.prompts.map((item, i) =>
                              i === pIdx
                                ? {
                                    ...item,
                                    steps: item.steps.map((st, k) =>
                                      k === sIdx ? { ...st, prompt: e.target.value } : st,
                                    ),
                                  }
                                : item,
                            ),
                          }))
                        }
                        className="w-full rounded-lg bg-recessed border border-rule p-3 font-mono text-xs text-ink"
                      />

                      <input
                        type="text"
                        value={step.note || ""}
                        placeholder="Optional studio note..."
                        onChange={(e) =>
                          updateCms((prev) => ({
                            ...prev,
                            prompts: prev.prompts.map((item, i) =>
                              i === pIdx
                                ? {
                                    ...item,
                                    steps: item.steps.map((st, k) =>
                                      k === sIdx ? { ...st, note: e.target.value } : st,
                                    ),
                                  }
                                : item,
                            ),
                          }))
                        }
                        className="w-full min-h-[36px] rounded-lg bg-elevated border border-rule px-3 text-xs text-ink-secondary"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 3. LIVE FEED TAB */}
        {activeTab === "live" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-ink-secondary">
                Publish updates mirrored from X, Substack essays, or studio notes.
              </p>
              <button
                type="button"
                onClick={addLivePost}
                className="mbm-btn bg-recessed border border-rule-strong text-ink hover:border-gold min-h-[40px] px-4 text-xs"
              >
                <Plus className="w-3.5 h-3.5 text-gold" />
                <span>New Dispatch</span>
              </button>
            </div>

            {data.livePosts.map((post, idx) => (
              <div key={post.id} className="mbm-card rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      value={post.platform}
                      onChange={(e) =>
                        updateCms((prev) => ({
                          ...prev,
                          livePosts: prev.livePosts.map((item, i) =>
                            i === idx
                              ? { ...item, platform: e.target.value as LivePlatform }
                              : item,
                          ),
                        }))
                      }
                      className="min-h-[38px] rounded-lg bg-deep border border-rule px-3 text-xs text-ink"
                    >
                      <option value="X">X</option>
                      <option value="Substack">Substack</option>
                      <option value="Note">Note</option>
                    </select>

                    <label className="inline-flex items-center gap-2 text-xs text-ink-secondary cursor-pointer">
                      <input
                        type="checkbox"
                        checked={post.pinned}
                        onChange={(e) =>
                          updateCms((prev) => ({
                            ...prev,
                            livePosts: prev.livePosts.map((item, i) =>
                              i === idx ? { ...item, pinned: e.target.checked } : item,
                            ),
                          }))
                        }
                      />
                      <span>Pinned</span>
                    </label>

                    <input
                      type="date"
                      value={post.publishedAt}
                      onChange={(e) =>
                        updateCms((prev) => ({
                          ...prev,
                          livePosts: prev.livePosts.map((item, i) =>
                            i === idx ? { ...item, publishedAt: e.target.value } : item,
                          ),
                        }))
                      }
                      className="min-h-[38px] rounded-lg bg-deep border border-rule px-2.5 text-xs text-ink"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      updateCms((prev) => ({
                        ...prev,
                        livePosts: prev.livePosts.filter((item) => item.id !== post.id),
                      }))
                    }
                    className="text-xs text-red-300 hover:text-red-200 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>

                <input
                  type="text"
                  value={post.title || ""}
                  placeholder="Optional title (recommended for Substack or Notes)"
                  onChange={(e) =>
                    updateCms((prev) => ({
                      ...prev,
                      livePosts: prev.livePosts.map((item, i) =>
                        i === idx ? { ...item, title: e.target.value } : item,
                      ),
                    }))
                  }
                  className="w-full min-h-[40px] rounded-lg bg-deep border border-rule px-3 text-sm text-ink"
                />

                <textarea
                  rows={3}
                  value={post.content}
                  onChange={(e) =>
                    updateCms((prev) => ({
                      ...prev,
                      livePosts: prev.livePosts.map((item, i) =>
                        i === idx ? { ...item, content: e.target.value } : item,
                      ),
                    }))
                  }
                  className="w-full rounded-lg bg-deep border border-rule p-3 text-sm text-ink"
                />

                <input
                  type="text"
                  value={post.url || ""}
                  placeholder="Optional link to post on X / Substack"
                  onChange={(e) =>
                    updateCms((prev) => ({
                      ...prev,
                      livePosts: prev.livePosts.map((item, i) =>
                        i === idx ? { ...item, url: e.target.value } : item,
                      ),
                    }))
                  }
                  className="w-full min-h-[38px] rounded-lg bg-deep border border-rule px-3 text-xs text-ink"
                />
              </div>
            ))}
          </div>
        )}

        {/* 4. PARTNERS TAB */}
        {activeTab === "partners" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-ink-secondary">
                Add brand partners with optional logo image URL or crisp typographic monogram.
              </p>
              <button
                type="button"
                onClick={addPartner}
                className="mbm-btn bg-recessed border border-rule-strong text-ink hover:border-gold min-h-[40px] px-4 text-xs"
              >
                <Plus className="w-3.5 h-3.5 text-gold" />
                <span>Add Partner</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {data.partners.map((partner, idx) => (
                <div key={partner.id} className="mbm-card rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="mbm-m text-gold">{partner.name}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateCms((prev) => ({
                          ...prev,
                          partners: prev.partners.filter((item) => item.id !== partner.id),
                        }))
                      }
                      className="text-xs text-red-300 hover:text-red-200 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={partner.name}
                      placeholder="Partner Name"
                      onChange={(e) =>
                        updateCms((prev) => ({
                          ...prev,
                          partners: prev.partners.map((item, i) =>
                            i === idx ? { ...item, name: e.target.value } : item,
                          ),
                        }))
                      }
                      className="min-h-[40px] rounded-lg bg-deep border border-rule px-3 text-sm text-ink"
                    />
                    <input
                      type="text"
                      value={partner.category}
                      placeholder="Category"
                      onChange={(e) =>
                        updateCms((prev) => ({
                          ...prev,
                          partners: prev.partners.map((item, i) =>
                            i === idx ? { ...item, category: e.target.value } : item,
                          ),
                        }))
                      }
                      className="min-h-[40px] rounded-lg bg-deep border border-rule px-3 text-sm text-ink"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={partner.monogram}
                      placeholder="Monogram (V)"
                      maxLength={2}
                      onChange={(e) =>
                        updateCms((prev) => ({
                          ...prev,
                          partners: prev.partners.map((item, i) =>
                            i === idx ? { ...item, monogram: e.target.value } : item,
                          ),
                        }))
                      }
                      className="min-h-[40px] rounded-lg bg-deep border border-rule px-3 text-sm text-ink font-mono uppercase"
                    />
                    <input
                      type="text"
                      value={partner.logoUrl || ""}
                      placeholder="Optional Logo URL (https://... or /partners/...)"
                      onChange={(e) =>
                        updateCms((prev) => ({
                          ...prev,
                          partners: prev.partners.map((item, i) =>
                            i === idx ? { ...item, logoUrl: e.target.value } : item,
                          ),
                        }))
                      }
                      className="col-span-2 min-h-[40px] rounded-lg bg-deep border border-rule px-3 text-xs text-ink"
                    />
                  </div>

                  <input
                    type="text"
                    value={partner.websiteUrl}
                    placeholder="https://partner.com"
                    onChange={(e) =>
                      updateCms((prev) => ({
                        ...prev,
                        partners: prev.partners.map((item, i) =>
                          i === idx ? { ...item, websiteUrl: e.target.value } : item,
                        ),
                      }))
                    }
                    className="w-full min-h-[40px] rounded-lg bg-deep border border-rule px-3 text-xs text-ink"
                  />

                  <textarea
                    rows={2}
                    value={partner.description}
                    onChange={(e) =>
                      updateCms((prev) => ({
                        ...prev,
                        partners: prev.partners.map((item, i) =>
                          i === idx ? { ...item, description: e.target.value } : item,
                        ),
                      }))
                    }
                    className="w-full rounded-lg bg-deep border border-rule p-3 text-xs text-ink"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. CONTACT INBOX TAB */}
        {activeTab === "inbox" && (
          <div className="space-y-4">
            {data.messages.length === 0 ? (
              <div className="mbm-card rounded-2xl p-10 text-center text-sm text-ink-secondary">
                No inquiries logged from the Contact page yet.
              </div>
            ) : (
              data.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`mbm-card rounded-2xl p-6 space-y-3 ${
                    !msg.read ? "border-gold/50" : ""
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-base font-medium text-ink">{msg.name}</span>
                      <span className="text-xs text-gold">{msg.email}</span>
                      {msg.company && (
                        <span className="mbm-m text-[10px] px-2.5 py-0.5 rounded-full bg-deep border border-rule text-ink-secondary">
                          {msg.company}
                        </span>
                      )}
                      <span className="mbm-m text-[10px] px-2.5 py-0.5 rounded-full bg-gold-soft text-gold">
                        {msg.inquiryType}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="mbm-m text-ink-muted">
                        {msg.createdAt.slice(0, 10)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCms((prev) => ({
                            ...prev,
                            messages: prev.messages.map((m) =>
                              m.id === msg.id ? { ...m, read: !m.read } : m,
                            ),
                          }))
                        }
                        className="text-xs text-ink-secondary hover:text-ink cursor-pointer"
                      >
                        {msg.read ? "Mark Unread" : "Mark Read"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateCms((prev) => ({
                            ...prev,
                            messages: prev.messages.filter((m) => m.id !== msg.id),
                          }))
                        }
                        className="text-xs text-red-300 hover:text-red-200 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-ink-secondary leading-relaxed whitespace-pre-line">
                    {msg.message}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {/* 6. CHANNEL SETTINGS TAB */}
        {activeTab === "channel" && (
          <div className="mbm-card rounded-2xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-5">
            {(
              [
                ["channelName", "Channel Name"],
                ["hostName", "Founder / Host Name"],
                ["youtubeHandle", "YouTube Handle"],
                ["youtubeUrl", "YouTube Channel URL"],
                ["subscribeUrl", "Subscribe CTA URL"],
                ["xHandle", "X Handle"],
                ["xUrl", "X Profile URL"],
                ["substackName", "Substack Name"],
                ["substackUrl", "Substack URL"],
                ["email", "Studio Contact Email"],
                ["location", "Studio Location"],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label className="block mbm-m text-ink-muted mb-1.5">{label}</label>
                <input
                  type="text"
                  value={data.channel[key]}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateCms((prev) => ({
                      ...prev,
                      channel: { ...prev.channel, [key]: val },
                    }));
                  }}
                  className="w-full min-h-[42px] rounded-lg bg-deep border border-rule px-3 text-sm text-ink"
                />
              </div>
            ))}

            <div className="md:col-span-2">
              <label className="block mbm-m text-ink-muted mb-1.5">
                Home Hero Headline
              </label>
              <input
                type="text"
                value={data.channel.heroHeadline}
                onChange={(e) =>
                  updateCms((prev) => ({
                    ...prev,
                    channel: { ...prev.channel, heroHeadline: e.target.value },
                  }))
                }
                className="w-full min-h-[44px] rounded-lg bg-deep border border-rule px-3 text-sm text-ink"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block mbm-m text-ink-muted mb-1.5">
                Home Hero Subline
              </label>
              <textarea
                rows={2}
                value={data.channel.heroSubline}
                onChange={(e) =>
                  updateCms((prev) => ({
                    ...prev,
                    channel: { ...prev.channel, heroSubline: e.target.value },
                  }))
                }
                className="w-full rounded-lg bg-deep border border-rule p-3 text-sm text-ink"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
