# AVEAIRAh HOMESTAY Website

Mobile-first Next.js website for **Aveairah Homestay** (Kerala, India) featuring AC & Non-AC room comparison, real property & garden photo galleries, a 6-step WhatsApp booking enquiry flow, centralized pricing management, and a protected Owner Admin dashboard.

## Tech Stack

- **Next.js** (App Router, TypeScript)
- **Tailwind CSS v4**
- **Framer Motion** (respects `prefers-reduced-motion`)
- **Lucide Icons**
- **Next.js `<Image>`** (`avif` / `webp` responsive sizing via `sharp`)

## Getting Started

1. Copy `.env.example` to `.env.local` and set your own owner passcode and signing secret:

   ```bash
   cp .env.example .env.local
   ```

2. Install dependencies and run the development server:

   ```bash
   npm install
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Centralized Pricing & Owner Management

- All room prices, seasonal/holiday/special-date rate rules, special charges, gallery captions, and contact/WhatsApp settings live in `data/homestay-config.json`.
- Visit `/admin` to manage prices, availability, seasonal rates, special charges, photos, and contact info from your phone or desktop.
- Note: On read-only serverless hosting without writable filesystem storage, commit changes directly to `data/homestay-config.json` or connect a persistent store (such as Cloudflare KV / D1 / database).

## Verification Commands

```bash
npm run lint
npx tsc --noEmit
npm run build
```
