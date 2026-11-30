"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Copy,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Users,
  X,
} from "lucide-react";
import type { HomestayConfig, RoomCategoryId } from "@/types/homestay";
import {
  addDaysIso,
  buildWhatsAppBookingUrl,
  buildWhatsAppEnquiryMessage,
  calculateNights,
  calculateStayPricingEstimate,
  formatINR,
  getEnabledRooms,
  getTodayIsoLocal,
} from "@/lib/pricing";
import { attachClosedByFallback, closeTopLayerDialog } from "@/lib/dialog-utils";
import { useAccessibleFormValidation } from "@/hooks/useFormValidation";

interface BookingModalProps {
  config: HomestayConfig;
  isOpen: boolean;
  roomCategoryId: RoomCategoryId;
  onChangeRoomCategory: (roomCategoryId: RoomCategoryId) => void;
  onClose: () => void;
}

export function BookingModal({
  config,
  isOpen,
  roomCategoryId,
  onChangeRoomCategory,
  onClose,
}: BookingModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useAccessibleFormValidation();
  const rooms = getEnabledRooms(config);
  const today = getTodayIsoLocal();

  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState(addDaysIso(today, 1));
  const [guests, setGuests] = useState(2);
  const [guestName, setGuestName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [dateError, setDateError] = useState("");
  const [whatsappResult, setWhatsappResult] = useState<{
    url: string;
    messageText: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleClose = useCallback(() => {
    void closeTopLayerDialog(dialogRef.current, () => {
      if (dialogRef.current) dialogRef.current.returnValue = "";
      setWhatsappResult(null);
      setCopied(false);
      onClose();
    });
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      void closeTopLayerDialog(dialog);
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const cleanupFallback = attachClosedByFallback(dialog, handleClose);

    const onCancel = (e: Event) => {
      e.preventDefault();
      handleClose();
    };

    dialog.addEventListener("cancel", onCancel);
    return () => {
      cleanupFallback();
      dialog.removeEventListener("cancel", onCancel);
    };
  }, [handleClose]);

  const minCheckOut = checkIn ? addDaysIso(checkIn, 1) : addDaysIso(today, 1);

  const handleCheckInChange = (val: string) => {
    setCheckIn(val);
    setDateError("");
    if (val && (!checkOut || checkOut <= val)) {
      setCheckOut(addDaysIso(val, 1));
    }
  };

  const handleCheckOutChange = (val: string) => {
    setCheckOut(val);
    if (checkIn && val && val <= checkIn) {
      setDateError("Check-out date must be after the check-in date.");
    } else {
      setDateError("");
    }
  };

  const estimate = calculateStayPricingEstimate(config, {
    roomCategoryId,
    checkIn,
    checkOut,
    guests,
  });

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (honeypot.trim().length > 0) return;

    const form = e.currentTarget;
    if (calculateNights(checkIn, checkOut) < 1) {
      setDateError("Check-out date must be after the check-in date.");
      const checkOutEl = form.querySelector<HTMLInputElement>("#booking-checkout");
      checkOutEl?.focus();
      return;
    }

    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector<HTMLElement>(":invalid");
      firstInvalid?.focus();
      return;
    }

    const enquiryInput = {
      roomCategoryId,
      checkIn,
      checkOut,
      guests,
      guestName,
      phone,
      email: email.trim() || undefined,
      message: message.trim() || undefined,
    };

    const url = buildWhatsAppBookingUrl(config, enquiryInput);
    const messageText = buildWhatsAppEnquiryMessage(config, enquiryInput);
    setWhatsappResult({ url, messageText });

    window.open(url, "_blank", "noopener,noreferrer");

    void fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...enquiryInput, website: honeypot }),
    }).catch(() => {});
  };

  const handleCopyMessage = async () => {
    if (!whatsappResult) return;
    try {
      await navigator.clipboard.writeText(whatsappResult.messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id="booking-dialog"
      aria-labelledby="booking-modal-title"
      {...({ closedby: "any" } as Record<string, string>)}
      className="aveairah-modal"
    >
      <div className="max-h-[92dvh] overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#153C50]/10 pb-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-[#8A6A1F] uppercase">
              Direct WhatsApp Enquiry
            </p>
            <h1
              id="booking-modal-title"
              className="mt-1 font-serif text-2xl font-semibold text-[#153C50] sm:text-3xl"
            >
              Book Your Stay
            </h1>
            <p className="mt-1 text-xs text-[#123E50]/75 sm:text-sm">
              Select your room and dates to check availability directly with the
              homestay.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close booking modal"
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-[#153C50]/15 bg-[#F7F4EC] text-[#153C50] transition-colors hover:bg-[#EFE9DA]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {whatsappResult ? (
          <div className="mt-5 space-y-5">
            <div className="rounded-2xl border border-[#2F5D46]/30 bg-[#EAF1EC] p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-6 w-6 shrink-0 text-[#2F5D46]"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#153C50]">
                    Enquiry Ready for WhatsApp
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#123E50]/85">
                    Your booking enquiry is not a confirmed reservation yet.
                    Send the WhatsApp message below so Aveairah Homestay can
                    confirm room availability and final charges for your dates.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#153C50]/12 bg-[#F7F4EC] p-4">
              <p className="text-xs font-semibold tracking-wider text-[#8A6A1F] uppercase">
                Message Preview
              </p>
              <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#123E50] sm:text-sm">
                {whatsappResult.messageText}
              </pre>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <a
                href={whatsappResult.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-bold text-[#0D2936] shadow-sm transition-colors hover:bg-[#20bd5a]"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                <span>Open WhatsApp Chat</span>
              </a>

              <button
                type="button"
                onClick={handleCopyMessage}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#153C50]/20 bg-white px-5 py-3 text-sm font-semibold text-[#153C50] transition-colors hover:bg-[#F7F4EC]"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>{copied ? "Copied!" : "Copy Message"}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setWhatsappResult(null)}
              className="w-full py-2 text-center text-xs font-semibold text-[#153C50] underline underline-offset-4"
            >
              Edit Enquiry Details
            </button>
          </div>
        ) : (
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            noValidate
            aria-labelledby="booking-modal-title"
            className="mt-5 space-y-5"
          >
            {/* Anti-spam honeypot */}
            <div className="visually-hidden" aria-hidden="true">
              <label htmlFor="booking-website">Leave blank</label>
              <input
                id="booking-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            {/* Step 1 — Select Room */}
            <fieldset className="space-y-2.5">
              <legend className="text-xs font-bold tracking-wider text-[#8A6A1F] uppercase">
                Step 1 — Select Room
              </legend>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {rooms.map((room) => {
                  const selected = roomCategoryId === room.id;
                  return (
                    <label
                      key={room.id}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-3.5 transition-all ${
                        selected
                          ? "border-[#153C50] bg-[#F7F4EC]"
                          : "border-[#153C50]/12 bg-white hover:border-[#C9A24A]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <input
                          type="radio"
                          name="roomCategoryId"
                          value={room.id}
                          checked={selected}
                          onChange={() => onChangeRoomCategory(room.id)}
                          autoFocus={selected}
                          className="h-4 w-4 accent-[#153C50]"
                        />
                        <span>
                          <span className="block text-sm font-bold text-[#153C50]">
                            {room.name}
                          </span>
                          <span className="block text-xs text-[#123E50]/75">
                            Starting price
                          </span>
                        </span>
                      </span>

                      <span className="text-right">
                        <span className="block text-base font-bold text-[#153C50]">
                          {formatINR(
                            room.startingPrice,
                            config.business.currencySymbol
                          )}
                        </span>
                        <span className="block text-[11px] text-[#123E50]/70">
                          / night
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Step 2 & 3 — Check-in & Check-out */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="booking-checkin"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#8A6A1F] uppercase"
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Step 2 — Check-in *</span>
                </label>
                <input
                  id="booking-checkin"
                  name="checkIn"
                  type="date"
                  required
                  min={today}
                  value={checkIn}
                  onChange={(e) => handleCheckInChange(e.target.value)}
                  data-error="booking-checkin-error"
                  className="field-control"
                />
                <div id="booking-checkin-error" className="field-error">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Please select a check-in date.</span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-checkout"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#8A6A1F] uppercase"
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Step 3 — Check-out *</span>
                </label>
                <input
                  id="booking-checkout"
                  name="checkOut"
                  type="date"
                  required
                  min={minCheckOut}
                  value={checkOut}
                  onChange={(e) => handleCheckOutChange(e.target.value)}
                  data-error="booking-checkout-error"
                  className="field-control"
                />
                <div id="booking-checkout-error" className="field-error">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Check-out date must be after check-in.</span>
                </div>
                {dateError ? (
                  <p
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B42318]"
                  >
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{dateError}</span>
                  </p>
                ) : null}
              </div>
            </div>

            {/* Step 4 — Guests */}
            <div>
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#8A6A1F] uppercase">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Step 4 — Number of Guests</span>
              </span>
              <div className="flex items-center justify-between rounded-2xl border border-[#153C50]/20 bg-[#FCFAF5] px-4 py-2.5">
                <span className="text-sm font-medium text-[#153C50]">
                  {guests} {guests === 1 ? "Guest" : "Guests"}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setGuests((g) => Math.max(1, g - 1))}
                    disabled={guests <= 1}
                    aria-label="Decrease guest count"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#153C50]/20 bg-white text-[#153C50] disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setGuests((g) => Math.min(12, g + 1))}
                    disabled={guests >= 12}
                    aria-label="Increase guest count"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#153C50]/20 bg-white text-[#153C50] disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Step 5 — Contact Information */}
            <div className="space-y-4 border-t border-[#153C50]/10 pt-4">
              <p className="text-xs font-bold tracking-wider text-[#8A6A1F] uppercase">
                Step 5 — Contact Information
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="booking-name"
                    className="mb-1.5 block text-sm font-semibold text-[#153C50]"
                  >
                    Guest Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="booking-name"
                    name="guestName"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                    enterKeyHint="next"
                    placeholder="Full name"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    data-error="booking-name-error"
                    className="field-control"
                  />
                  <div id="booking-name-error" className="field-error">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Please enter your name.</span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-phone"
                    className="mb-1.5 block text-sm font-semibold text-[#153C50]"
                  >
                    Phone Number <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="booking-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    required
                    minLength={7}
                    maxLength={25}
                    autoComplete="tel"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    enterKeyHint="next"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    data-error="booking-phone-error"
                    className="field-control"
                  />
                  <div id="booking-phone-error" className="field-error">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Please enter a valid phone number.</span>
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-email"
                  className="mb-1.5 block text-sm font-semibold text-[#153C50]"
                >
                  Email{" "}
                  <span className="font-normal text-[#123E50]/65">
                    (Optional)
                  </span>
                </label>
                <input
                  id="booking-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-error="booking-email-error"
                  className="field-control"
                />
                <div id="booking-email-error" className="field-error">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Please enter a valid email address or leave blank.</span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-message"
                  className="mb-1.5 block text-sm font-semibold text-[#153C50]"
                >
                  Additional message / special requirements{" "}
                  <span className="font-normal text-[#123E50]/65">
                    (Optional)
                  </span>
                </label>
                <textarea
                  id="booking-message"
                  name="message"
                  rows={2}
                  maxLength={600}
                  enterKeyHint="done"
                  placeholder="Check-in timing, extra guests, or other questions..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="field-control min-h-20 resize-y"
                />
              </div>
            </div>

            {/* Live Pricing Summary */}
            <div className="rounded-2xl border border-[#C9A24A]/40 bg-[#F7F4EC] p-4 text-xs sm:text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#153C50]">
                  {estimate.room.name} ·{" "}
                  {estimate.nights > 0
                    ? `${estimate.nights} night${estimate.nights > 1 ? "s" : ""}`
                    : "Select valid dates"}
                </span>
                <span className="font-bold text-[#153C50]">
                  Starting{" "}
                  {formatINR(
                    estimate.baseNightlyRate,
                    config.business.currencySymbol
                  )}{" "}
                  / night
                </span>
              </div>

              {estimate.hasOwnerConfiguredAdjustments && estimate.nights > 0 ? (
                <div className="mt-2 space-y-1 border-t border-[#153C50]/10 pt-2 text-xs text-[#123E50]/85">
                  {estimate.matchedSeasonalRules.length > 0 ? (
                    <p>
                      Configured date rates:{" "}
                      {estimate.matchedSeasonalRules.join(", ")}
                    </p>
                  ) : null}
                  {estimate.appliedSpecialCharges.map(({ rule, total }) => (
                    <p key={rule.id}>
                      {rule.label}: +
                      {formatINR(total, config.business.currencySymbol)}
                    </p>
                  ))}
                  <p className="font-semibold text-[#153C50]">
                    Estimated starting total:{" "}
                    {formatINR(
                      estimate.estimatedStartingTotal,
                      config.business.currencySymbol
                    )}
                  </p>
                </div>
              ) : null}

              <p className="mt-2 text-xs leading-relaxed text-[#123E50]/75">
                {config.disclaimers.confirmationNote}
              </p>
            </div>

            {/* Step 6 — Submit */}
            <div className="space-y-2.5">
              <button
                type="submit"
                className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-[#153C50] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#123E50] active:scale-[0.98]"
              >
                <MessageCircle className="h-5 w-5 text-[#C9A24A]" aria-hidden="true" />
                <span>Check Availability on WhatsApp</span>
              </button>

              <a
                href={`tel:${config.business.primaryPhone.replace(/\s+/g, "")}`}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#153C50]/20 bg-[#F7F4EC] px-5 py-2.5 text-xs font-semibold text-[#153C50] transition-colors hover:border-[#C9A24A] sm:text-sm"
              >
                <Phone className="h-4 w-4 text-[#8A6A1F]" aria-hidden="true" />
                <span>Prefer to talk? Call {config.business.primaryPhone}</span>
              </a>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
