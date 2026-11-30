import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://website.aveairah-homestay.workers.dev";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#153C50",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Aveairah Homestay | Your Peaceful Stay in Kerala",
    template: "%s | Aveairah Homestay",
  },
  description:
    "Experience comfort, peaceful garden surroundings, and warm Kerala hospitality at Aveairah Homestay. Compare AC and Non-AC rooms and enquire directly via WhatsApp.",
  keywords: [
    "Aveairah Homestay",
    "Kerala homestay",
    "AC room homestay Kerala",
    "Non-AC room homestay Kerala",
    "peaceful homestay in Kerala",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: "Aveairah Homestay",
    title: "Aveairah Homestay | Your Peaceful Stay in Kerala",
    description:
      "A peaceful, comfortable, and homely retreat surrounded by greenery in Kerala. Explore Non-AC and AC rooms and enquire directly on WhatsApp.",
    images: [
      {
        url: "/images/homestay-exterior.jpg",
        width: 1024,
        height: 768,
        alt: "Aveairah Homestay surrounded by lush greenery and palm trees in Kerala",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aveairah Homestay | Your Peaceful Stay in Kerala",
    description:
      "Experience comfort, peaceful surroundings, and warm hospitality at Aveairah Homestay in Kerala.",
    images: ["/images/homestay-exterior.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable}`}
    >
      <body className="min-h-dvh bg-[#F7F4EC] text-[#123E50] antialiased selection:bg-[#C9A24A]/30 selection:text-[#123E50]">
        {children}
      </body>
    </html>
  );
}
