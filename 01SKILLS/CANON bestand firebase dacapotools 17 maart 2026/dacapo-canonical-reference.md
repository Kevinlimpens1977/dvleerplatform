# DaCapo Canonical Reference

> **Versie:** 1.0.0 — **Datum:** 17 maart 2026
> **Bron:** Live analyse van `dacapotools-vertaalapp` + bestaande Knowledge Items
> **Doel:** Zelfstandige, complete blauwdruk voor het bouwen van nieuwe DaCapo-apps

---

## Inhoudsopgave

1. [Overview](#1-overview)
2. [Firestore Structuur](#2-firestore-structuur)
3. [User Model](#3-user-model)
4. [App Registry](#4-app-registry)
5. [Credits Systeem](#5-credits-systeem)
6. [Class Structuur](#6-class-structuur)
7. [Naming Conventions](#7-naming-conventions)
8. [Frontend Data Flow](#8-frontend-data-flow)
9. [Security / Rules](#9-security--rules)
10. [Template Nieuwe App: VertaaltjeLeren](#10-template-nieuwe-app-vertaaltjeleren)
11. [Do's & Don'ts](#11-dos--donts)
12. [Quick Start](#12-quick-start)

---

# 1. OVERVIEW

## Wat is de DaCapo Canon

De DaCapo Canon is het **verplichte architectuur-raamwerk** voor alle applicaties binnen het DaCapo Tools ecosysteem. Het garandeert dat elke nieuwe app:

- Dezelfde Firebase backend deelt (project: `dacapo-toolbox`)
- Dezelfde authenticatie-sessie hergebruikt (Single Sign-On)
- Dezelfde data-isolatie volgt per app
- Dezelfde credit-mechanismen respecteert
- Visueel consistent is met het DaCapo design system

## Kernprincipes

| # | Principe | Uitleg |
|---|---------|--------|
| 1 | **Unified Backend** | Alle apps draaien op hetzelfde Firebase project (`dacapo-toolbox`). Geen aparte projecten. |
| 2 | **App-Centrische Isolatie** | Elke app is een "eiland" onder `/apps/{appId}`. Data lekt niet tussen apps. |
| 3 | **Expliciet boven Impliciet** | Geen aannames in code. Config moet in Firestore staan of de functie faalt hard. |
| 4 | **Server-Side Sovereignty** | Credits en gevoelige rollen worden ALLEEN gemuteerd via Cloud Functions. |
| 5 | **Documenten boven Nested Maps** | Gebruik sub-collecties, geen diepe JSON-nesting. |
| 6 | **Auditability** | Elke credit-mutatie genereert een ledger-entry. Geen "silent" wijzigingen. |
| 7 | **Zero Creativity** | Afwijkingen van de canon zijn bugs, geen features. |

## Waarom deze structuur bestaat

Het DaCapo platform groeit met meerdere apps (Vertaalapp, Paco Generator, Nieuwsbrief Generator, K-Ready Converter, Planner, VertaaltjeLeren, etc.). Zonder strikte standaardisatie:

- Raken Firestore paths inconsistent → data is niet vindbaar
- Dupliceren apps hun eigen auth-logica → security gaps
- Kunnen credits niet cross-app gevalideerd worden → exploitability
- Wordt onderhoud exponentieel duurder → technische schuld

---

# 2. FIRESTORE STRUCTUUR

> [!IMPORTANT]
> Dit is het meest kritieke hoofdstuk. **Elke afwijking van deze paden is een bug.**

## 2.1 Top-Level Structuur

```
Firestore Root
├── /users/{uid}                         ← Global User Profiles
├── /apps/{appId}                        ← App Registry (container)
│   ├── /apps/{appId}/config/general     ← App metadata
│   ├── /apps/{appId}/config/costs       ← CostConfig contract
│   ├── /apps/{appId}/config/ui          ← Frontend-specifieke config
│   ├── /apps/{appId}/users/{uid}        ← Per-user app state
│   ├── /apps/{appId}/creditLedger/      ← Append-only audit log
│   ├── /apps/{appId}/users/{uid}/classes/{classId}  ← User's classes
│   ├── /apps/{appId}/sessions/{token}   ← Chat sessions (legacy)
│   ├── /apps/{appId}/classrooms/{token} ← Classroom sessions
│   │   ├── /messages/{messageId}        ← Chat messages
│   │   └── /participants/{deviceId}     ← Student registrations
│   └── ...                              ← App-specifieke subcollecties
└── /system/config                       ← Platform-brede config
```

## 2.2 `/users/{uid}` — Global User Profile

**Doel:** Platform-brede gebruikersdata, gedeeld tussen alle apps.

```json
{
  "email": "j.jansen@stichtinglvo.nl",
  "displayName": "J. Jansen",
  "globalRole": "user",
  "createdAt": "Timestamp",
  "lastLoginAt": "Timestamp"
}
```

| Veld | Type | Verplicht | Omschrijving |
|------|------|-----------|-------------|
| `email` | `string` | ✅ | Firebase Auth email |
| `displayName` | `string` | ❌ | Weergavenaam |
| `globalRole` | `string` | ✅ | `"admin"` \| `"user"` |
| `createdAt` | `Timestamp` | ✅ | Account aanmaak |
| `lastLoginAt` | `Timestamp` | ❌ | Laatste login |

## 2.3 `/apps/{appId}` — App Document

**Doel:** Registreer een app in het systeem. Het document zelf bevat minimale velden.

```json
{
  "appId": "vertaalapp",
  "createdAt": "Timestamp"
}
```

> [!WARNING]
> Voeg GEEN extra velden toe aan het root app-document. Alles hoort in de `config/` sub-collectie.

## 2.4 `/apps/{appId}/config/general` — App Metadata

**Doel:** Beschrijvende informatie over de app.

```json
{
  "name": "DaCapo Vertaalapp",
  "description": "Realtime vertaling voor het digibord",
  "icon": "translate",
  "isEnabled": true,
  "version": "1.0.0"
}
```

| Veld | Type | Verplicht | Omschrijving |
|------|------|-----------|-------------|
| `name` | `string` | ✅ | Display naam |
| `description` | `string` | ✅ | Korte beschrijving |
| `icon` | `string` | ❌ | Material Symbols icon naam |
| `isEnabled` | `boolean` | ✅ | App aan/uit schakelaar |
| `version` | `string` | ❌ | Semantische versie |

## 2.5 `/apps/{appId}/config/costs` — CostConfig Contract

**Doel:** Definitieve prijslijst voor alle AI-acties. **De Cloud Function leest DIT document om kosten te berekenen. De client mag hier NOOIT naar schrijven.**

```json
{
  "actions": {
    "translate": {
      "cost": 0.01,
      "unit": "word",
      "description": "Kosten per vertaald woord"
    },
    "generate_image": {
      "cost": 2,
      "unit": "image",
      "description": "Kosten per gegenereerde afbeelding"
    }
  },
  "metadata": {
    "currency": "credits",
    "updatedAt": "Timestamp",
    "updatedBy": "uid"
  }
}
```

| Veld | Type | Verplicht | Validatie |
|------|------|-----------|----------|
| `actions` | `map` | ✅ | Minimaal 1 actie |
| `actions.{name}.cost` | `number` | ✅ | `>= 0` |
| `actions.{name}.unit` | `string` | ✅ | `"word"` \| `"image"` \| `"minute"` \| `"request"` |
| `metadata.currency` | `string` | ✅ | Altijd `"credits"` |

> [!CAUTION]
> **Hard Fail:** Als dit document ontbreekt bij een Cloud Function aanroep, MOET de functie crashen met `INTERNAL - Missing Cost Configuration`. Er mag NOOIT een default cost van 0 worden aangenomen.

## 2.6 `/apps/{appId}/users/{uid}` — User App State

**Doel:** App-lokale staat per gebruiker (credits, rollen, usage).

```json
{
  "credits": 100000,
  "role": "user",
  "totalUsedAllTime": 5420,
  "totalUsedThisMonth": 320,
  "lastResetMonth": "2026-03",
  "status": "active",
  "createdAt": "Timestamp",
  "updatedAt": "Timestamp"
}
```

| Veld | Type | Verplicht | Omschrijving |
|------|------|-----------|-------------|
| `credits` | `number` | ✅ | Huidige credit-balans |
| `role` | `string` | ✅ | `"user"` \| `"administrator"` \| `"supervisor"` |
| `totalUsedAllTime` | `number` | ✅ | Cumulatief verbruik |
| `totalUsedThisMonth` | `number` | ✅ | Verbruik deze maand |
| `lastResetMonth` | `string` | ✅ | `"YYYY-MM"` voor idempotente reset |
| `status` | `string` | ✅ | `"active"` \| `"blocked"` |
| `createdAt` | `Timestamp` | ✅ | Eerste init |
| `updatedAt` | `Timestamp` | ✅ | Laatste mutatie |

## 2.7 `/apps/{appId}/creditLedger/` — Audit Log

**Doel:** Onveranderlijke (append-only) log van elke credit-mutatie.

```json
{
  "uid": "abc123",
  "appId": "vertaalapp",
  "delta": -5,
  "balanceAfter": 99995,
  "reason": "taalchat_translation",
  "source": "translateChatMessage",
  "chatMessageId": "msg_xyz",
  "wordCount": 42,
  "costPerUnit": 0.01,
  "costConfigRef": "apps/vertaalapp/config/costs",
  "createdAt": "Timestamp"
}
```

| Veld | Type | Verplicht | Omschrijving |
|------|------|-----------|-------------|
| `uid` | `string` | ✅ | Gebruiker |
| `appId` | `string` | ✅ | App identifier |
| `delta` | `number` | ✅ | Negatief = verbruik, positief = opwaarderen |
| `balanceAfter` | `number` | ✅ | Balans na mutatie |
| `reason` | `string` | ✅ | Machine-leesbare actie-naam |
| `source` | `string` | ✅ | Cloud Function naam |
| `costConfigRef` | `string` | ✅ | Pad naar gebruikte costs config |
| `createdAt` | `Timestamp` | ✅ | Mutatie-timestamp |

---

# 3. USER MODEL

## 3.1 Relatie Auth ↔ Firestore

```mermaid
graph TD
    A[Firebase Auth] -->|uid| B["/users/{uid}"]
    A -->|uid| C["/apps/{appId}/users/{uid}"]
    A -->|Custom Claims| D["supervisor: true"]
    B -->|Global Profile| E["email, globalRole"]
    C -->|App-lokale state| F["credits, role, usage"]
```

**Twee niveaus van user data:**

1. **Global** (`/users/{uid}`): Platform-breed profiel (naam, email, globalRole)
2. **Per-app** (`/apps/{appId}/users/{uid}`): App-specifieke staat (credits, rol, usage)

## 3.2 User Document Structuur

Bij login worden BEIDE documenten aangemaakt/gevalideerd door de `initAppUser` Cloud Function:

```
Auth Session (Firebase Auth)
  └── uid: "abc123"
      ├── /users/abc123                     ← Global profiel
      └── /apps/vertaalapp/users/abc123     ← App-specifiek
```

## 3.3 Rollen Hiërarchie

| Rol | Scope | Verificatie | Rechten |
|-----|-------|-------------|---------|
| **user** | Per-app | `/apps/{appId}/users/{uid}.role` | Eigen data CRUD |
| **administrator** | Per-app | `/apps/{appId}/users/{uid}.role` | App-breed CRUD |
| **supervisor** | Platform-breed | `request.auth.token.supervisor === true` (Custom Claim) | Onbeperkt |

> [!CAUTION]
> Supervisor-status mag **NOOIT** afgeleid worden uit Firestore documenten of email-patronen. Alleen via Custom Claims in het ID token.

### Frontend Role Config

```javascript
// src/config/roles.js
export const ROLES = {
    USER: 'user',
    ADMIN: 'administrator',
    SUPERVISOR: 'supervisor'  // Platform-level, via custom claim
};

export const PERMISSIONS = {
    CREDITS_VIEW_OWN: [ROLES.USER, ROLES.ADMIN, ROLES.SUPERVISOR],
    CREDITS_VIEW_ALL: [ROLES.ADMIN, ROLES.SUPERVISOR],
    CLASSES_MANAGE: [ROLES.USER, ROLES.ADMIN, ROLES.SUPERVISOR],
    // App-specifieke permissions toevoegen hier
};
```

---

# 4. APP REGISTRY

## 4.1 Hoe apps geregistreerd worden

Elke nieuwe app wordt geregistreerd via:

1. **Firestore document:** `/apps/{appId}` met minimaal `appId` en `createdAt`
2. **Config sub-collectie:** `config/general` en `config/costs` worden aangemaakt
3. **Code-First Seeding:** Via een `seedApp(appId)` script, NIET handmatig via console

## 4.2 Gebruik van appId

De `appId` is de **universele identifier** die door het hele systeem loopt:

| Locatie | Gebruik |
|---------|---------|
| **Firestore paden** | `/apps/{appId}/users/...` |
| **Cloud Functions** | `request.data.appId` parameter |
| **Frontend context** | `AppContext.jsx` → `CANONICAL_APP_ID` |
| **Service layer** | `const APP_ID = 'vertaalapp'` |
| **Vite base path** | `/vertalen/` (productie URL-pad) |

### ⚠️ AppId Nesting Rule

```jsx
// CORRECT — AppProvider BUITEN AuthProvider
<ThemeProvider>
  <AppProvider>      {/* ← Buitenste provider */}
    <AuthProvider>   {/* ← Kan useApp() aanroepen */}
      <BrowserRouter>
        ...
      </BrowserRouter>
    </AuthProvider>
  </AppProvider>
</ThemeProvider>
```

De `AppProvider` MOET buiten `AuthProvider` staan, zodat `AuthContext` toegang heeft tot `appId` via `useApp()`.

### AppContext Implementatie (Canon)

```javascript
// src/context/AppContext.jsx
import { createContext, useContext } from 'react';

export const CANONICAL_APP_ID = "vertaalapp"; // ← ENIGE PLEK om ID te wijzigen

export const AppContext = createContext({ appId: CANONICAL_APP_ID });

export const useApp = () => {
    const context = useContext(AppContext);
    if (!context) return { appId: CANONICAL_APP_ID };
    return context;
};

export function AppProvider({ children }) {
    return (
        <AppContext.Provider value={{ appId: CANONICAL_APP_ID }}>
            {children}
        </AppContext.Provider>
    );
}
```

## 4.3 Naming Regels voor appId

| Regel | Voorbeeld ✅ | Fout ❌ |
|-------|-------------|---------|
| Lowercase | `vertaalapp` | `VertaalApp` |
| Geen spaties | `vertaaltjeleren` | `vertaaltje leren` |
| Geen speciale tekens | `nieuwsbrief` | `nieuwsbrief-gen` |
| Kort en beschrijvend | `paco` | `paco_generator_v2` |
| Stabiel (nooit hernoemen) | `vertaalapp` | — |

---

# 5. CREDITS SYSTEEM

## 5.1 Credits Structuur

Credits worden bijgehouden per user PER app:

```
/apps/{appId}/users/{uid}
  ├── credits: 100000          ← Huidige balans
  ├── totalUsedAllTime: 5420   ← Cumulatief
  ├── totalUsedThisMonth: 320  ← Deze maand
  └── lastResetMonth: "2026-03" ← Idempotente reset
```

### Frontend Credits Config

```javascript
// src/config/appCredits.js
export const APP_CREDITS_CONFIG = {
    appId: 'vertaalapp',
    appName: 'Vertaalapp',
    hasCredits: true,
    maxCredits: 10000,
    creditUnit: 'woord',
    creditUnitPlural: 'woorden',
    description: 'Realtime vertaling voor het digibord'
};
```

## 5.2 Ledger

Elke mutatie wordt ALTIJD gelogd in de append-only `creditLedger` sub-collectie (zie §2.7).

**Integriteits-check:** De som van alle `delta`-waarden in de ledger MOET overeenkomen met het verschil tussen de initiële balans en `credits`.

## 5.3 consumeCredits Flow

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant CF as Cloud Function
    participant FS as Firestore

    FE->>CF: consumeCredits({ appId, wordsUsed })
    CF->>FS: Read /apps/{appId}/config/costs
    Note over CF: Hard Fail als costs ontbreekt
    CF->>FS: Transaction START
    CF->>FS: Read /apps/{appId}/users/{uid}
    Note over CF: Check credits >= benodigde kosten
    CF->>FS: Update users/{uid}.credits -= kosten
    CF->>FS: Write creditLedger/{entry}
    CF->>FS: Transaction COMMIT
    CF->>FE: { success: true, creditsAfter: 99995 }
    FE->>FE: setCredits(creditsAfter)
```

### Consumption Strategies

| Strategie | Wanneer | Gedrag |
|-----------|---------|--------|
| **Blocking** (standaard) | Hoge kosten (image gen) | Actie mislukt als credits onvoldoende |
| **Non-Blocking** (Priority-UX) | Lage latency features (chat) | Actie wordt uitgevoerd, credit-fout wordt gelogd maar blokkeert niet |

### Fan-out Billing (Multi-actie)

Bij Klassenchat vertaalt één bericht naar meerdere talen. Credit consumption per succesvolle vertaling:

```javascript
for (let i = 0; i < Math.max(1, successCount); i++) {
    await consumeChatCredits(appId, uid, wordCount, costConfig, `${messageRef.id}_${i}`);
}
```

## 5.4 Cloud Functions Rol

| Functie | Locatie | Doel |
|---------|---------|------|
| `initAppUser` | Gedeeld (dacapo-toolbox) | User doc aanmaken + maandelijkse reset |
| `getCredits` | Gedeeld (dacapo-toolbox) | Credit-balans ophalen |
| `consumeCredits` | Per-app of gedeeld | Credits verbruiken + ledger schrijven |

> [!IMPORTANT]
> `initAppUser` en `getCredits` zijn **gedeelde Cloud Functions** die in het hoofdproject (`dacapo-toolbox`) draaien. Nieuwe apps hoeven deze NIET te implementeren — ze roepen ze aan via `httpsCallable`.

## 5.5 Monthly Reset

- Reset naar de `maxCredits` waarde op de 1e van elke maand
- Idempotent via `lastResetMonth` veld — meerdere logins triggeren geen dubbele reset
- Uitgevoerd door `initAppUser` Cloud Function

---

# 6. CLASS STRUCTUUR

## 6.1 Hoe klassen worden opgeslagen

Klassen zijn **per-user** sub-collecties:

```
/apps/{appId}/users/{uid}/classes/{classId}
```

> Niet op app-niveau! Elke docent beheert zijn eigen klassen.

## 6.2 Class Document

```json
{
  "name": "2MVT-A",
  "languages": ["tr", "ar", "uk", "pl"],
  "createdAt": "Timestamp",
  "updatedAt": "Timestamp"
}
```

| Veld | Type | Verplicht | Omschrijving |
|------|------|-----------|-------------|
| `name` | `string` | ✅ | Klasse naam (getrimd) |
| `languages` | `string[]` | ✅ | Array van ISO 639-1 taalcodes |
| `createdAt` | `Timestamp` | ✅ | Aanmaak-timestamp |
| `updatedAt` | `Timestamp` | ✅ | Laatste wijziging |

## 6.3 Relatie user ↔ class

```mermaid
graph TD
    A[Teacher Auth: uid] --> B["/apps/vertaalapp/users/{uid}"]
    B --> C["/apps/vertaalapp/users/{uid}/classes/"]
    C --> D["class-1: 2MVT-A"]
    C --> E["class-2: 3MVT-B"]
    D --> F["languages: [tr, ar, uk]"]
    E --> G["languages: [pl, de, fr]"]
```

## 6.4 ClassService Pattern (Canon)

```javascript
// src/services/ClassService.js
import { collection, doc, addDoc, updateDoc, deleteDoc, 
         onSnapshot, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

const APP_ID = 'vertaalapp';

// Collection reference
export const classesColRef = (uid) =>
    collection(db, 'apps', APP_ID, 'users', uid, 'classes');

// Document reference
export const classDocRef = (uid, classId) =>
    doc(db, 'apps', APP_ID, 'users', uid, 'classes', classId);

// Realtime subscription
export const subscribeClasses = (uid, callback, onError) => {
    const q = query(classesColRef(uid), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
        callback(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    }, onError);
};

// CRUD
export const createClass = async (uid, data) => {
    return (await addDoc(classesColRef(uid), {
        name: data.name.trim(),
        languages: data.languages,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    })).id;
};
```

## 6.5 useClasses Hook Pattern

```javascript
// src/hooks/useClasses.js
export function useClasses() {
    const { user } = useAuth();
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user?.uid) { setClasses([]); setLoading(false); return; }
        setLoading(true);
        return subscribeClasses(user.uid,
            (data) => { setClasses(data); setLoading(false); },
            (err) => { setLoading(false); }
        );
    }, [user?.uid]);

    return { classes, loading };
}
```

---

# 7. NAMING CONVENTIONS

## 7.1 Collection Naming

| Type | Conventie | Voorbeeld ✅ | Fout ❌ |
|------|----------|-------------|---------|
| Top-level collecties | `camelCase` | `creditLedger` | `credit_ledger`, `CreditLedger` |
| Sub-collecties | `camelCase` | `classes`, `messages` | `Classes`, `chat-messages` |
| Config docs | `camelCase`, vast | `general`, `costs`, `ui` | `appConfig`, `settings` |

## 7.2 Veldnamen

| Conventie | Voorbeeld ✅ | Fout ❌ |
|----------|-------------|---------|
| `camelCase` | `createdAt`, `teacherUid` | `created_at`, `TeacherUid` |
| Boolean prefix: `is`/`has` | `isEnabled`, `hasCredits` | `enabled`, `credits_active` |
| Timestamps eindigen op `At` | `createdAt`, `updatedAt`, `expiresAt` | `created`, `timestamp` |
| Counts eindigen op beschrijving | `totalUsedAllTime`, `nextStudentNumber` | `total`, `next` |

## 7.3 ID Regels

| Context | Format | Voorbeeld |
|---------|--------|----------|
| `appId` | Lowercase, geen speciale tekens | `vertaalapp`, `paco` |
| `uid` | Firebase Auth UID (automatisch) | `abc123def456` |
| `classId` | Firestore auto-generated | `Kx7mN2pQ...` |
| Session tokens | `{classId}-{langCode}-{timestamp}` | `Kx7m-tr-1710680400000` |
| Classroom tokens | `{classId}-{timestamp}` | `Kx7m-1710680400000` |
| Ledger entries | Firestore auto-generated | `auto()` |

## 7.4 Taal Keys

- Altijd ISO 639-1 codes: `"tr"`, `"ar"`, `"nl"`, `"de"`
- Special key: `"klassenchat"` voor multi-language modus
- Labels in het Nederlands: `"Turks"`, `"Arabisch"`, `"Nederlands"`

## 7.5 Consistentie Afspraken

| Afspraak | Regel |
|----------|-------|
| **Firebase region** | Altijd `europe-west1` |
| **Firebase project** | Altijd `dacapo-toolbox` |
| **Email suffix** | `@stichtinglvo.nl` |
| **Vite base path** | `'/{app-slug}/'` in productie, `'/'` in development |
| **Module system (CF)** | CommonJS (`require`) voor Cloud Functions |
| **Module system (FE)** | ESM (`import`) voor frontend |
| **Node.js versie** | 20 voor Cloud Functions |

---

# 8. FRONTEND DATA FLOW

## 8.1 Architectuur Overzicht

```mermaid
graph TB
    subgraph Providers
        TP[ThemeProvider]
        AP[AppProvider]
        AuP[AuthProvider]
    end
    
    subgraph Context
        AC[AppContext: appId]
        AuC[AuthContext: user, credits, login, logout, consumeCredits]
    end
    
    subgraph Services
        CS[ClassService]
        CF[Cloud Functions via httpsCallable]
    end
    
    subgraph Hooks
        UC[useClasses]
        UCS[useChatSessions]
    end
    
    subgraph Pages
        LP[LoginPage]
        DP[DashboardPage]
        CP[ClassesPage]
        DIG[DigibordPage]
    end
    
    TP --> AP --> AuP
    AP --> AC
    AuP --> AuC
    AuC --> CF
    CS --> UC
    UC --> DP
    UC --> CP
    UCS --> DIG
```

## 8.2 Hoe data opgehaald wordt

### Realtime (onSnapshot)
Gebruikt voor data die live moet updaten:
- **Klassen:** `subscribeClasses()` via `useClasses` hook
- **Chat berichten:** `onSnapshot` op `apps/{appId}/classrooms/{token}/messages`

### Eenmalig (httpsCallable)
Gebruikt voor server-geïnitieerde acties:
- **Login init:** `initAppUser({ appId })` — eenmalig per sessie
- **Credits ophalen:** `getCredits({ appId })` — eenmalig na login
- **Vertaling:** `translateChatMessage({ ... })` — per actie

## 8.3 Hoe writes gebeuren

| Actie | Methode | Pad |
|-------|---------|-----|
| Class aanmaken | Direct Firestore write (`addDoc`) | `/apps/{appId}/users/{uid}/classes/` |
| Class bewerken | Direct Firestore write (`updateDoc`) | `/apps/{appId}/users/{uid}/classes/{id}` |
| Class verwijderen | Direct Firestore write (`deleteDoc`) | `/apps/{appId}/users/{uid}/classes/{id}` |
| Chat bericht sturen | Cloud Function (`translateChatMessage`) | Server schrijft naar `/messages/` |
| Credits consumeren | Cloud Function (`consumeCredits`) | Server schrijft naar `/users/{uid}` + `/creditLedger/` |
| Session aanmaken | Direct Firestore write (`setDoc`) | `/apps/{appId}/sessions/{token}` |
| Classroom aanmaken | Direct Firestore write (`setDoc`) | `/apps/{appId}/classrooms/{token}` |

> [!IMPORTANT]
> **Invariant (INV-1):** Chat berichten worden NOOIT direct door de client geschreven. Alleen Cloud Functions mogen naar de `messages/` collectie schrijven. Dit garandeert dat vertalingen server-side gebeuren.

## 8.4 Services / Hooks Pattern

```
src/
├── context/
│   ├── AppContext.jsx      ← appId provider (buitenste)
│   ├── AuthContext.jsx     ← user, credits, login/logout
│   └── ThemeContext.jsx    ← light/dark mode
├── services/
│   └── ClassService.js     ← Firestore CRUD (pure data)
├── hooks/
│   ├── useClasses.js       ← Subscription hook (reactive)
│   ├── useChatSessions.js  ← Multi-language session manager
│   ├── useChatSession.js   ← Single session hook
│   └── ...
└── config/
    ├── appCredits.js       ← Credit metadata
    ├── languages.js        ← Beschikbare talen
    └── roles.js            ← Rollen & permissions
```

### Pattern: Service → Hook → Component

```
ClassService.js (pure Firestore operaties)
  ↓
useClasses.js (React hook met state management)
  ↓
ClassesPage.jsx (UI component)
```

## 8.5 Callable vs Direct Writes

| Criterium | Direct Firestore Write | Cloud Function (Callable) |
|-----------|----------------------|--------------------------|
| **Wanneer** | User beheert eigen data | Gevoelige operaties |
| **Voorbeeld** | Classes CRUD | Credits, vertalingen, user init |
| **Security** | Firestore Rules | Server-side validatie |
| **Snelheid** | Direct | API overhead (~200ms) |
| **Gebruik voor** | Non-sensitive user data | Credits, AI calls, audit trails |

---

# 9. SECURITY / RULES

> [!WARNING]
> AI agents mogen **NOOIT** Firestore Security Rules wijzigen. Alleen menselijke review + handmatige deploy.

## 9.1 Basis Firestore Rules Structuur

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isOwner(userId) {
      return request.auth.uid == userId;
    }
    
    function isSupervisor() {
      return request.auth.token.supervisor == true;
    }
    
    function isAppAdmin(appId) {
      return isSupervisor() || 
        get(/databases/$(database)/documents/apps/$(appId)/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Global user profiles
    match /users/{userId} {
      allow read: if isAuthenticated() && isOwner(userId);
      allow write: if isSupervisor();
    }
    
    // App-scoped data
    match /apps/{appId} {
      // Config: read by authenticated, write by admin/supervisor
      match /config/{configDoc} {
        allow read: if isAuthenticated();
        allow write: if isAppAdmin(appId);
      }
      
      // User app state
      match /users/{userId} {
        allow read: if isAuthenticated() && (isOwner(userId) || isAppAdmin(appId));
        allow write: if isSupervisor(); // Credits alleen via CF
        
        // User's classes (user can CRUD own)
        match /classes/{classId} {
          allow read, write: if isAuthenticated() && isOwner(userId);
        }
      }
      
      // Credit ledger: append via CF only, read by admin
      match /creditLedger/{entryId} {
        allow read: if isAppAdmin(appId);
        allow write: if false; // Alleen via Admin SDK (Cloud Functions)
      }
      
      // Sessions
      match /sessions/{sessionId} {
        allow read: if isAuthenticated();
        allow write: if isAuthenticated();
        
        match /messages/{messageId} {
          allow read: if true; // Students (anonymous) moeten kunnen lezen
          allow write: if false; // Alleen via Cloud Functions (INV-1)
        }
      }
      
      // Classrooms
      match /classrooms/{classroomId} {
        allow read: if true; // Students moeten QR-token kunnen valideren
        allow write: if isAuthenticated();
        
        match /messages/{messageId} {
          allow read: if true;
          allow write: if false; // Alleen via Cloud Functions
        }
        
        match /participants/{participantId} {
          allow read: if true;
          allow write: if false; // Alleen via Cloud Functions
        }
      }
    }
    
    // Default deny
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

## 9.2 Rol-gebaseerde Toegang

| Resource | User | Admin | Supervisor |
|----------|------|-------|-----------|
| Eigen classes | ✅ CRUD | ✅ CRUD | ✅ CRUD |
| Eigen credits (read) | ✅ | ✅ | ✅ |
| Credits mutatie | ❌ (via CF) | ❌ (via CF) | ✅ (Admin SDK) |
| Credit ledger (read) | ❌ | ✅ | ✅ |
| Config (read) | ✅ | ✅ | ✅ |
| Config (write) | ❌ | ✅ | ✅ |
| Sessions/Classrooms | ✅ eigen | ✅ alle | ✅ alle |
| Messages (write) | ❌ | ❌ | ❌ (alleen via CF) |

## 9.3 Scheiding per App

Elke app heeft zijn eigen "eiland" onder `/apps/{appId}`. Firestore rules garanderen dat een user met `role: 'admin'` in app `vertaalapp` GEEN admin-rechten heeft in app `paco`. De `isAppAdmin(appId)` helper valideert altijd per specifieke app.

---

# 10. TEMPLATE NIEUWE APP: VertaaltjeLeren

> [!TIP]
> Dit hoofdstuk bevat een direct toepasbare template voor `appId = "vertaaltjeleren"`.

## 10.1 Benodigde Collections

### Firestore structuur (minimaal)

```
/apps/vertaaltjeleren                    ← App document
/apps/vertaaltjeleren/config/general     ← App metadata
/apps/vertaaltjeleren/config/costs       ← CostConfig
/apps/vertaaltjeleren/users/{uid}        ← User app state + credits
/apps/vertaaltjeleren/creditLedger/      ← Audit log
```

### Seed data

**App document:**
```json
// /apps/vertaaltjeleren
{
  "appId": "vertaaltjeleren",
  "createdAt": "Timestamp"
}
```

**Config general:**
```json
// /apps/vertaaltjeleren/config/general
{
  "name": "VertaaltjeLeren",
  "description": "Educatief vertaalspel voor leerlingen",
  "icon": "quiz",
  "isEnabled": true,
  "version": "1.0.0"
}
```

**Config costs:**
```json
// /apps/vertaaltjeleren/config/costs
{
  "actions": {
    "translate_quiz": {
      "cost": 0.02,
      "unit": "word",
      "description": "Kosten per vertaalvraag"
    },
    "generate_hint": {
      "cost": 0.5,
      "unit": "request",
      "description": "Kosten per hint-generatie"
    }
  },
  "metadata": {
    "currency": "credits",
    "updatedAt": "Timestamp",
    "updatedBy": "system"
  }
}
```

## 10.2 Minimale Setup

### Project initialisatie

```bash
npx create-vite@latest ./ --template react
npm install firebase react-router-dom framer-motion clsx
```

### Bestands-structuur

```
src/
├── firebase.js            ← Identiek aan Vertaalapp
├── App.jsx                ← Providers + routing
├── main.jsx
├── index.css              ← DaCapo design tokens
├── context/
│   ├── AppContext.jsx      ← CANONICAL_APP_ID = "vertaaltjeleren"
│   ├── AuthContext.jsx     ← Copy van Vertaalapp (werkt direct)
│   └── ThemeContext.jsx    ← Copy van Vertaalapp
├── config/
│   ├── appCredits.js       ← Aangepaste credits config
│   ├── roles.js            ← Copy + eventueel uitbreiden
│   └── languages.js        ← Copy (zelfde talenlijst)
├── components/
│   ├── Header.jsx          ← Aangepast met nieuwe app-naam
│   ├── RequireAuth.jsx     ← Copy (ongewijzigd)
│   └── ...
├── pages/
│   ├── LoginPage.jsx       ← Aangepast met nieuwe branding
│   ├── DashboardPage.jsx
│   └── ...
└── services/
    └── ...
```

### AppContext voor VertaaltjeLeren

```javascript
// src/context/AppContext.jsx
import { createContext, useContext } from 'react';

export const CANONICAL_APP_ID = "vertaaltjeleren";

export const AppContext = createContext({ appId: CANONICAL_APP_ID });

export const useApp = () => {
    const context = useContext(AppContext);
    if (!context) return { appId: CANONICAL_APP_ID };
    return context;
};

export function AppProvider({ children }) {
    return (
        <AppContext.Provider value={{ appId: CANONICAL_APP_ID }}>
            {children}
        </AppContext.Provider>
    );
}
```

### appCredits voor VertaaltjeLeren

```javascript
// src/config/appCredits.js
export const APP_CREDITS_CONFIG = {
    appId: 'vertaaltjeleren',
    appName: 'VertaaltjeLeren',
    hasCredits: true,
    maxCredits: 5000,
    creditUnit: 'woord',
    creditUnitPlural: 'woorden',
    description: 'Educatief vertaalspel'
};
```

### Firebase config (hergebruik!)

```javascript
// src/firebase.js — IDENTIEK voor alle DaCapo apps
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";

const firebaseConfig = {
    apiKey: "AIzaSyCoAdmx5m3jPuVg9VdQzBzhSv2GBQGdlyA",
    authDomain: "dacapo-toolbox.firebaseapp.com",
    projectId: "dacapo-toolbox",
    storageBucket: "dacapo-toolbox.firebasestorage.app",
    messagingSenderId: "544244716086",
    appId: "1:544244716086:web:61ca67137680e71e063e97"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app, "europe-west1");
```

### Vite config

```javascript
// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === 'development' ? '/' : '/vertaaltjeleren/',
}));
```

## 10.3 User Init Flow

```mermaid
sequenceDiagram
    participant User as Gebruiker
    participant FE as VertaaltjeLeren Frontend
    participant CF as Cloud Function (gedeeld)
    participant FS as Firestore

    User->>FE: Login (email + wachtwoord)
    FE->>FE: signInWithEmailAndPassword()
    FE->>CF: initAppUser({ appId: "vertaaltjeleren" })
    CF->>FS: Check /apps/vertaaltjeleren/users/{uid}
    alt User doc bestaat niet
        CF->>FS: Create user doc (credits: 5000, role: "user")
    else User doc bestaat
        CF->>FS: Check lastResetMonth → eventueel reset
    end
    CF->>FE: { success: true }
    FE->>CF: getCredits({ appId: "vertaaltjeleren" })
    CF->>FS: Read /apps/vertaaltjeleren/users/{uid}.credits
    CF->>FE: { credits: 5000 }
    FE->>FE: setCredits(5000)
    FE->>User: Dashboard getoond
```

## 10.4 Hoe integreren in bestaande database

De app deelt het Firebase project `dacapo-toolbox` maar heeft **eigen isolatie**:

1. Er wordt een nieuw document `/apps/vertaaltjeleren` aangemaakt
2. Bestaande `/users/{uid}` documenten worden hergebruikt (dezelfde gebruikers)
3. Er ontstaan NIEUWE `/apps/vertaaltjeleren/users/{uid}` documenten per gebruiker die inlogt
4. Credit-balansen zijn ONAFHANKELIJK van andere apps
5. De `initAppUser` en `getCredits` Cloud Functions zijn GEDEELD — ze werken met elke `appId`

---

# 11. DO'S & DON'TS

## ✅ DO'S

| # | Regel | Reden |
|---|-------|-------|
| 1 | Gebruik ALTIJD `/apps/{appId}/users/{uid}` | Canon pad — alles is app-geïsoleerd |
| 2 | Plaats `AppProvider` BUITEN `AuthProvider` | AppId moet beschikbaar zijn voor auth init |
| 3 | Gebruik `CANONICAL_APP_ID` constant | Eén plek om te wijzigen, geen string-duplicatie |
| 4 | Gebruik `httpsCallable` voor credit-operaties | Server-side enforcement |
| 5 | Log ELKE credit-mutatie in `creditLedger` | Auditability |
| 6 | Gebruik `serverTimestamp()` voor alle timestamps | Consistentie, geen client-clock afhankelijkheid |
| 7 | Gebruik Lazy Initialization in Cloud Functions | Voorkom deployment timeouts |
| 8 | Gebruik `europe-west1` als region | Data locality + compliance |
| 9 | Implementeer idempotente `initAppUser` | Voorkom dubbele resets |
| 10 | Gebruik `camelCase` voor alle Firestore velden | Consistentie |
| 11 | Code-First Seeding voor nieuwe apps | Reproduceerbaar, geen handmatige console-werk |
| 12 | Gebruik CSS Custom Properties (design tokens) | Gate 1: Geen hardcoded kleuren |

## ❌ DON'TS

| # | Regel | Waarom niet |
|---|-------|-------------|
| 1 | **NOOIT** `/users/{uid}/apps/{appId}` gebruiken | Verboden legacy-pad (Gate 2) |
| 2 | **NOOIT** credits mutatie vanuit de client | Security exploit risk (Gate 3) |
| 3 | **NOOIT** supervisor checken via Firestore | Alleen via Custom Claims |
| 4 | **NOOIT** een apart Firebase project aanmaken | Unified Backend principe |
| 5 | **NOOIT** hardcoded kleuren gebruiken | Gate 1: CSS custom properties |
| 6 | **NOOIT** velden toevoegen aan root `/apps/{appId}` | Alleen `appId` + `createdAt` op root |
| 7 | **NOOIT** default cost van 0 aannemen | Hard Fail als costs doc ontbreekt |
| 8 | **NOOIT** handmatig `credits` aanpassen zonder ledger | "Silent" credit wijzigingen verboden |
| 9 | **NOOIT** diepe nested maps (>2 niveaus) | Gebruik sub-collecties |
| 10 | **NOOIT** API keys in frontend code | Secure Proxy Pattern verplicht |
| 11 | **NOOIT** message writes direct door de client | INV-1: Alleen via Cloud Functions |
| 12 | **NOOIT** Firestore rules automatisch wijzigen | Menselijke review verplicht |

## Veelgemaakte Fouten

| Fout | Gevolg | Oplossing |
|------|--------|-----------|
| `AuthProvider` buiten `AppProvider` | `useApp()` retourneert null in auth flow | Provider volgorde corrigeren |
| Vergeten `lastResetMonth` check | Credits worden bij elke login gereset | Idempotent reset implementeren |
| Cost document niet seeden | Elke AI-actie crasht met "Missing Cost Configuration" | `seedApp()` script gebruiken |
| `process.env` voor API key | Key lekt in client bundle | `defineSecret` + Secret Manager |
| Ledger ID collision bij fan-out | Sommige credit entries worden overschreven | `{messageId}_{index}` suffix pattern |

---

# 12. QUICK START

## Stap-voor-stap: Nieuwe app integreren

### Stap 1: App Registreren in Firestore

Maak de volgende documenten aan (via seed script of Firebase Console):

```
/apps/vertaaltjeleren
  ├── appId: "vertaaltjeleren"
  └── createdAt: [Timestamp]

/apps/vertaaltjeleren/config/general
  ├── name: "VertaaltjeLeren"
  ├── description: "Educatief vertaalspel"
  ├── icon: "quiz"
  ├── isEnabled: true
  └── version: "1.0.0"

/apps/vertaaltjeleren/config/costs
  └── actions:
      └── translate_quiz: { cost: 0.02, unit: "word" }
```

### Stap 2: Frontend Project Aanmaken

```bash
# 1. Vite project
npx create-vite@latest vertaaltjeleren --template react
cd vertaaltjeleren

# 2. Dependencies
npm install firebase react-router-dom framer-motion clsx

# 3. Optioneel Tailwind (als gewenst)
npm install -D tailwindcss @tailwindcss/vite
```

### Stap 3: Kern-bestanden kopiëren uit Vertaalapp

Kopieer en pas aan:

| Bestand | Wat aanpassen |
|---------|-------------|
| `src/firebase.js` | Niets — identiek |
| `src/context/AppContext.jsx` | `CANONICAL_APP_ID = "vertaaltjeleren"` |
| `src/context/AuthContext.jsx` | Niets — werkt generiek met appId |
| `src/context/ThemeContext.jsx` | Niets — of dark mode toevoegen |
| `src/config/roles.js` | Eventueel extra permissions |
| `src/config/languages.js` | Niets — zelfde talenlijst |
| `src/config/appCredits.js` | `appId`, `appName`, `maxCredits` aanpassen |
| `src/components/RequireAuth.jsx` | Niets |
| `src/pages/LoginPage.jsx` | Titel, achtergrondafbeelding |
| `vite.config.js` | `base: '/vertaaltjeleren/'` |

### Stap 4: App.jsx Opzetten

```jsx
// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AppProvider } from './context/AppContext';
import { AuthProvider } from './context/AuthContext';
import RequireAuth from './components/RequireAuth';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';

function App() {
    return (
        <ThemeProvider>
            <AppProvider>
                <AuthProvider>
                    <BrowserRouter basename={import.meta.env.BASE_URL}>
                        <Routes>
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/" element={
                                <RequireAuth><DashboardPage /></RequireAuth>
                            } />
                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                    </BrowserRouter>
                </AuthProvider>
            </AppProvider>
        </ThemeProvider>
    );
}

export default App;
```

### Stap 5: Testen

```bash
npm run dev
```

1. Open `http://localhost:5173/`
2. Login met een `@stichtinglvo.nl` account
3. Controleer in Firebase Console:
   - `/apps/vertaaltjeleren/users/{uid}` is aangemaakt
   - `credits` waarde is correct
4. Credits worden weergegeven in de Header

### Stap 6: Deployen

```bash
npm run build
# Upload dist/ naar Hostinger subdirectory /vertaaltjeleren/
# Of configureer als Hostinger subdomain: vertaaltjeleren.dacapotools.nl
```

---

> [!NOTE]
> Dit document is gegenereerd op basis van een deep analysis van de werkende `dacapotools-vertaalapp` codebase en alle bestaande DaCapo Knowledge Items. Het is bedoeld als **levend document** — werk het bij wanneer de canon evolueert.
