# Family RPG MVP Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first playable private homelab version of the family RPG with player login, separate player portals, a GM panel, timed missions, and shared world state updates.

**Architecture:** Use a single Next.js App Router application for both player and GM surfaces, backed by PostgreSQL through Prisma. Add a small worker process that resolves timed missions and writes world diary updates. Keep AI-assisted narrative generation out of the first implementation and use GM-authored content plus structured suggestions stored in the database.

**Tech Stack:** Next.js 15, React 19, TypeScript, Prisma, PostgreSQL, Vitest, Testing Library, Playwright, Docker Compose, Zod, Tailwind CSS

---

## Scope Boundary

The approved design covers multiple subsystems. This plan intentionally covers only the MVP foundation that yields working software:

- private family access
- player portal
- GM panel
- scene delivery
- mixed response model
- timed mission scheduling and resolution
- world diary updates

This plan does not implement:

- player-facing character selection UI
- automatic image generation
- AI-authored scenes
- live-session mode
- push notifications
- advanced combat or maps

Those should be implemented in follow-on plans after the MVP is running.

## File Structure

Planned project layout:

- `family-rpg/`
  - `app/`
    - `(public)/page.tsx` - landing page
    - `login/page.tsx` - PIN login form
    - `portal/page.tsx` - authenticated player dashboard
    - `gm/page.tsx` - GM dashboard
    - `api/auth/pin/route.ts` - PIN login endpoint
    - `api/player/response/route.ts` - player response submission endpoint
    - `api/gm/scenes/route.ts` - GM scene creation endpoint
  - `components/`
    - `portal/SceneCard.tsx` - current scene presentation
    - `portal/MissionCard.tsx` - mission status and timer display
    - `portal/ResponseForm.tsx` - guided choice plus free-text form
    - `gm/GmQueue.tsx` - pending approvals list
    - `gm/WorldStatePanel.tsx` - world state summary
  - `lib/`
    - `auth.ts` - session helpers
    - `db.ts` - Prisma client singleton
    - `player-portal.ts` - portal query helpers
    - `gm-dashboard.ts` - GM query helpers
    - `mission-engine.ts` - mission resolution logic
    - `world-state.ts` - world diary and flag updates
    - `validation.ts` - Zod schemas
  - `prisma/`
    - `schema.prisma` - data model
    - `seed.ts` - family seed data
  - `scripts/`
    - `worker.ts` - timed mission worker
  - `tests/`
    - `unit/mission-engine.test.ts`
    - `unit/world-state.test.ts`
    - `integration/auth-pin-route.test.ts`
    - `integration/player-response-route.test.ts`
  - `playwright/`
    - `player-portal.spec.ts`
    - `gm-dashboard.spec.ts`
  - `docker-compose.yml` - app + postgres
  - `Dockerfile` - app container
  - `.env.example` - runtime variables
  - `README.md` - local and homelab runbook

## Task 1: Initialize Repository And App Skeleton

**Files:**
- Create: `family-rpg/package.json`
- Create: `family-rpg/tsconfig.json`
- Create: `family-rpg/next.config.ts`
- Create: `family-rpg/postcss.config.mjs`
- Create: `family-rpg/tailwind.config.ts`
- Create: `family-rpg/app/globals.css`
- Create: `family-rpg/app/layout.tsx`
- Create: `family-rpg/app/(public)/page.tsx`
- Create: `family-rpg/app/login/page.tsx`

- [ ] **Step 1: Create the project folder and initialize Git**

Run:

```powershell
New-Item -ItemType Directory -Path 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg' -Force
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
git init
```

Expected: Git prints `Initialized empty Git repository`.

- [ ] **Step 2: Create `package.json` with the app and test scripts**

```json
{
  "name": "family-rpg",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "db:generate": "prisma generate",
    "db:migrate": "prisma migrate dev",
    "db:seed": "tsx prisma/seed.ts",
    "worker": "tsx scripts/worker.ts"
  },
  "dependencies": {
    "@prisma/client": "^6.11.1",
    "clsx": "^2.1.1",
    "next": "^15.4.1",
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "zod": "^3.24.1"
  },
  "devDependencies": {
    "@playwright/test": "^1.54.1",
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.0.1",
    "@testing-library/user-event": "^14.5.2",
    "@types/node": "^22.10.2",
    "@types/react": "^19.0.2",
    "@types/react-dom": "^19.0.2",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.49",
    "prisma": "^6.11.1",
    "tailwindcss": "^3.4.17",
    "tsx": "^4.19.2",
    "typescript": "^5.7.2",
    "vitest": "^2.1.8"
  }
}
```

- [ ] **Step 3: Create the initial framework config files**

`family-rpg/tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "es2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

`family-rpg/next.config.ts`

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    typedRoutes: true
  }
};

export default nextConfig;
```

`family-rpg/postcss.config.mjs`

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {}
  }
};
```

`family-rpg/tailwind.config.ts`

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        parchment: "#f3ecdc",
        ink: "#1f1a17",
        moss: "#54624c",
        ember: "#b85c38"
      }
    }
  },
  plugins: []
};

export default config;
```

- [ ] **Step 4: Create the shared layout and the first two pages**

`family-rpg/app/layout.tsx`

```tsx
import "./globals.css";
import type { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Family RPG",
  description: "Private family fantasy RPG for the homelab"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-PT">
      <body className="min-h-screen bg-parchment text-ink">{children}</body>
    </html>
  );
}
```

`family-rpg/app/(public)/page.tsx`

```tsx
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center gap-6 px-6 py-16">
      <p className="text-sm uppercase tracking-[0.3em] text-moss">Mundo partilhado</p>
      <h1 className="max-w-3xl text-5xl font-semibold leading-tight">
        Um RPG privado de fantasia para a familia, jogado ao ritmo de cada um.
      </h1>
      <p className="max-w-2xl text-lg leading-8 text-stone-700">
        Cada jogador segue a sua aventura. O mundo muda para todos.
      </p>
      <div>
        <Link
          href="/login"
          className="inline-flex rounded-full bg-ember px-6 py-3 text-sm font-medium text-white"
        >
          Entrar no portal
        </Link>
      </div>
    </main>
  );
}
```

`family-rpg/app/login/page.tsx`

```tsx
export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 px-6">
      <h1 className="text-3xl font-semibold">Entrar</h1>
      <p className="text-stone-700">Usa o teu nome e PIN familiar para abrir o portal.</p>
      <form className="space-y-4 rounded-3xl bg-white p-6 shadow-sm">
        <label className="block">
          <span className="mb-2 block text-sm font-medium">Nome</span>
          <input className="w-full rounded-xl border border-stone-300 px-4 py-3" name="name" />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium">PIN</span>
          <input
            className="w-full rounded-xl border border-stone-300 px-4 py-3"
            name="pin"
            type="password"
          />
        </label>
        <button className="w-full rounded-full bg-ink px-4 py-3 text-white" type="submit">
          Abrir portal
        </button>
      </form>
    </main>
  );
}
```

- [ ] **Step 5: Install dependencies and verify the app boots**

Run:

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
npm install
npm run dev
```

Expected: Next.js starts successfully and the landing page and `/login` page render in the browser.

- [ ] **Step 6: Commit the skeleton**

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
git add .
git commit -m "feat: scaffold family rpg app"
```

## Task 2: Model The Database And Seed The Family World

**Files:**
- Create: `family-rpg/prisma/schema.prisma`
- Create: `family-rpg/prisma/seed.ts`
- Create: `family-rpg/lib/db.ts`
- Create: `family-rpg/lib/validation.ts`
- Test: `family-rpg/tests/unit/world-state.test.ts`

- [ ] **Step 1: Write the failing world-state test**

`family-rpg/tests/unit/world-state.test.ts`

```ts
import { describe, expect, it } from "vitest";
import { applyWorldUpdate } from "@/lib/world-state";

describe("applyWorldUpdate", () => {
  it("creates a diary entry and updates a matching world flag", () => {
    const result = applyWorldUpdate(
      {
        flags: { moon_tide: "calm" },
        diary: []
      },
      {
        title: "The moon tide rises",
        summary: "A ritual in the eastern marsh stirs the water.",
        flagChanges: { moon_tide: "restless" }
      }
    );

    expect(result.flags.moon_tide).toBe("restless");
    expect(result.diary).toHaveLength(1);
    expect(result.diary[0]?.title).toBe("The moon tide rises");
  });
});
```

- [ ] **Step 2: Run the test and verify it fails because the module does not exist**

Run:

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
npm test -- tests/unit/world-state.test.ts
```

Expected: FAIL with a module resolution error for `@/lib/world-state`.

- [ ] **Step 3: Add the Prisma schema and supporting library files**

`family-rpg/prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  PLAYER
  GM
}

enum MissionStatus {
  AVAILABLE
  RESOLVING
  RESOLVED
}

model User {
  id           String      @id @default(cuid())
  name         String      @unique
  pinHash      String
  role         Role
  character    Character?
  sceneLinks   SceneLink[]
  responses    MissionResponse[]
  createdAt    DateTime    @default(now())
}

model Character {
  id              String   @id @default(cuid())
  userId          String   @unique
  name            String
  archetype       String
  ageTone         String
  storyTraits     Json
  specialties     Json
  reputation      Int      @default(0)
  mythicAlignment String   @default("balanced")
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model CharacterOption {
  id          String @id @default(cuid())
  playerName  String
  title       String
  archetype   String
  description String
  traits      Json
}

model Scene {
  id          String      @id @default(cuid())
  title       String
  body        String
  prompt      String?
  choices     Json
  createdById String
  createdAt   DateTime    @default(now())
  links       SceneLink[]
}

model SceneLink {
  id        String   @id @default(cuid())
  userId    String
  sceneId   String
  isCurrent Boolean  @default(false)
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  scene     Scene    @relation(fields: [sceneId], references: [id], onDelete: Cascade)
}

model Mission {
  id              String            @id @default(cuid())
  userId          String
  title           String
  brief           String
  status          MissionStatus     @default(AVAILABLE)
  startedAt       DateTime?
  resolveAt       DateTime?
  resolutionNotes String?
  rewardJson      Json?
  user            User              @relation(fields: [userId], references: [id], onDelete: Cascade)
  responses       MissionResponse[]
}

model MissionResponse {
  id         String   @id @default(cuid())
  missionId  String
  userId     String
  choiceKey  String
  freeText   String?
  createdAt  DateTime @default(now())
  mission    Mission  @relation(fields: [missionId], references: [id], onDelete: Cascade)
  user       User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model WorldState {
  id         String   @id @default(cuid())
  key        String   @unique
  value      String
  updatedAt  DateTime @updatedAt
}

model WorldDiaryEntry {
  id         String   @id @default(cuid())
  title      String
  summary    String
  createdAt  DateTime @default(now())
}

model GmSuggestion {
  id          String   @id @default(cuid())
  kind        String
  title       String
  payload     Json
  approved    Boolean  @default(false)
  createdAt   DateTime @default(now())
}
```

`family-rpg/lib/db.ts`

```ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"]
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
```

`family-rpg/lib/validation.ts`

```ts
import { z } from "zod";

export const pinLoginSchema = z.object({
  name: z.string().min(1),
  pin: z.string().regex(/^\d{4,8}$/)
});

export const missionResponseSchema = z.object({
  missionId: z.string().min(1),
  choiceKey: z.string().min(1),
  freeText: z.string().max(500).optional().or(z.literal(""))
});
```

`family-rpg/lib/world-state.ts`

```ts
type WorldSnapshot = {
  flags: Record<string, string>;
  diary: Array<{ title: string; summary: string }>;
};

type WorldUpdate = {
  title: string;
  summary: string;
  flagChanges: Record<string, string>;
};

export function applyWorldUpdate(snapshot: WorldSnapshot, update: WorldUpdate): WorldSnapshot {
  return {
    flags: {
      ...snapshot.flags,
      ...update.flagChanges
    },
    diary: [...snapshot.diary, { title: update.title, summary: update.summary }]
  };
}
```

- [ ] **Step 4: Seed the initial family members, character options, and world state**

`family-rpg/prisma/seed.ts`

```ts
import { PrismaClient, Role } from "@prisma/client";
import { createHash } from "node:crypto";

const db = new PrismaClient();

function hashPin(pin: string) {
  return createHash("sha256").update(pin).digest("hex");
}

async function main() {
  await db.user.createMany({
    data: [
      { name: "Afonso", pinHash: hashPin("1111"), role: Role.PLAYER },
      { name: "Lara", pinHash: hashPin("2222"), role: Role.PLAYER },
      { name: "Dea", pinHash: hashPin("3333"), role: Role.PLAYER },
      { name: "Bruno", pinHash: hashPin("4444"), role: Role.GM }
    ],
    skipDuplicates: true
  });

  await db.characterOption.createMany({
    data: [
      {
        playerName: "Afonso",
        title: "Guardiao do musgo",
        archetype: "warden",
        description: "Protege criaturas pequenas e fala com pedras antigas.",
        traits: ["curioso", "corajoso"]
      },
      {
        playerName: "Lara",
        title: "Cartografa dos eclipses",
        archetype: "seer",
        description: "Segue sinais do ceu e descobre passagens escondidas.",
        traits: ["observadora", "intuitiva"]
      }
    ]
  });

  await db.worldState.createMany({
    data: [
      { key: "moon_tide", value: "calm" },
      { key: "cinder_market", value: "open" }
    ],
    skipDuplicates: true
  });
}

main().finally(() => db.$disconnect());
```

- [ ] **Step 5: Generate Prisma client, run migrations, seed, and rerun the test**

Run:

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed
npm test -- tests/unit/world-state.test.ts
```

Expected: migrations apply successfully, seed completes, and the `world-state` test passes.

- [ ] **Step 6: Commit the data model**

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
git add .
git commit -m "feat: add family rpg data model"
```

## Task 3: Add PIN Login And Session Routing

**Files:**
- Create: `family-rpg/app/api/auth/pin/route.ts`
- Create: `family-rpg/lib/auth.ts`
- Modify: `family-rpg/app/login/page.tsx`
- Test: `family-rpg/tests/integration/auth-pin-route.test.ts`

- [ ] **Step 1: Write the failing auth route test**

`family-rpg/tests/integration/auth-pin-route.test.ts`

```ts
import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/auth/pin/route";

describe("POST /api/auth/pin", () => {
  it("returns 200 for a valid family PIN login", async () => {
    const request = new Request("http://localhost/api/auth/pin", {
      method: "POST",
      body: JSON.stringify({ name: "Afonso", pin: "1111" }),
      headers: { "content-type": "application/json" }
    });

    const response = await POST(request);
    expect(response.status).toBe(200);
  });
});
```

- [ ] **Step 2: Run the auth route test and verify it fails**

Run:

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
npm test -- tests/integration/auth-pin-route.test.ts
```

Expected: FAIL because the auth route module does not exist.

- [ ] **Step 3: Implement session helpers and the login route**

`family-rpg/lib/auth.ts`

```ts
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

export function hashPin(pin: string) {
  return createHash("sha256").update(pin).digest("hex");
}

export async function createSession(userId: string) {
  const store = await cookies();
  store.set("family-rpg-session", userId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/"
  });
}

export async function getSessionUser() {
  const store = await cookies();
  const userId = store.get("family-rpg-session")?.value;

  if (!userId) {
    return null;
  }

  return db.user.findUnique({
    where: { id: userId },
    include: { character: true }
  });
}
```

`family-rpg/app/api/auth/pin/route.ts`

```ts
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSession, hashPin } from "@/lib/auth";
import { pinLoginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = pinLoginSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid credentials format" }, { status: 400 });
  }

  const user = await db.user.findUnique({
    where: { name: parsed.data.name }
  });

  if (!user || user.pinHash !== hashPin(parsed.data.pin)) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  await createSession(user.id);

  return NextResponse.json({
    ok: true,
    role: user.role,
    redirectTo: user.role === "GM" ? "/gm" : "/portal"
  });
}
```

`family-rpg/app/login/page.tsx`

```tsx
"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/pin", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: formData.get("name"),
        pin: formData.get("pin")
      })
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.error);
      return;
    }

    router.push(data.redirectTo);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 px-6">
      <h1 className="text-3xl font-semibold">Entrar</h1>
      <p className="text-stone-700">Usa o teu nome e PIN familiar para abrir o portal.</p>
      <form className="space-y-4 rounded-3xl bg-white p-6 shadow-sm" onSubmit={handleSubmit}>
        <label className="block">
          <span className="mb-2 block text-sm font-medium">Nome</span>
          <input className="w-full rounded-xl border border-stone-300 px-4 py-3" name="name" />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium">PIN</span>
          <input
            className="w-full rounded-xl border border-stone-300 px-4 py-3"
            name="pin"
            type="password"
          />
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <button className="w-full rounded-full bg-ink px-4 py-3 text-white" type="submit">
          Abrir portal
        </button>
      </form>
    </main>
  );
}
```

- [ ] **Step 4: Run the auth route test and verify it passes**

Run:

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
npm test -- tests/integration/auth-pin-route.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit the login flow**

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
git add .
git commit -m "feat: add pin login flow"
```

## Task 4: Build The Player Portal Vertical Slice

**Files:**
- Create: `family-rpg/app/portal/page.tsx`
- Create: `family-rpg/components/portal/SceneCard.tsx`
- Create: `family-rpg/components/portal/MissionCard.tsx`
- Create: `family-rpg/components/portal/ResponseForm.tsx`
- Create: `family-rpg/lib/player-portal.ts`
- Create: `family-rpg/app/api/player/response/route.ts`
- Test: `family-rpg/tests/integration/player-response-route.test.ts`

- [ ] **Step 1: Write the failing response route test**

`family-rpg/tests/integration/player-response-route.test.ts`

```ts
import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/player/response/route";

describe("POST /api/player/response", () => {
  it("accepts a guided choice with optional free text", async () => {
    const request = new Request("http://localhost/api/player/response", {
      method: "POST",
      body: JSON.stringify({
        missionId: "mission-1",
        choiceKey: "inspect",
        freeText: "Vou procurar simbolos nas pedras."
      }),
      headers: { "content-type": "application/json" }
    });

    const response = await POST(request);
    expect(response.status).toBe(200);
  });
});
```

- [ ] **Step 2: Run the response route test and verify it fails**

Run:

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
npm test -- tests/integration/player-response-route.test.ts
```

Expected: FAIL because the player response route does not exist.

- [ ] **Step 3: Implement portal data loading and response submission**

`family-rpg/lib/player-portal.ts`

```ts
import { db } from "@/lib/db";

export async function getPlayerPortal(userId: string) {
  const [sceneLink, missions, diary] = await Promise.all([
    db.sceneLink.findFirst({
      where: { userId, isCurrent: true },
      include: { scene: true }
    }),
    db.mission.findMany({
      where: { userId },
      orderBy: [{ status: "asc" }, { resolveAt: "asc" }]
    }),
    db.worldDiaryEntry.findMany({
      take: 5,
      orderBy: { createdAt: "desc" }
    })
  ]);

  return {
    scene: sceneLink?.scene ?? null,
    missions,
    diary
  };
}
```

`family-rpg/app/api/player/response/route.ts`

```ts
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { missionResponseSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const sessionUser = await getSessionUser();

  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const json = await request.json();
  const parsed = missionResponseSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  await db.missionResponse.create({
    data: {
      missionId: parsed.data.missionId,
      userId: sessionUser.id,
      choiceKey: parsed.data.choiceKey,
      freeText: parsed.data.freeText
    }
  });

  await db.mission.update({
    where: { id: parsed.data.missionId },
    data: {
      status: "RESOLVING",
      startedAt: new Date(),
      resolveAt: new Date(Date.now() + 6 * 60 * 60 * 1000)
    }
  });

  return NextResponse.json({ ok: true });
}
```

`family-rpg/components/portal/SceneCard.tsx`

```tsx
type SceneCardProps = {
  title: string;
  body: string;
};

export function SceneCard({ title, body }: SceneCardProps) {
  return (
    <section className="rounded-[2rem] bg-white p-6 shadow-sm">
      <p className="text-xs uppercase tracking-[0.25em] text-moss">Cena atual</p>
      <h2 className="mt-3 text-2xl font-semibold">{title}</h2>
      <p className="mt-4 whitespace-pre-line leading-8 text-stone-700">{body}</p>
    </section>
  );
}
```

`family-rpg/components/portal/MissionCard.tsx`

```tsx
type MissionCardProps = {
  title: string;
  brief: string;
  status: "AVAILABLE" | "RESOLVING" | "RESOLVED";
  resolveAt?: string | null;
};

export function MissionCard({ title, brief, status, resolveAt }: MissionCardProps) {
  return (
    <section className="rounded-[2rem] border border-stone-200 bg-stone-50 p-5">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-lg font-semibold">{title}</h3>
        <span className="rounded-full bg-white px-3 py-1 text-xs uppercase tracking-[0.2em]">
          {status}
        </span>
      </div>
      <p className="mt-3 leading-7 text-stone-700">{brief}</p>
      {resolveAt ? <p className="mt-3 text-sm text-moss">Resolve em: {resolveAt}</p> : null}
    </section>
  );
}
```

`family-rpg/components/portal/ResponseForm.tsx`

```tsx
"use client";

import { FormEvent, useState } from "react";

type ResponseFormProps = {
  missionId: string;
  choices: Array<{ key: string; label: string }>;
};

export function ResponseForm({ missionId, choices }: ResponseFormProps) {
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    const response = await fetch("/api/player/response", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        missionId,
        choiceKey: formData.get("choiceKey"),
        freeText: formData.get("freeText")
      })
    });

    setMessage(response.ok ? "Resposta enviada. A historia vai continuar." : "Nao foi possivel enviar.");
  }

  return (
    <form className="space-y-4 rounded-[2rem] bg-white p-6 shadow-sm" onSubmit={handleSubmit}>
      <fieldset className="space-y-3">
        <legend className="text-lg font-semibold">Como queres agir?</legend>
        {choices.map((choice) => (
          <label className="flex items-center gap-3" key={choice.key}>
            <input name="choiceKey" type="radio" value={choice.key} />
            <span>{choice.label}</span>
          </label>
        ))}
      </fieldset>
      <label className="block">
        <span className="mb-2 block text-sm font-medium">Texto extra opcional</span>
        <textarea className="min-h-28 w-full rounded-2xl border border-stone-300 p-4" name="freeText" />
      </label>
      <button className="rounded-full bg-ember px-5 py-3 text-white" type="submit">
        Enviar resposta
      </button>
      {message ? <p className="text-sm text-moss">{message}</p> : null}
    </form>
  );
}
```

`family-rpg/app/portal/page.tsx`

```tsx
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getPlayerPortal } from "@/lib/player-portal";
import { SceneCard } from "@/components/portal/SceneCard";
import { MissionCard } from "@/components/portal/MissionCard";
import { ResponseForm } from "@/components/portal/ResponseForm";

export default async function PortalPage() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  const portal = await getPlayerPortal(user.id);
  const activeMission = portal.missions.find((mission) => mission.status === "AVAILABLE");

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-6 py-10">
      <header>
        <p className="text-sm uppercase tracking-[0.25em] text-moss">Portal do jogador</p>
        <h1 className="mt-2 text-4xl font-semibold">Bem-vindo, {user.name}</h1>
      </header>

      {portal.scene ? (
        <SceneCard title={portal.scene.title} body={portal.scene.body} />
      ) : (
        <p className="rounded-[2rem] bg-white p-6">Ainda nao tens cena atual.</p>
      )}

      <section className="grid gap-4 md:grid-cols-2">
        {portal.missions.map((mission) => (
          <MissionCard
            key={mission.id}
            title={mission.title}
            brief={mission.brief}
            status={mission.status}
            resolveAt={mission.resolveAt?.toISOString() ?? null}
          />
        ))}
      </section>

      {activeMission ? (
        <ResponseForm
          missionId={activeMission.id}
          choices={[
            { key: "inspect", label: "Examinar com cuidado" },
            { key: "ask", label: "Fazer uma pergunta" },
            { key: "wait", label: "Esperar e observar" }
          ]}
        />
      ) : null}
    </main>
  );
}
```

- [ ] **Step 4: Run the response route test and verify it passes**

Run:

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
npm test -- tests/integration/player-response-route.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit the portal vertical slice**

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
git add .
git commit -m "feat: add player portal vertical slice"
```

## Task 5: Build The GM Dashboard And Scene Publishing Flow

**Files:**
- Create: `family-rpg/app/gm/page.tsx`
- Create: `family-rpg/components/gm/GmQueue.tsx`
- Create: `family-rpg/components/gm/WorldStatePanel.tsx`
- Create: `family-rpg/lib/gm-dashboard.ts`
- Create: `family-rpg/app/api/gm/scenes/route.ts`
- Test: `family-rpg/playwright/gm-dashboard.spec.ts`

- [ ] **Step 1: Write the failing GM dashboard end-to-end test**

`family-rpg/playwright/gm-dashboard.spec.ts`

```ts
import { test, expect } from "@playwright/test";

test("GM dashboard shows pending suggestions and world state", async ({ page }) => {
  await page.goto("/gm");
  await expect(page.getByText("Painel do GM")).toBeVisible();
  await expect(page.getByText("Estado do mundo")).toBeVisible();
});
```

- [ ] **Step 2: Run the GM Playwright test and verify it fails**

Run:

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
npm run test:e2e -- playwright/gm-dashboard.spec.ts
```

Expected: FAIL because the `/gm` page does not exist.

- [ ] **Step 3: Implement the dashboard data access, components, and page**

`family-rpg/lib/gm-dashboard.ts`

```ts
import { db } from "@/lib/db";

export async function getGmDashboard() {
  const [suggestions, flags, diary] = await Promise.all([
    db.gmSuggestion.findMany({
      where: { approved: false },
      orderBy: { createdAt: "desc" }
    }),
    db.worldState.findMany({
      orderBy: { key: "asc" }
    }),
    db.worldDiaryEntry.findMany({
      take: 10,
      orderBy: { createdAt: "desc" }
    })
  ]);

  return {
    suggestions,
    flags,
    diary
  };
}
```

`family-rpg/components/gm/GmQueue.tsx`

```tsx
type GmQueueProps = {
  items: Array<{ id: string; kind: string; title: string }>;
};

export function GmQueue({ items }: GmQueueProps) {
  return (
    <section className="rounded-[2rem] bg-white p-6 shadow-sm">
      <h2 className="text-2xl font-semibold">Fila de aprovacao</h2>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <article className="rounded-2xl border border-stone-200 p-4" key={item.id}>
            <p className="text-xs uppercase tracking-[0.2em] text-moss">{item.kind}</p>
            <h3 className="mt-2 text-lg font-semibold">{item.title}</h3>
          </article>
        ))}
      </div>
    </section>
  );
}
```

`family-rpg/components/gm/WorldStatePanel.tsx`

```tsx
type WorldStatePanelProps = {
  flags: Array<{ key: string; value: string }>;
  diary: Array<{ id: string; title: string; summary: string }>;
};

export function WorldStatePanel({ flags, diary }: WorldStatePanelProps) {
  return (
    <section className="rounded-[2rem] bg-stone-900 p-6 text-stone-100">
      <h2 className="text-2xl font-semibold">Estado do mundo</h2>
      <ul className="mt-4 space-y-2">
        {flags.map((flag) => (
          <li key={flag.key}>
            <span className="font-medium">{flag.key}:</span> {flag.value}
          </li>
        ))}
      </ul>
      <div className="mt-6 space-y-3">
        {diary.map((entry) => (
          <article key={entry.id}>
            <h3 className="font-medium">{entry.title}</h3>
            <p className="text-sm text-stone-300">{entry.summary}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
```

`family-rpg/app/gm/page.tsx`

```tsx
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getGmDashboard } from "@/lib/gm-dashboard";
import { GmQueue } from "@/components/gm/GmQueue";
import { WorldStatePanel } from "@/components/gm/WorldStatePanel";

export default async function GmPage() {
  const user = await getSessionUser();

  if (!user || user.role !== "GM") {
    redirect("/login");
  }

  const dashboard = await getGmDashboard();

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-6 py-10">
      <header>
        <p className="text-sm uppercase tracking-[0.25em] text-moss">Painel do GM</p>
        <h1 className="mt-2 text-4xl font-semibold">Bruno, o mundo espera pela tua decisao.</h1>
      </header>
      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <GmQueue
          items={dashboard.suggestions.map((suggestion) => ({
            id: suggestion.id,
            kind: suggestion.kind,
            title: suggestion.title
          }))}
        />
        <WorldStatePanel
          flags={dashboard.flags.map((flag) => ({ key: flag.key, value: flag.value }))}
          diary={dashboard.diary.map((entry) => ({
            id: entry.id,
            title: entry.title,
            summary: entry.summary
          }))}
        />
      </section>
    </main>
  );
}
```

- [ ] **Step 4: Add a route for GM-authored scene publishing**

`family-rpg/app/api/gm/scenes/route.ts`

```ts
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function POST(request: Request) {
  const user = await getSessionUser();

  if (!user || user.role !== "GM") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const payload = (await request.json()) as {
    targetUserId: string;
    title: string;
    body: string;
    choices: Array<{ key: string; label: string }>;
  };

  const scene = await db.scene.create({
    data: {
      title: payload.title,
      body: payload.body,
      createdById: user.id,
      choices: payload.choices
    }
  });

  await db.sceneLink.updateMany({
    where: { userId: payload.targetUserId, isCurrent: true },
    data: { isCurrent: false }
  });

  await db.sceneLink.create({
    data: {
      userId: payload.targetUserId,
      sceneId: scene.id,
      isCurrent: true
    }
  });

  return NextResponse.json({ ok: true, sceneId: scene.id });
}
```

- [ ] **Step 5: Run the GM Playwright test and verify it passes**

Run:

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
npm run test:e2e -- playwright/gm-dashboard.spec.ts
```

Expected: PASS.

- [ ] **Step 6: Commit the GM dashboard**

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
git add .
git commit -m "feat: add gm dashboard and scene publishing"
```

## Task 6: Add Timed Mission Resolution And World Updates

**Files:**
- Create: `family-rpg/lib/mission-engine.ts`
- Create: `family-rpg/scripts/worker.ts`
- Modify: `family-rpg/lib/world-state.ts`
- Test: `family-rpg/tests/unit/mission-engine.test.ts`

- [ ] **Step 1: Write the failing mission-engine test**

`family-rpg/tests/unit/mission-engine.test.ts`

```ts
import { describe, expect, it } from "vitest";
import { resolveMission } from "@/lib/mission-engine";

describe("resolveMission", () => {
  it("marks the mission resolved and emits a world diary update", () => {
    const result = resolveMission({
      mission: {
        id: "mission-1",
        title: "Study the moon shrine",
        brief: "Look for patterns around the old stones."
      },
      response: {
        choiceKey: "inspect",
        freeText: "Vou contar as marcas e comparar com a mare."
      }
    });

    expect(result.missionStatus).toBe("RESOLVED");
    expect(result.diaryEntry.title).toContain("Study the moon shrine");
  });
});
```

- [ ] **Step 2: Run the mission-engine test and verify it fails**

Run:

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
npm test -- tests/unit/mission-engine.test.ts
```

Expected: FAIL because the mission engine module does not exist.

- [ ] **Step 3: Implement mission resolution and worker polling**

`family-rpg/lib/mission-engine.ts`

```ts
type MissionInput = {
  mission: {
    id: string;
    title: string;
    brief: string;
  };
  response: {
    choiceKey: string;
    freeText?: string | null;
  };
};

export function resolveMission(input: MissionInput) {
  const flavor =
    input.response.choiceKey === "inspect"
      ? "A observacao paciente revelou um padrao que antes parecia silencioso."
      : "A acao tomada alterou o equilibrio local de forma subtil.";

  return {
    missionStatus: "RESOLVED" as const,
    resolutionNotes: `${flavor} ${input.response.freeText ?? ""}`.trim(),
    diaryEntry: {
      title: `Outcome: ${input.mission.title}`,
      summary: flavor
    },
    flagChanges: {
      moon_tide: input.response.choiceKey === "inspect" ? "restless" : "calm"
    }
  };
}
```

`family-rpg/lib/world-state.ts`

```ts
type WorldSnapshot = {
  flags: Record<string, string>;
  diary: Array<{ title: string; summary: string }>;
};

type WorldUpdate = {
  title: string;
  summary: string;
  flagChanges: Record<string, string>;
};

export function applyWorldUpdate(snapshot: WorldSnapshot, update: WorldUpdate): WorldSnapshot {
  return {
    flags: {
      ...snapshot.flags,
      ...update.flagChanges
    },
    diary: [...snapshot.diary, { title: update.title, summary: update.summary }]
  };
}
```

`family-rpg/scripts/worker.ts`

```ts
import { db } from "@/lib/db";
import { resolveMission } from "@/lib/mission-engine";

async function tick() {
  const dueMissions = await db.mission.findMany({
    where: {
      status: "RESOLVING",
      resolveAt: { lte: new Date() }
    },
    include: {
      responses: {
        orderBy: { createdAt: "desc" },
        take: 1
      }
    }
  });

  for (const mission of dueMissions) {
    const latestResponse = mission.responses[0];

    if (!latestResponse) {
      continue;
    }

    const outcome = resolveMission({
      mission: {
        id: mission.id,
        title: mission.title,
        brief: mission.brief
      },
      response: {
        choiceKey: latestResponse.choiceKey,
        freeText: latestResponse.freeText
      }
    });

    await db.mission.update({
      where: { id: mission.id },
      data: {
        status: "RESOLVED",
        resolutionNotes: outcome.resolutionNotes
      }
    });

    await db.worldDiaryEntry.create({
      data: {
        title: outcome.diaryEntry.title,
        summary: outcome.diaryEntry.summary
      }
    });

    for (const [key, value] of Object.entries(outcome.flagChanges)) {
      await db.worldState.upsert({
        where: { key },
        update: { value },
        create: { key, value }
      });
    }
  }
}

setInterval(() => {
  void tick();
}, 60_000);

void tick();
```

- [ ] **Step 4: Run the mission-engine test and verify it passes**

Run:

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
npm test -- tests/unit/mission-engine.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit the worker flow**

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
git add .
git commit -m "feat: add timed mission resolution worker"
```

## Task 7: Add Docker, Environment Setup, And Runbook

**Files:**
- Create: `family-rpg/.env.example`
- Create: `family-rpg/Dockerfile`
- Create: `family-rpg/docker-compose.yml`
- Create: `family-rpg/README.md`
- Test: `family-rpg/playwright/player-portal.spec.ts`

- [ ] **Step 1: Write the failing player portal smoke test**

`family-rpg/playwright/player-portal.spec.ts`

```ts
import { test, expect } from "@playwright/test";

test("player login page loads", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByText("Usa o teu nome e PIN familiar para abrir o portal.")).toBeVisible();
});
```

- [ ] **Step 2: Run the Playwright smoke test and verify the current baseline**

Run:

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
npm run test:e2e -- playwright/player-portal.spec.ts
```

Expected: PASS if the app boots correctly. If it fails, fix the app startup before containerizing.

- [ ] **Step 3: Add environment, Docker, and Compose files**

`family-rpg/.env.example`

```env
DATABASE_URL=postgresql://family_rpg:family_rpg@postgres:5432/family_rpg
NODE_ENV=development
PORT=3000
```

`family-rpg/Dockerfile`

```dockerfile
FROM node:22-bookworm-slim AS base
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=base /app ./
EXPOSE 3000
CMD ["npm", "run", "start"]
```

`family-rpg/docker-compose.yml`

```yaml
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_USER: family_rpg
      POSTGRES_PASSWORD: family_rpg
      POSTGRES_DB: family_rpg
    ports:
      - "5432:5432"
    volumes:
      - postgres-data:/var/lib/postgresql/data

  app:
    build: .
    env_file:
      - .env
    depends_on:
      - postgres
    ports:
      - "3000:3000"

volumes:
  postgres-data:
```

`family-rpg/README.md`

```md
# Family RPG

## Local setup

1. Copy `.env.example` to `.env`
2. Run `docker compose up -d postgres`
3. Run `npm install`
4. Run `npx prisma migrate dev`
5. Run `npm run db:seed`
6. Run `npm run dev`

## Worker

Run `npm run worker` in a second terminal.

## Homelab deployment

1. Build with `docker compose build`
2. Start with `docker compose up -d`
3. Put the app behind the homelab reverse proxy
4. Expose a private family URL
```

- [ ] **Step 4: Build the container and verify the smoke test still passes**

Run:

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
Copy-Item .env.example .env
docker compose up -d postgres
npx prisma migrate dev
npm run build
npm run test:e2e -- playwright/player-portal.spec.ts
```

Expected: build succeeds and the smoke test passes.

- [ ] **Step 5: Commit the deployment baseline**

```powershell
Set-Location 'C:/Users/nb24233/Documents/Codex/2026-07-15/qu/family-rpg'
git add .
git commit -m "chore: add docker and setup docs"
```

## Spec Coverage Check

- Private family-only access: covered by Task 3 and Task 7.
- Player portal with text-first scenes and missions: covered by Task 4.
- GM panel with assisted orchestration baseline: covered by Task 5.
- Shared world data model: covered by Task 2.
- Timed missions with delayed resolution: covered by Task 6.
- Homelab deployment model: covered by Task 7.

Gaps intentionally left for follow-on plans:

- player-facing character selection flow
- automatic images
- AI-generated suggestions
- weekly visual recap automation
- live synchronized mode

## Placeholder Scan

This plan intentionally avoids `TBD`, `TODO`, and task references without concrete files, commands, or code.

## Type Consistency Check

- `MissionStatus` uses `AVAILABLE`, `RESOLVING`, and `RESOLVED` consistently across schema, portal, API, and worker tasks.
- Session helpers use the `family-rpg-session` cookie name consistently.
- Mission response payload uses `missionId`, `choiceKey`, and `freeText` consistently across validation, API, and UI.
