# zenostore.id — Frontend Rebranding & UI Spec
**Date:** 2026-04-05
**Sub-project:** 1 of N — Frontend (Homepage + Game Detail + Checkout)
**Status:** Approved

---

## 1. Scope

This sub-project covers the **frontend only**. Backend, database, pricing engine, and supplier API are separate sub-projects to be built sequentially after this one.

**Pages in scope:**
- `app/page.tsx` — Homepage (full rewrite)
- `app/game/[id]/page.tsx` — Game Detail (new)
- `app/checkout/[id]/page.tsx` — Checkout Flow (new)
- `components/Navbar.tsx` — Replace with zenostore.id branding
- `components/ui/` — New design system components

**Out of scope:**
- Real payment gateway integration
- Real game ID validation APIs
- Backend/database
- Auth page changes
- Orders/Profile pages

---

## 2. Approach

**Design System First (Opsi B):** Build a small `components/ui/` design system first, then construct all three pages on top of it. Existing data layer (`lib/games.ts`, `contexts/GameContext.tsx`) is preserved — no breaking changes to data.

---

## 3. Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js (App Router, existing) |
| Styling | Tailwind CSS v3 (existing) |
| Animation | Framer Motion (install if missing) |
| Icons | `@phosphor-icons/react` (install if missing) |
| Font | Geist (Next.js default) |

**Dependency check required before implementation:**
- `framer-motion` — check `package.json`, install if absent
- `@phosphor-icons/react` — check `package.json`, install if absent

---

## 4. Design System

### 4.1 Color Palette (Dark Premium)

```
Background:   zinc-950  (#09090b)   — page background
Surface:      zinc-900  (#18181b)   — card / panel backgrounds
Border:       zinc-800  (#27272a)   — 1px borders throughout
Accent:       blue-500  (#3B82F6)   — CTA, active, highlight
Text Primary: zinc-50   (#FAFAFA)
Text Muted:   zinc-400  (#A1A1AA)
Error:        rose-500  (#F43F5E)
Success:      emerald-500 (#10B981)
```

**Rules:**
- Never use pure black `#000000` — use zinc-950
- No neon glows / outer box-shadows — use inner borders `border-white/10` + inner shadow for glass effect
- No purple / AI-gradient aesthetic
- Max 1 accent color (blue-500)

### 4.2 Typography

```
Font family:  Geist (Next.js default, no install needed)
Headlines:    tracking-tighter, leading-none, text-4xl → text-6xl
Body:         text-base, leading-relaxed, max-w-[65ch]
Numbers/IDs:  font-mono (prices, order IDs, game IDs)
```

### 4.3 Motion Settings

```
DESIGN_VARIANCE:  8  (asymmetric layouts, offset grids)
MOTION_INTENSITY: 6  (fluid CSS + Framer Motion, no scroll-jacking)
VISUAL_DENSITY:   4  (daily app mode — normal spacing)
```

**Animation rules:**
- All interactive elements: spring physics `{ type: "spring", stiffness: 100, damping: 20 }`
- No `linear` easing anywhere
- Animate only `transform` and `opacity` — never `top/left/width/height`
- Full-height sections: `min-h-[100dvh]` not `h-screen`
- Perpetual animations must be isolated in their own `"use client"` leaf components

### 4.4 Design System Components (`components/ui/`)

#### `Button.tsx`
- Variants: `primary` (blue-500 bg), `ghost` (transparent + border), `outline`
- States: default, hover (`-translate-y-[1px]`), active (`scale-[0.98]`), loading (skeleton shimmer), disabled
- Magnetic pull effect: Framer Motion `useMotionValue` + `useTransform` — NOT useState

#### `Input.tsx`
- Label always above input (`gap-2` stack)
- Helper text slot (optional)
- Error text below with inline rose-500 border + shake animation on error
- Focus: blue-500 ring, `ring-2 ring-blue-500/50`

#### `Badge.tsx`
- Game category labels (MOBA, Battle Royale, RPG, etc.)
- Small pill: `rounded-full px-2 py-0.5 text-xs`
- Color variants mapped to category

#### `GameCard.tsx`
- **Spotlight border effect:** CSS custom property `--mouse-x --mouse-y` on `mousemove`, radial gradient border tracks cursor
- **3D parallax tilt:** CSS `perspective` + `rotateX/rotateY` on hover (no JS library needed)
- Skeleton loading state: shimmer animation matching card size
- Image: Next.js `<Image>` with `object-cover`

---

## 5. Navbar (`components/Navbar.tsx` — full replace)

**Desktop layout:**
- Left: `public/logo zeno.jpeg` + wordmark "zenostore.id"
- Center: nav links (Top Up Games, Pulsa & Dana, Voucher)
- Right: Login button (ghost variant) + Register (primary variant)

**Mobile:**
- Logo left, hamburger right
- Slide-down menu with backdrop blur

**Styling:**
- `bg-zinc-950/80 backdrop-blur-md` sticky top
- `border-b border-zinc-800`
- Logo: `h-8 w-auto` next to text

---

## 6. Homepage (`app/page.tsx` — full rewrite)

### Hero Section
- **Layout:** Asymmetric split — left 55% content, right 45% banner carousel
- Left: headline "Top Up Instan, Harga Terbaik" + subtext + CTA button "Mulai Top Up"
- Right: existing banner carousel (Roblox promo etc.) with spring auto-slide
- Background: mesh gradient — zinc-950 base + blue-950 animated blob (fixed pseudo-element, pointer-events-none)

### Kinetic Marquee Strip
- Thin strip below hero: `bg-blue-500/10 border-y border-blue-500/20`
- Infinite scroll text: game names separated by `·`
- Reverses direction on hover

### Category Tabs
- Existing categories: "Top Up Games", "Pulsa & Dana", "Voucher"
- Underline indicator with `layoutId` Framer Motion for smooth slide

### Game Grid (Bento Asymmetric)
- **NOT** 3 equal columns (banned by design-taste)
- Row 1: `grid-cols-[2fr_1fr_1fr]` — 1 large featured card + 2 smaller
- Row 2: `grid-cols-3` with medium cards
- All cards: GameCard component with spotlight border
- Stagger reveal: `staggerChildren: 0.07s` on mount

### "Tampilkan Lainnya" Button
- Height spring expand (Framer Motion `layout` prop)
- Shows remaining games from `games.ts`

---

## 7. Game Detail (`app/game/[id]/page.tsx` — new)

### Header
- Full-width background: `detailImage` with `blur-xl opacity-30` as bg layer + dark overlay
- Foreground: game thumbnail, name, publisher, category badge
- Breadcrumb: Home → Game Name

### User ID Validation Panel
- **Inputs:**
  - "Game ID" text input (required)
  - "Server ID" text input (conditional — shown only if game requires it, controlled by a `requiresServerId` flag in game data)
- **"Cek Username" button:**
  - Loading: button skeleton shimmer for 800ms mock delay
  - Success: green checkmark + username displayed below input (`text-emerald-400 font-mono`)
  - Error: red inline message below input + input border turns rose-500 + shake animation
- **Validator architecture** (`lib/validators/gameId.ts`):
  ```ts
  interface ValidationResult {
    valid: boolean;
    username?: string;
    error?: string;
  }
  async function validateGameId(
    gameId: string,
    serverId: string | null,
    gameSlug: string
  ): Promise<ValidationResult>
  ```
  - Phase 1 (now): format validation + 800ms mock delay + mock username
  - Phase 2 (future): replace internals with real API call — interface unchanged

### Package Selection Grid
- Grid of top-up packages from existing `gameItems.ts` data
- Each package: nominal (e.g. "86 Diamonds"), price in `font-mono`, stock badge
- Selected package: blue-500 border ring + scale-up animation
- Unselected: zinc-800 border

### Purchase CTA
- Summary bar: selected package + price (sticky bottom on mobile)
- "Beli Sekarang" → navigate to `/checkout/[id]?package=xxx&username=yyy`

---

## 8. Checkout Flow (`app/checkout/[id]/page.tsx` — new)

### Step Indicator
- 3 steps: Konfirmasi → Pembayaran → Status
- Active step: blue-500 dot + label
- `layoutId` Framer Motion for smooth indicator movement between steps

### Step 1 — Konfirmasi
- Order summary card: game thumbnail, game name, username, nominal, price
- "Lanjutkan" button → Step 2

### Step 2 — Pembayaran
- Payment method grid: QRIS, Transfer Bank, Dana, GoPay, OVO
- Selected method: blue-500 ring + checkmark
- Each method: icon + name + "Pilih" radio-style
- "Bayar Sekarang" button → Step 3

### Step 3 — Status
- **Order placed state:**
  - Animated checkmark SVG draw (stroke-dashoffset animation)
  - Order ID generated: `ZS-YYYYMMDD-XXXXX` format, `font-mono`
  - "Pesanan kamu sedang diproses" message
  - Estimated time badge
  - "Kembali ke Beranda" button

**Note:** All payment in this sub-project is UI-only / mock. No real transaction processing.

---

## 8.5 Type Extension Required

The `Game` type in `lib/games.ts` (and its associated type definition) needs one new optional field:

```ts
interface Game {
  // ...existing fields...
  requiresServerId?: boolean;  // true for games like Mobile Legends that need server/zone ID
}
```

Games requiring this field: Mobile Legends (`requiresServerId: true`). Default is `false` (undefined = no server ID input shown).

---

## 9. Data Layer (Unchanged)

The following files are **preserved as-is** — new pages consume them via existing contexts:
- `lib/games.ts` — game catalog
- `contexts/GameContext.tsx` — game state provider
- `contexts/AuthContext.tsx` — auth state
- `contexts/LanguageContext.tsx` — language

**New addition only:**
- `lib/validators/gameId.ts` — hybrid mock validator (see Section 7)

---

## 10. Error, Loading & Empty States

Every page must implement all three states:

| State | Implementation |
|-------|---------------|
| Loading | Skeleton shimmer matching the layout shape (not spinner) |
| Empty | Illustrated empty state with action CTA |
| Error | Inline error with clear message and retry option |

---

## 11. Responsiveness

- All layouts collapse to single-column at `< 768px`
- Asymmetric grid (`grid-cols-[2fr_1fr_1fr]`) → `grid-cols-1` on mobile
- Touch targets minimum `44px` height on mobile
- Sticky bottom CTA bar on Game Detail mobile view

---

## 12. Accessibility

- All interactive elements keyboard navigable
- Focus rings visible (blue-500/50)
- Image alt text on all `<Image>` components
- Form labels programmatically associated with inputs (`htmlFor`)

---

## 13. What This Sub-Project Does NOT Include

- Real payment processing
- Real game API validation (only mock with ready-to-swap interface)
- Backend/database
- Pricing engine (Oura/Ikisei scraping)
- Supplier API
- Admin panel
- Live chat
- Transaction history (Orders page upgrade)

These are scoped to future sub-projects.
