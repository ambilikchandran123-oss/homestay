import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { readHomestayConfig, writeHomestayConfig } from "@/lib/config-store";
import type { HomestayConfig } from "@/types/homestay";

function isSafeHttpsUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export async function GET() {
  const config = await readHomestayConfig();
  return NextResponse.json(config, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function PUT(request: NextRequest) {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && !["same-origin", "same-site", "none"].includes(fetchSite)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let incoming: HomestayConfig;
  try {
    incoming = (await request.json()) as HomestayConfig;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (
    !incoming?.business ||
    !incoming?.propertyInventory ||
    !Number.isFinite(incoming.propertyInventory.totalRooms) ||
    !Number.isFinite(incoming.propertyInventory.outhouses) ||
    !Array.isArray(incoming.roomCategories) ||
    incoming.roomCategories.length < 1
  ) {
    return NextResponse.json(
      {
        error:
          "Configuration must include business details, property inventory, and room categories.",
      },
      { status: 400 }
    );
  }

  for (const room of incoming.roomCategories) {
    if (
      !Number.isFinite(room.startingPrice) ||
      room.startingPrice < 100 ||
      room.startingPrice > 100000
    ) {
      return NextResponse.json(
        { error: `Invalid starting price for ${room.name}.` },
        { status: 400 }
      );
    }
  }

  if (
    !isSafeHttpsUrl(incoming.business.googleMapsUrl) ||
    !isSafeHttpsUrl(incoming.business.googleMapsEmbedUrl)
  ) {
    return NextResponse.json(
      { error: "External map URLs must use valid HTTP/HTTPS URLs." },
      { status: 400 }
    );
  }

  const result = await writeHomestayConfig(incoming);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  revalidatePath("/");
  revalidatePath("/admin");

  const updated = await readHomestayConfig();
  return NextResponse.json({ ok: true, config: updated });
}
