/**
 * Wikiwijs Baseline Import Script
 * 
 * Importeert de 21 Wikiwijs lessen 1:1 als baseline in Firestore.
 * Run: npx tsx scripts/import-baseline.ts
 */

import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc, getDocs, query, where } from "firebase/firestore";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCaZ6Xw_DUhatbj6Hzmm_24A8nU-nJKgZ0",
  authDomain: "dvleerplatform.firebaseapp.com",
  projectId: "dvleerplatform",
  storageBucket: "dvleerplatform.firebasestorage.app",
  messagingSenderId: "1095322059081",
  appId: "1:1095322059081:web:e2d3f3cc1d8d7dfb14da98",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ============================================
// Wikiwijs Baseline: 21 lessen (1:1 import)
// ============================================
const BASELINE_LESSONS = [
  {
    title: "Start schooljaar: inloggen op schoolomgeving",
    description: "Wegwijs in schoolomgeving (Email, Office 365, WiFi, SOMtoday, itslearning).",
    durationMin: 45,
    tags: ["basisvaardigheden", "inloggen", "schoolomgeving"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Welkom bij de digitale vaardigheden lessen!</h2><p>In deze eerste les leer je hoe je inlogt op de schoolomgeving. We behandelen:</p><ul><li>Je schoolmail instellen</li><li>Office 365 gebruiken</li><li>Verbinding maken met het WiFi-netwerk</li><li>Inloggen op SOMtoday</li><li>Werken met itslearning</li></ul><p>Maak een <strong>veilig wachtwoord</strong> aan dat je goed kunt onthouden.</p>", format: "html" } },
      { type: "video", data: { type: "video", provider: "youtube", embedUrl: "https://www.youtube.com/watch?v=aEmGBLmMjGg", title: "5 tips voor een veilig wachtwoord (B-Brave, B-Safe)" } },
      { type: "text", data: { type: "text", content: "<h3>Opdracht</h3><p>Log in op alle schoolsystemen en controleer of je overal toegang hebt. Noteer welke systemen je hebt kunnen openen.</p>", format: "html" } },
    ],
  },
  {
    title: "Les 1: introductie digitale geletterdheid",
    description: "Introductie van het vak en de DigiChallenges aanpak.",
    durationMin: 45,
    tags: ["introductie", "digitale geletterdheid"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Introductie Digitale Geletterdheid</h2><p>Welkom bij het vak <strong>Digitale Geletterdheid</strong>! In dit vak leer je alles over veilig en slim omgaan met digitale technologie.</p><p>We werken met <strong>DigiChallenges</strong>: korte uitdagingen waarmee je je digitale vaardigheden stap voor stap verbetert.</p><h3>Wat ga je leren?</h3><ul><li>Hoe computers en internet werken</li><li>Veilig online zijn</li><li>Werken met Office-programma's</li><li>Social media en mediawijsheid</li><li>Kunstmatige Intelligentie (AI)</li></ul>", format: "html" } },
    ],
  },
  {
    title: "Les 2: devices, software en hardware",
    description: "Begrip van hardware (onderdelen) en software (programma's).",
    durationMin: 45,
    tags: ["hardware", "software", "devices"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Devices, Software en Hardware</h2><p>Een <strong>device</strong> is elk apparaat dat digitale informatie kan verwerken: een laptop, tablet, smartphone of smartwatch.</p><h3>Hardware</h3><p>Hardware zijn de fysieke onderdelen van een computer die je kunt aanraken:</p><ul><li><strong>Processor (CPU)</strong> — het 'brein' van de computer</li><li><strong>Geheugen (RAM)</strong> — tijdelijke opslag voor actieve taken</li><li><strong>Harde schijf (SSD/HDD)</strong> — permanente opslag</li><li><strong>Beeldscherm</strong> — toont informatie</li><li><strong>Toetsenbord en muis</strong> — invoerapparaten</li></ul><h3>Software</h3><p>Software zijn de programma's en apps die op je hardware draaien:</p><ul><li><strong>Besturingssysteem</strong> (Windows, macOS, Android)</li><li><strong>Applicaties</strong> (Word, Chrome, Instagram)</li></ul>", format: "html" } },
      { type: "quiz", data: { type: "quiz", question: "Wat is een voorbeeld van hardware?", choices: ["Microsoft Word", "Een processor (CPU)", "Google Chrome", "Windows 11"], correctIndex: 1, explanation: "Een processor is een fysiek onderdeel van de computer — dat is hardware. Word, Chrome en Windows zijn software.", retryAllowed: true } },
    ],
  },
  {
    title: "Les 3: veilig internet",
    description: "Veilig browsen, phishing herkennen en beveiligde URLs (HTTPS).",
    durationMin: 45,
    tags: ["veiligheid", "internet", "phishing", "HTTPS"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Veilig Internet</h2><p>Het internet biedt enorm veel mogelijkheden, maar er zijn ook risico's. In deze les leer je hoe je jezelf beschermt online.</p><h3>HTTPS en het slotje</h3><p>Een veilige website herken je aan <strong>HTTPS</strong> in de adresbalk en een <strong>slotje</strong>. De 'S' staat voor 'Secure' — je gegevens worden versleuteld verstuurd.</p><h3>Phishing herkennen</h3><p>Phishing is een vorm van oplichting waarbij criminelen zich voordoen als een betrouwbare organisatie. Let op:</p><ul><li>Verdachte e-mailadressen</li><li>Spel- en taalfouten</li><li>Urgente toon ('Direct actie vereist!')</li><li>Links die niet kloppen</li></ul>", format: "html" } },
      { type: "quiz", data: { type: "quiz", question: "Waar staat de 'S' in HTTPS voor?", choices: ["Server", "Secure", "Speed", "System"], correctIndex: 1, explanation: "HTTPS staat voor HyperText Transfer Protocol Secure. De 'S' betekent dat de verbinding versleuteld en veilig is.", retryAllowed: true } },
    ],
  },
  {
    title: "Les 4: Word (les 1/2)",
    description: "Basis tekstverwerking: opmaak en opslaan.",
    durationMin: 45,
    tags: ["Word", "tekstverwerking", "Office"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Microsoft Word — Deel 1</h2><p>Microsoft Word is een <strong>tekstverwerker</strong> waarmee je documenten maakt, bewerkt en opmaakt.</p><h3>Basisvaardigheden</h3><ul><li><strong>Nieuw document</strong> aanmaken</li><li>Tekst <strong>typen en selecteren</strong></li><li>Tekst <strong>opmaken</strong>: vet, cursief, onderstrepen</li><li>Lettertype en lettergrootte wijzigen</li><li>Document <strong>opslaan</strong> (Ctrl+S)</li><li>Document opslaan als PDF</li></ul><h3>Tip</h3><p>Sla je werk regelmatig op met <strong>Ctrl+S</strong>. Zo verlies je nooit je werk!</p>", format: "html" } },
    ],
  },
  {
    title: "Les 5: Word (les 2/2)",
    description: "Werken met afbeeldingen en geavanceerde layouts in Word.",
    durationMin: 45,
    tags: ["Word", "afbeeldingen", "layout", "Office"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Microsoft Word — Deel 2</h2><p>In dit tweede deel leer je geavanceerde functies van Word.</p><h3>Afbeeldingen invoegen</h3><ul><li>Ga naar <strong>Invoegen → Afbeelding</strong></li><li>Kies een bestand van je computer</li><li>Pas de grootte aan door aan de hoeken te slepen</li><li>Gebruik <strong>Tekstterugloop</strong> om tekst rond de afbeelding te laten vloeien</li></ul><h3>Lay-out tips</h3><ul><li>Gebruik <strong>kopteksten</strong> (Kop 1, Kop 2) voor structuur</li><li>Voeg een <strong>inhoudsopgave</strong> toe via Verwijzingen</li><li>Gebruik <strong>opsommingen</strong> voor lijsten</li><li>Controleer je spelling met <strong>F7</strong></li></ul>", format: "html" } },
    ],
  },
  {
    title: "Les 6: PowerPoint (les 1/2)",
    description: "Basisvaardigheden voor presentaties maken.",
    durationMin: 45,
    tags: ["PowerPoint", "presentatie", "Office"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Microsoft PowerPoint — Deel 1</h2><p>PowerPoint is het programma waarmee je <strong>presentaties</strong> maakt. Een goede presentatie is helder, visueel en niet te vol tekst.</p><h3>De basis</h3><ul><li>Nieuwe presentatie aanmaken</li><li>Dia's toevoegen en verwijderen</li><li>Tekst toevoegen aan tekstvakken</li><li>Afbeeldingen invoegen</li><li>Een <strong>thema</strong> kiezen voor een professionele uitstraling</li></ul><h3>Gouden regels voor presentaties</h3><ol><li>Maximaal <strong>6 regels tekst</strong> per dia</li><li>Gebruik <strong>afbeeldingen</strong> in plaats van tekst waar mogelijk</li><li>Kies een <strong>leesbaar lettertype</strong> (minimaal 24pt)</li></ol>", format: "html" } },
    ],
  },
  {
    title: "Les 7: PowerPoint (les 2/2)",
    description: "Presentaties verbeteren met animaties, overgangen en design-tips.",
    durationMin: 45,
    tags: ["PowerPoint", "animaties", "design", "Office"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Microsoft PowerPoint — Deel 2</h2><p>In dit deel leer je je presentatie naar een hoger niveau te tillen.</p><h3>Animaties en Overgangen</h3><ul><li><strong>Animaties</strong>: laat objecten verschijnen, bewegen of verdwijnen</li><li><strong>Overgangen</strong>: effecten tussen dia's</li><li>Tip: gebruik animaties <em>spaarzaam</em> — te veel animaties leiden af</li></ul><h3>Design tips</h3><ul><li>Gebruik <strong>contrasterende kleuren</strong> (donkere tekst op lichte achtergrond)</li><li>Houd een <strong>consistent thema</strong> aan</li><li>Voeg <strong>bronvermeldingen</strong> toe op de laatste dia</li></ul>", format: "html" } },
    ],
  },
  {
    title: "Les 8: eindtoets basisvaardigheden ICT (les 1 t/m 7)",
    description: "Kennistoets over de voorgaande 7 lessen.",
    durationMin: 45,
    tags: ["toets", "basisvaardigheden", "ICT"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Eindtoets: Basisvaardigheden ICT</h2><p>Dit is de toets over les 1 t/m 7. Test je kennis over hardware, software, veilig internet, Word en PowerPoint.</p>", format: "html" } },
      { type: "quiz", data: { type: "quiz", question: "Wat is het verschil tussen hardware en software?", choices: ["Hardware is gratis, software is betaald", "Hardware kun je aanraken, software niet", "Hardware is sneller dan software", "Er is geen verschil"], correctIndex: 1, explanation: "Hardware zijn de fysieke onderdelen (toetsenbord, processor). Software zijn de programma's die erop draaien (Windows, Word).", retryAllowed: true } },
      { type: "quiz", data: { type: "quiz", question: "Welke sneltoets gebruik je om een document op te slaan?", choices: ["Ctrl+P", "Ctrl+S", "Ctrl+Z", "Ctrl+C"], correctIndex: 1, explanation: "Ctrl+S staat voor Save en slaat je document op.", retryAllowed: true } },
    ],
  },
  {
    title: "Les 9: jouw digitale wereld (normen en waarden)",
    description: "Netiquette, digitale voetafdruk en respectvol gedrag online.",
    durationMin: 45,
    tags: ["netiquette", "digitale voetafdruk", "normen", "waarden"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Jouw Digitale Wereld</h2><p>Online gedraag je je net zo respectvol als in het echte leven. Dit noemen we <strong>netiquette</strong> (internet + etiquette).</p><h3>Digitale voetafdruk</h3><p>Alles wat je online doet laat sporen achter. Dit is je <strong>digitale voetafdruk</strong>:</p><ul><li>Berichten op social media</li><li>Foto's die je deelt</li><li>Reacties die je plaatst</li><li>Websites die je bezoekt</li></ul><p>Bedenk altijd: <em>zou ik dit ook zeggen als de ander voor me stond?</em></p>", format: "html" } },
    ],
  },
  {
    title: "Les 10: online shoppen en betalen",
    description: "Veilig online aankopen doen en fraude herkennen.",
    durationMin: 45,
    tags: ["online shoppen", "betalen", "fraude", "veiligheid"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Online Shoppen en Betalen</h2><p>Online winkelen is handig, maar er zijn risico's. Zo herken je een <strong>betrouwbare webshop</strong>:</p><ul><li>Kijk of er een <strong>slotje (HTTPS)</strong> in de adresbalk staat</li><li>Check de <strong>KvK-gegevens</strong> en het adres</li><li>Lees <strong>reviews</strong> op onafhankelijke sites</li><li>Kijk of het <strong>Thuiswinkel Waarborg</strong> keurmerk aanwezig is</li><li>Wees alert op <strong>te lage prijzen</strong></li></ul><h3>Veilig betalen</h3><p>Gebruik altijd een veilige betaalmethode zoals <strong>iDEAL</strong> of betaal achteraf. Deel nooit je pincode online.</p>", format: "html" } },
    ],
  },
  {
    title: "Les 11: de invloed van social media",
    description: "Werking van algoritmes en de impact van social media op mentale gezondheid.",
    durationMin: 45,
    tags: ["social media", "algoritmes", "mentale gezondheid"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>De Invloed van Social Media</h2><p>Social media platforms zoals TikTok, Instagram en Snapchat gebruiken <strong>algoritmes</strong> om te bepalen wat je te zien krijgt.</p><h3>Hoe werkt een algoritme?</h3><p>Een algoritme is een set regels waarmee de app bepaalt welke content je ziet. Het doel: je <strong>zo lang mogelijk</strong> op het platform houden.</p><h3>Impact op mentale gezondheid</h3><ul><li><strong>FOMO</strong> — Fear of Missing Out</li><li><strong>Vergelijkingsdrang</strong> — je leven vergelijken met 'perfect' lijkende posts</li><li><strong>Slaapproblemen</strong> door blauw licht en schermtijd</li></ul><p>Tip: stel <strong>schermtijdlimieten</strong> in en neem regelmatig een <strong>digitale pauze</strong>.</p>", format: "html" } },
    ],
  },
  {
    title: "Les 12: cyberpesten",
    description: "Definitie, impact en actieplannen tegen online pestgedrag.",
    durationMin: 45,
    tags: ["cyberpesten", "online veiligheid", "hulp"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Cyberpesten</h2><p><strong>Cyberpesten</strong> is pesten via digitale middelen: sociale media, WhatsApp, games of andere platforms.</p><h3>Vormen van cyberpesten</h3><ul><li>Gemene berichten of reacties sturen</li><li>Iemand uitsluiten uit groepschats</li><li>Privéfoto's zonder toestemming delen</li><li>Nep-accounts aanmaken</li><li>Bedreigen of chanteren</li></ul><h3>Wat kun je doen?</h3><ol><li><strong>Bewaar bewijs</strong> (screenshots)</li><li><strong>Blokkeer</strong> de pester</li><li><strong>Meld</strong> het bij het platform</li><li><strong>Praat erover</strong> met een volwassene die je vertrouwt</li><li>Bel de <strong>Kindertelefoon</strong>: 0800-0432</li></ol>", format: "html" } },
    ],
  },
  {
    title: "Les 13: digitaal gezond blijven",
    description: "Ergonomie, schermtijdbalans en fysieke gezondheid.",
    durationMin: 45,
    tags: ["ergonomie", "schermtijd", "gezondheid"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Digitaal Gezond Blijven</h2><p>Te veel schermtijd kan gevolgen hebben voor je gezondheid. Leer hoe je <strong>digitaal in balans</strong> blijft.</p><h3>Ergonomie</h3><ul><li>Zit <strong>rechtop</strong> met je voeten plat op de grond</li><li>Je beeldscherm op <strong>ooghoogte</strong></li><li>Neem elke <strong>30 minuten</strong> een korte pauze</li><li>Gebruik de <strong>20-20-20 regel</strong>: kijk elke 20 minuten, 20 seconden naar iets op 20 voet afstand</li></ul><h3>Schermtijd in balans</h3><ul><li>Stel <strong>waarschuwingen</strong> in voor schermtijd</li><li>Geen schermen <strong>1 uur voor het slapen</strong></li><li>Maak tijd voor <strong>offline activiteiten</strong></li></ul>", format: "html" } },
    ],
  },
  {
    title: "Les 14: nepnieuws en betrouwbare bronnen",
    description: "Fact-checking en het beoordelen van de betrouwbaarheid van informatie.",
    durationMin: 45,
    tags: ["nepnieuws", "fact-checking", "bronnen", "mediawijsheid"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Nepnieuws en Betrouwbare Bronnen</h2><p><strong>Nepnieuws</strong> (fake news) is onjuiste informatie die opzettelijk wordt verspreid. Het herkennen van nepnieuws is een essentiële vaardigheid.</p><h3>Hoe herken je nepnieuws?</h3><ul><li>Check de <strong>bron</strong> — is het een bekende, betrouwbare organisatie?</li><li>Lees <strong>verder dan de kop</strong></li><li>Controleer de <strong>datum</strong> — is het actueel?</li><li>Zoek of <strong>andere bronnen</strong> hetzelfde melden</li><li>Let op <strong>emotioneel taalgebruik</strong></li></ul><h3>Betrouwbare bronnen</h3><p>NOS, RTL Nieuws, NU.nl, en kwaliteitskranten zijn over het algemeen betrouwbaar. Websites als <strong>nieuwscheckers.nl</strong> helpen bij fact-checking.</p>", format: "html" } },
      { type: "quiz", data: { type: "quiz", question: "Wat is de eerste stap bij het controleren van een nieuwsbericht?", choices: ["Het direct delen op social media", "Kijken of andere betrouwbare bronnen hetzelfde melden", "De reacties lezen", "De kop lezen en geloven"], correctIndex: 1, explanation: "Cross-referencing met andere betrouwbare bronnen is de beste manier om nepnieuws te herkennen.", retryAllowed: true } },
    ],
  },
  {
    title: "Les 15: eindtoets les 9 t/m 14: mediawijsheid",
    description: "Kennistoets over de mediawijsheid-onderwerpen.",
    durationMin: 45,
    tags: ["toets", "mediawijsheid"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Eindtoets: Mediawijsheid</h2><p>Dit is de toets over les 9 t/m 14. Test je kennis over digitale normen en waarden, online veiligheid, social media, cyberpesten, gezondheid en nepnieuws.</p>", format: "html" } },
      { type: "quiz", data: { type: "quiz", question: "Wat is je digitale voetafdruk?", choices: ["De grootte van je schoen online", "Alle sporen die je achterlaat op het internet", "Je wachtwoord", "Je e-mailadres"], correctIndex: 1, explanation: "Je digitale voetafdruk is alles wat je online achterlaat: berichten, foto's, reacties, zoekgeschiedenis, etc.", retryAllowed: true } },
    ],
  },
  {
    title: "Les 16: kunstmatige intelligentie (AI)",
    description: "Basisprincipes van AI en machine learning.",
    durationMin: 45,
    tags: ["AI", "kunstmatige intelligentie", "machine learning"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Kunstmatige Intelligentie (AI)</h2><p><strong>Kunstmatige Intelligentie</strong> (AI) is technologie waarmee computers taken uitvoeren die normaal menselijke intelligentie vereisen.</p><h3>Waar kom je AI tegen?</h3><ul><li><strong>Spraakassistenten</strong> (Siri, Google Assistant)</li><li><strong>Aanbevelingen</strong> (Netflix, Spotify, TikTok)</li><li><strong>Spamfilters</strong> in je e-mail</li><li><strong>Gezichtsherkenning</strong> om je telefoon te ontgrendelen</li><li><strong>Zelfrijdende auto's</strong></li></ul><h3>Machine Learning</h3><p>Machine Learning is een vorm van AI waarbij computers leren van data. Hoe meer data, hoe beter het systeem wordt. Denk aan hoe TikTok leert welke video's je leuk vindt.</p>", format: "html" } },
      { type: "quiz", data: { type: "quiz", question: "Wat is een voorbeeld van AI in je dagelijks leven?", choices: ["Een rekenmachine", "De aanbevelingen op TikTok", "Een gewone wekker", "Een papieren boek"], correctIndex: 1, explanation: "TikTok gebruikt AI-algoritmes om te leren welke video's je leuk vindt en om vergelijkbare content aan te bevelen.", retryAllowed: true } },
    ],
  },
  {
    title: "Les 17: een chatbot gebruiken",
    description: "Praktisch gebruik van AI chatbots (bijv. ChatGPT, Brave).",
    durationMin: 45,
    tags: ["chatbot", "AI", "ChatGPT", "prompting"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Een Chatbot Gebruiken</h2><p>Een <strong>chatbot</strong> is een AI-programma waarmee je kunt 'praten'. Bekende voorbeelden zijn <strong>ChatGPT</strong>, <strong>Gemini</strong> en de AI in <strong>Brave Search</strong>.</p><h3>Tips voor goede prompts</h3><p>Een <strong>prompt</strong> is de vraag of opdracht die je aan de chatbot geeft. Hoe beter je prompt, hoe beter het antwoord:</p><ul><li>Wees <strong>specifiek</strong> — 'Leg fotosynthese uit voor een 12-jarige' werkt beter dan 'wat is fotosynthese'</li><li>Geef <strong>context</strong> — vertel waar het voor is</li><li>Vraag om een <strong>bepaald format</strong> — 'maak een lijst', 'schrijf in 3 zinnen'</li></ul><h3>Let op!</h3><p>Chatbots kunnen <strong>fouten maken</strong>. Controleer altijd het antwoord en gebruik het als <em>startpunt</em>, niet als waarheid.</p>", format: "html" } },
    ],
  },
  {
    title: "Les 18: introductie Canva",
    description: "Grafisch ontwerpen met de Canva-tool.",
    durationMin: 45,
    tags: ["Canva", "design", "grafisch ontwerpen"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Introductie Canva</h2><p><strong>Canva</strong> is een gratis online tool waarmee je professionele ontwerpen maakt: posters, presentaties, infographics en meer.</p><h3>Aan de slag</h3><ol><li>Ga naar <strong>canva.com</strong> en maak een gratis account</li><li>Kies een <strong>template</strong> (sjabloon) of begin vanaf nul</li><li>Gebruik de <strong>zoekbalk</strong> om elementen, foto's en iconen te vinden</li><li>Pas kleuren, lettertypen en layout aan</li><li><strong>Download</strong> je ontwerp als PNG, PDF of deel het online</li></ol>", format: "html" } },
      { type: "video", data: { type: "video", provider: "youtube", embedUrl: "https://www.youtube.com/watch?v=OprRwIc0k_Y", title: "Starten met Canva: Zo maak je een gratis account" } },
    ],
  },
  {
    title: "Les 19: eindopdracht Canva en AI",
    description: "Een creatieve syntheseopdracht waarbij AI en Canva worden gecombineerd.",
    durationMin: 45,
    tags: ["eindopdracht", "Canva", "AI", "creatief"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Eindopdracht: Canva + AI</h2><p>In deze eindopdracht combineer je alles wat je hebt geleerd over <strong>AI</strong> en <strong>Canva</strong>.</p><h3>De opdracht</h3><p>Maak een <strong>infographic</strong> of <strong>poster</strong> in Canva over een digitaal onderwerp naar keuze. Gebruik een AI-chatbot om:</p><ul><li>Informatie te verzamelen over je onderwerp</li><li>Een korte tekst te laten schrijven die je op je poster zet</li><li>Ideeën op te doen voor je ontwerp</li></ul><h3>Beoordelingscriteria</h3><ul><li>Duidelijke <strong>boodschap</strong></li><li>Professioneel <strong>ontwerp</strong></li><li>Juiste <strong>bronvermelding</strong></li><li>Slim gebruik van <strong>AI als hulpmiddel</strong></li></ul>", format: "html" } },
    ],
  },
  {
    title: "Les 20: afsluiting en terugblik digitale vaardigheden",
    description: "Reflectie op het geleerde pad en afronding.",
    durationMin: 45,
    tags: ["afsluiting", "reflectie", "terugblik"],
    blocks: [
      { type: "text", data: { type: "text", content: "<h2>Afsluiting en Terugblik</h2><p>Gefeliciteerd! Je hebt alle lessen over <strong>Digitale Vaardigheden</strong> doorlopen. Laten we terugkijken op wat je hebt geleerd.</p><h3>Overzicht van het programma</h3><ul><li><strong>Basisvaardigheden</strong>: inloggen, hardware, software, Word, PowerPoint</li><li><strong>Online veiligheid</strong>: veilig internet, phishing, wachtwoorden</li><li><strong>Mediawijsheid</strong>: social media, cyberpesten, nepnieuws, gezondheid</li><li><strong>Nieuwe technologie</strong>: AI, chatbots, Canva</li></ul><h3>Reflectie</h3><p>Bedenk voor jezelf:</p><ul><li>Welke les vond je het meest <strong>interessant</strong>?</li><li>Wat ga je <strong>anders doen</strong> online na deze lessen?</li><li>Welke <strong>digitale vaardigheid</strong> wil je nog verder ontwikkelen?</li></ul><p><strong>Klaar voor de toekomst!</strong> 🎉</p>", format: "html" } },
    ],
  },
];

async function importBaseline() {
  console.log("🚀 Start Wikiwijs Baseline Import...\n");

  // Authenticate as admin first
  const auth = getAuth(app);
  console.log("🔑 Inloggen als admin...");
  const userCredential = await signInWithEmailAndPassword(auth, "k.limpens@stichtinglvo.nl", process.env.ADMIN_PASSWORD || "test123456");
  const uid = userCredential.user.uid;
  console.log(`✅ Ingelogd als admin (UID: ${uid})`);
  
  // Ensure admin user document exists with role 'admin'
  console.log("📝 User document updaten met admin role...");
  await setDoc(doc(db, "users", uid), {
    role: "admin",
    name: "K. Limpens",
    email: "k.limpens@stichtinglvo.nl",
    locale: "nl-NL",
    classIds: [],
    createdAt: new Date().toISOString(),
  }, { merge: true });
  console.log("✅ User document bijgewerkt\n");

  // Check if baseline already exists
  const existingQuery = query(
    collection(db, "lessons"),
    where("origin", "==", "baseline")
  );
  const existing = await getDocs(existingQuery);
  
  if (existing.size > 0) {
    console.log(`⚠️  Er zijn al ${existing.size} baseline lessen. Import wordt overgeslagen.`);
    console.log("    Verwijder bestaande baseline lessen eerst als je opnieuw wilt importeren.");
    process.exit(0);
  }

  let blockCount = 0;

  for (let i = 0; i < BASELINE_LESSONS.length; i++) {
    const lesson = BASELINE_LESSONS[i];
    const orderIndex = (i + 1) * 1000;
    const now = new Date().toISOString();

    // Create lesson document
    const lessonRef = doc(collection(db, "lessons"));
    await setDoc(lessonRef, {
      title: lesson.title,
      orderIndex,
      published: false,
      origin: "baseline",
      baselineLocked: true,
      durationMin: lesson.durationMin,
      tags: lesson.tags,
      versionId: "v1.0-baseline",
      createdAt: now,
      updatedAt: now,
    });

    console.log(`✅ Les ${i + 1}/21: "${lesson.title}" (orderIndex: ${orderIndex})`);

    // Create blocks for this lesson
    for (let j = 0; j < lesson.blocks.length; j++) {
      const block = lesson.blocks[j];
      const blockRef = doc(collection(db, "lessonBlocks"));
      await setDoc(blockRef, {
        lessonId: lessonRef.id,
        type: block.type,
        order: (j + 1) * 100,
        timeEstimateSec: block.type === "video" ? 300 : block.type === "quiz" ? 180 : 120,
        data: block.data,
      });
      blockCount++;
    }

    // Create mediaReferences for videos
    for (const block of lesson.blocks) {
      if (block.type === "video" && block.data.type === "video") {
        const mediaRef = doc(collection(db, "mediaReferences"));
        await setDoc(mediaRef, {
          provider: block.data.provider,
          assetId: block.data.embedUrl,
          embedUrl: block.data.embedUrl,
          rights: { useCase: "education", constraints: ["non-commercial"] },
          metadata: {
            title: block.data.title || lesson.title,
            thumbnailUrl: null,
            durationSec: null,
          },
          transcriptStatus: "none",
        });
      }
    }
  }

  console.log(`\n✅ Baseline import voltooid!`);
  console.log(`   📚 ${BASELINE_LESSONS.length} lessen geïmporteerd`);
  console.log(`   📦 ${blockCount} blocks aangemaakt`);
  console.log(`   🔒 Alle lessen: origin='baseline', baselineLocked=true`);
  console.log(`   📊 orderIndex: 1000 t/m ${BASELINE_LESSONS.length * 1000} (stappen van 1000)`);
  console.log(`   📌 published=false (admin moet lessen handmatig publiceren)\n`);
  
  process.exit(0);
}

importBaseline().catch((err) => {
  console.error("❌ Import failed:", err);
  process.exit(1);
});
