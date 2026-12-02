# AVEAIRAh HOMESTAY Website

Mobile-first Next.js website for **Aveairah Homestay** (Kerala, India) featuring AC & Non-AC room comparison, real property & garden photo galleries, a 6-step WhatsApp booking enquiry flow, and **serverless owner price management** via GitHub.

## Tech Stack

- **Next.js** (App Router, TypeScript, Static Export compatible)
- **Tailwind CSS v4**
- **Framer Motion**
- **Lucide Icons**
- **Self-hosted variable fonts** (`Cormorant Garamond`, `Plus Jakarta Sans`)

## Changing Room Prices Without a Server

All room prices, room/outhouse capacity, seasonal/holiday/special-date rate rules, special charges, gallery captions, and contact/WhatsApp settings are stored in `data/homestay-config.json` and synced live from GitHub Raw (`NEXT_PUBLIC_REMOTE_CONFIG_URL`).

1. Open `/admin` on your phone or desktop.
2. Sign in with a **GitHub Fine-Grained Personal Access Token** (`Settings → Developer settings → Personal access tokens`) scoped only to `ambilikchandran123-oss/homestay` with **Contents: Read and write** permission (stored only in your browser).
3. Update Non-AC/AC prices, seasonal rates, special charges, or room counts and click **Publish to GitHub**.
4. Visitors automatically fetch the latest `data/homestay-config.json` from GitHub Raw—and if connected to Cloudflare Pages/Workers or Vercel, the static bundle also rebuilds automatically.
5. Alternatively, use **Edit & Download JSON Without Token** in `/admin` to export `homestay-config.json` and upload/paste it on GitHub directly.

## Local Development & Static Deployment

```bash
npm install
npm run dev
```

Build a 100% static site (`./out` directory for Cloudflare Workers Static Assets, Cloudflare Pages, GitHub Pages, or Netlify):

```bash
npm run build:static
```

## Verification Commands

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run build:static
```
