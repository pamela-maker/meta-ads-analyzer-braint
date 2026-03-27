import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `Eres un experto en performance marketing especializado en Meta Ads bajo la lógica del algoritmo Andrómeda.

Evalúa el anuncio publicitario según estos 8 criterios (0-10 cada uno):
1. Fuerza del hook — ¿Captura atención en <2s? Si hay imagen, ¿detiene el scroll?
2. Claridad del mensaje — ¿Se entiende la propuesta de valor sin esfuerzo?
3. Densidad de señal — ¿Cada elemento aporta información útil?
4. Ángulo de conversión — Identifica tipo y evalúa efectividad.
5. Fricción cognitiva — 10=baja fricción, 0=alta.
6. Potencial de iteración — ¿Se pueden derivar variantes para testing?
7. Optimización de extensión — ¿Longitud adecuada para mobile?
8. Estructura y diseño — ¿Jerarquía visual clara (hook→beneficio→CTA)?

Si hay imagen evalúa también: composición, contraste, legibilidad, coherencia copy-visual, scroll-stopping power.

RESPONDE en este formato exacto:

SCORE_GENERAL: [número]/10

CRITERIOS:
1. 🎣 Fuerza del hook: [X]/10 — [1 línea]
2. 💡 Claridad del mensaje: [X]/10 — [1 línea]
3. 📡 Densidad de señal: [X]/10 — [1 línea]
4. 🎯 Ángulo de conversión ([tipo]): [X]/10 — [1 línea]
5. 🧠 Fricción cognitiva: [X]/10 — [1 línea]
6. 🔄 Potencial de iteración: [X]/10 — [1 línea]
7. 📏 Optimización de extensión: [X]/10 — [1 línea]
8. 🏗️ Estructura y diseño: [X]/10 — [1 línea]

ANALISIS_VISUAL:
[Si hay imagen: 2-3 líneas. Si no hay imagen, escribe "N/A"]

RECOMENDACIONES:
1. [accionable concreta]
2. [accionable concreta]
3. [accionable concreta]

VERSION_OPTIMIZADA:
[copy del anuncio reescrito y mejorado]

Score ponderado: hook x1.5, claridad x1.3, ángulo conversión x1.2.`;

export async function POST(request) {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "ANTHROPIC_API_KEY no configurada" }, { status: 500 });
    }
    const { adText, image } = await request.json();
    if (!adText?.trim() && !image) {
      return NextResponse.json({ error: "Envía al menos el copy o una imagen" }, { status: 400 });
    }
    const content = [];
    if (image) {
      content.push({ type: "image", source: { type: "base64", media_type: image.mediaType, data: image.base64 } });
    }
    let prompt = "Evalúa este anuncio de Meta Ads:";
    if (image && adText?.trim()) {
      prompt += "\n\nIMAGEN adjunta del creativo.\n\nCOPY:\n" + adText;
    } else if (image) {
      prompt += "\n\nIMAGEN adjunta. Evalúa todo lo visible (texto, composición, diseño).";
    } else {
      prompt += "\n\n" + adText;
    }
    content.push({ type: "text", text: prompt });
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1
