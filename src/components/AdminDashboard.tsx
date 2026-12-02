"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarRange,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Images,
  KeyRound,
  LogOut,
  Phone,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import type {
  AvailabilityStatus,
  HomestayConfig,
  SeasonalRateRule,
  SeasonalRuleType,
  SpecialChargeRule,
} from "@/types/homestay";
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

type AdminTab = "rooms" | "seasonal" | "charges" | "gallery" | "contact";
type AuthMode = "locked" | "github" | "export-only";

const TOKEN_STORAGE_KEY = "aveairah_gh_token";

const WEEKDAYS = [
  { day: 0, label: "Sun" },
  { day: 1, label: "Mon" },
  { day: 2, label: "Tue" },
  { day: 3, label: "Wed" },
  { day: 4, label: "Thu" },
  { day: 5, label: "Fri" },
  { day: 6, label: "Sat" },
];

export function AdminDashboard({ initialConfig }: AdminDashboardProps) {
  const [authMode, setAuthMode] = useState<AuthMode>("locked");
  const [tokenInput, setTokenInput] = useState("");
  const [activeToken, setActiveToken] = useState("");
  const [rememberToken, setRememberToken] = useState(true);
  const [showToken, setShowToken] = useState(false);
  const [remoteSha, setRemoteSha] = useState<string | undefined>(undefined);
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [config, setConfig] = useState<HomestayConfig>(initialConfig);
  const [activeTab, setActiveTab] = useState<AdminTab>("rooms");
  const [saving, setSaving] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{
    type: "ok" | "error";
    text: string;
    commitUrl?: string;
  } | null>(null);

  // Restore saved GitHub token cleanly after mount (async continuation only)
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
      setRemoteSha(result.sha);
      setConfig(result.config);
      setAuthMode("github");
    }

    void restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleGitHubSignIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanedToken = tokenInput.trim();
    if (!cleanedToken) {
      setAuthError("Please enter your GitHub access token.");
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
    setRemoteSha(result.sha);
    setConfig(result.config);
    setTokenInput("");
    setAuthMode("github");
    setSaveMessage(null);
  };

  const handleLogout = () => {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setActiveToken("");
    setRemoteSha(undefined);
    setSaveMessage(null);
    setAuthMode("locked");
  };

  const handleRefreshFromGitHub = async () => {
    if (authMode !== "github" || !activeToken) return;
    setSaving(true);
    setSaveMessage(null);
    const res = await fetchGitHubConfig(activeToken, DEFAULT_GITHUB_TARGET);
    setSaving(false);

    if (!res.ok) {
      setSaveMessage({ type: "error", text: res.error });
      return;
    }
    setRemoteSha(res.sha);
    setConfig(res.config);
    savePublishedConfigCache(res.config);
    setSaveMessage({
      type: "ok",
      text: "Reloaded latest settings from GitHub.",
    });
  };

  const handleSaveToGitHub = async () => {
    if (authMode !== "github" || !activeToken) return;
    setSaving(true);
    setSaveMessage(null);

    const res = await commitGitHubConfig({
      token: activeToken,
      config,
      sha: remoteSha,
      target: DEFAULT_GITHUB_TARGET,
    });
    setSaving(false);

    if (!res.ok) {
      setSaveMessage({ type: "error", text: res.error });
      return;
    }

    setRemoteSha(res.sha);
    setConfig(res.config);
    savePublishedConfigCache(res.config);
    setSaveMessage({
      type: "ok",
      text: "Published to GitHub! Live visitors automatically receive these updated rates.",
      commitUrl: res.commitUrl,
    });
  };

  const handleCopyJson = async () => {
    try {
      const text = `${JSON.stringify(
        { ...config, updatedAt: new Date().toISOString() },
        null,
        2
      )}\n`;
      await navigator.clipboard.writeText(text);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2500);
    } catch {
      setSaveMessage({
        type: "error",
        text: "Clipboard access was blocked. Use Download JSON instead.",
      });
    }
  };

  const handleDownloadJson = () => {
    const text = `${JSON.stringify(
      { ...config, updatedAt: new Date().toISOString() },
      null,
      2
    )}\n`;
    const blob = new Blob([text], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "homestay-config.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (authMode === "locked") {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#F7F4EC] px-4 py-12">
        <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-[0_14px_40px_rgba(21,60,80,0.09)] ring-1 ring-[#153C50]/10 sm:p-8">
          <div className="flex items-center justify-between">
            <Image
              src="/images/aveairah-logo.png"
              alt="Aveairah Homestay"
              width={1024}
              height={682}
              className="h-12 w-auto"
            />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#153C50] hover:text-[#8A6A1F]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Site</span>
            </Link>
          </div>

          <div className="mt-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF1EC] px-3 py-1 text-xs font-bold text-[#2F5D46]">
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Serverless Owner Manager</span>
            </span>
            <h1 className="mt-3 font-serif text-3xl font-semibold text-[#153C50]">
              Manage Rates Without a Server
            </h1>
            <p className="mt-1.5 text-sm text-[#123E50]/80">
              Sign in with your GitHub Fine-Grained Token to edit room prices,
              seasonal rates, and availability directly from your phone or
              desktop.
            </p>
          </div>

          <form onSubmit={handleGitHubSignIn} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="github-token"
                className="mb-1.5 block text-sm font-semibold text-[#153C50]"
              >
                GitHub Access Token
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
              {authLoading ? "Connecting to GitHub..." : "Connect & Manage Rates"}
            </button>

            <div className="relative py-1 text-center text-xs text-[#123E50]/60">
              <span>or</span>
            </div>

            <button
              type="button"
              onClick={() => setAuthMode("export-only")}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#153C50]/20 bg-[#F7F4EC] px-5 py-2.5 text-xs font-semibold text-[#153C50] transition-colors hover:border-[#C9A24A]"
            >
              <Download className="h-4 w-4 text-[#8A6A1F]" aria-hidden="true" />
              <span>Edit &amp; Download JSON Without Token</span>
            </button>
          </form>
        </div>
      </main>
    );
  }

  const addSeasonalRule = () => {
    const newRule: SeasonalRateRule = {
      id: `season-${Date.now()}`,
      label: "Peak / Festival Rate",
      type: "peak",
      enabled: true,
      adjustmentMode: "extra-per-night",
      nonAcAmount: 300,
      acAmount: 500,
      daysOfWeek: [],
    };
    setConfig((prev) => ({
      ...prev,
      seasonalRates: [...prev.seasonalRates, newRule],
    }));
  };

  const addSpecialCharge = () => {
    const newCharge: SpecialChargeRule = {
      id: `charge-${Date.now()}`,
      label: "Extra Guest Charge",
      condition: "extra-guest",
      enabled: true,
      thresholdGuests: 2,
      chargeType: "per-night",
      amount: 400,
      note: "Applies only above base guest count",
    };
    setConfig((prev) => ({
      ...prev,
      specialCharges: [...prev.specialCharges, newCharge],
    }));
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof Sparkles }> = [
    { id: "rooms", label: "Rooms & Prices", icon: Sparkles },
    { id: "seasonal", label: "Seasonal Dates", icon: CalendarRange },
    { id: "charges", label: "Special Charges", icon: Plus },
    { id: "gallery", label: "Photos & Gallery", icon: Images },
    { id: "contact", label: "Contact & Links", icon: Phone },
  ];

  return (
    <div className="min-h-dvh bg-[#F7F4EC] pb-24">
      <header className="sticky top-0 z-30 border-b border-[#153C50]/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Image
              src="/images/aveairah-logo.png"
              alt="Aveairah Homestay"
              width={1024}
              height={682}
              className="h-10 w-auto"
            />
            <div>
              <h1 className="font-serif text-xl font-semibold text-[#153C50]">
                Owner Settings
              </h1>
              <p className="text-xs text-[#123E50]/75">
                {authMode === "github"
                  ? `Connected: ${DEFAULT_GITHUB_TARGET.owner}/${DEFAULT_GITHUB_TARGET.repo} (${DEFAULT_GITHUB_TARGET.branch})`
                  : "Export Mode — copy or download JSON to update GitHub"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#153C50]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#153C50] hover:bg-[#F7F4EC]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Live Site</span>
            </Link>

            {authMode === "github" ? (
              <>
                <button
                  type="button"
                  onClick={handleRefreshFromGitHub}
                  disabled={saving}
                  aria-label="Reload latest settings from GitHub"
                  className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-[#153C50]/15 bg-[#F7F4EC] text-[#153C50] hover:bg-[#EFE9DA] disabled:opacity-60"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={handleSaveToGitHub}
                  disabled={saving}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#153C50] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123E50] disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5 text-[#C9A24A]" aria-hidden="true" />
                  <span>{saving ? "Publishing..." : "Publish to GitHub"}</span>
                </button>
              </>
            ) : null}

            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#153C50]/20 bg-[#F7F4EC] px-3.5 py-2 text-xs font-semibold text-[#153C50] hover:bg-[#EFE9DA]"
            >
              <Copy className="h-3.5 w-3.5 text-[#8A6A1F]" aria-hidden="true" />
              <span>{copiedJson ? "Copied!" : "Copy JSON"}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadJson}
              aria-label="Download homestay-config.json"
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-[#153C50]/20 bg-[#F7F4EC] text-[#153C50] hover:bg-[#EFE9DA]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-[#153C50]/15 bg-[#F7F4EC] text-[#153C50] hover:bg-[#EFE9DA]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Navigation tabs */}
        <div className="mx-auto flex max-w-6xl gap-1.5 overflow-x-auto px-4 pb-3 sm:px-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-pressed={active}
                className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#153C50] text-white"
                    : "bg-[#F7F4EC] text-[#123E50] hover:bg-[#EFE9DA]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6">
        {saveMessage ? (
          <div
            role="status"
            className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-sm font-medium ${
              saveMessage.type === "ok"
                ? "border-[#2F5D46]/30 bg-[#EAF1EC] text-[#2F5D46]"
                : "border-[#B42318]/30 bg-[#FEF3F2] text-[#B42318]"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{saveMessage.text}</span>
            </div>
            {saveMessage.commitUrl ? (
              <a
                href={saveMessage.commitUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold underline underline-offset-4"
              >
                <span>View Commit</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        ) : null}

        {/* TAB 1: ROOMS & PRICING */}
        {activeTab === "rooms" ? (
          <div className="space-y-6">
            <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-[#153C50]/10 sm:p-6">
              <h2 className="font-serif text-2xl font-semibold text-[#153C50]">
                Available Property Capacity
              </h2>
              <p className="mt-1 text-xs text-[#123E50]/75 sm:text-sm">
                Displayed in the hero, welcome, and room booking sections.
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#153C50]">
                    Total Rooms Available
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={config.propertyInventory.totalRooms}
                    onChange={(e) => {
                      const totalRooms = Math.max(
                        0,
                        Number(e.target.value) || 0
                      );
                      setConfig((prev) => ({
                        ...prev,
                        propertyInventory: {
                          ...prev.propertyInventory,
                          totalRooms,
                          summaryText: `${totalRooms} Rooms & ${prev.propertyInventory.outhouses} Outhouse Available`,
                        },
                      }));
                    }}
                    className="field-control"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#153C50]">
                    Outhouses Available
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={config.propertyInventory.outhouses}
                    onChange={(e) => {
                      const outhouses = Math.max(
                        0,
                        Number(e.target.value) || 0
                      );
                      setConfig((prev) => ({
                        ...prev,
                        propertyInventory: {
                          ...prev.propertyInventory,
                          outhouses,
                          summaryText: `${prev.propertyInventory.totalRooms} Rooms & ${outhouses} Outhouse Available`,
                        },
                      }));
                    }}
                    className="field-control"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#153C50]">
                    Display Badge Label
                  </label>
                  <input
                    type="text"
                    value={config.propertyInventory.summaryText}
                    onChange={(e) => {
                      const summaryText = e.target.value;
                      setConfig((prev) => ({
                        ...prev,
                        propertyInventory: {
                          ...prev.propertyInventory,
                          summaryText,
                        },
                      }));
                    }}
                    className="field-control"
                  />
                </div>
              </div>
            </section>

            <div className="grid gap-6 md:grid-cols-2">
              {config.roomCategories.map((room, index) => (
                <section
                  key={room.id}
                  className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-[#153C50]/10 sm:p-6"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[#153C50]/10 pb-4">
                    <div>
                      <span className="rounded-full bg-[#F7F4EC] px-2.5 py-1 text-xs font-bold text-[#8A6A1F]">
                        {room.badge}
                      </span>
                      <h2 className="mt-2 font-serif text-2xl font-semibold text-[#153C50]">
                        {room.name}
                      </h2>
                    </div>

                    <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#153C50]">
                      <input
                        type="checkbox"
                        checked={room.enabled}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setConfig((prev) => ({
                            ...prev,
                            roomCategories: prev.roomCategories.map((r, i) =>
                              i === index ? { ...r, enabled: checked } : r
                            ),
                          }));
                        }}
                        className="h-4 w-4 accent-[#153C50]"
                      />
                      <span>Enabled on Site</span>
                    </label>
                  </div>

                  <div className="mt-4 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#153C50]">
                          Starting Price ({config.business.currencySymbol})
                        </label>
                        <input
                          type="number"
                          min={100}
                          max={100000}
                          value={room.startingPrice}
                          onChange={(e) => {
                            const value = Number(e.target.value) || 0;
                            setConfig((prev) => ({
                              ...prev,
                              roomCategories: prev.roomCategories.map((r, i) =>
                                i === index ? { ...r, startingPrice: value } : r
                              ),
                            }));
                          }}
                          className="field-control"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#153C50]">
                          Availability Status
                        </label>
                        <select
                          value={room.availabilityStatus}
                          onChange={(e) => {
                            const status = e.target.value as AvailabilityStatus;
                            setConfig((prev) => ({
                              ...prev,
                              roomCategories: prev.roomCategories.map((r, i) =>
                                i === index
                                  ? { ...r, availabilityStatus: status }
                                  : r
                              ),
                            }));
                          }}
                          className="field-control"
                        >
                          <option value="Available for Enquiry">
                            Available for Enquiry
                          </option>
                          <option value="Limited Availability">
                            Limited Availability
                          </option>
                          <option value="Unavailable">Unavailable</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#153C50]">
                        Room Description
                      </label>
                      <textarea
                        rows={3}
                        value={room.shortDescription}
                        onChange={(e) => {
                          const shortDescription = e.target.value;
                          setConfig((prev) => ({
                            ...prev,
                            roomCategories: prev.roomCategories.map((r, i) =>
                              i === index ? { ...r, shortDescription } : r
                            ),
                          }));
                        }}
                        className="field-control min-h-24"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#153C50]">
                        Features (one per line)
                      </label>
                      <textarea
                        rows={4}
                        value={room.features.join("\n")}
                        onChange={(e) => {
                          const features = e.target.value
                            .split("\n")
                            .map((s) => s.trim())
                            .filter(Boolean);
                          setConfig((prev) => ({
                            ...prev,
                            roomCategories: prev.roomCategories.map((r, i) =>
                              i === index ? { ...r, features } : r
                            ),
                          }));
                        }}
                        className="field-control min-h-24"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#153C50]">
                        Cover Image
                      </label>
                      <select
                        value={room.primaryImageId}
                        onChange={(e) => {
                          const primaryImageId = e.target.value;
                          setConfig((prev) => ({
                            ...prev,
                            roomCategories: prev.roomCategories.map((r, i) =>
                              i === index ? { ...r, primaryImageId } : r
                            ),
                          }));
                        }}
                        className="field-control"
                      >
                        {config.media.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.title} ({m.subtitle})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </section>
              ))}
            </div>
          </div>
        ) : null}

        {/* TAB 2: SEASONAL & SPECIAL DATE RATES */}
        {activeTab === "seasonal" ? (
          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-[#153C50]/10 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#153C50]">
                  Seasonal, Weekend, Holiday &amp; Special Date Rates
                </h2>
                <p className="mt-1 text-xs text-[#123E50]/75 sm:text-sm">
                  Only enabled rules affect booking estimates. Nothing is added
                  automatically unless configured and enabled here.
                </p>
              </div>
              <button
                type="button"
                onClick={addSeasonalRule}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#153C50] px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4 text-[#C9A24A]" aria-hidden="true" />
                <span>Add Rate Rule</span>
              </button>
            </div>

            {config.seasonalRates.length === 0 ? (
              <p className="mt-6 rounded-2xl border border-dashed border-[#153C50]/20 bg-[#F7F4EC]/70 p-6 text-center text-sm text-[#123E50]/75">
                No seasonal or special-date rules configured. Base starting
                rates (
                {formatINR(config.roomCategories[0]?.startingPrice || 1500)} /{" "}
                {formatINR(config.roomCategories[1]?.startingPrice || 2500)})
                apply across all dates.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {config.seasonalRates.map((rule, idx) => (
                  <div
                    key={rule.id}
                    className="rounded-2xl border border-[#153C50]/12 bg-[#F7F4EC]/60 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="flex items-center gap-2 text-xs font-semibold text-[#153C50]">
                        <input
                          type="checkbox"
                          checked={rule.enabled}
                          onChange={(e) => {
                            const enabled = e.target.checked;
                            setConfig((prev) => ({
                              ...prev,
                              seasonalRates: prev.seasonalRates.map((r, i) =>
                                i === idx ? { ...r, enabled } : r
                              ),
                            }));
                          }}
                          className="h-4 w-4 accent-[#153C50]"
                        />
                        <span>Rule Active</span>
                      </label>

                      <button
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({
                            ...prev,
                            seasonalRates: prev.seasonalRates.filter(
                              (_, i) => i !== idx
                            ),
                          }))
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#B42318]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Label
                        </label>
                        <input
                          type="text"
                          value={rule.label}
                          onChange={(e) => {
                            const label = e.target.value;
                            setConfig((prev) => ({
                              ...prev,
                              seasonalRates: prev.seasonalRates.map((r, i) =>
                                i === idx ? { ...r, label } : r
                              ),
                            }));
                          }}
                          className="field-control"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Type
                        </label>
                        <select
                          value={rule.type}
                          onChange={(e) => {
                            const type = e.target.value as SeasonalRuleType;
                            setConfig((prev) => ({
                              ...prev,
                              seasonalRates: prev.seasonalRates.map((r, i) =>
                                i === idx ? { ...r, type } : r
                              ),
                            }));
                          }}
                          className="field-control"
                        >
                          <option value="peak">Peak Season</option>
                          <option value="weekend">Weekend</option>
                          <option value="festival">Festival</option>
                          <option value="holiday">Holiday</option>
                          <option value="special-date">Special Date</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Start Date (optional)
                        </label>
                        <input
                          type="date"
                          value={rule.startDate || ""}
                          onChange={(e) => {
                            const startDate = e.target.value || undefined;
                            setConfig((prev) => ({
                              ...prev,
                              seasonalRates: prev.seasonalRates.map((r, i) =>
                                i === idx ? { ...r, startDate } : r
                              ),
                            }));
                          }}
                          className="field-control"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          End Date (optional)
                        </label>
                        <input
                          type="date"
                          value={rule.endDate || ""}
                          onChange={(e) => {
                            const endDate = e.target.value || undefined;
                            setConfig((prev) => ({
                              ...prev,
                              seasonalRates: prev.seasonalRates.map((r, i) =>
                                i === idx ? { ...r, endDate } : r
                              ),
                            }));
                          }}
                          className="field-control"
                        />
                      </div>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Mode
                        </label>
                        <select
                          value={rule.adjustmentMode}
                          onChange={(e) => {
                            const adjustmentMode = e.target.value as
                              | "fixed-rate"
                              | "extra-per-night";
                            setConfig((prev) => ({
                              ...prev,
                              seasonalRates: prev.seasonalRates.map((r, i) =>
                                i === idx ? { ...r, adjustmentMode } : r
                              ),
                            }));
                          }}
                          className="field-control"
                        >
                          <option value="extra-per-night">
                            Add Extra per Night
                          </option>
                          <option value="fixed-rate">
                            Override Nightly Rate
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Non-AC Amount (₹)
                        </label>
                        <input
                          type="number"
                          value={rule.nonAcAmount}
                          onChange={(e) => {
                            const nonAcAmount = Number(e.target.value) || 0;
                            setConfig((prev) => ({
                              ...prev,
                              seasonalRates: prev.seasonalRates.map((r, i) =>
                                i === idx ? { ...r, nonAcAmount } : r
                              ),
                            }));
                          }}
                          className="field-control"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          AC Amount (₹)
                        </label>
                        <input
                          type="number"
                          value={rule.acAmount}
                          onChange={(e) => {
                            const acAmount = Number(e.target.value) || 0;
                            setConfig((prev) => ({
                              ...prev,
                              seasonalRates: prev.seasonalRates.map((r, i) =>
                                i === idx ? { ...r, acAmount } : r
                              ),
                            }));
                          }}
                          className="field-control"
                        />
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#153C50]">
                        Days of week (leave unchecked for all days):
                      </span>
                      {WEEKDAYS.map((wd) => {
                        const checked = (rule.daysOfWeek || []).includes(
                          wd.day
                        );
                        return (
                          <button
                            key={wd.day}
                            type="button"
                            onClick={() => {
                              const current = rule.daysOfWeek || [];
                              const next = checked
                                ? current.filter((d) => d !== wd.day)
                                : [...current, wd.day];
                              setConfig((prev) => ({
                                ...prev,
                                seasonalRates: prev.seasonalRates.map((r, i) =>
                                  i === idx ? { ...r, daysOfWeek: next } : r
                                ),
                              }));
                            }}
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              checked
                                ? "bg-[#153C50] text-white"
                                : "border border-[#153C50]/20 bg-white text-[#153C50]"
                            }`}
                          >
                            {wd.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : null}

        {/* TAB 3: SPECIAL CHARGES */}
        {activeTab === "charges" ? (
          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-[#153C50]/10 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#153C50]">
                  Additional Guest &amp; Special Charges
                </h2>
                <p className="mt-1 text-xs text-[#123E50]/75 sm:text-sm">
                  Configure optional extra-guest fees or special-requirement
                  charges. Disabled or deleted charges are never added.
                </p>
              </div>
              <button
                type="button"
                onClick={addSpecialCharge}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#153C50] px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4 text-[#C9A24A]" aria-hidden="true" />
                <span>Add Special Charge</span>
              </button>
            </div>

            {config.specialCharges.length === 0 ? (
              <p className="mt-6 rounded-2xl border border-dashed border-[#153C50]/20 bg-[#F7F4EC]/70 p-6 text-center text-sm text-[#123E50]/75">
                No extra charges configured.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {config.specialCharges.map((charge, idx) => (
                  <div
                    key={charge.id}
                    className="rounded-2xl border border-[#153C50]/12 bg-[#F7F4EC]/60 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 text-xs font-semibold text-[#153C50]">
                        <input
                          type="checkbox"
                          checked={charge.enabled}
                          onChange={(e) => {
                            const enabled = e.target.checked;
                            setConfig((prev) => ({
                              ...prev,
                              specialCharges: prev.specialCharges.map((c, i) =>
                                i === idx ? { ...c, enabled } : c
                              ),
                            }));
                          }}
                          className="h-4 w-4 accent-[#153C50]"
                        />
                        <span>Charge Active</span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({
                            ...prev,
                            specialCharges: prev.specialCharges.filter(
                              (_, i) => i !== idx
                            ),
                          }))
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#B42318]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Label
                        </label>
                        <input
                          type="text"
                          value={charge.label}
                          onChange={(e) => {
                            const label = e.target.value;
                            setConfig((prev) => ({
                              ...prev,
                              specialCharges: prev.specialCharges.map((c, i) =>
                                i === idx ? { ...c, label } : c
                              ),
                            }));
                          }}
                          className="field-control"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Condition
                        </label>
                        <select
                          value={charge.condition}
                          onChange={(e) => {
                            const condition = e.target.value as
                              | "extra-guest"
                              | "special-requirement"
                              | "custom";
                            setConfig((prev) => ({
                              ...prev,
                              specialCharges: prev.specialCharges.map((c, i) =>
                                i === idx ? { ...c, condition } : c
                              ),
                            }));
                          }}
                          className="field-control"
                        >
                          <option value="extra-guest">Additional Guests</option>
                          <option value="special-requirement">
                            Special Requirement
                          </option>
                          <option value="custom">Custom Charge</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Base Guest Limit
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={charge.thresholdGuests ?? 2}
                          disabled={charge.condition !== "extra-guest"}
                          onChange={(e) => {
                            const thresholdGuests =
                              Number(e.target.value) || 2;
                            setConfig((prev) => ({
                              ...prev,
                              specialCharges: prev.specialCharges.map((c, i) =>
                                i === idx ? { ...c, thresholdGuests } : c
                              ),
                            }));
                          }}
                          className="field-control disabled:opacity-50"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Billing Type
                        </label>
                        <select
                          value={charge.chargeType}
                          onChange={(e) => {
                            const chargeType = e.target.value as
                              | "per-night"
                              | "flat";
                            setConfig((prev) => ({
                              ...prev,
                              specialCharges: prev.specialCharges.map((c, i) =>
                                i === idx ? { ...c, chargeType } : c
                              ),
                            }));
                          }}
                          className="field-control"
                        >
                          <option value="per-night">Per Night</option>
                          <option value="flat">Flat per Stay</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Amount (₹)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={charge.amount}
                          onChange={(e) => {
                            const amount = Number(e.target.value) || 0;
                            setConfig((prev) => ({
                              ...prev,
                              specialCharges: prev.specialCharges.map((c, i) =>
                                i === idx ? { ...c, amount } : c
                              ),
                            }));
                          }}
                          className="field-control"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : null}

        {/* TAB 4: GALLERY */}
        {activeTab === "gallery" ? (
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {config.media.map((item, idx) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl bg-white shadow-xs ring-1 ring-[#153C50]/10"
              >
                <div className="relative aspect-[4/3] bg-[#EFE9DA]">
                  <Image
                    src={item.src}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-3 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#8A6A1F] uppercase">
                      {item.category}
                    </span>
                    <label className="flex items-center gap-1.5 text-xs font-semibold">
                      <input
                        type="checkbox"
                        checked={item.visible}
                        onChange={(e) => {
                          const visible = e.target.checked;
                          setConfig((prev) => ({
                            ...prev,
                            media: prev.media.map((m, i) =>
                              i === idx ? { ...m, visible } : m
                            ),
                          }));
                        }}
                        className="h-4 w-4 accent-[#153C50]"
                      />
                      <span>Visible</span>
                    </label>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      Title
                    </label>
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const title = e.target.value;
                        setConfig((prev) => ({
                          ...prev,
                          media: prev.media.map((m, i) =>
                            i === idx ? { ...m, title } : m
                          ),
                        }));
                      }}
                      className="field-control"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      Caption
                    </label>
                    <textarea
                      rows={2}
                      value={item.caption}
                      onChange={(e) => {
                        const caption = e.target.value;
                        setConfig((prev) => ({
                          ...prev,
                          media: prev.media.map((m, i) =>
                            i === idx ? { ...m, caption } : m
                          ),
                        }));
                      }}
                      className="field-control min-h-18"
                    />
                  </div>
                </div>
              </div>
            ))}
          </section>
        ) : null}

        {/* TAB 5: CONTACT & LINKS */}
        {activeTab === "contact" ? (
          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-[#153C50]/10 sm:p-6">
            <h2 className="font-serif text-2xl font-semibold text-[#153C50]">
              Contact Details, WhatsApp &amp; External Links
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Primary Phone
                </label>
                <input
                  type="text"
                  value={config.business.primaryPhone}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      business: {
                        ...prev.business,
                        primaryPhone: e.target.value,
                      },
                    }))
                  }
                  className="field-control"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Alternate Phone
                </label>
                <input
                  type="text"
                  value={config.business.alternatePhone}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      business: {
                        ...prev.business,
                        alternatePhone: e.target.value,
                      },
                    }))
                  }
                  className="field-control"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">
                  WhatsApp Number (country code + digits, e.g. 919544443928)
                </label>
                <input
                  type="text"
                  value={config.business.whatsappNumber}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      business: {
                        ...prev.business,
                        whatsappNumber: e.target.value,
                      },
                    }))
                  }
                  className="field-control"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Email Address
                </label>
                <input
                  type="email"
                  value={config.business.email}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      business: { ...prev.business, email: e.target.value },
                    }))
                  }
                  className="field-control"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">
                  Location Label
                </label>
                <input
                  type="text"
                  value={config.business.locationLabel}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      business: {
                        ...prev.business,
                        locationLabel: e.target.value,
                      },
                    }))
                  }
                  className="field-control"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">
                  Google Maps Directions URL
                </label>
                <input
                  type="url"
                  value={config.business.googleMapsUrl}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      business: {
                        ...prev.business,
                        googleMapsUrl: e.target.value,
                      },
                    }))
                  }
                  className="field-control"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">
                  Pricing Disclaimer Text
                </label>
                <textarea
                  rows={2}
                  value={config.disclaimers.pricingDisclaimer}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      disclaimers: {
                        ...prev.disclaimers,
                        pricingDisclaimer: e.target.value,
                      },
                    }))
                  }
                  className="field-control min-h-20"
                />
              </div>
            </div>
          </section>
        ) : null}
      </main>
    </div>
  );
}
