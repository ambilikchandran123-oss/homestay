import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import type { HomestayConfig, RoomCategoryId } from "@/types/homestay";
import { buildDirectWhatsAppUrl, formatINR, getEnabledRooms } from "@/lib/pricing";

interface SiteFooterProps {
  config: HomestayConfig;
  onBookRoom: (roomCategoryId?: RoomCategoryId) => void;
}

export function SiteFooter({ config, onBookRoom }: SiteFooterProps) {
  const rooms = getEnabledRooms(config);
  const whatsappUrl = buildDirectWhatsAppUrl(config);
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-[#153C50] pb-24 pt-14 text-[#F7F4EC] md:pb-12">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#153C50] via-[#C9A24A] to-[#153C50]"
      />

      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <a href="#top" aria-label="Aveairah Homestay home">
            <Image
              src="/images/aveairah-logo-footer.png"
              alt="Aveairah Homestay"
              width={715}
              height={205}
              loading="lazy"
              className="h-14 w-auto"
            />
          </a>
          <p className="mt-4 text-sm leading-relaxed text-[#F7F4EC]/80">
            A peaceful, comfortable, and homely retreat surrounded by greenery
            in Kerala, India.
          </p>
        </div>

        {/* Navigation */}
        <nav aria-label="Footer navigation">
          <h3 className="font-serif text-lg font-semibold text-[#C9A24A]">
            Explore
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a href="#top" className="hover:text-[#C9A24A]">
                Home
              </a>
            </li>
            <li>
              <a href="#rooms" className="hover:text-[#C9A24A]">
                Rooms &amp; Pricing
              </a>
            </li>
            <li>
              <a href="#gallery" className="hover:text-[#C9A24A]">
                Photo Gallery
              </a>
            </li>
            <li>
              <a href="#about" className="hover:text-[#C9A24A]">
                About Us
              </a>
            </li>
            <li>
              <a href="#contact" className="hover:text-[#C9A24A]">
                Location &amp; Contact
              </a>
            </li>
          </ul>
        </nav>

        {/* Room booking links */}
        <div>
          <h3 className="font-serif text-lg font-semibold text-[#C9A24A]">
            Rooms &amp; Booking
          </h3>
          <ul className="mt-3 space-y-2.5 text-sm">
            {rooms.map((room) => (
              <li key={room.id}>
                <button
                  type="button"
                  onClick={() => onBookRoom(room.id)}
                  className="text-left transition-colors hover:text-[#C9A24A]"
                >
                  {room.name} — From{" "}
                  {formatINR(
                    room.startingPrice,
                    config.business.currencySymbol
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact details */}
        <div>
          <h3 className="font-serif text-lg font-semibold text-[#C9A24A]">
            Contact
          </h3>
          <ul className="mt-3 space-y-2.5 text-sm text-[#F7F4EC]/85">
            <li className="flex items-start gap-2.5">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A24A]"
                aria-hidden="true"
              />
              <span>{config.business.locationLabel}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone
                className="h-4 w-4 shrink-0 text-[#C9A24A]"
                aria-hidden="true"
              />
              <a
                href={`tel:${config.business.primaryPhone.replace(/\s+/g, "")}`}
                className="hover:text-[#C9A24A]"
              >
                {config.business.primaryPhone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone
                className="h-4 w-4 shrink-0 text-[#C9A24A]"
                aria-hidden="true"
              />
              <a
                href={`tel:${config.business.alternatePhone.replace(/\s+/g, "")}`}
                className="hover:text-[#C9A24A]"
              >
                {config.business.alternatePhone} (Alt)
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail
                className="h-4 w-4 shrink-0 text-[#C9A24A]"
                aria-hidden="true"
              />
              <a
                href={`mailto:${config.business.email}`}
                className="break-all hover:text-[#C9A24A]"
              >
                {config.business.email}
              </a>
            </li>
            <li className="flex flex-wrap gap-3 pt-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#C9A24A]" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
              <a
                href={config.business.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                <Navigation className="h-3.5 w-3.5 text-[#C9A24A]" aria-hidden="true" />
                <span>Directions</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-3 border-t border-white/15 px-4 pt-6 text-xs text-[#F7F4EC]/70 sm:flex-row sm:px-6">
        <p>© {year} Aveairah Homestay. All rights reserved.</p>
        <Link
          href="/admin"
          className="text-[#F7F4EC]/70 underline-offset-4 hover:text-[#C9A24A] hover:underline"
        >
          Owner Manage Rates
        </Link>
      </div>
    </footer>
  );
}
