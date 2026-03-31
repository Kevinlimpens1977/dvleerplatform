# DV Leerplatform Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Een volledig werkend Next-Gen Digitale Vaardigheden Leerplatform bouwen met TikTok-stijl leerervaring, custom block-editor met AI-tools, en media-integraties.

**Architecture:** Next.js 14+ (App Router) op Vercel, Firebase (Firestore/Auth/Storage/Functions) als backend. Leerling-flow is full-screen snap-scroll. Admin-editor is custom Notion-stijl block-editor met inline AI writing help via OpenRouter (Nano Banana pattern).

**Tech Stack:** Next.js, TypeScript, Firebase, OpenRouter, Zustand, CSS Custom Properties (DaCapo tokens)

---

## Phase 0: Project Foundation (3 taken)

### Task 1: Next.js Project Initialisatie

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/styles/globals.css`
- Create: `.gitignore`, `.env.local`

**Step 1: Initialiseer Next.js project**

Run:
```bash
npx -y create-next-app@latest ./ --typescript --eslint --app --src-dir --no-tailwind --import-alias "@/*"
```
Expected: Next.js project aangemaakt in huidige directory

**Step 2: Installeer core dependencies**

Run:
```bash
npm install firebase zustand
npm install -D @types/node
```
Expected: firebase en zustand geïnstalleerd

**Step 3: Verifieer dev server**

Run:
```bash
npm run dev
```
Expected: Server draait op localhost:3000

**Step 4: Commit**

```bash
git init
git add .
git commit -m "chore: initialize Next.js project with TypeScript"
```

---

### Task 2: Design System & Global Styles

**Files:**
- Create: `src/styles/globals.css`
- Create: `src/styles/tokens.css`
- Modify: `src/app/layout.tsx`

**Step 1: Maak design tokens (DaCapo canonical)**

Create `src/styles/tokens.css`:
```css
:root {
  /* DaCapo Primary (Blue) */
  --color-primary: #2860E0;
  --color-primary-hover: #1C4DAB;
  --color-primary-light: #EBF2FF;

  /* DaCapo Accent (Orange) */
  --color-accent: #FF6B35;
  --color-accent-hover: #E85A26;
  --color-accent-light: #FFF4F0;

  /* Secondary (Purple) */
  --color-secondary: #7C3AED;
  --color-secondary-hover: #6D28D9;

  /* Semantic */
  --color-success: #10B981;
  --color-warning: #F59E0B;
  --color-danger: #EF4444;
  --color-info: #3B82F6;

  /* Background Hierarchy */
  --bg-page: #F8FAFC;
  --bg-panel: #FFFFFF;
  --bg-card: #FFFFFF;
  --bg-hover: #F1F5F9;

  /* Text */
  --text-primary: #0F172A;
  --text-secondary: #475569;
  --text-muted: #94A3B8;

  /* Typography */
  --font-body: 'Inter', sans-serif;
  --font-heading: 'Outfit', sans-serif;

  /* Spacing */
  --space-xs: 0.25rem;
  --space-sm: 0.5rem;
  --space-md: 1rem;
  --space-lg: 1.5rem;
  --space-xl: 2rem;
  --space-2xl: 3rem;

  /* Radii */
  --radius-sm: 0.5rem;
  --radius-md: 0.75rem;
  --radius-lg: 1rem;
  --radius-2xl: 1.5rem;

  /* Shadows */
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.08);
  --shadow-md: 0 4px 12px rgba(0,0,0,0.1);
  --shadow-glow: 0 0 20px rgba(40, 96, 224, 0.15);

  /* Transitions */
  --transition-fast: 150ms ease;
  --transition-normal: 250ms ease;
}
```

**Step 2: Schrijf globals.css met base styles**

Bevat: CSS reset, typografie, base component classes (.btn-primary, .btn-accent, .card, .panel).

**Step 3: Voeg Google Fonts toe aan layout.tsx**

Import Inter en Outfit via `next/font/google`.

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add DaCapo design system tokens and global styles"
```

---

### Task 3: Firebase Configuratie

**Files:**
- Create: `src/lib/firebase.ts`
- Create: `src/lib/api.ts`
- Modify: `.env.local`

**Step 1: Maak `.env.local` met Firebase config**

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyCaZ6Xw_DUhatbj6Hzmm_24A8nU-nJKgZ0
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=dvleerplatform.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=dvleerplatform
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=dvleerplatform.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=1095322059081
NEXT_PUBLIC_FIREBASE_APP_ID=1:1095322059081:web:e2d3f3cc1d8d7dfb14da98
```

**Step 2: Schrijf Firebase init module**

Create `src/lib/firebase.ts`:
```typescript
import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
```

**Step 3: Schrijf centralized API config**

Create `src/lib/api.ts` met endpoint constants.

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add Firebase configuration and API constants"
```

---

## Phase 1: Auth & Routing (3 taken)

### Task 4: Demo Auth Flow

**Files:**
- Create: `src/app/login/page.tsx`
- Create: `src/components/layout/AuthGuard.tsx`
- Create: `src/lib/hooks/useAuth.ts`
- Create: `src/lib/stores/authStore.ts`

**Step 1: Maak Zustand auth store**

Store die Firebase Auth state bijhoudt: `user`, `role`, `loading`.

**Step 2: Schrijf useAuth hook**

Hook die `onAuthStateChanged` luistert en de store updatet. Bij login: maak account als het niet bestaat (`createUserWithEmailAndPassword`), anders `signInWithEmailAndPassword`. Demo mode = beide proberen.

**Step 3: Bouw Login pagina**

Minimale login form: e-mail + wachtwoord + "Log in" knop. DaCapo design tokens. Centered card layout.

**Step 4: Bouw AuthGuard component**

Wrapper die checkt of user ingelogd is. Zo niet → redirect naar `/login`. Toont loading state.

**Step 5: Commit**

```bash
git add .
git commit -m "feat: add demo auth flow with Firebase Auth"
```

---

### Task 5: Route Structuur & Layouts

**Files:**
- Create: `src/app/(student)/layout.tsx`
- Create: `src/app/(admin)/layout.tsx`
- Create: `src/app/(student)/dashboard/page.tsx`
- Create: `src/app/(admin)/lessen/page.tsx`
- Create: `src/components/layout/StudentLayout.tsx`
- Create: `src/components/layout/AdminLayout.tsx`
- Create: `src/components/layout/Sidebar.tsx`
- Create: `src/components/layout/Header.tsx`

**Step 1: Bouw StudentLayout**

Minimal header (logo + profiel), geen sidebar. Full-width content area voor de snap-scroll view.

**Step 2: Bouw AdminLayout**

Sidebar (links) + header (top) + content area. DaCapo canonical sidebar met navigatie-items:
- Lessen
- Media
- AI-Paneel
- Klassen
- Analytics
- Instellingen

**Step 3: Maak route group layouts**

`(student)/layout.tsx` → wraps in AuthGuard + StudentLayout
`(admin)/layout.tsx` → wraps in AuthGuard + AdminLayout + role check (admin)

**Step 4: Maak placeholder pagina's**

Student Dashboard en Admin Lessenoverzicht als placeholder.

**Step 5: Commit**

```bash
git add .
git commit -m "feat: add route structure with student and admin layouts"
```

---

### Task 6: Role-Based Routing

**Files:**
- Modify: `src/lib/hooks/useAuth.ts`
- Modify: `src/app/(admin)/layout.tsx`
- Create: `src/lib/hooks/useRole.ts`

**Step 1: Schrijf useRole hook**

Leest `role` uit Firestore `users/{uid}`. Default: `student`. Admin: handmatig in Firestore geplaatst.

**Step 2: Implementeer role guard in admin layout**

Als role !== 'admin' → redirect naar student dashboard.

**Step 3: Voeg role-switch toe aan login flow**

Na login: check role → route naar juiste dashboard.

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add role-based routing (student vs admin)"
```

---

## Phase 2: Datamodel & Types (2 taken)

### Task 7: TypeScript Types & Interfaces

**Files:**
- Create: `src/types/lesson.ts`
- Create: `src/types/block.ts`
- Create: `src/types/user.ts`
- Create: `src/types/progress.ts`
- Create: `src/types/media.ts`
- Create: `src/types/ai.ts`
- Create: `src/types/index.ts`

**Step 1: Definieer alle interfaces**

Alle types uit het design document: `Lesson`, `LessonBlock`, `BlockData` (per type), `User`, `Progress`, `LessonResult`, `MediaReference`, `AIJob`.

```typescript
// src/types/block.ts
export type BlockType = 'text' | 'video' | 'audio' | 'image' | 'quiz' | 'assignment' | 'transcript';

export interface LessonBlock {
  id: string;
  lessonId: string;
  type: BlockType;
  order: number;
  timeEstimateSec: number;
  data: TextBlockData | VideoBlockData | QuizBlockData | /* etc */;
}

export interface TextBlockData {
  content: string; // HTML or markdown
  format: 'html' | 'markdown';
}

export interface VideoBlockData {
  provider: 'youtube' | 'beeldengeluid' | 'daan' | 'mediamatch' | 'storage';
  embedUrl: string;
  mediaRefId?: string;
}

export interface QuizBlockData {
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
  retryAllowed: boolean;
}
```

```typescript
// src/types/lesson.ts
export type LessonOrigin = 'baseline' | 'inserted' | 'extension';

export interface Lesson {
  id: string;
  title: string;
  orderIndex: number;        // 1000, 2000, ..., 21000 for baseline; gaps for inserted
  published: boolean;
  origin: LessonOrigin;
  baselineLocked: boolean;   // true for baseline, false for inserted/extension
  durationMin: number;
  tags: string[];
  versionId: string;
  createdAt: string;
  updatedAt: string;
}
```

**Step 2: Export alles via barrel file**

**Step 3: Commit**

```bash
git add .
git commit -m "feat: add TypeScript type definitions for all domain models"
```

---

### Task 8: Firestore Service Layer

**Files:**
- Create: `src/lib/services/lessonService.ts`
- Create: `src/lib/services/blockService.ts`
- Create: `src/lib/services/progressService.ts`
- Create: `src/lib/services/userService.ts`
- Create: `src/lib/services/mediaService.ts`
- Create: `src/lib/services/index.ts`

**Step 1: Schrijf CRUD services per collection**

Elke service exporteert functies: `getAll`, `getById`, `create`, `update`, `delete` met Firestore SDK.

Voorbeeld `lessonService.ts`:
```typescript
import { collection, doc, getDocs, getDoc, addDoc, updateDoc, deleteDoc, query, where, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import type { Lesson } from '@/types';

const COLLECTION = 'lessons';

export async function getLessons(publishedOnly = false) {
  let q = query(collection(db, COLLECTION), orderBy('orderIndex'));
  if (publishedOnly) {
    q = query(q, where('published', '==', true));
  }
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Lesson));
}

export async function getLesson(id: string) {
  const snap = await getDoc(doc(db, COLLECTION, id));
  return snap.exists() ? { id: snap.id, ...snap.data() } as Lesson : null;
}

// create, update, delete...
```

**Step 2: Progress service met subcollection**

`progress/{uid}/lessons/{lessonId}` — specifieke pad-logica.

**Step 3: Commit**

```bash
git add .
git commit -m "feat: add Firestore service layer for all collections"
```

---

## Phase 3: Leerling Dashboard (2 taken)

### Task 9: Student Dashboard

**Files:**
- Modify: `src/app/(student)/dashboard/page.tsx`
- Create: `src/components/student/LessonCard.tsx`
- Create: `src/components/student/ProgressBar.tsx`
- Create: `src/styles/components/dashboard.css`

**Step 1: Bouw LessonCard component**

Card die les-titel, status (niet gestart / bezig / klaar), en voortgangspercentage toont. DaCapo card styling. Klikbaar → `/les/[id]`.

**Step 2: Bouw ProgressBar component**

Horizontale voortgangsbalk met animatie. DaCapo primary gradient.

**Step 3: Bouw Dashboard pagina**

Header: "Welkom, [naam]" + overall voortgang.
Grid: LessonCards gesorteerd op `orderIndex`.
Sectie: "Ga verder" → laatst bezig les prominent.

Data ophalen via `lessonService.getLessons(true)` + `progressService.getProgress(uid)`.

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add student dashboard with lesson cards and progress"
```

---

### Task 10: Les View (Snap-Scroll Flow)

**Files:**
- Create: `src/app/(student)/les/[lessonId]/page.tsx`
- Create: `src/components/student/LessonFlow.tsx`
- Create: `src/components/student/BlockSlide.tsx`
- Create: `src/components/blocks/TextBlock.tsx`
- Create: `src/components/blocks/VideoBlock.tsx`
- Create: `src/components/blocks/QuizBlock.tsx`
- Create: `src/components/blocks/ImageBlock.tsx`
- Create: `src/components/blocks/AudioBlock.tsx`
- Create: `src/components/blocks/AssignmentBlock.tsx`
- Create: `src/components/blocks/TranscriptBlock.tsx`
- Create: `src/styles/components/lesson-flow.css`

**Step 1: Bouw BlockSlide wrapper**

Full-viewport container met `scroll-snap-align: start`. Elke slide = 100vh.

```css
.lesson-flow {
  height: 100vh;
  overflow-y: scroll;
  scroll-snap-type: y mandatory;
}

.block-slide {
  height: 100vh;
  scroll-snap-align: start;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-xl);
}
```

**Step 2: Bouw block type renderers**

Per type een component: TextBlock, VideoBlock, QuizBlock, etc. Elk geoptimaliseerd voor full-screen weergave.

**Step 3: Bouw LessonFlow orchestrator**

Laadt blocks via `blockService.getBlocksByLesson(lessonId)`. Rendert BlockSlides. Tracked huidige block via IntersectionObserver. Slaat voortgang op bij transitie.

**Step 4: Voortgangsbalk bovenaan**

Subtiele top bar die mee-updatet met scroll positie.

**Step 5: Hervatten-logica**

Bij mount: check `progress.lastBlockId` → scroll naar die positie.

**Step 6: Commit**

```bash
git add .
git commit -m "feat: add TikTok-style snap-scroll lesson flow with block renderers"
```

---

## Phase 4: Admin Lessenoverzicht (2 taken)

### Task 11: Admin Lessen Dashboard

**Files:**
- Modify: `src/app/(admin)/lessen/page.tsx`
- Create: `src/components/admin/LessonTable.tsx`
- Create: `src/components/admin/StatusBadge.tsx`
- Create: `src/styles/components/admin.css`

**Step 1: Bouw StatusBadge**

Badges: Draft (geel), Published (groen), Locked (rood/slot icoon).

**Step 2: Bouw LessonTable**

Tabel met kolommen: #, Titel, Type (baseline/inserted/extension), Status, Blocks, Duur, Acties.
Zoekbalk + filter op status en type.
Row klikbaar → `/editor/[lessonId]`.

**Step 3: Bouw de pagina**

Header met "Lessen" + "Nieuwe les" knop. LessonTable eronder.

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add admin lesson overview with table and status badges"
```

---

### Task 12: Les Publicatie Flow

**Files:**
- Create: `src/components/admin/PublishControls.tsx`
- Modify: `src/lib/services/lessonService.ts`

**Step 1: Bouw PublishControls**

Draft/Published toggle met bevestigingsdialoog. Toont baseline-lock indicator.

**Step 2: Implementeer publish/unpublish in service**

`updateDoc` met `published: true/false` + `updatedAt`.

**Step 3: Commit**

```bash
git add .
git commit -m "feat: add lesson publish/unpublish workflow"
```

---

## Phase 5: Custom Block-Editor (5 taken — kernstuk)

### Task 13: Editor Canvas & Block Management

**Files:**
- Create: `src/app/(admin)/editor/[lessonId]/page.tsx`
- Create: `src/components/editor/EditorCanvas.tsx`
- Create: `src/components/editor/BlockWrapper.tsx`
- Create: `src/components/editor/AddBlockMenu.tsx`
- Create: `src/lib/stores/editorStore.ts`
- Create: `src/styles/components/editor.css`

**Step 1: Maak Zustand editor store**

State: `blocks[]`, `selectedBlockId`, `isDirty`, `isSaving`.
Actions: `addBlock`, `removeBlock`, `updateBlock`, `reorderBlocks`, `selectBlock`, `save`.

**Step 2: Bouw EditorCanvas**

Wit canvas, blokken verticaal gestapeld. Elke block in een BlockWrapper.

**Step 3: Bouw BlockWrapper**

Container met: drag handle (links), block content (midden), actiemenu (rechts: delete, duplicate, type change).

**Step 4: Bouw AddBlockMenu**

"+" knop tussen blocks. Click → dropdown met block types (tekst, video, quiz, etc.).

**Step 5: Commit**

```bash
git add .
git commit -m "feat: add editor canvas with block management"
```

---

### Task 14: Drag & Drop Block Reordering

**Files:**
- Modify: `src/components/editor/EditorCanvas.tsx`
- Modify: `src/components/editor/BlockWrapper.tsx`
- Create: `src/lib/hooks/useDragDrop.ts`

**Step 1: Implementeer drag & drop**

Custom drag & drop met native HTML5 Drag API of pointer events. Geen externe library.
- Drag handle op BlockWrapper activeert drag
- Drop target tussen blocks highlighted
- Bij drop: `reorderBlocks` in store → update `order` velden

**Step 2: Visual feedback**

Dragging block krijgt schaduw + opacity. Drop zone highlighted met DaCapo primary-light.

**Step 3: Persist bij save**

Bij opslaan: batch update `order` field voor alle gewijzigde blocks in Firestore.

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add drag & drop block reordering"
```

---

### Task 15: Inline Text Editing

**Files:**
- Create: `src/components/editor/TextEditor.tsx`
- Create: `src/components/editor/Toolbar.tsx`
- Create: `src/lib/hooks/useTextEditor.ts`

**Step 1: Bouw TextEditor component**

`contentEditable` div met rich text support. Ondersteunt:
- Bold (Ctrl+B)
- Italic (Ctrl+I)
- Underline (Ctrl+U)
- Headings (H2, H3)
- Links
- Lijsten (ol, ul)
- Code blocks

**Step 2: Bouw floating Toolbar**

Verschijnt bij tekstselectie. Knoppen voor formatting. Positioneert boven de selectie.

**Step 3: Serialisatie**

HTML serialize/deserialize voor opslag in Firestore `data.content` field.

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add inline rich text editing with floating toolbar"
```

---

### Task 16: Quiz Block Editor

**Files:**
- Create: `src/components/editor/QuizEditor.tsx`
- Create: `src/components/editor/ChoiceEditor.tsx`

**Step 1: Bouw QuizEditor**

Form: vraag (tekst input), keuzes (dynamisch toevoegen/verwijderen), correct antwoord (radio), uitleg (tekst).

**Step 2: Bouw ChoiceEditor**

Inline editable keuze-optie met delete knop en "correct" radio.

**Step 3: Preview mode**

Toggle in editor om de quiz te zien zoals leerlingen die zien.

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add quiz block editor with preview mode"
```

---

### Task 17: Editor Save & Load

**Files:**
- Modify: `src/lib/stores/editorStore.ts`
- Modify: `src/app/(admin)/editor/[lessonId]/page.tsx`
- Create: `src/components/editor/EditorHeader.tsx`

**Step 1: Implementeer laden**

Bij mount: laad les metadata + blocks uit Firestore → zet in editor store.

**Step 2: Implementeer opslaan**

"Opslaan" knop: batch write alle gewijzigde blocks naar Firestore. Toon save status (saving/saved/error).

**Step 3: Auto-save**

Debounced auto-save (30 seconden na laatste wijziging). Indicator in header.

**Step 4: Bouw EditorHeader**

Les titel (editable), save status, publish toggle, terug-knop.

**Step 5: Commit**

```bash
git add .
git commit -m "feat: add editor save/load with auto-save"
```

---

## Phase 6: AI Writing Help (3 taken)

### Task 18: AI API Routes (Next.js)

**Files:**
- Create: `src/app/api/ai/rewrite/route.ts`
- Create: `src/app/api/ai/translate/route.ts`
- Create: `src/app/api/ai/summarize/route.ts`
- Create: `src/app/api/ai/quiz/route.ts`
- Create: `src/app/api/ai/image/route.ts`
- Create: `src/lib/ai/openrouter.ts`

**Step 1: Schrijf OpenRouter client**

```typescript
// src/lib/ai/openrouter.ts
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY; // server-side only

export async function callOpenRouter(params: {
  model: string;
  messages: Message[];
  maxTokens?: number;
}) {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://dvleerplatform.vercel.app',
      'X-Title': 'DV Leerplatform - DaCapo College',
    },
    body: JSON.stringify({
      model: params.model,
      messages: params.messages,
      max_tokens: params.maxTokens || 1000,
    }),
  });
  return response.json();
}
```

**Step 2: Schrijf sync API routes**

Rewrite, translate, summarize: ontvang tekst → stuur naar OpenRouter → return resultaat.

**Step 3: Schrijf quiz generation route**

Input: tekst + leerdoel → Output: QuizBlockData[].

**Step 4: Schrijf image generation route (Nano Banana)**

Input: prompt → OpenRouter met `response_modalities: ["IMAGE"]` → return image URL.

**Step 5: Voeg .env.local variabele toe**

```env
OPENROUTER_API_KEY=sk-or-...
```

**Step 6: Commit**

```bash
git add .
git commit -m "feat: add AI API routes with OpenRouter integration"
```

---

### Task 19: AI Context Menu in Editor

**Files:**
- Create: `src/components/editor/AIContextMenu.tsx`
- Create: `src/components/editor/AIResultPanel.tsx`
- Create: `src/lib/hooks/useAI.ts`

**Step 1: Schrijf useAI hook**

Hook die AI API routes aanroept. State: `loading`, `result`, `error`. Functies: `rewrite`, `translate`, `summarize`, `generateQuiz`, `generateImage`.

**Step 2: Bouw AIContextMenu**

Verschijnt bij rechtermuisklik op block of tekstselectie. Opties:
- ✍️ Herschrijven
- 📖 NT2 versimpelen
- 🌐 Vertalen
- 📝 Samenvatten
- ❓ Quiz genereren
- 🖼️ Afbeelding genereren

**Step 3: Bouw AIResultPanel**

Slide-in panel (rechts) dat AI-resultaat toont. Knoppen: "Toepassen", "Opnieuw", "Annuleren".

Bij "Toepassen": update block in editor store.

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add AI context menu and result panel in editor"
```

---

### Task 20: Async AI Jobs

**Files:**
- Create: `src/lib/services/aiJobService.ts`
- Create: `src/components/admin/AIJobsPanel.tsx`
- Create: `src/app/(admin)/ai-paneel/page.tsx`

**Step 1: Schrijf aiJob service**

CRUD voor `aiJobs` collection. Create job met `status: queued`.

**Step 2: Bouw AI Jobs panel**

Tabel: job type, status (queued/running/succeeded/failed), created, kosten. Auto-refresh via polling of Firestore onSnapshot.

**Step 3: Pagina**

Admin AI-paneel pagina met AIJobsPanel + opsomming van kosten/verbruik.

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add async AI jobs panel with status tracking"
```

---

## Phase 7: Media Browser (3 taken)

### Task 21: Media Search Interface

**Files:**
- Create: `src/app/(admin)/media/page.tsx`
- Create: `src/components/media/MediaBrowser.tsx`
- Create: `src/components/media/MediaSearchBar.tsx`
- Create: `src/components/media/MediaGrid.tsx`
- Create: `src/components/media/MediaCard.tsx`

**Step 1: Bouw MediaSearchBar**

Zoekveld + provider filter dropdown (Alle / YouTube / B&G / DAAN / MediaMatch).

**Step 2: Bouw MediaCard**

Thumbnail + titel + provider badge + duur. Klikbaar voor preview.

**Step 3: Bouw MediaGrid**

Responsive grid van MediaCards. Laadt via `/api/media/search`.

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add media browser with search and grid"
```

---

### Task 22: Media API Routes (Proxy Layer)

**Files:**
- Create: `src/app/api/media/search/route.ts`
- Create: `src/app/api/media/item/[provider]/[id]/route.ts`
- Create: `src/app/api/media/clip/route.ts`
- Create: `src/app/api/media/transcript/[provider]/[id]/route.ts`
- Create: `src/app/api/media/attach/route.ts`
- Create: `src/lib/media/youtube.ts`
- Create: `src/lib/media/beeldengeluid.ts`
- Create: `src/lib/media/daan.ts`
- Create: `src/lib/media/mediamatch.ts`

**Step 1: Schrijf YouTube provider**

oEmbed search, embed URL constructie.

**Step 2: Schrijf Beeld & Geluid provider**

Zoek in onderwijscollectie API, embed URL, clip in/out.

**Step 3: Schrijf DAAN/CLARIAH provider**

Media Suite API search, transcript ophalen (best effort).

**Step 4: Schrijf MediaMatch provider (stub)**

Placeholder met fallback: handmatige upload instructie. Wordt ingevuld zodra API-docs beschikbaar zijn.

**Step 5: Schrijf unified proxy routes**

Routes die provider-agnostisch werken: dispatch naar juiste provider module.

**Step 6: Commit**

```bash
git add .
git commit -m "feat: add media API proxy routes for all providers"
```

---

### Task 23: Media Preview & Attach

**Files:**
- Create: `src/components/media/MediaPreview.tsx`
- Create: `src/components/media/ClipTrimmer.tsx`
- Create: `src/components/media/AttachToLesson.tsx`

**Step 1: Bouw MediaPreview**

Modal met embedded player. Toont metadata: titel, bron, duur, rechten.

**Step 2: Bouw ClipTrimmer**

Slider voor in/out punt selectie. Preview van geselecteerd fragment.

**Step 3: Bouw AttachToLesson**

Les-selector dropdown + placement keuze (na welk block). Slaat `mediaReference` op in Firestore en voegt video block toe.

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add media preview, clip trimmer, and attach to lesson"
```

---

## Phase 8: Wikiwijs Import (2 taken)

### Task 24: Wikiwijs JSON Parser

**Files:**
- Create: `scripts/import-wikiwijs.ts`
- Create: `scripts/wikiwijs-parser.ts`

**Import Regels (Hard Requirements):**

De import **MOET**:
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

**Step 1: Download Wikiwijs JSON**

Handmatig JSON exporteren van maken.wikiwijs.nl/216903 en opslaan als `scripts/wikiwijs-data.json`.

**Step 2: Schrijf parser**

Parseert Wikiwijs JSON structuur:
- Elke sectie → 1 `Lesson` document (1:1, geen splits)
- Tekst content → `text` blocks
- YouTube embeds → `video` blocks + `mediaReference`
- Afbeeldingen → `image` blocks
- Toetsvragen → `quiz` blocks (indien mogelijk)

**Step 3: Commit**

```bash
git add .
git commit -m "feat: add Wikiwijs JSON parser (1:1 baseline import)"
```

---

### Task 25: Baseline Import Script

**Files:**
- Modify: `scripts/import-wikiwijs.ts`

**Step 1: Schrijf import script**

Leest parsed data → schrijft naar Firestore:
- 21 `lessons` met `origin: 'baseline'`, `baselineLocked: true`, `published: false`
- `orderIndex`: 1000, 2000, ..., 21000
- Alle bijbehorende `lessonBlocks`
- YouTube `mediaReferences`
- Verifieer: exact 21 lessen, geen splits, geen herschrijvingen

**Step 2: Voer import uit**

Run: `npx tsx scripts/import-wikiwijs.ts`
Expected: exact 21 lessen + N blocks in Firestore

**Step 3: Verifieer**

Check Firestore console:
- Exact 21 lessen aanwezig
- Alle met `origin: 'baseline'`, `baselineLocked: true`
- `orderIndex` loopt van 1000 t/m 21000 in stappen van 1000
- Blocks gekoppeld aan juiste lessen

**Step 4: Commit**

```bash
git add .
git commit -m "feat: import Wikiwijs baseline (21 lessons, 1:1) into Firestore"
```

---

## Phase 9: Quiz & Voortgang (2 taken)

### Task 26: Quiz Interactie (Leerling)

**Files:**
- Modify: `src/components/blocks/QuizBlock.tsx`
- Create: `src/lib/hooks/useQuiz.ts`

**Step 1: Bouw interactieve quiz**

Keuzes klikbaar. Na selectie: direct feedback (correct = groen + uitleg, fout = rood + correct antwoord + uitleg). Retry-knop als `retryAllowed`.

**Step 2: Schrijf useQuiz hook**

State: `selectedAnswer`, `submitted`, `isCorrect`. Slaat antwoord op in progress.

**Step 3: Scoring**

Bereken score over alle quiz blocks in de les. Sla op als `result` van het juiste type.

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add interactive quiz with scoring and feedback"
```

---

### Task 27: Voortgangsopslag & Analytics Basis

**Files:**
- Modify: `src/components/student/LessonFlow.tsx`
- Create: `src/lib/hooks/useProgress.ts`
- Create: `src/app/(admin)/analytics/page.tsx`
- Create: `src/components/admin/AnalyticsDashboard.tsx`

**Step 1: Schrijf useProgress hook**

Bij block-transitie → update `lastBlockId` + `status` in Firestore.
Bij les-afronding → zet `status: completed` + `result`.

**Step 2: Bouw Analytics Dashboard (basis)**

Admin pagina met:
- Completion rate per les (bar chart)
- Gemiddelde score per quiz-les
- Drop-off analyse: waar stoppen leerlingen?

Data ophalen via Firestore queries op `progress` collection.

**Step 3: Commit**

```bash
git add .
git commit -m "feat: add progress tracking and basic analytics dashboard"
```

---

## Phase 10: Polish & Deploy (3 taken)

### Task 28: Klassen & Gebruikersbeheer

**Files:**
- Create: `src/app/(admin)/klassen/page.tsx`
- Create: `src/components/admin/ClassManager.tsx`
- Create: `src/components/admin/UserTable.tsx`
- Create: `src/lib/services/classService.ts`

**Step 1: Bouw ClassManager**

Klas aanmaken, leerlingen toevoegen (handmatig of CSV import), docenten koppelen.

**Step 2: Bouw UserTable**

Overzicht van alle gebruikers met rol, klas, voortgang.

**Step 3: CSV Import**

File upload → parse CSV (naam, email) → batch create users in Firestore.

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add class and user management with CSV import"
```

---

### Task 29: Instellingen & Gamification

**Files:**
- Create: `src/app/(admin)/instellingen/page.tsx`
- Create: `src/components/admin/SettingsPanel.tsx`

**Step 1: Bouw instellingen pagina**

Toggles voor:
- Gamification aan/uit (streaks, badges, levels)
- AI budget limiet per dag
- Export opties

**Step 2: Gamification basis**

Streak logica: "3 weken achtereen minimaal 1 les afgerond".
Badges: gekoppeld aan specifieke leerdoelen.
Levels: composition van afgeronde lessen.
Alles uitschakelbaar per instelling.

**Step 3: Commit**

```bash
git add .
git commit -m "feat: add settings page and gamification toggles"
```

---

### Task 30: Vercel Deployment & Final Polish

**Files:**
- Create: `vercel.json`
- Modify: `next.config.ts`
- Create: `.github/workflows/preview.yml` (optioneel)

**Step 1: Vercel configuratie**

- Verbind GitHub repo met Vercel
- Stel environment variables in (Firebase config + OpenRouter key)
- Test preview deployment

**Step 2: Performance check**

- Lighthouse audit
- Optimaliseer images (next/image)
- Check TTFB en Firestore query performance

**Step 3: Final UI polish**

- Responsive checks (desktop/laptop)
- Animaties en transities
- Loading states overal
- Error handling en fallbacks

**Step 4: Commit & deploy**

```bash
git add .
git commit -m "feat: production deployment configuration"
git push origin main
```

---

## Fase-overzicht

| Fase | Taken | Geschatte Dev Days | Focus |
|---|---|---|---|
| **Phase 0** | 1-3 | 1-2 | Project setup, design system, Firebase |
| **Phase 1** | 4-6 | 2-3 | Auth, routing, layouts |
| **Phase 2** | 7-8 | 1-2 | Types, Firestore services |
| **Phase 3** | 9-10 | 2-3 | Student dashboard, snap-scroll flow |
| **Phase 4** | 11-12 | 1-2 | Admin lessenoverzicht |
| **Phase 5** | 13-17 | 5-7 | Custom block-editor (kernstuk) |
| **Phase 6** | 18-20 | 3-4 | AI writing help |
| **Phase 7** | 21-23 | 3-4 | Media browser & integraties |
| **Phase 8** | 24-25 | 1-2 | Wikiwijs import |
| **Phase 9** | 26-27 | 2-3 | Quiz interactie, voortgang, analytics |
| **Phase 10** | 28-30 | 2-3 | Klassen, instellingen, deploy |
| **Totaal** | 30 taken | ~23-35 dev days | |

---

## Uitvoerings-opties

**Plan opgeslagen in `docs/plans/2026-03-27-dvleerplatform-implementatie.md`.**

**1. Subagent-Driven (deze sessie)** — Ik dispatch een verse subagent per taak, review tussen taken, snelle iteratie.

**2. Parallel Session (apart)** — Open nieuwe sessie met executing-plans, batch executie met checkpoints.
