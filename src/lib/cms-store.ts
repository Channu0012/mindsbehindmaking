import { promises as fs } from "node:fs";
import path from "node:path";
import seedData from "@/data/cms-data.json";
import type { CmsData, StorageStatus } from "@/types/cms";

const CMS_JSON_PATH = path.join(process.cwd(), "src", "data", "cms-data.json");
const REDIS_CMS_KEY = "mbm:cms:v1";

export class ReadOnlyStorageError extends Error {
  constructor() {
    super(
      "Cloud database is not configured for production writes. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN or export JSON locally.",
    );
    this.name = "ReadOnlyStorageError";
  }
}

function cloneSeedData(): CmsData {
  return normalizeCmsData(JSON.parse(JSON.stringify(seedData)) as Partial<CmsData>);
}

export function normalizeCmsData(input: Partial<CmsData> | null | undefined): CmsData {
  const base = seedData as CmsData;
  return {
    updatedAt: typeof input?.updatedAt === "string" ? input.updatedAt : base.updatedAt,
    channel: {
      ...base.channel,
      ...(input?.channel ?? {}),
    },
    episodes: Array.isArray(input?.episodes) ? input.episodes : base.episodes,
    prompts: Array.isArray(input?.prompts) ? input.prompts : base.prompts,
    livePosts: Array.isArray(input?.livePosts) ? input.livePosts : base.livePosts,
    partners: Array.isArray(input?.partners) ? input.partners : base.partners,
    messages: Array.isArray(input?.messages) ? input.messages : [],
  };
}

function getUpstashCredentials(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

export function getStorageStatus(): StorageStatus {
  if (getUpstashCredentials()) {
    return {
      mode: "upstash-redis",
      writable: true,
      note: "Connected to Upstash Redis cloud storage. Edits persist live across deployments.",
    };
  }

  if (process.env.VERCEL === "1") {
    return {
      mode: "read-only-fallback",
      writable: false,
      note: "Running on read-only Vercel filesystem without Upstash Redis env vars. Use Export JSON or add UPSTASH_REDIS_REST_URL & UPSTASH_REDIS_REST_TOKEN.",
    };
  }

  return {
    mode: "local-json",
    writable: true,
    note: "Saving directly to src/data/cms-data.json on local disk.",
  };
}

async function runUpstashCommand<T = unknown>(command: unknown[]): Promise<T> {
  const creds = getUpstashCredentials();
  if (!creds) {
    throw new Error("Upstash Redis credentials missing.");
  }

  const response = await fetch(creds.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${creds.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Upstash Redis request failed (${response.status}): ${text}`);
  }

  const payload = (await response.json()) as { result?: T; error?: string };
  if (payload.error) {
    throw new Error(`Upstash Redis error: ${payload.error}`);
  }

  return payload.result as T;
}

export async function readCmsData(): Promise<CmsData> {
  const creds = getUpstashCredentials();

  if (creds) {
    try {
      const raw = await runUpstashCommand<string | null>(["GET", REDIS_CMS_KEY]);
      if (typeof raw === "string" && raw.trim().length > 0) {
        return normalizeCmsData(JSON.parse(raw) as Partial<CmsData>);
      }
      return cloneSeedData();
    } catch (error) {
      console.error("[cms-store] Redis read failed, falling back to bundled data:", error);
      return cloneSeedData();
    }
  }

  try {
    const fileText = await fs.readFile(CMS_JSON_PATH, "utf8");
    return normalizeCmsData(JSON.parse(fileText) as Partial<CmsData>);
  } catch {
    return cloneSeedData();
  }
}

export async function writeCmsData(nextData: CmsData): Promise<CmsData> {
  const normalized = normalizeCmsData({
    ...nextData,
    updatedAt: new Date().toISOString(),
  });

  const creds = getUpstashCredentials();
  if (creds) {
    await runUpstashCommand(["SET", REDIS_CMS_KEY, JSON.stringify(normalized)]);
    return normalized;
  }

  if (process.env.VERCEL === "1") {
    throw new ReadOnlyStorageError();
  }

  const serialized = `${JSON.stringify(normalized, null, 2)}\n`;
  await fs.writeFile(CMS_JSON_PATH, serialized, "utf8");
  return normalized;
}
