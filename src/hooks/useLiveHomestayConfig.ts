"use client";

import { useEffect, useState } from "react";
import type { HomestayConfig } from "@/types/homestay";
import {
  buildFreshRemoteConfigUrl,
  getConfigTimestampMs,
  isValidHomestayConfig,
  readPublishedConfigCache,
} from "@/lib/config-validation";

/**
 * Keeps bundled/static homestay config synced live with GitHub Raw (cache-busted)
 * and local /admin publish previews without requiring server restarts.
 */
export function useLiveHomestayConfig(
  initialConfig: HomestayConfig
): HomestayConfig {
  const [config, setConfig] = useState<HomestayConfig>(initialConfig);

  useEffect(() => {
    let cancelled = false;
    let lastSyncAt = 0;

    async function syncLiveConfig(force = false) {
      const now = Date.now();
      if (!force && now - lastSyncAt < 5000) return;
      lastSyncAt = now;

      const localCached = readPublishedConfigCache(initialConfig);
      if (!cancelled && localCached) {
        setConfig((prev) =>
          getConfigTimestampMs(localCached) > getConfigTimestampMs(prev)
            ? localCached
            : prev
        );
      }

      try {
        const res = await fetch(buildFreshRemoteConfigUrl(), {
          cache: "no-store",
        });
        if (!res.ok) return;
        const remote = (await res.json()) as unknown;
        if (!cancelled && isValidHomestayConfig(remote, initialConfig)) {
          setConfig((prev) =>
            getConfigTimestampMs(remote) >= getConfigTimestampMs(prev)
              ? remote
              : prev
          );
        }
      } catch {
        // Keep bundled configuration when offline or unreachable.
      }
    }

    void syncLiveConfig(true);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        void syncLiveConfig(false);
      }
    };

    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, [initialConfig]);

  return config;
}
