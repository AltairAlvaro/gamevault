# zenostore.id Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebrand the existing Next.js game top-up site to zenostore.id with a premium dark UI, new design system components, and three fully-built pages (Homepage, Game Detail, Checkout).

**Architecture:** Design System First (Opsi B) — build `components/ui/` primitives first, then construct all three pages on top of them. Existing data layer (`lib/games.ts`, `lib/gameItems.ts`, contexts) is preserved unchanged except for one type extension. New pages use React Server Components where possible, isolating interactive bits into `"use client"` leaf components.

**Tech Stack:** Next.js 16 (App Router), React 19, Tailwind CSS v4, Framer Motion v11, lucide-react (already installed), TypeScript

---

## File Map

| Action | File | Responsibility |
|--------|------|---------------|
| Modify | `package.json` | Add framer-motion dependency |
| Modify | `app/layout.tsx` | Switch Inter → Geist, update site metadata |
| Modify | `app/globals.css` | Dark theme tokens, spotlight card CSS, remove light-mode defaults |
| Modify | `types/index.ts` | Add `requiresServerId?: boolean` to `Game` interface |
| Modify | `lib/games.ts` | Set `requiresServerId: true` on Mobile Legends |
| Create | `lib/validators/gameId.ts` | Pure async validator: format check + mock delay |
| Create | `lib/validators/__tests__/gameId.test.ts` | Node test runner tests for validator |
| Create | `components/ui/Badge.tsx` | Category pill badges |
| Create | `components/ui/Skeleton.tsx` | Shimmer loading placeholder |
| Create | `components/ui/Input.tsx` | Labeled input with error/success states |
| Create | `components/ui/Button.tsx` | Primary / ghost / outline variants + magnetic effect |
| Create | `components/ui/GameCard.tsx` | Spotlight border card + 3D tilt |
| Replace | `components/Navbar.tsx` | zenostore.id branding, search, auth links |
| Replace | `app/page.tsx` | Homepage: asymmetric hero, marquee, bento game grid |
| Create | `app/game/[id]/page.tsx` | Game detail: ID validation panel + package grid |
| Create | `app/checkout/[id]/page.tsx` | 3-step checkout: confirm → payment → status |

---

## Task 1: Install Framer Motion

**Files:**
- Modify: `package.json` (via npm install)

- [ ] **Step 1: Install framer-motion**

```bash
npm install framer-motion
```

Expected output: `added 1 package` (framer-motion v11+)

- [ ] **Step 2: Verify install**

```bash
node -e "require('framer-motion'); console.log('ok')"
```

Expected output: `ok`

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "deps: add framer-motion"
```

---

## Task 2: Update Layout + Global Styles

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`

**Context:** `layout.tsx` currently uses `Inter` font and "Game Vault" metadata. We switch to Geist (which `globals.css` already expects via `--font-geist-sans` CSS vars) and rename the site.

- [ ] **Step 1: Replace `app/layout.tsx`**

```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { GameProvider } from "@/contexts/GameContext";
import { Toaster } from "react-hot-toast";
import { LanguageProvider } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "zenostore.id — Top Up Game Murah & Cepat",
  description: "Top-up game favoritmu dengan mudah, cepat, dan aman di zenostore.id",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <LanguageProvider>
          <AuthProvider>
            <GameProvider>
              <Navbar />
              {children}
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 3000,
                  style: { background: "#18181b", color: "#fafafa", border: "1px solid #27272a" },
                  success: { style: { background: "#059669" } },
                  error: { style: { background: "#e11d48" } },
                }}
              />
            </GameProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Replace `app/globals.css`**

```css
@import "tailwindcss";

:root {
  --background: #09090b;
  --foreground: #fafafa;
  --surface: #18181b;
  --border: #27272a;
  --accent: #3b82f6;
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: var(--font-sans), Arial, Helvetica, sans-serif;
}

/* Spotlight card effect — updated by JS via CSS custom properties */
.spotlight-card {
  position: relative;
  overflow: hidden;
}
.spotlight-card::before {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(
    400px circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
    rgba(59, 130, 246, 0.12),
    transparent 60%
  );
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
  z-index: 1;
}
.spotlight-card:hover::before {
  opacity: 1;
}

/* Scrollbar utilities */
.scrollbar-hide::-webkit-scrollbar { display: none; }
.scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }

/* Line clamp */
.line-clamp-1 {
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
}
.line-clamp-2 {
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
```

- [ ] **Step 3: Verify dev server starts without errors**

```bash
npm run dev
```

Expected: no TypeScript or CSS errors in terminal. Visit `http://localhost:3000` — site loads (existing layout, dark background).

- [ ] **Step 4: Commit**

```bash
git add app/layout.tsx app/globals.css
git commit -m "style: switch to Geist font, dark theme tokens, zenostore.id metadata"
```

---

## Task 3: Extend Game Type + Update Data

**Files:**
- Modify: `types/index.ts` (lines 8-16)
- Modify: `lib/games.ts` (Mobile Legends entry)

- [ ] **Step 1: Add `requiresServerId` to Game interface in `types/index.ts`**

Find the `Game` interface and add one field:

```ts
export interface Game {
  id: string;
  name: string;
  category: string;
  image: string;
  detailImage?: string;
  description: string;
  publisher: string;
  requiresServerId?: boolean; // true for games needing zone/server ID (e.g. Mobile Legends)
}
```

- [ ] **Step 2: Mark Mobile Legends in `lib/games.ts`**

Find the Mobile Legends entry and add the field:

```ts
{
  id: "mobile-legends",
  name: "Mobile Legends",
  category: "MOBA",
  image: "/spongebob.jpeg",
  detailImage: "/mlbb-spongebob-collab-skins-now-revealed-v0-nuuqfa2w7l2g1.webp",
  description: "Game MOBA 5v5 yang populer di Indonesia",
  publisher: "Moonton",
  requiresServerId: true,  // ← add this line
},
```

- [ ] **Step 3: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected output: no errors.

- [ ] **Step 4: Commit**

```bash
git add types/index.ts lib/games.ts
git commit -m "feat: extend Game type with requiresServerId field"
```

---

## Task 4: Build Game ID Validator (TDD)

**Files:**
- Create: `lib/validators/gameId.ts`
- Create: `lib/validators/__tests__/gameId.test.ts`

**Purpose:** Pure async function that validates game ID format, simulates 800ms network delay, returns a mock username. Interface is designed so the internals can be swapped for a real API call later without changing callers.

- [ ] **Step 1: Write the failing test first**

Create `lib/validators/__tests__/gameId.test.ts`:

```ts
// Uses Node.js built-in test runner (Node 18+)
import { test } from "node:test";
import assert from "node:assert/strict";
// Dynamic import so we can test before implementation exists
import type { ValidationResult } from "../gameId";

// We'll import after implementation is written — run this file to test

async function runTests() {
  const { validateGameId } = await import("../gameId.js");

  await test("returns valid=false when gameId is empty", async () => {
    const result: ValidationResult = await validateGameId("", null, "free-fire");
    assert.equal(result.valid, false);
    assert.ok(result.error?.length, "should have error message");
  });

  await test("returns valid=false when gameId is too short (< 5 chars)", async () => {
    const result = await validateGameId("123", null, "free-fire");
    assert.equal(result.valid, false);
    assert.match(result.error ?? "", /minimal/i);
  });

  await test("returns valid=false when gameId contains non-numeric characters", async () => {
    const result = await validateGameId("abc!@#", null, "free-fire");
    assert.equal(result.valid, false);
  });

  await test("returns valid=true with username for a well-formed numeric ID", async () => {
    const result = await validateGameId("123456789", null, "free-fire");
    assert.equal(result.valid, true);
    assert.ok(result.username, "should return a username");
  });

  await test("requiresServerId=true: returns valid=false when serverId is missing", async () => {
    const result = await validateGameId("123456789", null, "mobile-legends");
    assert.equal(result.valid, false);
    assert.match(result.error ?? "", /server/i);
  });

  await test("requiresServerId=true: returns valid=true when both IDs provided", async () => {
    const result = await validateGameId("123456789", "1234", "mobile-legends");
    assert.equal(result.valid, true);
    assert.ok(result.username);
  });

  console.log("✓ All validator tests passed");
}

runTests().catch((err) => {
  console.error("Test failed:", err.message);
  process.exit(1);
});
```

- [ ] **Step 2: Run tests — expect them to fail (file doesn't exist yet)**

```bash
npx tsx lib/validators/__tests__/gameId.test.ts
```

Expected: `Error: Cannot find module '../gameId.js'`

- [ ] **Step 3: Create `lib/validators/gameId.ts`**

```ts
// Games that require a Server/Zone ID in addition to User ID
const GAMES_REQUIRING_SERVER_ID = new Set([
  "mobile-legends",
  "arena-of-valor",
  "honor-of-kings",
]);

// Mock usernames keyed by last digit of game ID for deterministic results
const MOCK_USERNAMES: Record<string, string> = {
  "0": "DragonSlayer",
  "1": "NightRaider",
  "2": "StarForge",
  "3": "IronWolf",
  "4": "SkyBreaker",
  "5": "VoidHunter",
  "6": "CrimsonAce",
  "7": "ThunderKing",
  "8": "SilverArrow",
  "9": "PhantomX",
};

export interface ValidationResult {
  valid: boolean;
  username?: string;
  error?: string;
}

/**
 * Validates a game user ID.
 *
 * Phase 1 (current): format validation + 800ms mock delay + mock username.
 * Phase 2 (future): replace the mock block below with a real API call.
 * The function signature and ValidationResult interface remain unchanged.
 *
 * @param gameId   The user's in-game ID (numeric string)
 * @param serverId The server/zone ID (required for some games, null otherwise)
 * @param gameSlug The game's slug identifier (e.g. "mobile-legends")
 */
export async function validateGameId(
  gameId: string,
  serverId: string | null,
  gameSlug: string
): Promise<ValidationResult> {
  // --- Format validation (synchronous, no delay) ---
  if (!gameId || gameId.trim().length === 0) {
    return { valid: false, error: "Game ID tidak boleh kosong" };
  }

  if (!/^\d+$/.test(gameId.trim())) {
    return { valid: false, error: "Game ID harus berupa angka" };
  }

  if (gameId.trim().length < 5) {
    return { valid: false, error: "Game ID minimal 5 digit" };
  }

  if (gameId.trim().length > 20) {
    return { valid: false, error: "Game ID maksimal 20 digit" };
  }

  if (GAMES_REQUIRING_SERVER_ID.has(gameSlug)) {
    if (!serverId || serverId.trim().length === 0) {
      return { valid: false, error: "Server ID wajib diisi untuk game ini" };
    }
    if (!/^\d+$/.test(serverId.trim())) {
      return { valid: false, error: "Server ID harus berupa angka" };
    }
  }

  // --- Phase 1: Mock API call (replace this block in Phase 2) ---
  await new Promise((resolve) => setTimeout(resolve, 800));

  const lastDigit = gameId.trim().slice(-1);
  const username = MOCK_USERNAMES[lastDigit] ?? "Player" + gameId.slice(-4);

  return { valid: true, username };
  // --- End mock block ---
}
```

- [ ] **Step 4: Run tests — expect all to pass**

```bash
npx tsx lib/validators/__tests__/gameId.test.ts
```

Expected: `✓ All validator tests passed`

- [ ] **Step 5: Commit**

```bash
git add lib/validators/gameId.ts lib/validators/__tests__/gameId.test.ts
git commit -m "feat: add hybrid game ID validator with mock backend"
```

---

## Task 5: Build Badge Component

**Files:**
- Create: `components/ui/Badge.tsx`

- [ ] **Step 1: Create `components/ui/Badge.tsx`**

```tsx
import { type ReactNode } from "react";

const categoryColors: Record<string, string> = {
  MOBA: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  "Battle Royale": "bg-orange-500/15 text-orange-400 border-orange-500/30",
  RPG: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  Strategy: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  Sports: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  Casual: "bg-pink-500/15 text-pink-400 border-pink-500/30",
  default: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30",
};

interface BadgeProps {
  children: ReactNode;
  category?: string;
  className?: string;
}

export function Badge({ children, category, className = "" }: BadgeProps) {
  const colorClass = category
    ? (categoryColors[category] ?? categoryColors.default)
    : categoryColors.default;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${colorClass} ${className}`}
    >
      {children}
    </span>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/ui/Badge.tsx
git commit -m "feat: add Badge UI component"
```

---

## Task 6: Build Skeleton Component

**Files:**
- Create: `components/ui/Skeleton.tsx`

- [ ] **Step 1: Create `components/ui/Skeleton.tsx`**

```tsx
interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse rounded-md bg-zinc-800 ${className}`}
      aria-hidden="true"
    />
  );
}

export function GameCardSkeleton() {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden">
      <Skeleton className="h-48 w-full rounded-none" />
      <div className="p-3 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  );
}

export function PackageCardSkeleton() {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4 space-y-2">
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-6 w-1/2" />
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/ui/Skeleton.tsx
git commit -m "feat: add Skeleton loading component"
```

---

## Task 7: Build Input Component

**Files:**
- Create: `components/ui/Input.tsx`

- [ ] **Step 1: Create `components/ui/Input.tsx`**

```tsx
"use client";

import { forwardRef, type InputHTMLAttributes, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  success?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, helperText, error, success, id, type, className = "", ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === "password";
    const inputType = isPassword ? (showPassword ? "text" : "password") : type;

    const borderClass = error
      ? "border-rose-500 focus:ring-rose-500/50"
      : success
      ? "border-emerald-500 focus:ring-emerald-500/50"
      : "border-zinc-700 focus:ring-blue-500/50";

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={id} className="text-sm font-medium text-zinc-300">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={id}
            type={inputType}
            className={`w-full rounded-lg border bg-zinc-900 px-3 py-2.5 text-sm text-zinc-50 placeholder:text-zinc-500 outline-none focus:ring-2 transition-all duration-200 ${borderClass} ${isPassword ? "pr-10" : ""} ${className}`}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition-colors"
              aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          )}
        </div>
        {helperText && !error && !success && (
          <p className="text-xs text-zinc-500">{helperText}</p>
        )}
        {error && (
          <p className="text-xs text-rose-400" role="alert">
            {error}
          </p>
        )}
        {success && !error && (
          <p className="text-xs text-emerald-400">{success}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/ui/Input.tsx
git commit -m "feat: add Input UI component with error/success states"
```

---

## Task 8: Build Button Component

**Files:**
- Create: `components/ui/Button.tsx`

- [ ] **Step 1: Create `components/ui/Button.tsx`**

```tsx
"use client";

import { type ButtonHTMLAttributes, type ReactNode, useRef } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";

type ButtonVariant = "primary" | "ghost" | "outline";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-blue-500 text-white hover:bg-blue-400 active:scale-[0.98] disabled:bg-blue-500/50",
  ghost:
    "bg-transparent text-zinc-300 hover:bg-zinc-800 hover:text-zinc-50 active:scale-[0.98]",
  outline:
    "bg-transparent border border-zinc-700 text-zinc-300 hover:border-zinc-500 hover:text-zinc-50 active:scale-[0.98]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  children,
  className = "",
  ...props
}: ButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const translateX = useTransform(x, [-50, 50], [-4, 4]);
  const translateY = useTransform(y, [-50, 50], [-4, 4]);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    x.set(e.clientX - rect.left - rect.width / 2);
    y.set(e.clientY - rect.top - rect.height / 2);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={buttonRef}
      style={{ x: translateX, y: translateY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      disabled={disabled || loading}
      className={`relative inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...(props as React.ComponentPropsWithoutRef<typeof motion.button>)}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          Memuat...
        </span>
      ) : (
        children
      )}
    </motion.button>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/ui/Button.tsx
git commit -m "feat: add Button component with magnetic hover effect"
```

---

## Task 9: Build GameCard Component

**Files:**
- Create: `components/ui/GameCard.tsx`

- [ ] **Step 1: Create `components/ui/GameCard.tsx`**

```tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { type Game } from "@/types";
import { Badge } from "./Badge";

interface GameCardProps {
  game: Game;
  size?: "sm" | "md" | "lg";
}

export function GameCard({ game, size = "md" }: GameCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const heightClass = size === "lg" ? "h-64" : size === "sm" ? "h-36" : "h-48";

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty("--mouse-x", `${x}%`);
    el.style.setProperty("--mouse-y", `${y}%`);

    // Subtle 3D tilt
    const tiltX = ((e.clientY - rect.top - rect.height / 2) / rect.height) * -8;
    const tiltY = ((e.clientX - rect.left - rect.width / 2) / rect.width) * 8;
    el.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = "perspective(800px) rotateX(0deg) rotateY(0deg)";
  };

  return (
    <Link href={`/game/${game.id}`} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-xl">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="spotlight-card rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden transition-all duration-300 ease-out hover:border-blue-500/40 hover:shadow-lg hover:shadow-blue-500/10 group"
        style={{ willChange: "transform", transition: "transform 0.15s ease-out, border-color 0.3s, box-shadow 0.3s" }}
      >
        {/* Image */}
        <div className={`relative ${heightClass} overflow-hidden`}>
          <Image
            src={game.image}
            alt={game.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/80 via-transparent to-transparent" />
          <div className="absolute top-2 left-2 z-10">
            <Badge category={game.category}>{game.category}</Badge>
          </div>
        </div>

        {/* Info */}
        <div className="p-3 relative z-10">
          <p className="text-sm font-semibold text-zinc-50 line-clamp-1 group-hover:text-blue-300 transition-colors">
            {game.name}
          </p>
          <p className="text-xs text-zinc-500 mt-0.5">{game.publisher}</p>
        </div>
      </div>
    </Link>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/ui/GameCard.tsx
git commit -m "feat: add GameCard with spotlight border + 3D tilt effect"
```

---

## Task 10: Rebuild Navbar

**Files:**
- Replace: `components/Navbar.tsx`

**Context:** Existing Navbar has search, auth dropdown, language switcher. New Navbar is simpler: logo left, nav links center (hidden on mobile), auth links right, search retained. The language switcher is removed to reduce complexity — it can be added back later.

- [ ] **Step 1: Replace `components/Navbar.tsx`**

```tsx
"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useGame } from "@/contexts/GameContext";
import { Search, X, Menu, User, LogOut, Receipt } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { motion, AnimatePresence } from "framer-motion";

const NAV_LINKS = [
  { href: "/?cat=top-up", label: "Top Up Games" },
  { href: "/?cat=pulsa", label: "Pulsa & Dana" },
  { href: "/?cat=voucher", label: "Voucher" },
];

export default function Navbar() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { games } = useGame();
  const [searchTerm, setSearchTerm] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const filteredGames = searchTerm.trim()
    ? games.filter((g) =>
        g.name.toLowerCase().includes(searchTerm.toLowerCase())
      ).slice(0, 6)
    : [];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
        setSearchTerm("");
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <Image
              src="/logo zeno.jpeg"
              alt="zenostore.id"
              width={32}
              height={32}
              className="rounded-md"
            />
            <span className="font-bold text-zinc-50 text-lg tracking-tight hidden sm:block">
              zenostore<span className="text-blue-500">.id</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-3 py-2 rounded-lg text-sm text-zinc-400 hover:text-zinc-50 hover:bg-zinc-800 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right: Search + Auth */}
          <div className="flex items-center gap-2">
            {/* Search */}
            <div ref={searchRef} className="relative">
              <button
                onClick={() => setSearchOpen((v) => !v)}
                className="p-2 rounded-lg text-zinc-400 hover:text-zinc-50 hover:bg-zinc-800 transition-colors"
                aria-label="Cari game"
              >
                <Search size={18} />
              </button>

              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-12 w-72 rounded-xl border border-zinc-800 bg-zinc-900 shadow-xl shadow-black/40 overflow-hidden"
                  >
                    <div className="flex items-center gap-2 p-3 border-b border-zinc-800">
                      <Search size={16} className="text-zinc-500 shrink-0" />
                      <input
                        autoFocus
                        type="text"
                        placeholder="Cari game..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-1 bg-transparent text-sm text-zinc-50 placeholder:text-zinc-500 outline-none"
                      />
                      {searchTerm && (
                        <button onClick={() => setSearchTerm("")}>
                          <X size={14} className="text-zinc-500 hover:text-zinc-300" />
                        </button>
                      )}
                    </div>
                    {filteredGames.length > 0 && (
                      <ul className="py-1 max-h-64 overflow-y-auto">
                        {filteredGames.map((game) => (
                          <li key={game.id}>
                            <button
                              onClick={() => {
                                router.push(`/game/${game.id}`);
                                setSearchOpen(false);
                                setSearchTerm("");
                              }}
                              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800 transition-colors text-left"
                            >
                              <Image
                                src={game.image}
                                alt={game.name}
                                width={32}
                                height={32}
                                className="rounded object-cover"
                              />
                              <div>
                                <p className="font-medium text-zinc-50">{game.name}</p>
                                <p className="text-xs text-zinc-500">{game.publisher}</p>
                              </div>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    {searchTerm && filteredGames.length === 0 && (
                      <p className="p-3 text-sm text-zinc-500">Game tidak ditemukan</p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Auth */}
            {user ? (
              <div ref={userMenuRef} className="relative">
                <button
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-zinc-300 hover:bg-zinc-800 transition-colors"
                >
                  <div className="h-7 w-7 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold text-white">
                    {user.name?.charAt(0).toUpperCase() ?? "U"}
                  </div>
                  <span className="hidden sm:block max-w-24 truncate">{user.name}</span>
                </button>
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-11 w-44 rounded-xl border border-zinc-800 bg-zinc-900 shadow-xl shadow-black/40 py-1 overflow-hidden"
                    >
                      <Link
                        href="/orders"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800 transition-colors"
                      >
                        <Receipt size={15} /> Pesanan Saya
                      </Link>
                      <Link
                        href="/profile"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800 transition-colors"
                      >
                        <User size={15} /> Profil
                      </Link>
                      <hr className="border-zinc-800 my-1" />
                      <button
                        onClick={() => { logout(); setUserMenuOpen(false); }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-rose-400 hover:bg-zinc-800 transition-colors"
                      >
                        <LogOut size={15} /> Keluar
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => router.push("/auth")}>
                  Masuk
                </Button>
                <Button variant="primary" size="sm" onClick={() => router.push("/auth")}>
                  Daftar
                </Button>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg text-zinc-400 hover:text-zinc-50 hover:bg-zinc-800 transition-colors"
              aria-label="Menu"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-zinc-800 bg-zinc-950 overflow-hidden"
          >
            <nav className="px-4 py-3 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-lg text-sm text-zinc-300 hover:bg-zinc-800 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              {!user && (
                <div className="flex gap-2 pt-2">
                  <Button variant="ghost" size="sm" className="flex-1" onClick={() => { router.push("/auth"); setMobileOpen(false); }}>
                    Masuk
                  </Button>
                  <Button variant="primary" size="sm" className="flex-1" onClick={() => { router.push("/auth"); setMobileOpen(false); }}>
                    Daftar
                  </Button>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Start dev server and verify Navbar renders**

```bash
npm run dev
```

Visit `http://localhost:3000`. Expected: navbar shows logo + "zenostore.id" text, nav links, search icon, auth buttons.

- [ ] **Step 4: Commit**

```bash
git add components/Navbar.tsx
git commit -m "feat: replace Navbar with zenostore.id branding and premium dark UI"
```

---

## Task 11: Build Homepage

**Files:**
- Replace: `app/page.tsx`
- Note: imports `games`, `featuredGames` directly from `lib/games.ts` (RSC-safe, no context needed for static display)

- [ ] **Step 1: Replace `app/page.tsx`**

```tsx
import { games } from "@/lib/games";
import { GameCard } from "@/components/ui/GameCard";
import { HomepageClient } from "@/components/HomepageClient";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-zinc-950">
      <HomepageClient games={games} />
      <Footer />
    </main>
  );
}
```

- [ ] **Step 2: Create `components/HomepageClient.tsx`**

This is the `"use client"` component that handles the interactive parts (banner carousel, category tabs, "show more").

```tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Flame, Zap, Shield } from "lucide-react";
import { type Game } from "@/types";
import { GameCard } from "@/components/ui/GameCard";
import { Button } from "@/components/ui/Button";
import { GameCardSkeleton } from "@/components/ui/Skeleton";

const CATEGORIES = ["Semua", "Top Up Games", "Pulsa & Dana", "Voucher"];

const BANNERS = [
  {
    id: 1,
    image: "/roblox1.webp",
    title: "DISKON ROBLOX SETIAP HARI",
    subtitle: "Gunakan kode: PROMOROBLOX",
    badge: "DISKON 3K",
  },
];

const MARQUEE_ITEMS = [
  "Mobile Legends", "Free Fire", "PUBG Mobile", "Genshin Impact",
  "Roblox", "Valorant", "Honor of Kings", "Arena of Valor",
  "Delta Force", "Call of Duty Mobile",
];

const FEATURES = [
  { icon: Zap, title: "Instan 24/7", desc: "Top up diproses otomatis" },
  { icon: Shield, title: "Aman & Terpercaya", desc: "Transaksi terenkripsi" },
  { icon: Flame, title: "Harga Terbaik", desc: "Lebih murah dari toko lain" },
];

interface HomepageClientProps {
  games: Game[];
}

export function HomepageClient({ games }: HomepageClientProps) {
  const [currentBanner, setCurrentBanner] = useState(0);
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [showAll, setShowAll] = useState(false);

  const visibleGames = showAll ? games : games.slice(0, 12);

  return (
    <>
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-[55%_45%] gap-8 items-center min-h-[360px]">
          {/* Left: Text */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-4"
          >
            <div className="inline-flex items-center gap-2 w-fit rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
              <Flame size={12} className="animate-pulse" />
              Top-up terpercaya sejak 2024
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-zinc-50 tracking-tight leading-none">
              Top Up Instan,<br />
              <span className="text-blue-400">Harga Terbaik</span>
            </h1>
            <p className="text-zinc-400 text-base leading-relaxed max-w-md">
              Top-up game favoritmu dengan cepat dan aman. Harga kompetitif, proses otomatis 24/7.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Button size="lg" onClick={() => document.getElementById('game-grid')?.scrollIntoView({ behavior: 'smooth' })}>
                Mulai Top Up
              </Button>
              <Button variant="outline" size="lg" onClick={() => document.getElementById('game-grid')?.scrollIntoView({ behavior: 'smooth' })}>
                Lihat Semua Game
              </Button>
            </div>
            {/* Feature pills */}
            <div className="flex gap-3 flex-wrap pt-2">
              {FEATURES.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-center gap-2 text-xs text-zinc-400">
                  <Icon size={14} className="text-blue-400 shrink-0" />
                  <span>{title}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right: Banner Carousel */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="relative rounded-2xl overflow-hidden h-64 lg:h-80 border border-zinc-800"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentBanner}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="absolute inset-0"
              >
                <Image
                  src={BANNERS[currentBanner].image}
                  alt={BANNERS[currentBanner].title}
                  fill
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/80 via-zinc-950/30 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <span className="inline-block rounded-full bg-blue-500 px-2.5 py-0.5 text-xs font-bold text-white mb-2">
                    {BANNERS[currentBanner].badge}
                  </span>
                  <p className="text-white font-bold text-lg leading-tight">
                    {BANNERS[currentBanner].title}
                  </p>
                  <p className="text-zinc-300 text-sm">{BANNERS[currentBanner].subtitle}</p>
                </div>
              </motion.div>
            </AnimatePresence>
            {BANNERS.length > 1 && (
              <>
                <button
                  onClick={() => setCurrentBanner((p) => (p - 1 + BANNERS.length) % BANNERS.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-zinc-950/60 text-zinc-50 hover:bg-zinc-950 transition-colors"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => setCurrentBanner((p) => (p + 1) % BANNERS.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-zinc-950/60 text-zinc-50 hover:bg-zinc-950 transition-colors"
                >
                  <ChevronRight size={16} />
                </button>
              </>
            )}
          </motion.div>
        </div>
      </section>

      {/* Marquee */}
      <div className="border-y border-zinc-800 bg-blue-500/5 overflow-hidden py-3">
        <motion.div
          className="flex gap-8 whitespace-nowrap"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        >
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className="text-sm text-zinc-400 flex items-center gap-2 shrink-0">
              <span className="h-1 w-1 rounded-full bg-blue-500 inline-block" />
              {item}
            </span>
          ))}
        </motion.div>
      </div>

      {/* Game Grid */}
      <section id="game-grid" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Category Tabs */}
        <div className="flex items-center gap-1 mb-8 overflow-x-auto scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`relative shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeCategory === cat
                  ? "text-blue-400"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
              }`}
            >
              {cat}
              {activeCategory === cat && (
                <motion.div
                  layoutId="category-underline"
                  className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-blue-500"
                />
              )}
            </button>
          ))}
        </div>

        {/* Bento Grid */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          initial="hidden"
          animate="visible"
          variants={{
            visible: { transition: { staggerChildren: 0.07 } },
            hidden: {},
          }}
        >
          {visibleGames.map((game, index) => (
            <motion.div
              key={game.id}
              variants={{
                hidden: { opacity: 0, y: 16 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
              }}
              className={index === 0 ? "sm:col-span-2 sm:row-span-1" : ""}
            >
              <GameCard game={game} size={index === 0 ? "lg" : "md"} />
            </motion.div>
          ))}
        </motion.div>

        {/* Show more */}
        {!showAll && games.length > 12 && (
          <div className="flex justify-center mt-8">
            <Button variant="outline" onClick={() => setShowAll(true)}>
              Tampilkan {games.length - 12} Game Lainnya
            </Button>
          </div>
        )}
      </section>
    </>
  );
}
```

- [ ] **Step 3: Verify dev server renders homepage correctly**

```bash
npm run dev
```

Visit `http://localhost:3000`. Expected: dark homepage with hero section (left text, right banner), marquee strip, and game grid.

- [ ] **Step 4: Commit**

```bash
git add app/page.tsx components/HomepageClient.tsx
git commit -m "feat: build zenostore.id homepage with hero, marquee, and bento game grid"
```

---

## Task 12: Build Game Detail Page

**Files:**
- Create: `app/game/[id]/page.tsx`
- Create: `components/GameIdValidator.tsx` (isolated client component for validation UI)
- Create: `components/PackageGrid.tsx` (isolated client component for package selection)

- [ ] **Step 1: Create `components/GameIdValidator.tsx`**

```tsx
"use client";

import { useState } from "react";
import { CheckCircle } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { validateGameId } from "@/lib/validators/gameId";

interface GameIdValidatorProps {
  gameSlug: string;
  requiresServerId: boolean;
  onValidated: (username: string, gameId: string, serverId: string | null) => void;
}

export function GameIdValidator({ gameSlug, requiresServerId, onValidated }: GameIdValidatorProps) {
  const [gameId, setGameId] = useState("");
  const [serverId, setServerId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [validatedUser, setValidatedUser] = useState<string | null>(null);

  const handleValidate = async () => {
    setError("");
    setValidatedUser(null);
    setLoading(true);

    const result = await validateGameId(
      gameId,
      requiresServerId ? serverId : null,
      gameSlug
    );

    setLoading(false);

    if (result.valid && result.username) {
      setValidatedUser(result.username);
      onValidated(result.username, gameId, requiresServerId ? serverId : null);
    } else {
      setError(result.error ?? "Validasi gagal, coba lagi");
    }
  };

  return (
    <div className="space-y-3">
      <Input
        id="game-id"
        label="Game ID"
        placeholder="Masukkan User ID kamu"
        value={gameId}
        onChange={(e) => { setGameId(e.target.value); setError(""); setValidatedUser(null); }}
        error={error && !requiresServerId ? error : undefined}
        success={validatedUser ? `Username: ${validatedUser}` : undefined}
        inputMode="numeric"
      />
      {requiresServerId && (
        <Input
          id="server-id"
          label="Server ID / Zone"
          placeholder="Masukkan Server ID"
          value={serverId}
          onChange={(e) => { setServerId(e.target.value); setError(""); setValidatedUser(null); }}
          error={error ? error : undefined}
          inputMode="numeric"
        />
      )}
      {validatedUser && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2">
          <CheckCircle size={16} className="text-emerald-400 shrink-0" />
          <span className="text-sm text-emerald-300 font-medium">{validatedUser}</span>
        </div>
      )}
      <Button
        variant="outline"
        size="sm"
        loading={loading}
        onClick={handleValidate}
        disabled={!gameId.trim()}
        className="w-full"
      >
        Cek Username
      </Button>
    </div>
  );
}
```

- [ ] **Step 2: Create `components/PackageGrid.tsx`**

```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { type GameItem } from "@/types";
import { Button } from "@/components/ui/Button";
import { ShoppingCart } from "lucide-react";

interface PackageGridProps {
  items: GameItem[];
  gameId: string;
  validatedUsername: string | null;
  validatedGameId: string;
  validatedServerId: string | null;
}

export function PackageGrid({
  items,
  gameId,
  validatedUsername,
  validatedGameId,
  validatedServerId,
}: PackageGridProps) {
  const router = useRouter();
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  const selected = items.find((i) => i.id === selectedItem);

  const handleBuy = () => {
    if (!selectedItem || !validatedUsername) return;
    const params = new URLSearchParams({
      package: selectedItem,
      username: validatedUsername,
      gameUserId: validatedGameId,
      ...(validatedServerId ? { serverId: validatedServerId } : {}),
    });
    router.push(`/checkout/${gameId}?${params.toString()}`);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => setSelectedItem(item.id)}
            className={`rounded-lg border p-3 text-left transition-all duration-200 ${
              selectedItem === item.id
                ? "border-blue-500 bg-blue-500/10 ring-1 ring-blue-500/50"
                : "border-zinc-800 bg-zinc-900 hover:border-zinc-600"
            }`}
          >
            {item.category && (
              <span className="text-xs text-blue-400 font-medium uppercase tracking-wide">
                {item.category}
              </span>
            )}
            <p className="text-sm font-semibold text-zinc-50 mt-1 line-clamp-2">{item.name}</p>
            <p className="text-base font-bold text-zinc-50 font-mono mt-2">
              Rp{item.price.toLocaleString("id-ID")}
            </p>
          </button>
        ))}
      </div>

      {/* Sticky bottom bar */}
      <div className="sticky bottom-4 pt-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/95 backdrop-blur p-4 flex items-center justify-between gap-4">
          <div>
            {selected ? (
              <>
                <p className="text-sm text-zinc-400">Dipilih:</p>
                <p className="text-sm font-semibold text-zinc-50">{selected.name}</p>
                <p className="text-lg font-bold text-zinc-50 font-mono">
                  Rp{selected.price.toLocaleString("id-ID")}
                </p>
              </>
            ) : (
              <p className="text-sm text-zinc-500">Pilih nominal top-up</p>
            )}
          </div>
          <Button
            size="lg"
            disabled={!selectedItem || !validatedUsername}
            onClick={handleBuy}
            className="shrink-0 flex items-center gap-2"
          >
            <ShoppingCart size={16} />
            Beli Sekarang
          </Button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create `app/game/[id]/page.tsx`**

```tsx
import Image from "next/image";
import { notFound } from "next/navigation";
import { games } from "@/lib/games";
import { gameItems } from "@/lib/gameItems";
import { Badge } from "@/components/ui/Badge";
import { GameDetailClient } from "@/components/GameDetailClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function GameDetailPage({ params }: PageProps) {
  const { id } = await params;
  const game = games.find((g) => g.id === id);
  if (!game) notFound();

  const items = gameItems[id] ?? [];

  return (
    <main className="min-h-screen bg-zinc-950">
      {/* Hero */}
      <div className="relative h-48 sm:h-64 overflow-hidden">
        {game.detailImage && (
          <Image
            src={game.detailImage}
            alt={game.name}
            fill
            className="object-cover blur-xl scale-110 opacity-30"
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/40 to-zinc-950" />
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative pb-20">
        {/* Game header */}
        <div className="flex items-end gap-4 mb-8">
          <div className="relative h-24 w-24 rounded-xl overflow-hidden border-2 border-zinc-700 shrink-0">
            <Image src={game.image} alt={game.name} fill className="object-cover" />
          </div>
          <div>
            <p className="text-xs text-zinc-500 mb-1">
              <span className="hover:text-zinc-300 cursor-pointer" onClick={() => history.back()}>Beranda</span>
              {" / "}{game.name}
            </p>
            <h1 className="text-2xl font-bold text-zinc-50 tracking-tight">{game.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge category={game.category}>{game.category}</Badge>
              <span className="text-xs text-zinc-500">{game.publisher}</span>
            </div>
          </div>
        </div>

        <GameDetailClient
          game={game}
          items={items}
        />
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Create `components/GameDetailClient.tsx`**

```tsx
"use client";

import { useState } from "react";
import { type Game, type GameItem } from "@/types";
import { GameIdValidator } from "@/components/GameIdValidator";
import { PackageGrid } from "@/components/PackageGrid";

interface GameDetailClientProps {
  game: Game;
  items: GameItem[];
}

export function GameDetailClient({ game, items }: GameDetailClientProps) {
  const [validatedUsername, setValidatedUsername] = useState<string | null>(null);
  const [validatedGameId, setValidatedGameId] = useState("");
  const [validatedServerId, setValidatedServerId] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8">
      {/* Left: ID Validation */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 h-fit">
        <h2 className="text-sm font-semibold text-zinc-50 mb-4">1. Masukkan Game ID</h2>
        <GameIdValidator
          gameSlug={game.id}
          requiresServerId={game.requiresServerId ?? false}
          onValidated={(username, gameId, serverId) => {
            setValidatedUsername(username);
            setValidatedGameId(gameId);
            setValidatedServerId(serverId);
          }}
        />
        {!validatedUsername && (
          <p className="mt-4 text-xs text-zinc-600">
            Username akan muncul otomatis setelah ID diverifikasi
          </p>
        )}
      </div>

      {/* Right: Package Grid */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-50 mb-4">2. Pilih Nominal</h2>
        {items.length === 0 ? (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-8 text-center">
            <p className="text-zinc-500 text-sm">Paket top-up belum tersedia</p>
          </div>
        ) : (
          <PackageGrid
            items={items}
            gameId={game.id}
            validatedUsername={validatedUsername}
            validatedGameId={validatedGameId}
            validatedServerId={validatedServerId}
          />
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Verify dev server — visit a game page**

```bash
npm run dev
```

Visit `http://localhost:3000/game/mobile-legends`. Expected: game hero image (blurred bg), game info, ID validation panel (with two inputs — Game ID and Server ID), package grid below.

- [ ] **Step 6: Commit**

```bash
git add app/game components/GameIdValidator.tsx components/PackageGrid.tsx components/GameDetailClient.tsx
git commit -m "feat: build game detail page with hybrid ID validator and package selection"
```

---

## Task 13: Build Checkout Page

**Files:**
- Create: `app/checkout/[id]/page.tsx`

- [ ] **Step 1: Create `app/checkout/[id]/page.tsx`**

```tsx
"use client";

import { Suspense, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, ChevronRight, Copy, Home } from "lucide-react";
import { games } from "@/lib/games";
import { gameItems } from "@/lib/gameItems";
import { Button } from "@/components/ui/Button";

type Step = "confirm" | "payment" | "status";

const PAYMENT_METHODS = [
  { id: "qris", label: "QRIS", desc: "Scan QR dari semua e-wallet" },
  { id: "transfer", label: "Transfer Bank", desc: "BCA, Mandiri, BNI, BRI" },
  { id: "dana", label: "DANA", desc: "Bayar via akun DANA" },
  { id: "gopay", label: "GoPay", desc: "Bayar via GoPay" },
  { id: "ovo", label: "OVO", desc: "Bayar via OVO" },
];

function generateOrderId() {
  const date = new Date();
  const yyyymmdd = date.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `ZS-${yyyymmdd}-${rand}`;
}

function CheckoutContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const gameId = params.id as string;
  const packageId = searchParams.get("package") ?? "";
  const username = searchParams.get("username") ?? "";
  const gameUserId = searchParams.get("gameUserId") ?? "";

  const game = games.find((g) => g.id === gameId);
  const allItems = gameItems[gameId] ?? [];
  const selectedItem = allItems.find((i) => i.id === packageId);

  const [step, setStep] = useState<Step>("confirm");
  const [selectedPayment, setSelectedPayment] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [orderId] = useState(generateOrderId);
  const [copied, setCopied] = useState(false);

  if (!game || !selectedItem) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-zinc-400 mb-4">Pesanan tidak valid</p>
          <Link href="/">
            <Button>Kembali ke Beranda</Button>
          </Link>
        </div>
      </div>
    );
  }

  const STEPS: { key: Step; label: string }[] = [
    { key: "confirm", label: "Konfirmasi" },
    { key: "payment", label: "Pembayaran" },
    { key: "status", label: "Status" },
  ];
  const stepIndex = STEPS.findIndex((s) => s.key === step);

  const handlePay = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200)); // mock processing
    setLoading(false);
    setStep("status");
  };

  const copyOrderId = () => {
    navigator.clipboard.writeText(orderId).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <main className="min-h-screen bg-zinc-950 py-8">
      <div className="max-w-lg mx-auto px-4">
        {/* Step indicator */}
        <div className="flex items-center justify-between mb-8">
          {STEPS.map((s, i) => (
            <div key={s.key} className="flex items-center gap-2">
              <div className={`flex items-center gap-2 ${i <= stepIndex ? "text-blue-400" : "text-zinc-600"}`}>
                <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold border ${i < stepIndex ? "bg-blue-500 border-blue-500 text-white" : i === stepIndex ? "border-blue-500 text-blue-400" : "border-zinc-700 text-zinc-600"}`}>
                  {i < stepIndex ? <CheckCircle size={14} /> : i + 1}
                </div>
                <span className="text-sm font-medium hidden sm:block">{s.label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <ChevronRight size={16} className={`mx-1 ${i < stepIndex ? "text-blue-500" : "text-zinc-700"}`} />
              )}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Step 1: Confirm */}
          {step === "confirm" && (
            <motion.div
              key="confirm"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              <h1 className="text-xl font-bold text-zinc-50">Konfirmasi Pesanan</h1>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 space-y-4">
                {/* Game info */}
                <div className="flex items-center gap-3">
                  <div className="relative h-14 w-14 rounded-lg overflow-hidden border border-zinc-800 shrink-0">
                    <Image src={game.image} alt={game.name} fill className="object-cover" />
                  </div>
                  <div>
                    <p className="font-semibold text-zinc-50">{game.name}</p>
                    <p className="text-sm text-zinc-400">{game.publisher}</p>
                  </div>
                </div>
                <hr className="border-zinc-800" />
                {/* Order details */}
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Username</span>
                    <span className="text-zinc-50 font-medium">{username}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">User ID</span>
                    <span className="text-zinc-50 font-mono">{gameUserId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Nominal</span>
                    <span className="text-zinc-50 font-medium">{selectedItem.name}</span>
                  </div>
                  <hr className="border-zinc-800" />
                  <div className="flex justify-between text-base font-bold">
                    <span className="text-zinc-300">Total</span>
                    <span className="text-zinc-50 font-mono">Rp{selectedItem.price.toLocaleString("id-ID")}</span>
                  </div>
                </div>
              </div>
              <Button size="lg" className="w-full" onClick={() => setStep("payment")}>
                Lanjut ke Pembayaran
              </Button>
            </motion.div>
          )}

          {/* Step 2: Payment */}
          {step === "payment" && (
            <motion.div
              key="payment"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              <h1 className="text-xl font-bold text-zinc-50">Pilih Pembayaran</h1>
              <div className="space-y-2">
                {PAYMENT_METHODS.map((method) => (
                  <button
                    key={method.id}
                    onClick={() => setSelectedPayment(method.id)}
                    className={`w-full flex items-center justify-between rounded-xl border p-4 text-left transition-all duration-200 ${selectedPayment === method.id ? "border-blue-500 bg-blue-500/10 ring-1 ring-blue-500/30" : "border-zinc-800 bg-zinc-900 hover:border-zinc-600"}`}
                  >
                    <div>
                      <p className="font-medium text-zinc-50 text-sm">{method.label}</p>
                      <p className="text-xs text-zinc-500">{method.desc}</p>
                    </div>
                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${selectedPayment === method.id ? "border-blue-500" : "border-zinc-600"}`}>
                      {selectedPayment === method.id && (
                        <div className="h-2 w-2 rounded-full bg-blue-500" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
              <div className="pt-2 space-y-2">
                <div className="flex justify-between text-sm px-1">
                  <span className="text-zinc-400">Total Bayar</span>
                  <span className="text-zinc-50 font-bold font-mono">Rp{selectedItem.price.toLocaleString("id-ID")}</span>
                </div>
                <Button
                  size="lg"
                  className="w-full"
                  loading={loading}
                  disabled={!selectedPayment}
                  onClick={handlePay}
                >
                  Bayar Sekarang
                </Button>
                <button
                  onClick={() => setStep("confirm")}
                  className="w-full text-sm text-zinc-500 hover:text-zinc-300 py-2 transition-colors"
                >
                  Kembali
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Status */}
          {step === "status" && (
            <motion.div
              key="status"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="text-center space-y-6"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: "spring", stiffness: 200, damping: 15 }}
                className="mx-auto h-20 w-20 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center"
              >
                <CheckCircle size={40} className="text-emerald-400" />
              </motion.div>
              <div>
                <h1 className="text-xl font-bold text-zinc-50">Pesanan Berhasil!</h1>
                <p className="text-zinc-400 text-sm mt-1">
                  Pesanan kamu sedang diproses secara otomatis
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 text-left space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-400">Order ID</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm text-zinc-50">{orderId}</span>
                    <button onClick={copyOrderId} className="text-zinc-500 hover:text-zinc-300 transition-colors">
                      <Copy size={14} />
                    </button>
                  </div>
                </div>
                {copied && <p className="text-xs text-emerald-400 text-right">Disalin!</p>}
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Game</span>
                  <span className="text-zinc-50">{game.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Username</span>
                  <span className="text-zinc-50">{username}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Nominal</span>
                  <span className="text-zinc-50">{selectedItem.name}</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-blue-500/10 border border-blue-500/20 px-3 py-2">
                  <div className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
                  <span className="text-xs text-blue-300">Estimasi selesai: 1-5 menit</span>
                </div>
              </div>
              <Link href="/">
                <Button variant="outline" size="lg" className="w-full gap-2">
                  <Home size={16} />
                  Kembali ke Beranda
                </Button>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  );
}
```

- [ ] **Step 2: Verify full checkout flow**

```bash
npm run dev
```

1. Visit `http://localhost:3000/game/mobile-legends`
2. Enter a 6+ digit number in Game ID, e.g. `123456789`
3. Enter a server ID, e.g. `1234`
4. Click "Cek Username" → wait 800ms → see green username appear
5. Select any package
6. Click "Beli Sekarang" → redirected to `/checkout/mobile-legends?...`
7. See order summary → click "Lanjut ke Pembayaran"
8. Select a payment method → click "Bayar Sekarang"
9. See success screen with Order ID

- [ ] **Step 3: Commit**

```bash
git add app/checkout
git commit -m "feat: build 3-step checkout flow (confirm → payment → status)"
```

---

## Task 14: Final Build Verification

- [ ] **Step 1: Run TypeScript check**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 2: Run Next.js build**

```bash
npm run build
```

Expected: successful build, no errors. Warnings about image optimization or missing alt text are acceptable — errors are not.

- [ ] **Step 3: Run linter**

```bash
npm run lint
```

Expected: no errors (warnings acceptable).

- [ ] **Step 4: Re-run validator tests**

```bash
npx tsx lib/validators/__tests__/gameId.test.ts
```

Expected: `✓ All validator tests passed`

- [ ] **Step 5: Final commit**

```bash
git add -A
git commit -m "feat: complete zenostore.id frontend sub-project

- Premium dark UI with Geist font + Electric Blue accent
- Design system: Button (magnetic), Input (error/success), Badge, Skeleton, GameCard (spotlight/tilt)
- Homepage: asymmetric hero, kinetic marquee, bento game grid
- Game Detail: hybrid ID validator + package selection grid
- Checkout: 3-step flow (confirm → payment → status) with mock processing
- All pages mobile-responsive with Framer Motion animations"
```

---

## Troubleshooting

**`Geist` font not found:**
```bash
# Geist may need to be installed separately for some Next.js versions
npm install geist
# Then in layout.tsx, import from 'geist/font/sans' instead of 'next/font/google'
```

**Framer Motion SSR error ("window is not defined"):**
Wrap any component using `useMotionValue` in a `"use client"` directive. Never use motion hooks in Server Components.

**Image not found (404):**
All game images are in `/public`. If `game.image` path returns 404, check `lib/games.ts` to confirm the file exists in `/public` with the exact filename.

**`useSearchParams()` must be wrapped in Suspense:**
The checkout page already wraps `CheckoutContent` in `<Suspense>`. If the error appears, ensure `CheckoutPage` (the default export) has the `Suspense` boundary — not `CheckoutContent` itself.
