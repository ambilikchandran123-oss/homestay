import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GEO_META, getCanonicalSiteUrl, MAIN_PAGE_SEO } from "@/lib/seo-pages";
import "./globals.css";

const cormorant = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2",
      weight: "300 700",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-italic.woff2",
      weight: "300 700",
      style: "italic",
    },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2",
      weight: "200 800",
      style: "normal",
    },
  ],
  variable: "--font-jakarta",
  display: "swap",
});

const siteUrl = getCanonicalSiteUrl();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#153C50",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: MAIN_PAGE_SEO.title,
    template: MAIN_PAGE_SEO.template,
  },
  description: MAIN_PAGE_SEO.description,
  keywords: MAIN_PAGE_SEO.keywords,
  alternates: {
    canonical: `${siteUrl}/`,
    types: {
      "text/plain": [{ url: "/llms.txt", title: "Aveariah Homestay AI Summary" }],
    },
  },
  other: GEO_META,
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: "Aveariah Homestay",
    title: MAIN_PAGE_SEO.title,
    description: MAIN_PAGE_SEO.ogDescription,
    images: [
      {
        url: "/images/homestay-exterior.jpg",
        width: 1024,
        height: 768,
        alt: "Aveariah Homestay surrounded by lush greenery and palm trees in Varkala, Kerala",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: MAIN_PAGE_SEO.title,
    description: MAIN_PAGE_SEO.ogDescription,
    images: ["/images/homestay-exterior.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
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
