import { NextRequest, NextResponse } from "next/server";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

interface GenerateRequest {
  prompt: string;
  context?: string;
  type: "text" | "quiz" | "summary" | "translate" | "simplify" | "rewrite";
  lessonTitle?: string;
  targetText?: string; // For rewrite/translate/simplify actions on existing text
}

const SYSTEM_PROMPTS: Record<string, string> = {
  text: `Je bent een expert leermiddelenauteur voor VMBO-leerlingen (12-16 jaar). 
Schrijf heldere, toegankelijke content in correct Nederlands. 
Gebruik korte zinnen, actieve werkwoorden, en concrete voorbeelden. 
Output als HTML met <h2>, <h3>, <p>, <ul>, <li>, <strong> tags.
Vermijd jargon — leg technische termen altijd uit.`,

  quiz: `Je bent een toetsexpert voor VMBO digitale geletterdheid.
Genereer een meerkeuzevraag in JSON-formaat met exact deze structuur:
{
  "question": "De vraag",
  "choices": ["optie A", "optie B", "optie C", "optie D"],
  "correctIndex": 0,
  "explanation": "Waarom dit het juiste antwoord is"
}
Maak de vraag helder en relevant voor VMBO-leerlingen.
Zorg dat de afleiders plausibel maar duidelijk fout zijn.
Output ALLEEN de JSON, geen extra tekst.`,

  summary: `Je bent een samenvatting-expert voor educatief materiaal.
Maak een korte, overzichtelijke samenvatting geschikt voor VMBO-leerlingen.
Gebruik bulletpoints en heldere taal. Output als HTML.`,

  translate: `Je bent een vertaalexpert gespecialiseerd in educatieve teksten.
Vertaal de tekst naar eenvoudig Nederlands (taalniveau B1).
Behoud de betekenis maar maak het begrijpelijker voor VMBO-leerlingen.
Output als HTML met dezelfde structuur als de input.`,

  simplify: `Je bent een taalniveau-expert (NT2-specialist).
Herschrijf de tekst op taalniveau A2/B1, geschikt voor VMBO-leerlingen (12-16 jaar).
Regels:
- Gebruik korte zinnen (max 15 woorden per zin)
- Vermijd passieve constructies
- Gebruik woorden die een 13-jarige begrijpt
- Behoud de kernboodschap
- Voeg waar nodig uitleg toe tussen haakjes
Output als HTML met dezelfde structuur als de input.`,

  rewrite: `Je bent een redactie-expert voor educatief materiaal.
Herschrijf de tekst zodat deze:
- Beter gestructureerd is
- Duidelijker en concreter is
- Geschikt is voor VMBO-leerlingen (12-16 jaar)
- Correct Nederlands bevat
Output als HTML. Behoud de originele opmaakstructuur waar mogelijk.`,
};

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OpenRouter API key niet geconfigureerd", missingKey: true },
        { status: 500 }
      );
    }

    const body: GenerateRequest = await request.json();
    const { prompt, context, type, lessonTitle, targetText } = body;

    if (!prompt?.trim() && !targetText?.trim()) {
      return NextResponse.json(
        { error: "Prompt of doeltekst is verplicht" },
        { status: 400 }
      );
    }

    const systemPrompt = SYSTEM_PROMPTS[type] || SYSTEM_PROMPTS.text;

    // For rewrite/translate/simplify, use the targetText as the main input
    let userMessage: string;
    if (targetText && ["rewrite", "translate", "simplify"].includes(type)) {
      userMessage = `Les: ${lessonTitle || "onbekend"}\n\nTekst om te bewerken:\n${targetText}`;
      if (prompt?.trim()) {
        userMessage += `\n\nExtra instructies: ${prompt}`;
      }
    } else if (context) {
      userMessage = `Context (les: ${lessonTitle || "onbekend"}):\n${context}\n\nOpdracht: ${prompt}`;
    } else {
      userMessage = prompt;
    }

    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": "https://dvleerplatform.web.app",
        "X-Title": "DV Leerplatform - DaCapo College",
      },
      body: JSON.stringify({
        model: "google/gemini-2.0-flash-001",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
        temperature: type === "quiz" ? 0.7 : 0.6,
        max_tokens: type === "quiz" ? 500 : 2000,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("OpenRouter error:", response.status, errorData);
      return NextResponse.json(
        { error: `AI service fout (${response.status})` },
        { status: 502 }
      );
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return NextResponse.json(
        { error: "Geen antwoord van AI" },
        { status: 502 }
      );
    }

    // For quiz type, try to parse JSON
    if (type === "quiz") {
      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const quizData = JSON.parse(jsonMatch[0]);
          return NextResponse.json({
            success: true,
            content: quizData,
            type: "quiz",
          });
        }
      } catch {
        // Fall through to return raw content
      }
    }

    return NextResponse.json({
      success: true,
      content,
      type,
      model: data.model,
      usage: data.usage,
    });
  } catch (error) {
    console.error("AI generate error:", error);
    return NextResponse.json(
      { error: "Interne serverfout" },
      { status: 500 }
    );
  }
}
