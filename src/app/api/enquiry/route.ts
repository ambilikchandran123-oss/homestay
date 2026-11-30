import { NextRequest, NextResponse } from "next/server";
import { readHomestayConfig } from "@/lib/config-store";
import { buildWhatsAppBookingUrl, calculateNights } from "@/lib/pricing";
import type { RoomCategoryId } from "@/types/homestay";

interface EnquiryBody {
  roomCategoryId?: RoomCategoryId;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  guestName?: string;
  phone?: string;
  email?: string;
  message?: string;
  website?: string; // honeypot
}

export async function POST(request: NextRequest) {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && !["same-origin", "same-site", "none"].includes(fetchSite)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: EnquiryBody;
  try {
    body = (await request.json()) as EnquiryBody;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  // Honeypot anti-spam check
  if (body.website && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true, filtered: true });
  }

  const guestName = (body.guestName ?? "").trim();
  const phone = (body.phone ?? "").trim();
  const checkIn = (body.checkIn ?? "").trim();
  const checkOut = (body.checkOut ?? "").trim();
  const guests = Number(body.guests ?? 2);
  const roomCategoryId: RoomCategoryId =
    body.roomCategoryId === "ac" ? "ac" : "non-ac";

  if (guestName.length < 2 || guestName.length > 100) {
    return NextResponse.json(
      { error: "Please enter a valid guest name." },
      { status: 400 }
    );
  }

  if (phone.replace(/\D/g, "").length < 7 || phone.length > 25) {
    return NextResponse.json(
      { error: "Please enter a valid phone number." },
      { status: 400 }
    );
  }

  if (calculateNights(checkIn, checkOut) < 1) {
    return NextResponse.json(
      { error: "Check-out date must be after check-in date." },
      { status: 400 }
    );
  }

  if (!Number.isFinite(guests) || guests < 1 || guests > 20) {
    return NextResponse.json(
      { error: "Guest count must be between 1 and 20." },
      { status: 400 }
    );
  }

  const config = await readHomestayConfig();
  const whatsappUrl = buildWhatsAppBookingUrl(config, {
    roomCategoryId,
    checkIn,
    checkOut,
    guests,
    guestName,
    phone,
    email: body.email?.trim() || undefined,
    message: body.message?.trim() || undefined,
  });

  return NextResponse.json({
    ok: true,
    whatsappUrl,
  });
}
