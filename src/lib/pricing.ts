import type {
  BookingEnquiryInput,
  HomestayConfig,
  RoomCategory,
  RoomCategoryId,
  SeasonalRateRule,
  SpecialChargeRule,
} from "@/types/homestay";

export function formatINR(amount: number, symbol = "₹"): string {
  return `${symbol}${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(Math.round(amount))}`;
}

export function getEnabledRooms(config: HomestayConfig): RoomCategory[] {
  return config.roomCategories.filter((room) => room.enabled);
}

export function getLowestActiveStartingPrice(config: HomestayConfig): number {
  const enabled = getEnabledRooms(config);
  const pool = enabled.length > 0 ? enabled : config.roomCategories;
  if (pool.length === 0) return 1500;
  return Math.min(...pool.map((r) => r.startingPrice));
}

export function parseIsoDate(dateStr: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d
  ) {
    return null;
  }
  return date;
}

export function formatIsoDateForDisplay(dateStr: string): string {
  const date = parseIsoDate(dateStr);
  if (!date) return dateStr || "Not selected";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function addDaysIso(dateStr: string, days: number): string {
  const date = parseIsoDate(dateStr);
  if (!date) return "";
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function getTodayIsoLocal(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function calculateNights(checkIn: string, checkOut: string): number {
  const start = parseIsoDate(checkIn);
  const end = parseIsoDate(checkOut);
  if (!start || !end) return 0;
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
}

function doesRuleApplyToDate(
  rule: SeasonalRateRule,
  isoDate: string,
  dayOfWeek: number
): boolean {
  if (!rule.enabled) return false;
  if (rule.startDate && isoDate < rule.startDate) return false;
  if (rule.endDate && isoDate > rule.endDate) return false;
  if (rule.daysOfWeek && rule.daysOfWeek.length > 0) {
    return rule.daysOfWeek.includes(dayOfWeek);
  }
  // If date bounds exist, date matched; if no date bounds and no daysOfWeek, rule applies generally.
  return true;
}

export interface StayEstimate {
  room: RoomCategory;
  nights: number;
  baseNightlyRate: number;
  averageNightlyRate: number;
  nightlySubtotal: number;
  chargesTotal: number;
  estimatedStartingTotal: number;
  matchedSeasonalRules: string[];
  appliedSpecialCharges: Array<{ rule: SpecialChargeRule; total: number }>;
  hasOwnerConfiguredAdjustments: boolean;
}

export function calculateStayPricingEstimate(
  config: HomestayConfig,
  params: {
    roomCategoryId: RoomCategoryId;
    checkIn?: string;
    checkOut?: string;
    guests?: number;
  }
): StayEstimate {
  const room =
    config.roomCategories.find((r) => r.id === params.roomCategoryId) ??
    config.roomCategories[0];

  const baseNightlyRate = room.startingPrice;
  const guests = Math.max(1, params.guests ?? 2);
  const nights =
    params.checkIn && params.checkOut
      ? calculateNights(params.checkIn, params.checkOut)
      : 0;

  const matchedRuleSet = new Set<string>();
  let nightlySubtotal = 0;

  if (nights > 0 && params.checkIn) {
    const cursor = parseIsoDate(params.checkIn)!;
    for (let i = 0; i < nights; i++) {
      const iso = cursor.toISOString().slice(0, 10);
      const dayOfWeek = cursor.getUTCDay();
      let nightPrice = baseNightlyRate;

      for (const rule of config.seasonalRates) {
        if (!doesRuleApplyToDate(rule, iso, dayOfWeek)) continue;
        const val = room.id === "ac" ? rule.acAmount : rule.nonAcAmount;
        if (val <= 0) continue;
        matchedRuleSet.add(rule.label);
        if (rule.adjustmentMode === "fixed-rate") {
          nightPrice = val;
        } else {
          nightPrice += val;
        }
      }

      nightlySubtotal += nightPrice;
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
  }

  const appliedSpecialCharges: Array<{ rule: SpecialChargeRule; total: number }> = [];
  let chargesTotal = 0;

  for (const charge of config.specialCharges) {
    if (!charge.enabled || charge.amount <= 0) continue;

    if (charge.condition === "extra-guest") {
      const threshold = charge.thresholdGuests ?? 2;
      if (guests <= threshold) continue;
      const extraGuests = guests - threshold;
      const total =
        charge.chargeType === "per-night"
          ? charge.amount * extraGuests * Math.max(1, nights)
          : charge.amount * extraGuests;
      appliedSpecialCharges.push({ rule: charge, total });
      chargesTotal += total;
    } else {
      const total =
        charge.chargeType === "per-night"
          ? charge.amount * Math.max(1, nights)
          : charge.amount;
      appliedSpecialCharges.push({ rule: charge, total });
      chargesTotal += total;
    }
  }

  const averageNightlyRate =
    nights > 0 ? Math.round(nightlySubtotal / nights) : baseNightlyRate;

  const estimatedStartingTotal =
    nights > 0 ? nightlySubtotal + chargesTotal : baseNightlyRate + chargesTotal;

  return {
    room,
    nights,
    baseNightlyRate,
    averageNightlyRate,
    nightlySubtotal,
    chargesTotal,
    estimatedStartingTotal,
    matchedSeasonalRules: Array.from(matchedRuleSet),
    appliedSpecialCharges,
    hasOwnerConfiguredAdjustments:
      matchedRuleSet.size > 0 || appliedSpecialCharges.length > 0,
  };
}

export function sanitizeWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits || "919544443928";
}

export function buildWhatsAppEnquiryMessage(
  config: HomestayConfig,
  input: BookingEnquiryInput
): string {
  const estimate = calculateStayPricingEstimate(config, {
    roomCategoryId: input.roomCategoryId,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    guests: input.guests,
  });

  const roomTypeLabel = estimate.room.badge; // "AC" or "Non-AC"
  const startingPriceLabel = formatINR(
    estimate.baseNightlyRate,
    config.business.currencySymbol
  );

  const lines: string[] = [
    "Hello Aveariah Homestay! I would like to enquire about a room booking.",
    "",
    `Guest Name: ${input.guestName.trim()}`,
    "",
    `Room Type: ${roomTypeLabel}`,
    "",
    `Starting Price: ${startingPriceLabel}`,
    "",
    `Check-in: ${formatIsoDateForDisplay(input.checkIn)}`,
    "",
    `Check-out: ${formatIsoDateForDisplay(input.checkOut)}`,
    "",
    `Number of Guests: ${input.guests}`,
    "",
    `Phone Number: ${input.phone.trim()}`,
  ];

  if (input.email && input.email.trim()) {
    lines.push("", `Email: ${input.email.trim()}`);
  }

  lines.push(
    "",
    `Additional Requirements: ${
      input.message && input.message.trim() ? input.message.trim() : "None"
    }`
  );

  if (estimate.hasOwnerConfiguredAdjustments && estimate.nights > 0) {
    lines.push(
      "",
      `Configured Rate Estimate (${estimate.nights} night${
        estimate.nights > 1 ? "s" : ""
      }): ${formatINR(
        estimate.estimatedStartingTotal,
        config.business.currencySymbol
      )}`
    );
  }

  lines.push(
    "",
    "Please confirm room availability and the final price for these dates."
  );

  return lines.join("\n");
}

export function buildWhatsAppBookingUrl(
  config: HomestayConfig,
  input: BookingEnquiryInput
): string {
  const digits = sanitizeWhatsAppDigits(config.business.whatsappNumber);
  const message = buildWhatsAppEnquiryMessage(config, input);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildDirectWhatsAppUrl(
  config: HomestayConfig,
  customMessage = "Hello Aveariah Homestay! I would like to enquire about room availability and rates."
): string {
  const digits = sanitizeWhatsAppDigits(config.business.whatsappNumber);
  return `https://wa.me/${digits}?text=${encodeURIComponent(customMessage)}`;
}
