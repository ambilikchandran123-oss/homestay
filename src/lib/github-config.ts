import type { HomestayConfig } from "@/types/homestay";
import {
  CONFIG_REPO_PATH,
  DEFAULT_GITHUB_BRANCH,
  DEFAULT_GITHUB_OWNER,
  DEFAULT_GITHUB_REPO,
  isValidHomestayConfig,
} from "@/lib/config-validation";

export interface GitHubTarget {
  owner: string;
  repo: string;
  branch: string;
}

export const DEFAULT_GITHUB_TARGET: GitHubTarget = {
  owner: DEFAULT_GITHUB_OWNER,
  repo: DEFAULT_GITHUB_REPO,
  branch: DEFAULT_GITHUB_BRANCH,
};

function decodeBase64Utf8(base64Text: string): string {
  const clean = base64Text.replace(/\s+/g, "");
  const binary = atob(clean);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function encodeBase64Utf8(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export async function fetchGitHubConfig(
  token: string,
  target: GitHubTarget = DEFAULT_GITHUB_TARGET
): Promise<
  | { ok: true; config: HomestayConfig; sha: string }
  | { ok: false; error: string }
> {
  const endpoint = `https://api.github.com/repos/${encodeURIComponent(
    target.owner
  )}/${encodeURIComponent(target.repo)}/contents/${CONFIG_REPO_PATH}?ref=${encodeURIComponent(
    target.branch
  )}`;

  try {
    const res = await fetch(endpoint, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token.trim()}`,
        Accept: "application/vnd.github+json",
      },
    });

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        return {
          ok: false,
          error:
            "GitHub rejected the token. Ensure your token has Contents read/write access to this repository.",
        };
      }
      if (res.status === 404) {
        return {
          ok: false,
          error: `Could not find ${CONFIG_REPO_PATH} on ${target.owner}/${target.repo} (${target.branch}).`,
        };
      }
      return {
        ok: false,
        error: `GitHub API returned status ${res.status}.`,
      };
    }

    const data = (await res.json()) as {
      content?: string;
      sha?: string;
    };

    if (!data.content || !data.sha) {
      return {
        ok: false,
        error: "Unexpected response from GitHub Contents API.",
      };
    }

    const decoded = decodeBase64Utf8(data.content);
    const parsed = JSON.parse(decoded) as unknown;
    if (!isValidHomestayConfig(parsed)) {
      return {
        ok: false,
        error: "The remote config file failed schema validation.",
      };
    }

    return { ok: true, config: parsed, sha: data.sha };
  } catch {
    return {
      ok: false,
      error: "Network error while connecting to GitHub.",
    };
  }
}

export async function commitGitHubConfig(params: {
  token: string;
  config: HomestayConfig;
  sha?: string;
  target?: GitHubTarget;
  commitMessage?: string;
}): Promise<
  | { ok: true; sha: string; commitUrl?: string; config: HomestayConfig }
  | { ok: false; error: string }
> {
  const target = params.target ?? DEFAULT_GITHUB_TARGET;
  if (!isValidHomestayConfig(params.config)) {
    return {
      ok: false,
      error: "Please check that room prices and map URLs are valid before saving.",
    };
  }

  let currentSha = params.sha;
  if (!currentSha) {
    const latest = await fetchGitHubConfig(params.token, target);
    if (!latest.ok) {
      return { ok: false, error: latest.error };
    }
    currentSha = latest.sha;
  }

  const updatedConfig: HomestayConfig = {
    ...params.config,
    updatedAt: new Date().toISOString(),
  };

  const jsonBody = `${JSON.stringify(updatedConfig, null, 2)}\n`;
  const endpoint = `https://api.github.com/repos/${encodeURIComponent(
    target.owner
  )}/${encodeURIComponent(target.repo)}/contents/${CONFIG_REPO_PATH}`;

  try {
    const res = await fetch(endpoint, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${params.token.trim()}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message:
          params.commitMessage ||
          "Update room rates and homestay settings via /admin",
        content: encodeBase64Utf8(jsonBody),
        sha: currentSha,
        branch: target.branch,
      }),
    });

    const data = (await res.json()) as {
      content?: { sha?: string };
      commit?: { html_url?: string };
      message?: string;
    };

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        return {
          ok: false,
          error: `GitHub blocked saving (${data.message || res.status}). Ensure your token has "Only select repositories → ${target.owner}/${target.repo}" and "Contents: Read and write" permission.`,
        };
      }
      if (res.status === 409) {
        return {
          ok: false,
          error:
            "Someone else updated the file on GitHub. Reload latest settings and try saving again.",
        };
      }
      return {
        ok: false,
        error: data.message || `GitHub save failed (${res.status}).`,
      };
    }

    return {
      ok: true,
      sha: data.content?.sha || currentSha,
      commitUrl: data.commit?.html_url,
      config: updatedConfig,
    };
  } catch {
    return {
      ok: false,
      error: "Network error while saving changes to GitHub.",
    };
  }
}
