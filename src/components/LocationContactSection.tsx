"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from "lucide-react";
import type { HomestayConfig, RoomCategoryId } from "@/types/homestay";
import {
  addDaysIso,
  buildDirectWhatsAppUrl,
  buildWhatsAppBookingUrl,
  calculateNights,
  formatINR,
  getEnabledRooms,
  getTodayIsoLocal,
} from "@/lib/pricing";
import { useAccessibleFormValidation } from "@/hooks/useFormValidation";

interface LocationContactSectionProps {
  config: HomestayConfig;
}

export function LocationContactSection({ config }: LocationContactSectionProps) {
  const formRef = useAccessibleFormValidation();
  const rooms = getEnabledRooms(config);
  const today = getTodayIsoLocal();

  const [guestName, setGuestName] = useState("");
  const [phone, setPhone] = useState("");
  const [roomCategoryId, setRoomCategoryId] = useState<RoomCategoryId>(
    rooms[0]?.id || "non-ac"
  );
  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState(addDaysIso(today, 1));
  const [guests, setGuests] = useState(2);
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [dateError, setDateError] = useState("");
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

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

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (honeypot.trim().length > 0) return;

    const form = e.currentTarget;
    if (calculateNights(checkIn, checkOut) < 1) {
      setDateError("Check-out date must be after the check-in date.");
      const checkOutEl = form.querySelector<HTMLInputElement>("#contact-checkout");
      checkOutEl?.focus();
      return;
    }

    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector<HTMLElement>(":invalid");
      firstInvalid?.focus();
      return;
    }

    const whatsappUrl = buildWhatsAppBookingUrl(config, {
      roomCategoryId,
      checkIn,
      checkOut,
      guests,
      guestName,
      phone,
      message,
    });

    setSubmittedUrl(whatsappUrl);
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");

    void fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomCategoryId,
        checkIn,
        checkOut,
        guests,
        guestName,
        phone,
        message,
        website: honeypot,
      }),
    }).catch(() => {});
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="bg-[#F7F4EC] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl space-y-12 px-4 sm:px-6">
        {/* Location & Embedded Google Map */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between rounded-3xl bg-white p-6 shadow-[0_12px_36px_rgba(21,60,80,0.07)] ring-1 ring-[#153C50]/10 sm:p-8 lg:col-span-5">
            <div>
              <div className="mb-3 flex items-center gap-3">
                <span className="h-px w-8 bg-[#C9A24A]" aria-hidden="true" />
                <span className="text-xs font-bold tracking-[0.2em] text-[#8A6A1F] uppercase">
                  Location &amp; Contact
                </span>
              </div>

              <h2
                id="contact-heading"
                className="font-serif text-3xl font-semibold leading-tight text-[#153C50] sm:text-4xl"
              >
                Visit Us in Kerala
              </h2>

              <p className="prose-pretty mt-3 text-sm leading-relaxed text-[#123E50]/80 sm:text-base">
                {config.business.locationDescription} Reach out directly for
                room availability, directions, or any questions about your stay.
              </p>

              <dl className="mt-6 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#8A6A1F]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-semibold text-[#153C50]">
                      {config.business.displayName}
                    </dt>
                    <dd className="text-[#123E50]/80">
                      {config.business.locationLabel}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#8A6A1F]"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <dt className="sr-only">Phone numbers</dt>
                    <dd>
                      <a
                        href={`tel:${config.business.primaryPhone.replace(/\s+/g, "")}`}
                        className="font-semibold text-[#153C50] underline decoration-[#C9A24A]/60 underline-offset-4 hover:text-[#8A6A1F]"
                      >
                        {config.business.primaryPhone}
                      </a>{" "}
                      <span className="text-xs text-[#123E50]/70">
                        (Primary &amp; WhatsApp)
                      </span>
                    </dd>
                    <dd>
                      <a
                        href={`tel:${config.business.alternatePhone.replace(/\s+/g, "")}`}
                        className="font-semibold text-[#153C50] underline decoration-[#C9A24A]/60 underline-offset-4 hover:text-[#8A6A1F]"
                      >
                        {config.business.alternatePhone}
                      </a>{" "}
                      <span className="text-xs text-[#123E50]/70">
                        (Alternate)
                      </span>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#8A6A1F]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="sr-only">Email address</dt>
                    <dd>
                      <a
                        href={`mailto:${config.business.email}`}
                        className="break-all font-semibold text-[#153C50] underline decoration-[#C9A24A]/60 underline-offset-4 hover:text-[#8A6A1F]"
                      >
                        {config.business.email}
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <a
                href={`tel:${config.business.primaryPhone.replace(/\s+/g, "")}`}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#153C50] px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#123E50]"
              >
                <Phone className="h-4 w-4 text-[#C9A24A]" aria-hidden="true" />
                <span>Call Now</span>
              </a>

              <a
                href={buildDirectWhatsAppUrl(config)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#2F5D46]/30 bg-[#EAF1EC] px-5 py-3 text-sm font-semibold text-[#2F5D46] transition-colors hover:bg-[#dce9df]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>

              <a
                href={config.business.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#C9A24A] px-5 py-3 text-sm font-semibold text-[#123E50] shadow-xs transition-colors hover:bg-[#d6b15c] sm:col-span-2"
              >
                <Navigation className="h-4 w-4" aria-hidden="true" />
                <span>Get Directions</span>
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-[#153C50]/12 bg-white shadow-[0_12px_36px_rgba(21,60,80,0.07)] lg:col-span-7">
            <iframe
              src={config.business.googleMapsEmbedUrl}
              width="100%"
              height="100%"
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              title="Aveairah Homestay Google Map Location"
              className="min-h-[320px] w-full border-0 sm:min-h-[420px]"
            />
          </div>
        </div>

        {/* Direct Enquiry Form */}
        <div className="rounded-3xl bg-white p-6 shadow-[0_12px_36px_rgba(21,60,80,0.07)] ring-1 ring-[#153C50]/10 sm:p-8 lg:p-10">
          <div className="mx-auto max-w-3xl">
            <div className="text-center">
              <span className="text-xs font-bold tracking-[0.2em] text-[#8A6A1F] uppercase">
                Quick Enquiry
              </span>
              <h3 className="mt-2 font-serif text-3xl font-semibold text-[#153C50] sm:text-4xl">
                Send a Room Enquiry
              </h3>
              <p className="mt-2 text-sm text-[#123E50]/80 sm:text-base">
                Share your dates and preferences to open a pre-filled WhatsApp
                enquiry directly with Aveairah Homestay.
              </p>
            </div>

            <form
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
              aria-labelledby="contact-heading"
              className="mt-8 space-y-5"
            >
              {/* Anti-spam honeypot field */}
              <div className="visually-hidden" aria-hidden="true">
                <label htmlFor="contact-website">Leave this blank</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-sm font-semibold text-[#153C50]"
                  >
                    Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="guestName"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                    enterKeyHint="next"
                    placeholder="Your full name"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    data-error="contact-name-error"
                    className="field-control"
                  />
                  <div id="contact-name-error" className="field-error">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Please enter your name (at least 2 characters).</span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="mb-1.5 block text-sm font-semibold text-[#153C50]"
                  >
                    Phone <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-phone"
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
                    data-error="contact-phone-error"
                    className="field-control"
                  />
                  <div id="contact-phone-error" className="field-error">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Please enter a valid phone number.</span>
                  </div>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label
                    htmlFor="contact-room"
                    className="mb-1.5 block text-sm font-semibold text-[#153C50]"
                  >
                    Room type
                  </label>
                  <select
                    id="contact-room"
                    name="roomCategoryId"
                    value={roomCategoryId}
                    onChange={(e) =>
                      setRoomCategoryId(e.target.value as RoomCategoryId)
                    }
                    className="field-control"
                  >
                    {rooms.map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.name} ({formatINR(room.startingPrice)}/night)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-checkin"
                    className="mb-1.5 block text-sm font-semibold text-[#153C50]"
                  >
                    Check-in <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-checkin"
                    name="checkIn"
                    type="date"
                    required
                    min={today}
                    value={checkIn}
                    onChange={(e) => handleCheckInChange(e.target.value)}
                    data-error="contact-checkin-error"
                    className="field-control"
                  />
                  <div id="contact-checkin-error" className="field-error">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Please choose a check-in date.</span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-checkout"
                    className="mb-1.5 block text-sm font-semibold text-[#153C50]"
                  >
                    Check-out <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-checkout"
                    name="checkOut"
                    type="date"
                    required
                    min={minCheckOut}
                    value={checkOut}
                    onChange={(e) => handleCheckOutChange(e.target.value)}
                    data-error="contact-checkout-error"
                    className="field-control"
                  />
                  <div id="contact-checkout-error" className="field-error">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Check-out must be after check-in.</span>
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

                <div>
                  <label
                    htmlFor="contact-guests"
                    className="mb-1.5 block text-sm font-semibold text-[#153C50]"
                  >
                    Guests
                  </label>
                  <select
                    id="contact-guests"
                    name="guests"
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="field-control"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((count) => (
                      <option key={count} value={count}>
                        {count} {count === 1 ? "Guest" : "Guests"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-sm font-semibold text-[#153C50]"
                >
                  Message <span className="font-normal text-[#123E50]/65">(Optional)</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={3}
                  maxLength={600}
                  enterKeyHint="done"
                  placeholder="Arrival timing, extra bedding, or special requirements..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="field-control min-h-24 resize-y"
                />
              </div>

              <p className="text-xs text-[#123E50]/75">
                {config.disclaimers.confirmationNote}
              </p>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <button
                    type="submit"
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#153C50] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#123E50] active:scale-[0.98] sm:w-auto"
                  >
                    <MessageCircle className="h-4 w-4 text-[#C9A24A]" aria-hidden="true" />
                    <span>Send Enquiry</span>
                  </button>

                  <a
                    href={`tel:${config.business.primaryPhone.replace(/\s+/g, "")}`}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#153C50]/20 bg-[#F7F4EC] px-6 py-3.5 text-sm font-semibold text-[#153C50] transition-colors hover:border-[#C9A24A] sm:w-auto"
                  >
                    <Phone className="h-4 w-4 text-[#8A6A1F]" aria-hidden="true" />
                    <span>Call {config.business.primaryPhone}</span>
                  </a>
                </div>

                <span className="text-center text-xs text-[#123E50]/75 sm:text-right">
                  Opens WhatsApp with your details · No account required
                </span>
              </div>

              {submittedUrl ? (
                <div
                  role="status"
                  className="rounded-2xl border border-[#2F5D46]/30 bg-[#EAF1EC] p-4 text-sm text-[#123E50]"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#2F5D46]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-[#2F5D46]">
                        WhatsApp enquiry prepared
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#123E50]/85">
                        This is an availability enquiry until confirmed by
                        Aveairah Homestay. If WhatsApp did not open automatically,
                        tap the button below:
                      </p>
                      <a
                        href={submittedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#2F5D46] px-4 py-2 text-xs font-semibold text-white"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Open WhatsApp Chat</span>
                      </a>
                    </div>
                  </div>
                </div>
              ) : null}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
