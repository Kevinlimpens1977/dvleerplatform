# DV Leerplatform — Design Document

> **Datum:** 2026-03-27
> **Project:** Next-Gen Digitale Vaardigheden Leerplatform
> **School:** DaCapo College (single-tenant)
> **Doelgroep:** Brugklas VMBO (basis, kader, TL, TL+)

---

## 1. Productvisie

Een modern leerplatform dat de bestaande 21 Wikiwijs-lessen over digitale vaardigheden 1-op-1 overneemt als canonieke baseline en presenteert in een interactieve, TikTok-stijl leerervaring. Docenten verrijken het curriculum via een custom block-editor met geïntegreerde AI-tools. Het systeem ondersteunt uitbreiding tot maximaal 40 lessen door het invoegen van nieuwe lessen tussen of na de baseline.

### Kernprincipes
- **Baseline-behoud**: 21 Wikiwijs-lessen worden exact 1-op-1 geïmporteerd — niet gesplitst, niet herschreven
- **Uitbreidingsmodel**: Systeem ondersteunt groei naar max 40 lessen via inserted/extension lessen
- **Desktop-first**: Primair ontworpen voor Chromebooks/laptops
- **AI-assisted**: Admin AI-tools eerst, leerling AI-Buddy later

### Curriculum Model

**Baseline (21 lessen):**
- Exact de 21 Wikiwijs-lessen, 1-op-1 in content en volgorde
- `origin: 'baseline'`, `baselineLocked: true`
- Tekstinhoud niet wijzigbaar, vormgeving/markup wel

**Uitbreiding (tot max 40 lessen):**
- **Inserted**: nieuwe lessen ingevoegd tussen baseline lessen (bijv. verdieping, oefening)
- **Extension**: nieuwe lessen toegevoegd na de baseline reeks

**Lesson Types:**
| Type | Omschrijving | Locked? |
|---|---|---|
| `baseline` | Originele Wikiwijs-les, 1:1 geïmporteerd | Ja |
| `inserted` | Nieuwe les ingevoegd tussen bestaande lessen | Nee |
| `extension` | Nieuwe les na de baseline reeks | Nee |

**Ordering Systeem:**
Lessen gebruiken een `orderIndex` met stappen van 1000:
- Baseline les 1 → orderIndex 1000
- Baseline les 2 → orderIndex 2000
- Inserted les tussen 1 en 2 → orderIndex 1500
- Extension les na 21 → orderIndex 22000+

Dit maakt het invoegen van lessen op elk punt mogelijk zonder hernummering.

---

## 2. Architectuur

### Tech Stack
| Laag | Technologie |
|---|---|
| **Frontend** | Next.js 14+ (App Router) + TypeScript |
| **Hosting** | Vercel |
| **Database** | Firebase Firestore |
| **Auth** | Firebase Auth (demo mode: elk account werkt) |
| **Storage** | Firebase Storage (uploads, AI-gegenereerde assets) |
| **Functions** | Firebase Cloud Functions v2 (europe-west1) |
| **AI** | OpenRouter (Nano Banana pattern) via Next.js API routes + Cloud Functions |
| **Fonts** | Inter (body) + Outfit (headings) — DaCapo canonical |
| **Design** | DaCapo Design Tokens (custom properties) |

### Deployment Flow
```
GitHub → Vercel (auto-deploy) → Frontend
                                   ↓
                           Firebase (Firestore/Auth/Storage)
                                   ↓
                           Cloud Functions v2 (AI jobs, async tasks)
```

### Projectstructuur
```
dvleerplatform/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (student)/          # Leerling routes (route group)
│   │   │   ├── dashboard/
│   │   │   ├── les/[lessonId]/
│   │   │   └── profiel/
│   │   ├── (admin)/            # Admin routes (route group)
│   │   │   ├── lessen/
│   │   │   ├── editor/[lessonId]/
│   │   │   ├── media/
│   │   │   ├── ai-paneel/
│   │   │   ├── klassen/
│   │   │   ├── analytics/
│   │   │   └── instellingen/
│   │   ├── api/                # Next.js API routes (proxy)
│   │   │   ├── ai/
│   │   │   └── media/
│   │   ├── login/
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/                 # Primitieve UI componenten
│   │   ├── blocks/             # Block type renderers
│   │   ├── editor/             # Block-editor componenten
│   │   ├── media/              # Media browser/player
│   │   └── layout/             # Header, Sidebar, Nav
│   ├── lib/
│   │   ├── firebase.ts         # Firebase init + config
│   │   ├── api.ts              # Centralized API endpoints
│   │   ├── hooks/              # Custom React hooks
│   │   ├── stores/             # State management (Zustand)
│   │   └── utils/              # Helpers, formatters
│   ├── types/                  # TypeScript types/interfaces
│   └── styles/
│       ├── globals.css         # Design tokens + base styles
│       └── components/         # Component-specific CSS
├── functions/                  # Firebase Cloud Functions
│   ├── src/
│   │   ├── ai/                 # AI job workers
│   │   ├── import/             # Wikiwijs JSON import
│   │   └── index.ts
│   └── package.json
├── scripts/
│   └── import-wikiwijs.ts      # One-time baseline import
├── docs/plans/
├── public/
└── package.json
```

---

## 3. Leerling-ervaring (Frontend)

### 3.1 Full-Screen Snap-Scroll Flow
Elke les is een reeks blocks. Elk block vult het **volledige viewport**. De leerling swipt/scrollt naar het volgende block via CSS `scroll-snap-type: y mandatory`.

```
┌─────────────────────────────┐
│  [Voortgangsbalk ━━━━━░░░]  │  ← subtiele top bar
│                             │
│                             │
│     BLOCK CONTENT           │
│     (tekst / video /        │
│      quiz / opdracht)       │
│                             │
│                             │
│         ↓ scroll            │  ← indicator
└─────────────────────────────┘
         ↕ snap
┌─────────────────────────────┐
│  [Voortgangsbalk ━━━━━━░░]  │
│                             │
│     VOLGENDE BLOCK          │
│                             │
└─────────────────────────────┘
```

### 3.2 Block Types (Leerling Rendering)
| Block Type | Rendering | Interactie |
|---|---|---|
| `text` | Geformatteerde tekst, full-screen centered | Scroll, highlights |
| `video` | Embedded player (YouTube/B&G), fill viewport | Play/pause, checkpoints |
| `audio` | Audio player met visualisatie | Play/pause |
| `image` | Full-screen afbeelding met caption | Zoom |
| `quiz` | Vraag + keuzes, inline feedback | Selectie, retry |
| `assignment` | Instructie + invoerveld/upload | Inleveren |
| `transcript` | Leesbaar transcript met annotatie-optie | Markeren, koppelen |

### 3.3 Schermenlijst
1. **Login** — e-mail + wachtwoord (demo mode)
2. **Dashboard** — "Wat staat open?", voortgang per les, hervat-knop
3. **Les View** — full-screen snap-scroll blocks
4. **Quiz/Opdracht** — inline in de flow, directe feedback
5. **Profiel** — taal, tekstgrootte, contrast

### 3.4 Voortgang & Hervatten
- Bij elke block-transitie: `lastBlockId` + `status` opslaan in Firestore
- Bij hervatten: scroll direct naar `lastBlockId`
- Resultaten (grade/pass_fail/sufficient/completed) getypeerd opslaan

---

## 4. Admin-ervaring (Backend)

### 4.1 Custom Block-Editor
Notion-stijl editor, volledig custom gebouwd. Geen third-party editor library.

**Kernfeatures:**
- Drag & drop block herordenen
- Block types: tekst, video, audio, afbeelding, quiz, opdracht, transcript
- Inline tekstbewerking (bold, italic, links, headings)
- Block-menu: type kiezen, dupliceren, verwijderen
- Templates: herbruikbare block-patronen
- Versioning: baseline-lock indicator
- Publish workflow: draft → review → publish

**AI Writing Help (geïntegreerd in editor):**
- Inline AI-suggesties bij het typen
- Context-menu AI-acties per block/selectie:
  - Herschrijven / verbeteren
  - NT2 versimpelen (per taalniveau)
  - Vertalen
  - Samenvatten
  - Quiz genereren vanuit content
  - Afbeelding genereren (Nano Banana)
- AI-paneel: job status, kosteninschatting, history

### 4.2 Media Browser
Unified zoekinterface over drie bronnen:

```
┌──────────────────────────────────────┐
│ 🔍 Zoek media...    [▼ Bron: Alle]  │
├──────────────────────────────────────┤
│ ┌─────┐ ┌─────┐ ┌─────┐            │
│ │ 📺  │ │ 📺  │ │ 📺  │  ← grid   │
│ │B&G  │ │DAAN │ │Match│            │
│ └─────┘ └─────┘ └─────┘            │
│                                      │
│ [Preview] [Trim ✂️] [Attach →]      │
└──────────────────────────────────────┘
```

**Per bron:**
- **YouTube**: oEmbed API, embed URL
- **Beeld & Geluid**: onderwijscollectie search, embed, clip in/out
- **DAAN/CLARIAH Media Suite**: API search, transcript ophalen (best effort)
- **MediaMatch (EDWH)**: server-side proxy (API-onzeker, fallback: handmatige upload)

### 4.3 Admin Schermenlijst
1. **Admin Login**
2. **Lessenoverzicht** — zoek/filter, status, baseline-lock
3. **Block-Editor** — per les, met AI-tools
4. **Media Browser** — zoeken, preview, trim, attach
5. **AI-Paneel** — jobs, kosten, status
6. **Klassen & Gebruikers** — CSV import, rollen
7. **Analytics Dashboard** — completion, drop-off, heatmaps
8. **Instellingen** — gamification toggles, AI budget, export

---

## 5. Datamodel (Firestore)

### Collections
```
users/{uid}
  - role: "student" | "admin"
  - name, email, locale
  - classIds[]

classes/{classId}
  - name, teacherIds[], studentIds[]

lessons/{lessonId}
  - title, orderIndex, published
  - origin: "baseline" | "inserted" | "extension"
  - baselineLocked: boolean
  - durationMin, tags[], versionId

lessonBlocks/{blockId}
  - lessonId, type, data, order, timeEstimateSec

progress/{uid}/lessons/{lessonId}
  - status: "not_started" | "in_progress" | "completed"
  - lastBlockId, result, answers[], updatedAt

mediaReferences/{refId}
  - provider, assetId, clipInOut, embedUrl
  - rights { useCase, constraints[] }
  - metadata { title, date }
  - transcriptStatus

aiJobs/{jobId}
  - kind, status, input, output
  - costEstimate, retries, createdBy
```

### Result Types (Union Model)
```typescript
type LessonResult =
  | { type: "grade"; value: number }       // 0-10
  | { type: "pass_fail"; passed: boolean }
  | { type: "sufficient"; sufficient: boolean }
  | { type: "completed"; completed: boolean }
```

---

## 6. AI-Integraties

### OpenRouter (via Nano Banana Pattern)
- **API Key**: Google Cloud Secret Manager (`OPENROUTER_API_KEY`)
- **Region**: europe-west1
- **Headers**: `HTTP-Referer` + `X-Title`
- **Model**: Configurable per actie (flash voor snelle rewrites, pro voor complexe generatie)

### AI-Acties (Admin)
| Actie | Type | Endpoint |
|---|---|---|
| Herschrijven | Sync | `POST /api/ai/rewrite` |
| NT2 versimpelen | Sync | `POST /api/ai/rewrite` (mode: nt2) |
| Vertalen | Sync | `POST /api/ai/translate` |
| Samenvatten | Sync | `POST /api/ai/summarize` |
| Quiz genereren | Async | `POST /api/ai/jobs` → worker |
| Afbeelding | Async | `POST /api/ai/image` (Nano Banana) |
| Tekst genereren | Async | `POST /api/ai/jobs` → worker |

### Job Status Machine
```
queued → running → succeeded | failed | cancelled
                → retry_scheduled (max 3, exponential backoff)
```

### Rate Limiting & Kosten
- Log tokens in/out, model, cost estimate per job
- Budget limiet per dag (hard stop)
- Dashboard voor admin: verbruik inzichtelijk

---

## 7. Media-Integraties

### Intern API Contract (Proxy Layer)
```
GET  /api/media/search?provider=...&q=...&filters=...
GET  /api/media/item/:provider/:id
POST /api/media/clip          { provider, id, inSec, outSec }
GET  /api/media/transcript/:provider/:id?clipRef=...
POST /api/media/attach        { lessonId, mediaRef, placement }
```

### Fallback Strategie
Als een provider-API niet beschikbaar is:
1. Handmatige upload naar Firebase Storage
2. Embed via provider-share/iframe
3. Verplicht `mediaReferences.rights` veld invullen

### Rechten Metadata (per mediaReference)
- `provider` + `assetId`
- `rights.useCase` (education)
- `rights.constraints[]`
- `sourceAttribution` (title, broadcaster, datum)
- `clipInOut` { inSec, outSec }
- `transcriptStatus` (none/requested/available/failed)

---

## 8. Wikiwijs Import

### Import Regels (Hard Requirements)

De Wikiwijs import **MOET**:
- Exact **21 lessen** importeren
- Titels 1:1 behouden
- Volgorde 1:1 behouden
- Content 1:1 behouden (geen herschrijving)
- Alle lessen markeren als `origin: 'baseline'`, `baselineLocked: true`
- OrderIndex toekennen: les 1 → 1000, les 2 → 2000, ..., les 21 → 21000

De import mag **NIET**:
- Lessen splitsen
- Content herschrijven
- Nieuwe lessen genereren

### Proces
1. Wikiwijs JSON exporteren via maken.wikiwijs.nl/216903
2. Import-script parseert JSON → Firestore `lessons` + `lessonBlocks`
3. Alle 21 lessen krijgen `origin: 'baseline'`, `baselineLocked: true`
4. Content mapping: Wikiwijs secties → blocks (text, video embeds, quiz)
5. YouTube URLs → `mediaReferences` met provider "youtube"
6. Wikiwijs toetsen → `quiz` blocks (waar mogelijk)

### Baseline Regels
- `baselineLocked: true` → tekstinhoud niet wijzigbaar in editor
- Vormgeving/markup wel aanpasbaar
- Volgorde traceerbaar via `orderIndex` field
- Uitbreidingen via nieuwe `lessons` met `origin: 'inserted'` of `origin: 'extension'`

---

## 9. Security & Privacy

### Auth (Demo Mode)
- Firebase Auth met e-mail/wachtwoord
- Geen verificatie, elk account wordt geaccepteerd
- Role toekenning: standaard `student`, handmatig `admin` via Firestore

### Firestore Rules (Concept)
- Students: read published lessons, write eigen progress, read eigen profiel
- Admins: full CRUD op lessons/blocks/mediaRefs, manage classes/users
- Geen cross-student progress leesbaar

### GDPR Basis
- Dataminimalisatie
- Geen ruwe leerlingtekst in logs
- OpenRouter keys uitsluitend server-side

---

## 10. Design System

### DaCapo Canonical Tokens
- **Primary**: `#2860E0` (DaCapo Blue)
- **Accent**: `#FF6B35` (DaCapo Orange)
- **Typography**: Inter (body) + Outfit (headings)
- **Background Hierarchy**: Slate-50 → White → Hover states
- **Radii**: 0.5rem (sm) → 1.5rem (2xl)
- **Shadows**: Subtle depth + focus glow

### Leerling-specifiek
- Full-screen blocks: donkere achtergrond optie voor video/media
- Grote typografie (brugklasniveau)
- Duidelijke voortgangsindicatoren
- Minimale afleiding (Focus Mode)

### Admin-specifiek
- Sidebar navigatie
- Card-based dashboard
- Notion-stijl editor wit canvas
- Status badges (draft/published/locked)
