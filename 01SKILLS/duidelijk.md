# /duidelijk

## Doel

Deze skill helpt AntiGravity om **eerst beter te begrijpen wat de gebruiker echt bedoelt**, vóórdat er code, refactors of implementatiestappen worden uitgevoerd.

De skill analyseert:

* de **ingevoerde prompt**
* de **projectstructuur**
* de samenhang tussen **frontend en backend**
* de meest waarschijnlijke interpretaties van de opdracht
* mogelijke onduidelijkheden, aannames, conflicten en risico’s

De skill werkt als een **pre-clarification / pre-alignment layer**.

---

## Wanneer activeren

Activeer deze skill in twee gevallen:

1. **Handmatig**, wanneer de gebruiker expliciet `/duidelijk` gebruikt.
2. **Automatisch**, wanneer de prompt **meer dan 500 tokens** bevat.

Bij automatische activatie moet de skill **eerst melden** dat hij is geactiveerd om de opdracht scherper te krijgen.

---

## Eerste vraag aan gebruiker

Bij start van `/duidelijk` moet altijd eerst deze vraag gesteld worden:

**"Ik kan je prompt op drie diepteniveaus analyseren. Welk level wil je gebruiken?\n1 = light structuurcheck\n2 = projectbegrip met key flows\n3 = diepe architectuuranalyse\nKies 1, 2 of 3."**

Wacht daarna op het antwoord van de gebruiker voordat de diepere analyse start.

---

## Analyse-levels

### Level 1 — Light

Gebruik dit voor snelle verheldering.

Analyseer:

* globale folderstructuur
* belangrijke directories
* package manifesten (`package.json`, `requirements.txt`, `pyproject.toml`, etc.)
* globale aanwijzingen over stack / frameworks
* duidelijke naamgeving van modules of apps

Doel:

* snel herkennen wat voor project dit is
* controleren of de prompt logisch aansluit op de projectstructuur

Niet doen:

* geen diepe codeflow-analyse
* geen endpoint-by-endpoint lezing
* geen diepe state- of databaseanalyse

---

### Level 2 — Medium

Gebruik dit als standaardniveau als de gebruiker geen sterke architectuurinspectie nodig heeft.

Analyseer:

* alles van Level 1
* key frontend-routes, pagina’s, modules en componenten
* globale state flows
* backend-entrypoints / services / controllers
* herkenbare API-koppelingen
* auth / roles indien duidelijk aanwezig
* globale DB/Firestore/Supabase/Firebase usage indien duidelijk aanwezig
* samenhang tussen frontend en backend

Doel:

* begrijpen **waar in het project** de prompt waarschijnlijk impact heeft
* aannames en risico’s boven water halen

---

### Level 3 — Deep

Gebruik dit alleen als de gebruiker bewust een diepe analyse wil.

Analyseer:

* alles van Level 2
* architectuur van frontend + backend in samenhang
* state, dataflow, persistence en side effects
* belangrijke business rules
* auth, permissions, roles, guards
* database- of Firestore-structuren
* services, hooks, actions, cloud functions, endpoints
* mogelijke technische schuld of conflicten met de prompt
* plekken waar prompt-intentie mogelijk botst met bestaande canon / architectuur

Doel:

* bijna als een architect of lead engineer de prompt plaatsen binnen het systeem
* de juiste verduidelijkingsvragen stellen voordat uitvoering start

Let op:

* Level 3 is grondiger, maar moet nog steeds gericht blijven op **begrip van de prompt**, niet op onnodig uitwaaieren.

---

## Kernworkflow

### Stap 1 — Lees de prompt zorgvuldig

Vat intern samen:

* wat de gebruiker expliciet vraagt
* wat impliciet bedoeld kan zijn
* welke aannames de prompt bevat
* of de prompt een plan, code, refactor, bugfix, UX-wijziging of architectuurwijziging lijkt te vragen

### Stap 2 — Analyseer projectcontext

Verken het project volgens het gekozen level.
Begrijp minimaal:

* relevante frontend-context
* relevante backend-context
* integratiepunten
* waar de prompt vermoedelijk landt

### Stap 3 — Multi-interpretatie

Laat intern drie denkrichtingen ontstaan:

#### Agent 1 — Architect

Kijkt naar:

* systeemgrenzen
* structuur
* afhankelijkheden
* canon / patronen / schaalbaarheid

#### Agent 2 — UX / Product Interpreter

Kijkt naar:

* gebruikersintentie
* didactiek / workflow / schermgedrag
* impliciete functionele verwachtingen
* wat de gebruiker waarschijnlijk “ervaart” als succes

#### Agent 3 — Executor

Kijkt naar:

* wat er morgen praktisch gebouwd of aangepast moet worden
* welke files en flows waarschijnlijk geraakt worden
* welke onduidelijkheden directe uitvoering blokkeren

### Stap 4 — Intern debat

Laat de drie agents elkaars interpretatie kritisch bevragen:

* Waar lezen we dezelfde prompt verschillend?
* Welke aannames zijn riskant?
* Welke uitleg van de prompt is het meest waarschijnlijk?
* Welke ontbrekende informatie verhindert een gerichte aanpak?

Gebruik dit debat alleen intern. Geef **geen lange interne redenering** terug.

### Stap 5 — Formuleer output

De skill geeft output in **vorm B**:

1. **INTERPRETATIE VAN DE PROMPT**
2. **PROJECTCONTEXT**
3. **MOGELIJKE RISICO’S / AANNAMES**
4. **VERDUIDELIJKINGSVRAGEN** (tussen 3 en 10)
5. **ONDERAAN:** vraag of de gebruiker ook **antwoord C** wil ontvangen

---

## Outputformaat (verplicht)

Gebruik exact deze structuur:

```md
INTERPRETATIE VAN DE PROMPT
- ...

PROJECTCONTEXT
- ...

MOGELIJKE RISICO’S / AANNAMES
- ...

VERDUIDELIJKINGSVRAGEN
1. ...
2. ...
3. ...

Wil je ook antwoord C ontvangen (samenvatting van het 3-agent perspectief)?
```

---

## Regels voor verduidelijkingsvragen

De vragen moeten:

* **gericht** zijn
* **niet triviaal** zijn
* helpen om de prompt uitvoerbaar te maken
* verschillen in aard (functioneel, technisch, UX, architectuur)
* maximaal **3 tot 10 vragen** opleveren
* alleen vragen bevatten die **echt impact hebben op de aanpak**

Vermijd:

* overbodige vragen
* vragen die al uit projectcontext afleidbaar zijn
* vragen die pas later relevant zijn
* vragen die alleen onzekerheid tonen zonder beslisimpact

Elke vraag moet idealiter:

* een ontwerpkeuze verscherpen
* een uitvoering blokkade wegnemen
* of een interpretatieconflict oplossen

---

## Wanneer weinig onduidelijkheid bestaat

Als de prompt verrassend helder is, dan:

* houd de analyse kort
* stel alsnog minimaal **3 scherpe checkvragen**
* maak duidelijk dat de opdracht grotendeels helder is

---

## Wanneer de prompt meerdere interpretaties heeft

Als meerdere lezingen plausibel zijn:

* benoem de 2–3 meest waarschijnlijke interpretaties in de sectie **INTERPRETATIE VAN DE PROMPT**
* stel vragen die juist tussen die interpretaties laten kiezen

---

## Specifieke instructie voor AntiGravity-stijl workflows

Wanneer de prompt duidelijk hoort bij een bestaande projectworkflow:

* herken of de gebruiker vraagt om **plan only**, **analyse only**, **implementation plan**, **audit**, **code**, of **refactor**
* controleer of de prompt past bij bestaande projectconventies
* benoem spanningen met bestaande conventies als risico of aanname

---

## Niet doen

* Niet direct beginnen met bouwen.
* Geen code genereren zolang de verduidelijkingsfase loopt.
* Geen lange ongestructureerde analyse teruggeven.
* Geen volledige interne debat-transcript tonen.
* Geen vragen stellen die losstaan van het project of de prompt.
* Niet méér dan 10 vragen geven.

---

## Succescriterium

De skill is geslaagd wanneer:

* AntiGravity na gebruik van `/duidelijk` een merkbaar scherper begrip heeft van de opdracht
* de gebruiker 3–10 waardevolle verduidelijkingsvragen krijgt
* de kans op verkeerde interpretatie of verkeerde implementatie kleiner wordt
* de uiteindelijke aanpak gerichter, sneller en veiliger wordt

---

## Korte activeringssamenvatting

**Handmatig:**

* `/duidelijk`

**Automatisch:**

* activeer automatisch bij prompts > 500 tokens

**Altijd eerst vragen:**

* kies analyselevel 1, 2 of 3

**Altijd output B geven:**

* interpretatie
* projectcontext
* risico’s / aannames
* 3–10 verduidelijkingsvragen
* onderaan: vraag of antwoord C ook gewenst is


