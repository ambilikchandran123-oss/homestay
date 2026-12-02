"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Save,
} from "lucide-react";
import type { HomestayConfig } from "@/types/homestay";
import { formatINR } from "@/lib/pricing";
import { savePublishedConfigCache } from "@/lib/config-validation";
import {
  commitGitHubConfig,
  DEFAULT_GITHUB_TARGET,
  fetchGitHubConfig,
} from "@/lib/github-config";

interface AdminDashboardProps {
  initialConfig: HomestayConfig;
}

const TOKEN_STORAGE_KEY = "aveairah_gh_token";

function buildPriceDrafts(config: HomestayConfig): Record<string, string> {
  return Object.fromEntries(
    config.roomCategories.map((room) => [room.id, String(room.startingPrice)])
  );
}

function BackToWebsiteButton() {
  return (
    <Link
      href="/"
      className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#153C50]/20 bg-[#F7F4EC] px-3.5 py-2 text-xs font-semibold text-[#153C50] transition-colors hover:bg-[#EFE9DA]"
    >
      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Back to Website</span>
    </Link>
  );
}

export function AdminDashboard({ initialConfig }: AdminDashboardProps) {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [tokenInput, setTokenInput] = useState("");
  const [activeToken, setActiveToken] = useState("");
  const [rememberToken, setRememberToken] = useState(true);
  const [showToken, setShowToken] = useState(false);
  const [remoteSha, setRemoteSha] = useState<string | undefined>(undefined);
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [config, setConfig] = useState<HomestayConfig>(initialConfig);
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>(() =>
    buildPriceDrafts(initialConfig)
  );
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const applyLoadedConfig = (loaded: HomestayConfig, sha: string) => {
    setRemoteSha(sha);
    setConfig(loaded);
    setPriceDrafts(buildPriceDrafts(loaded));
  };

  // Restore saved token after mount so owner stays signed in smoothly
  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      const savedToken =
        window.localStorage.getItem(TOKEN_STORAGE_KEY) ||
        window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
      if (!savedToken) return;

      const result = await fetchGitHubConfig(
        savedToken,
        DEFAULT_GITHUB_TARGET
      );
      if (cancelled || !result.ok) return;

      setActiveToken(savedToken);
      applyLoadedConfig(result.config, result.sha);
      setIsSignedIn(true);
    }

    void restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSignIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanedToken = tokenInput.trim();
    if (!cleanedToken) {
      setAuthError("Please enter your access token.");
      return;
    }

    setAuthError("");
    setAuthLoading(true);
    const result = await fetchGitHubConfig(cleanedToken, DEFAULT_GITHUB_TARGET);
    setAuthLoading(false);

    if (!result.ok) {
      setAuthError(result.error);
      return;
    }

    if (rememberToken) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, cleanedToken);
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, cleanedToken);
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }

    setActiveToken(cleanedToken);
    applyLoadedConfig(result.config, result.sha);
    setTokenInput("");
    setSaveMessage(null);
    setIsSignedIn(true);
  };

  const handleLogout = () => {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setActiveToken("");
    setRemoteSha(undefined);
    setSaveMessage(null);
    setIsSignedIn(false);
  };

  const handleSavePrices = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isSignedIn || !activeToken) return;

    const updatedCategories = [];
    for (const room of config.roomCategories) {
      const parsedPrice = Number(priceDrafts[room.id] ?? room.startingPrice);
      if (!Number.isFinite(parsedPrice) || parsedPrice < 100 || parsedPrice > 100000) {
        setSaveMessage({
          type: "error",
          text: `Please enter a valid price between ₹100 and ₹1,00,000 for ${room.name}.`,
        });
        return;
      }
      updatedCategories.push({
        ...room,
        startingPrice: Math.round(parsedPrice),
      });
    }

    const nextConfig: HomestayConfig = {
      ...config,
      roomCategories: updatedCategories,
    };

    setSaving(true);
    setSaveMessage(null);

    const res = await commitGitHubConfig({
      token: activeToken,
      config: nextConfig,
      sha: remoteSha,
      target: DEFAULT_GITHUB_TARGET,
      commitMessage: "Update room prices via /admin",
    });
    setSaving(false);

    if (!res.ok) {
      setSaveMessage({ type: "error", text: res.error });
      return;
    }

    applyLoadedConfig(res.config, res.sha);
    savePublishedConfigCache(res.config);
    setSaveMessage({
      type: "ok",
      text: "Room prices updated! Your live website now shows the new rates.",
    });
  };

  if (!isSignedIn) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#F7F4EC] px-4 py-12">
        <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-[0_14px_40px_rgba(21,60,80,0.09)] ring-1 ring-[#153C50]/10 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <Image
              src="/images/aveairah-logo.png"
              alt="Aveariah Homestay"
              width={1024}
              height={682}
              className="h-12 w-auto"
            />
            <BackToWebsiteButton />
          </div>

          <div className="mt-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF1EC] px-3 py-1 text-xs font-bold text-[#2F5D46]">
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Owner Price Manager</span>
            </span>
            <h1 className="mt-3 font-serif text-3xl font-semibold text-[#153C50]">
              Update Room Prices
            </h1>
            <p className="mt-1.5 text-sm text-[#123E50]/80">
              Sign in to change your Non-AC and AC room prices anytime.
            </p>
          </div>

          <form onSubmit={handleSignIn} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="github-token"
                className="mb-1.5 block text-sm font-semibold text-[#153C50]"
              >
                Access Token
              </label>
              <div className="relative">
                <input
                  id="github-token"
                  name="token"
                  type={showToken ? "text" : "password"}
                  autoComplete="off"
                  required
                  placeholder="github_pat_..."
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  className="field-control pr-12"
                />
                <button
                  type="button"
                  aria-pressed={showToken}
                  aria-label={showToken ? "Hide token" : "Show token"}
                  onClick={() => setShowToken((s) => !s)}
                  className="absolute right-2 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[#153C50]"
                >
                  {showToken ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#123E50]/85">
              <input
                type="checkbox"
                checked={rememberToken}
                onChange={(e) => setRememberToken(e.target.checked)}
                className="h-4 w-4 accent-[#153C50]"
              />
              <span>Remember token on this browser</span>
            </label>

            {authError ? (
              <p role="alert" className="text-sm font-medium text-[#B42318]">
                {authError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={authLoading}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#153C50] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#123E50] disabled:opacity-50"
            >
              {authLoading ? "Connecting..." : "Continue"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-dvh bg-[#F7F4EC] pb-16">
      <header className="sticky top-0 z-30 border-b border-[#153C50]/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2.5 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Image
              src="/images/aveairah-logo.png"
              alt="Aveariah Homestay"
              width={1024}
              height={682}
              className="h-10 w-auto"
            />
            <h1 className="font-serif text-xl font-semibold text-[#153C50]">
              Room Prices
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <BackToWebsiteButton />

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#153C50]/15 bg-[#F7F4EC] px-3.5 py-2 text-xs font-semibold text-[#153C50] hover:bg-[#EFE9DA]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-8 sm:px-6">
        <form onSubmit={handleSavePrices} className="space-y-6">
          {saveMessage ? (
            <div
              role="status"
              className={`flex items-center gap-2.5 rounded-2xl border p-4 text-sm font-medium ${
                saveMessage.type === "ok"
                  ? "border-[#2F5D46]/30 bg-[#EAF1EC] text-[#2F5D46]"
                  : "border-[#B42318]/30 bg-[#FEF3F2] text-[#B42318]"
              }`}
            >
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{saveMessage.text}</span>
            </div>
          ) : null}

          <div className="grid gap-5 sm:grid-cols-2">
            {config.roomCategories.map((room) => (
              <section
                key={room.id}
                className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-[#153C50]/10"
              >
                <span className="inline-block rounded-full bg-[#F7F4EC] px-3 py-1 text-xs font-bold text-[#8A6A1F]">
                  {room.badge}
                </span>
                <h2 className="mt-2.5 font-serif text-2xl font-semibold text-[#153C50]">
                  {room.name}
                </h2>
                <p className="mt-1 text-xs text-[#123E50]/70">
                  Saved price:{" "}
                  <strong className="text-[#153C50]">
                    {formatINR(
                      room.startingPrice,
                      config.business.currencySymbol
                    )}
                  </strong>{" "}
                  {room.unitLabel}
                </p>

                <div className="mt-5">
                  <label
                    htmlFor={`price-${room.id}`}
                    className="mb-1.5 block text-sm font-semibold text-[#153C50]"
                  >
                    New Price ({config.business.currencySymbol} / night)
                  </label>
                  <input
                    id={`price-${room.id}`}
                    type="number"
                    inputMode="numeric"
                    min={100}
                    max={100000}
                    required
                    value={priceDrafts[room.id] ?? ""}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setPriceDrafts((prev) => ({
                        ...prev,
                        [room.id]: nextVal,
                      }));
                    }}
                    className="field-control text-lg font-bold text-[#153C50]"
                  />
                </div>
              </section>
            ))}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#153C50] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#123E50] disabled:opacity-60"
          >
            <Save className="h-4 w-4 text-[#C9A24A]" aria-hidden="true" />
            <span>{saving ? "Updating Prices..." : "Update Prices"}</span>
          </button>
        </form>
      </main>
    </div>
  );
}
