# PRD Next‑Gen Digitale Vaardigheden Leerplatform Brugklas

## Executive summary
Dit product is een **Next‑Gen DV‑leerplatform** voor Nederlandse brugklasleerlingen met twee primaire rollen: **leerling (frontend)** en **administrator (backend)**. De **startsituatie** is strikt: de bestaande **21 Wikiwijs‑lessen** worden **exact 1‑op‑1** overgenomen in **exacte lesvolgorde** en met **exacte tekstinhoud**. Deze 21 lessen vormen de **canonieke baseline** van het platform. Het systeem ondersteunt **uitbreiding tot maximaal 40 lessen** door het **invoegen** van nieuwe lessen tussen de baseline, of het **toevoegen** van extra lessen na de baseline — zonder de baseline te breken of te splitsen.

De leerervaring is **verticale “block flow”** (TikTok‑stijl, Focus Mode, micro‑feedback) en de admin‑ervaring is een **Notion‑achtige block‑editor** met **AI‑tools via OpenRouter** (incl. NT2‑versimpeling, quizgeneratie, vertaling, samenvattingen, varianten, en beeldgeneratie via “Nana Banana”). Media‑integratie richt zich op de onderwijscollectie van **Beeld & Geluid** (200.000+ programmatitels)citeturn0search6 en het kunnen **knippen van fragmenten** en werken binnen vastgestelde **gebruiksvoorwaarden**citeturn0search8turn0search1, plus aansluiting op **DAAN/CLARIAH Media Suite** waar de basis door API’s wordt gedragenciteturn0search22 en waar (indien ASR verwerkt) interactieve transcriptie beschikbaar kan zijnciteturn0search16.

## Programma- en lesstructuur
Het programma moet pedagogisch en technisch afdwingbaar maken dat de 21 Wikiwijs‑lessen als canonieke baseline intact blijven, terwijl het systeem uitbreiding tot maximaal 40 lessen ondersteunt.

### Baseline‑behoud (Hard Requirements)
- **Baseline import "locked"**: de 21 Wikiwijs‑lessen worden 1:1 geïmporteerd. Tekstinhoud is in versie **v1.0** niet wijzigbaar (alleen vormgeving/markup).
- **Volgorde 1‑op‑1**: de oorspronkelijke lesvolgorde blijft onveranderd en traceerbaar.
- **Geen splits**: baseline‑lessen worden nooit gesplitst in A/B delen.

### Lesson Types
| Type | Omschrijving | Locked? |
|---|---|---|
| `baseline` | Originele Wikiwijs‑les, 1:1 geïmporteerd | Ja (`baselineLocked: true`) |
| `inserted` | Nieuwe les ingevoegd tussen bestaande lessen | Nee |
| `extension` | Nieuwe les toegevoegd na de baseline reeks | Nee |

### Uitbreidingsmodel (naar max 40 lessen)
Het curriculum kan groeien van 21 naar maximaal 40 lessen via:
- **Inserted lessen**: ingevoegd tussen baseline lessen (bijv. verdieping, praktijoefening, mediafragment)
- **Extension lessen**: toegevoegd na de baseline reeks (bijv. extra modules, projecten)

### Ordering Systeem
Lessen gebruiken een `orderIndex` met stappen van 1000:
- Baseline les 1 → orderIndex 1000, les 2 → 2000, ..., les 21 → 21000
- Inserted les tussen 1 en 2 → orderIndex 1500
- Extension les na 21 → orderIndex 22000+

Dit maakt invoegen op elk punt mogelijk zonder hernummering.

### Block types en timingmodel
Elke les bestaat uit een reeks blocks met een **verwachte tijdsduur** (voor planning, pacing en analytics).

| Block type | Doel | Richttijd (indicatief) | Data-output |
|---|---|---:|---|
| Tekst | uitleg/instructie | 2–6 min | gelezen/scroll, highlights |
| Video | context/voorbeeld | 3–10 min | kijktijd, checkpoints |
| Audio | luisteren/reflectie | 2–8 min | luistertijd |
| Afbeelding | visualisatie | 1–3 min | bekeken |
| Quiz | formatieve check | 3–8 min | antwoorden, score |
| Opdracht | toepassen | 5–20 min | inlevering/criteria |
| Transcript | bron + analyse | 2–6 min | annotaties/vraagkoppeling |

### Resultaat- en beoordelingsmodellen per les
Resultaten moeten **per les kunnen verschillen** en daarom **getypeerd** opgeslagen worden (union‑model).  

| Result type | Gebruik | Voorbeeld velden | UI feedback |
|---|---|---|---|
| `grade` (0–10) | cijfer | `value: 7.4` | “Je score is 7,4—sterk!” |
| `pass_fail` (ja/nee) | voldaan | `passed: true` | “Voldaan ✅” |
| `sufficient` (V/O) | voldoende/onv | `sufficient: false` | “Nog niet voldoende—probeer opnieuw” |
| `completed` (boolean) | afronding | `completed: true` | “Afgerond 🎉” |

### Micro‑feedback, badges en gamification
Gamification moet motiveren zonder kinderachtig te worden:
- **Streak**: alleen voor “consistente inzet” (bijv. 3 weken achtereen minimaal 1 block‑set afgerond).
- **Badges**: gekoppeld aan leerdoelen (bijv. “Sterk wachtwoord”, “Nepnieuws speurneus”).
- **Levels**: samengestelde voortgang (bijv. Level 1 = lessen 1‑5 afgerond).  
Alles moet **uitschakelbaar per school/klas** (policy setting).

## Leerlingervaring
De leerlingomgeving is na login een **minimal‑distraction flow**.

### Kern UX‑principes
- **Verticale flow per les**: 1 hoofdpaneel, scroll/“snap” naar volgende block.
- **Focus Mode**: dempt navigatie, toont “volgende stap” en een subtiele voortgangsbalk.
- **AI‑Buddy in context**: per block drie knoppen:
  - **Leg uit** (simpeler/extra uitleg),
  - **Vertaal** (UI‑taal en/of blocktekst),
  - **Voorbeeld** (concreet voorbeeld of stappenplan).  
- **Instant micro‑feedback**: na acties (quiz/keuze/reflectie) één korte bevestiging + “wat nu”.

### Schermenlijst leerling
- **Login / account aanmaken** (Firebase Auth).
- **Dashboard**: “Wat staat open?” + “Waar was ik?” + voortgang per les (status: niet gestart / bezig / klaar).
- **Les view (vertical flow)**: blocks, voortgang, hervatten op laatst opgeslagen positie.
- **Quiz modal / inline quiz**: snelle interactie, directe feedback, retry‑optie.
- **Profiel**: taal, toegankelijkheidsopties (tekstgrootte, contrast), privacy‑instellingen (analytics opt‑out indien beschikbaar).
- **Notificaties** (optioneel, mvp‑light): “les opengezet”, “bijna klaar”.

### Toegankelijkheid en meertaligheid
- **WCAG‑gericht**: toetsenbordnavigatie, screenreader labels, kleurcontrast, video‑captions waar mogelijk.
- **Meertalig**:
  - UI‑strings via i18n,
  - AI‑Buddy kan block‑uitleg in leerlingtaal geven, maar **output** (bij opdrachten) kan schoolinstelling volgen (bijv. “antwoord in NL”).

### UI‑flow (mermaid)
```mermaid
flowchart TD
A[Login]-->B[Dashboard]
B-->C[Open Les]
C-->D[LesFlow: Blocks]
D-->E{Quiz/Opdracht?}
E--Ja-->F[Antwoord + Feedback]
E--Nee-->G[Volgende block]
F-->G-->H[Voortgang opgeslagen]-->B
```

## Administratorervaring
De admin‑omgeving is een **content‑OS**: maken, verrijken, publiceren, analyseren.

### Admin schermenlijst
- **Admin login**
- **Lessenoverzicht**: zoek/filter, status (draft/published), versie, baseline‑lock indicator.
- **Block‑editor (Notion‑stijl)**: blocks toevoegen, ordenen, hergebruiken; templates.
- **Media browser**: zoeken, preview, fragmentselectie, trim, metadata, attach.
- **AI‑paneel**: acties per selectie/block/les; job‑status; kosteninschatting.
- **Publish workflow**: draft → review → publish; rollback.
- **Klassen & gebruikers**: roster import (CSV), rollen, reset, voortgang.
- **Analytics dashboard**: heatmaps, drop‑off, moeilijkheid, item‑analyse.
- **Instellingen**: privacy, gamification toggles, AI budget/limits, export.

### Editor‑eisen en AI‑acties
Editor moet block‑based WYSIWYG zijn met “AI actions” die contextueel werken (per block of selectie).

| AI‑actie | Input | Output | Opslag |
|---|---|---|---|
| Tekst genereren | prompt + leerdoel | nieuw tekstblock | `lessonBlocks` |
| Herschrijven | geselecteerde tekst | verbeterde versie | versie in editor |
| NT2 versimpelen | tekst + niveau | aangepaste tekst | variant |
| Quiz genereren | leerdoel + tekst/transcript | quizblocks | `lessonBlocks` |
| Vertalen | tekst + taal | vertaalde variant | i18n/variant |
| Samenvatten | video/transcript/les | summary block | `lessonBlocks` |
| Moeilijkheid taggen | les/blokken | tags + schatting tijd | `lessons` |
| Lesvarianten | baseline + doelgroep | variant‑track | `lessonVariants` (optioneel) |
| Afbeelding (Nana Banana) | prompt | image asset | Storage + ref |

## Data, architectuur en Firestore‑schema
### Tech stack en deploy
- Frontend: **React + TypeScript + Vite**.
- Hosting: **Firebase Hosting**.
- Backend: **Firebase Auth**, **Firestore**, **Storage**, **Cloud Functions**.
- Integraties via **Functions‑proxy** (en optioneel een Node microservice als CORS/auth/streaming dit vereist).
- CI/CD: Cloud Build/GitHub Actions → preview deploy → prod.
- Monitoring: Firebase/Google Cloud logs + error reporting; AI job metrics in Firestore.

### Firestore: collections en kernvelden
| Collection | Doel | Belangrijkste velden |
|---|---|---|
| `users` | identiteiten/rollen | `role`, `name`, `email`, `locale`, `classIds[]` |
| `classes` | klasstructuur | `name`, `schoolId`, `teacherIds[]`, `studentIds[]` |
| `lessons` | lesmetadata | `title`, `orderIndex`, `published`, `origin`, `baselineLocked`, `durationMin`, `tags[]`, `versionId` |
| `lessonBlocks` | blocks (genormaliseerd) | `lessonId`, `type`, `data`, `order`, `timeEstimateSec` |
| `progress` | per leerling per les | `uid`, `lessonId`, `status`, `lastBlockId`, `result` |
| `mediaReferences` | media in lessen | `provider`, `assetId`, `clipInOut`, `embedUrl`, `rights`, `metadata` |
| `aiJobs` | async AI taken | `kind`, `status`, `input`, `output`, `costEstimate`, `retries`, `error` |

### Voorbeeld documenten (JSON)
```json
// users/{uid}
{
  "role": "student",
  "name": "Voornaam Achternaam",
  "email": "leerling@school.nl",
  "locale": "nl-NL",
  "classIds": ["class_1"],
  "createdAt": "2026-03-27T10:00:00Z"
}
```

```json
// lessons/{lessonId}
{
  "title": "Les 14: Nepnieuws en betrouwbare bronnen",
  "order": 14,
  "published": true,
  "baselineLocked": true,
  "durationMin": 45,
  "tags": ["mediawijsheid"],
  "versionId": "v1.0",
  "updatedAt": "2026-03-27T10:00:00Z"
}
```

```json
// lessonBlocks/{blockId}
{
  "lessonId": "lesson_14A",
  "type": "quiz",
  "order": 6,
  "timeEstimateSec": 300,
  "data": {
    "question": "Wat is het verschil tussen feit en mening?",
    "choices": ["...", "...", "..."],
    "correctIndex": 1,
    "explanation": "..."
  }
}
```

```json
// progress/{uid}/lessons/{lessonId}
{
  "status": "in_progress",
  "lastBlockId": "block_6",
  "result": { "type": "grade", "value": 7.4 },
  "answers": [{ "blockId": "block_6", "answer": 1, "correct": true }],
  "updatedAt": "2026-03-27T10:30:00Z"
}
```

```json
// mediaReferences/{refId}
{
  "provider": "beeldengeluidopschool",
  "assetId": "2102110270320954531",
  "clipInOut": { "inSec": 270, "outSec": 330 },
  "embedUrl": "provider-embed-url",
  "rights": { "useCase": "education", "constraints": ["no_public_redistribution"] },
  "metadata": { "title": "BRUGKLAS: Rot op met je social media", "date": "2021-10-27" }
}
```

```json
// aiJobs/{jobId}
{
  "kind": "quiz_from_transcript",
  "status": "queued",
  "input": { "lessonId": "lesson_14B", "mediaRefId": "ref_123", "difficulty": "low" },
  "output": null,
  "costEstimate": { "usd": 0.20, "tokensIn": 2000, "tokensOutMax": 800 },
  "retries": 0,
  "createdBy": "admin_uid",
  "createdAt": "2026-03-27T10:40:00Z"
}
```

### Firestore ER diagram (mermaid)
```mermaid
erDiagram
  users ||--o{ progress : has
  classes ||--o{ users : enrolls
  lessons ||--o{ lessonBlocks : contains
  lessons ||--o{ mediaReferences : uses
  users ||--o{ aiJobs : creates
```

## Media- en AI‑integraties
### Beeld & Geluid en onderwijscollectie
- De onderwijscollectie stelt **200.000+ programmatitels** beschikbaar voor gebruik in de klascontextciteturn0search6.
- Het platform hanteert **gebruiksvoorwaarden** voor rechtmatig gebruikciteturn0search1 en ondersteunt (via tutorials) het **knippen van fragmenten**citeturn0search8.  
PRD‑eis: het systeem bewaart bij elk fragment minimaal **bron, rechtencontext, en clip‑in/out** zodat hergebruik compliant blijft.

### DAAN/CLARIAH Media Suite
- De Media Suite is volgens de documentatie **API‑gedreven** (o.a. search/collections/annotation/enrichment)citeturn0search22.
- In de resource viewer kan (indien ASR verwerkt) een **interactief transcript** beschikbaar zijnciteturn0search16.  
PRD‑eis: transcript‑ophalen moet “best effort” zijn (afhankelijk van bron/processingstatus).

### MediaMatch (edwh)
Er zijn geen publieke API‑docs meegeleverd; daarom is dit in de PRD **“API‑onzeker”**:
- **Primary**: vraag EDWH/organisatoren om officiële API/SDK + auth methode (key/OAuth/SAML).
- **Implementation approach**: bouw een **server‑side proxy** (Functions of Node service) die:
  1) auth afhandelt,  
  2) zoekopdrachten uitvoert,  
  3) embed/asset metadata teruggeeft,  
  4) (optioneel) clip‑requests orkestreert.

### API‑integratiecontract (platform‑eigen)
Zelfs als de provider‑API varieert, definieert ons platform een stabiel intern contract:

**Proxy endpoints (intern)**
- `GET /api/media/search?provider=...&q=...&filters=...`
- `GET /api/media/item/:provider/:id`
- `POST /api/media/clip` body: `{provider,id,inSec,outSec}`
- `GET /api/media/transcript/:provider/:id?clipRef=...`
- `POST /api/media/attach` body: `{lessonId, mediaRef, placement}`

**Fallback als API ontbreekt**
- Upload media handmatig naar **Firebase Storage** (alleen als rechten dit toestaan) + verplicht `mediaReferences.rights` veld.
- Embed via provider‑share/iframe wanneer toegestaan; zo min mogelijk herhosten.

### Rechten- en metadata handling
Elke `mediaReference` moet minimaal:
- `provider` + `assetId`,
- `rights.useCase` (education), `constraints[]`,
- `sourceAttribution` (title, broadcaster, datum),
- `clipInOut`,
- `transcriptStatus` (none/requested/available/failed) bevatten.  
Voor privacy rond beeldmateriaal in onderwijscontext: volg AVG/GDPR‑principes; de AP wijst scholen op toestemming/grondslagen bij beeldmateriaal in onderwijsciteturn0search13.

### AI‑flows en serverless functies
AI wordt server‑side aangeroepen om keys, logging en rate limits te beschermen.

**Synchronous Functions (snelle acties)**
- `POST /api/ai/rewrite` (selectie → rewrite/NT2)
- `POST /api/ai/translate`
- `POST /api/ai/summarize`
- `POST /api/ai/image` (Nana Banana via OpenRouter; output → Storage)

**Async Functions (langere jobs)**
- `POST /api/ai/jobs` → maakt `aiJobs` aan (status `queued`)
- Worker Function (trigger op `aiJobs.status=queued`) → `running` → `succeeded/failed`
- Retry policy: exponential backoff; max `retries=3`; idempotency via `jobHash`.

**aiJobs status machine**
`queued` → `running` → (`succeeded` | `failed` | `cancelled`) + `retry_scheduled`.

**Kosten & rate limiting**
- Log `tokensIn/tokensOutMax`, model, costEstimate.
- Budget per school/tenant/per dag (hard stop).
- OpenRouter heeft pay‑as‑you‑go zonder lock‑in volgens pricing infociteturn2search5 en hanteert fees bij credit purchases volgens FAQciteturn2search9.

### AI‑media flow (mermaid)
```mermaid
flowchart LR
  A[Admin zoekt media]-->B[Preview + selecteer item]
  B-->C[Trim clip (in/out)]
  C-->D[Attach aan les]
  D-->E[Transcript request]
  E-->F[aiJob: analyze transcript]
  F-->G[Genereer blocks: summary/quiz/vragen]
  G-->H[Admin review + publish]
  H-->I[Leerling consumeert lesflow]
```

## Security, privacy, kosten en implementatie
### Security & privacy requirements
- **Role‑based access control**: `student` vs `admin`.
- **Firebase Rules outline**:
  - Students: read published lessons, write eigen `progress`, read eigen profiel.
  - Admins: full CRUD op lessons/blocks/mediaRefs, read analytics aggregaties, manage classes/users.
- **GDPR**:
  - Dataminimalisatie (geen onnodige persoonsgegevens),
  - Retentiebeleid (bijv. anonimiseer voortgang na X maanden),
  - Opt‑out voor analytics waar mogelijk,
  - Audit trail voor admin edits (wie/wat/wanneer).
- **Secrets**: OpenRouter key en eventuele media‑API keys uitsluitend server‑side (Functions secrets).
- **Logging**: function logs + audit logs; geen ruwe leerlingtekst naar logs.

### Kosteninschatting (pilot 500 leerlingen)
Ruwe bandbreedtes, afhankelijk van gebruikspatronen en media‑strategie:
- **Firebase/Firestore/Functions/Storage**:
  - Free quota bestaat (reads/writes/storage/egress), daarna pay‑as‑you‑go volgens Firebase pricingciteturn2search0; voor Storage is sinds 2026 een Blaze plan vereist om default bucket toegang te behoudenciteturn2search8.  
  - Richting: **€0–€200/maand** bij embed‑first media (weinig eigen storage) en gematigde Firestore reads/writes; hoger bij veel realtime analytics en large uploads.
- **OpenRouter**:
  - Variabel per model/tokens; richting **€25–€500/maand** bij features als NT2‑rewrite + quizgen + transcriptanalyse, met strikte budgets en caching; pricing/facturering via OpenRouterciteturn2search5turn2search9.
- **Bandbreedte**:
  - Embed via Beeld & Geluid reduceert eigen egress; eigen hosting van video’s verhoogt kosten en rechtenrisico.

### Implementatieplan voor Antigravity
Per fase: deliverables, acceptance criteria, effort (ideal dev days) en kern testcases.

#### Phase 0 discovery en baseline import
Deliverables:
- Wikiwijs JSON export + baseline importscript.
- 21 lessen 1:1 geïmporteerd als baseline in Firestore.
- Systeem voorbereid voor uitbreiding tot max 40 lessen.

Acceptance criteria:
- Exact 21 baseline lessen in Firestore met `origin: 'baseline'`, `baselineLocked: true`.
- `orderIndex` loopt van 1000 t/m 21000 in stappen van 1000.
- Content 1:1 behouden, geen splits, geen herschrijvingen.

Effort: 2–3 dev days.
Testcases: exact 21 lessen; baseline volgorde reproduceerbaar; content ongewijzigd.

#### Phase 1 MVP hackathon
Deliverables:
- Firebase project + Auth (student/admin).
- Student dashboard + render **1 les** uit Firestore (blocks: text + video embed).
- Progress save (status + lastBlock) per student.
- Admin mini‑editor: text block edit + video URL/embed attach + publish toggle.

Acceptance criteria:
- Student kan inloggen, open les zien, les openen, voortgang wordt opgeslagen en hervat.
- Admin kan een les publiceren en student ziet alleen gepubliceerde/open lessen.

Effort: 5–7 dev days.
Testcases:
- Auth flows (login/logout/reset).
- Security rules: student kan geen andere student progress lezen.
- Publish gating werkt.

#### Phase 2 core platform
Deliverables:
- Volledige block‑editor (alle block types).
- AI‑tools (OpenRouter) in editor: rewrite/NT2/quiz/translate/summary + image gen.
- Media browser + search integration (proxy) + attach + trim + transcript request.
- Quiz blocks + scoring + result type opslag.
- Analytics v1: completion per les, basic drop‑off.

Acceptance criteria:
- Admin kan end‑to‑end: media zoeken → clip → transcript → quiz genereren → publish.
- Leerling kan quiz maken; result wordt correct getypeerd opgeslagen.

Effort: 15–25 dev days.
Testcases:
- aiJobs lifecycle + retries.
- Media attach metadata compleet (rights, attribution, in/out).
- Quiz scoring correct; result types correct.

#### Phase 3 polish en schaal
Deliverables:
- Accessibility audit + fixes (WCAG).
- Gamification toggles + badges/streak logic.
- Export (CSV; opt. IMS Common Cartridge).
- Monitoring, alerts, load tests, deployment pipeline.
- Data retention tooling + opt‑out flows.

Acceptance criteria:
- Platform bruikbaar met keyboard/screenreader.
- 500 leerlingen pilot zonder performance issues.
- Exports correct en privacy‑compliant.

Effort: 10–15 dev days.
Testcases:
- Performance (TTFB, Firestore query load).
- Export correctness.
- Privacy opt‑out respected.

### Hackathon demo checklist (MVP)
Te tonen in 3–5 minuten:
- Student login → dashboard → open les → verticale flow → voortgang opgeslagen (refresh/hervat).
- Admin login → les bewerken (tekst) → video embed toevoegen → publish → student ziet update.
- (Optioneel wow) AI rewrite knop op 1 tekstblock + resultaat zichtbaar in editor.
- (Optioneel wow) Media search preview (stub/proxy) + attach metadata.

### Open follow‑ups (vereist voor implementatie)
- Officiële **MediaMatch(edwh)** API/SDK, auth methode, rate limits, embedding‑policy.
- Beeld & Geluid op school: embed/clip API beschikbaarheid versus UI‑only; transcript‑toegang per asset.
- DAAN/CLARIAH: API keys, toegangsrechten, endpoint base URLs, transcript retrieval methode.
- OpenRouter key + gekozen modellen (kosten/kwaliteit) + Nana Banana capability details.
- School privacy‑policy (GDPR grondslag), retentieperiode, analytics opt‑out policy.
- Firebase billing (Blaze) enablement en budget alerts.