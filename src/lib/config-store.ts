import { promises as fs } from "fs";
import path from "path";
import defaultConfig from "../../data/homestay-config.json";
import type { HomestayConfig } from "@/types/homestay";

const CONFIG_FILE_PATH = path.join(process.cwd(), "data", "homestay-config.json");

function isValidConfig(candidate: unknown): candidate is HomestayConfig {
  if (!candidate || typeof candidate !== "object") return false;
  const obj = candidate as Partial<HomestayConfig>;
  return (
    typeof obj.version === "number" &&
    Boolean(obj.business?.name) &&
    Boolean(obj.business?.whatsappNumber) &&
    Array.isArray(obj.roomCategories) &&
    obj.roomCategories.length >= 1 &&
    Array.isArray(obj.media)
  );
}

export async function readHomestayConfig(): Promise<HomestayConfig> {
  const fallback = defaultConfig as HomestayConfig;
  try {
    const raw = await fs.readFile(CONFIG_FILE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as unknown;
    if (isValidConfig(parsed)) {
      return {
        ...fallback,
        ...parsed,
        propertyInventory: parsed.propertyInventory ?? fallback.propertyInventory,
      };
    }
  } catch {
    // Fall back to bundled JSON default if file read fails.
  }
  return fallback;
}

export async function writeHomestayConfig(
  nextConfig: HomestayConfig
): Promise<{ ok: true; persistedToDisk: boolean } | { ok: false; error: string }> {
  if (!isValidConfig(nextConfig)) {
    return { ok: false, error: "Invalid configuration payload." };
  }

  const payload: HomestayConfig = {
    ...nextConfig,
    updatedAt: new Date().toISOString(),
  };

  try {
    await fs.writeFile(
      CONFIG_FILE_PATH,
      `${JSON.stringify(payload, null, 2)}\n`,
      "utf-8"
    );
    return { ok: true, persistedToDisk: true };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save configuration file.";
    return { ok: false, error: message };
  }
}
