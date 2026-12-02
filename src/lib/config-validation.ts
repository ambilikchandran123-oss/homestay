import type { HomestayConfig } from "@/types/homestay";

export const DEFAULT_GITHUB_OWNER = "ambilikchandran123-oss";
export const DEFAULT_GITHUB_REPO = "homestay";
export const DEFAULT_GITHUB_BRANCH = "main";
export const CONFIG_REPO_PATH = "data/homestay-config.json";
export const LOCAL_PUBLISH_CACHE_KEY = "aveairah_published_config";

export const REMOTE_CONFIG_URL =
  process.env.NEXT_PUBLIC_REMOTE_CONFIG_URL ||
  `https://raw.githubusercontent.com/${DEFAULT_GITHUB_OWNER}/${DEFAULT_GITHUB_REPO}/${DEFAULT_GITHUB_BRANCH}/${CONFIG_REPO_PATH}`;

/** Appends a cache-busting query param so GitHub Raw CDN edge serves the latest commit immediately. */
export function buildFreshRemoteConfigUrl(
  baseUrl: string = REMOTE_CONFIG_URL
): string {
  try {
    const parsed = new URL(baseUrl);
    parsed.searchParams.set("_ts", String(Date.now()));
    return parsed.toString();
  } catch {
    const separator = baseUrl.includes("?") ? "&" : "?";
    return `${baseUrl}${separator}_ts=${Date.now()}`;
  }
}

/** Parses updatedAt epoch ms safely (returns 0 when missing or invalid). */
export function getConfigTimestampMs(
  config: Pick<HomestayConfig, "updatedAt">
): number {
  const ms = Date.parse(config.updatedAt || "");
  return Number.isFinite(ms) ? ms : 0;
}

/** Caches the latest published config locally for immediate feedback after /admin saves. */
export function savePublishedConfigCache(config: HomestayConfig): void {
  try {
    window.localStorage.setItem(
      LOCAL_PUBLISH_CACHE_KEY,
      JSON.stringify(config)
    );
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

/** Reads and validates any locally published config preview. */
export function readPublishedConfigCache(
  fallback?: HomestayConfig
): HomestayConfig | null {
  try {
    const raw = window.localStorage.getItem(LOCAL_PUBLISH_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return isValidHomestayConfig(parsed, fallback) ? parsed : null;
  } catch {
    return null;
  }
}

export function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isValidHomestayConfig(
  candidate: unknown,
  fallback?: HomestayConfig
): candidate is HomestayConfig {
  if (!candidate || typeof candidate !== "object") return false;
  const obj = candidate as Partial<HomestayConfig>;

  if (
    typeof obj.version !== "number" ||
    !obj.business?.name ||
    !obj.business?.whatsappNumber ||
    !isSafeHttpUrl(obj.business.googleMapsUrl || "") ||
    !isSafeHttpUrl(obj.business.googleMapsEmbedUrl || "") ||
    !Array.isArray(obj.roomCategories) ||
    obj.roomCategories.length < 1 ||
    !Array.isArray(obj.media)
  ) {
    return false;
  }

  for (const room of obj.roomCategories) {
    if (
      !room ||
      typeof room.startingPrice !== "number" ||
      !Number.isFinite(room.startingPrice) ||
      room.startingPrice < 100 ||
      room.startingPrice > 100000
    ) {
      return false;
    }
  }

  if (
    fallback &&
    (!obj.propertyInventory ||
      !Number.isFinite(obj.propertyInventory.totalRooms) ||
      !Number.isFinite(obj.propertyInventory.outhouses))
  ) {
    return false;
  }

  return true;
}
