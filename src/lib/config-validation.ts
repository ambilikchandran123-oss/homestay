import type { HomestayConfig } from "@/types/homestay";

export const DEFAULT_GITHUB_OWNER = "ambilikchandran123-oss";
export const DEFAULT_GITHUB_REPO = "homestay";
export const DEFAULT_GITHUB_BRANCH = "main";
export const CONFIG_REPO_PATH = "data/homestay-config.json";

export const REMOTE_CONFIG_URL =
  process.env.NEXT_PUBLIC_REMOTE_CONFIG_URL ||
  `https://raw.githubusercontent.com/${DEFAULT_GITHUB_OWNER}/${DEFAULT_GITHUB_REPO}/${DEFAULT_GITHUB_BRANCH}/${CONFIG_REPO_PATH}`;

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
