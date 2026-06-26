// api/scan.js
// Finale Version für Vercel Hobby (60s Limit). Drei parallele Claude-Calls,
// JEDER liefert direkt sein eigenes JSON-Fragment. Kein vierter "Synthese"-Call
// mehr nötig — das Zusammenfügen passiert in normalem JavaScript (Millisekunden),
// nicht über einen weiteren, langsamen Claude-Aufruf.
//
// v3.1: Spot-/Longterm-Holder-Bereich ergänzt (Abschnitt 6c des Prompts).
//       Call B holt zusätzlich MVRV, 200-Tage-MA und Realized Price.
//       Neuer computeSpotConfluence() rechnet den Spot-Score (0-7) lokal.

import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

function extractJson(text) {
  const match = text.match(/```json\s*([\s\S]*?)\s*```/);
  if (!match) return null;
  try {
    return JSON.parse(match[1]);
  } catch (e) {
    console.error("JSON-Parsing fehlgeschlagen:", e, "\nText war:", match[1]);
    return null;
  }
}

// ---------------------------------------------------------------
// CALL A: Chart-Analyse — reine Bildauswertung, KEIN Web-Search, sehr schnell
// ---------------------------------------------------------------
async function analyzeChart(imageBase64, imageMediaType) {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1500,
    system: `Du liest einen 4H BTC/USDT TradingView-Chart-Screenshot aus. Ignoriere alle
manuell eingezeichneten Linien/Zonen/Farben — nur Preis, Indikatoren (EMAs, POC, MACD)
und automatische Labels (Daily Open, Week Hi/Lo) zählen. Leite eine Daily-Einschätzung
(HTF Spot-Bias) und 4H-Einschätzung (LTF Futures-Timing) ab, inkl. Elliott Wave Phase,
Fibonacci Key-Levels, Smart Money Concepts (BOS/CHOCH/OB/FVG).

Antworte NUR mit einem JSON-Block in \`\`\`json, exakt:
{
  "price": <number>,
  "htf": {"bias": "<string>", "wave": "<string>", "detail": "<string>"},
  "ltf": {"bias": "<string>", "wave": "<string>", "detail": "<string>"},
  "fibonacci": "<kurzer Text mit Key-Levels>",
  "smc": "<kurzer Text BOS/CHOCH/OB/FVG>",
  "heatmap": {"currentPrice": <number>, "zones": [{"price": <number>, "intensity": <0-1>, "type": "short|long|current"}], "magnet": <number>, "magnetLabel": "<string>"}
}`,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: { type: "base64", media_type: imageMediaType || "image/png", data: imageBase64 },
          },
          { type: "text", text: "Lies diesen Chart aus und liefere das JSON." },
        ],
      },
    ],
  });
  const text = response.content.filter((b) => b.type === "text").map((b) => b.text).join("\n");
  return extractJson(text) || {};
}

// ---------------------------------------------------------------
// CALL B: Markt-Daten + Makro + SPOT-DATEN — max. 2 Suchen
// (v3.1: zusätzlich MVRV, 200-Tage-MA, Realized Price für den Spot-Score)
// ---------------------------------------------------------------
async function fetchMarketAndMacro() {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1400,
    tools: [{ type: "web_search_20250305", name: "web_search" }],
    system: `Hole aktuelle Bitcoin-Marktdaten. Nutze MAXIMAL 2 web_search Aufrufe.
Suche 1: BTC-Preis, 24h-Bewegung, Open Interest, Funding Rate, 24h-Liquidationen, Fear&Greed,
PLUS für die Langzeit-Bewertung: MVRV-Ratio, 200-Tage-MA (SMA200) und Realized Price.
Suche 2: FOMC/CPI/PPI heute oder letzte 24-48h? Was entschieden, wie reagierte der Markt,
warum relevant? Das ist die wichtigste Info im ganzen Scan.

Antworte NUR mit einem JSON-Block in \`\`\`json, exakt:
{
  "change24h": <number>,
  "derivatives": {"oi": "<string>", "funding": "<string>", "liq24h": "<string>"},
  "fearGreed": <number>,
  "spot": {"mvrv": <number|null>, "sma200": <number|null>, "realizedPrice": <number|null>},
  "macro": [{"event": "<string>", "time": "<string>", "flag": "NO-TRADE|REDUCED SIZE|EVENT RISK|OK", "urgent": <boolean>, "impact": "<string>"}]
}`,
    messages: [{ role: "user", content: "Hole die Marktdaten, Spot-Bewertungsdaten und den Makro-Status, liefere das JSON." }],
  });
  const text = response.content.filter((b) => b.type === "text").map((b) => b.text).join("\n");
  return extractJson(text) || {};
}

// ---------------------------------------------------------------
// CALL C: ETF-Flows + Fundamental-News — max. 2 Suchen
// ---------------------------------------------------------------
async function fetchEtfAndNews() {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1200,
    tools: [{ type: "web_search_20250305", name: "web_search" }],
    system: `Hole Bitcoin ETF-Flows und Fundamental-News. Nutze MAXIMAL 2 web_search Aufrufe.
Suche 1: ETF-Flows letzte 3 Handelstage.
Suche 2: 3-5 Fundamental-News letzte 24-72h mit echtem Fundament (Regulierung, ETF-Entscheidungen,
institutionelle Bewegungen, Hacks, Gerichtsurteile) — NICHT Meinungsartikel ohne Substanz.

Antworte NUR mit einem JSON-Block in \`\`\`json, exakt:
{
  "etf": [{"day": "<string>", "value": "<string>"}],
  "news": [{"headline": "<string>", "source": "<string>", "date": "<string>", "impact": "bullish|bearish|neutral"}]
}`,
    messages: [{ role: "user", content: "Hole ETF-Flows und Fundamental-News, liefere das JSON." }],
  });
  const text = response.content.filter((b) => b.type === "text").map((b) => b.text).join("\n");
  return extractJson(text) || {};
}

// ---------------------------------------------------------------
// Konfluenz-Score (Futures) wird aus den geholten Daten lokal berechnet
// ---------------------------------------------------------------
function computeConfluence(chart, market) {
  const macroUrgent = (market.macro || []).some((m) => m.urgent);
  const htfBull = (chart.htf?.bias || "").toLowerCase().includes("bull");
  const ltfBull = (chart.ltf?.bias || "").toLowerCase().includes("bull") || (chart.ltf?.wave || "").toLowerCase().includes("long");

  const longChecks = [
    { label: "HTF Bias bullisch", ok: htfBull },
    { label: "LTF BOS/CHOCH Long-Richtung", ok: ltfBull },
    { label: "Preis in Bullish OB/FVG", ok: (chart.smc || "").toLowerCase().includes("bullish") },
    { label: "Funding passend (neutral/negativ)", ok: !(market.derivatives?.funding || "").toLowerCase().includes("hoch") },
    { label: "OI-Bestätigung", ok: false },
    { label: "ETF-Flow-Trend positiv", ok: (market.etf || []).some?.((e) => e.value?.startsWith?.("+")) || false },
    { label: "Makro-Event > 72h entfernt", ok: !macroUrgent },
    { label: "Multi-Timeframe-Konsistenz", ok: htfBull === ltfBull },
  ];

  const shortChecks = [
    { label: "HTF Bias bearisch", ok: !htfBull },
    { label: "LTF CHOCH bearisch", ok: !ltfBull },
    { label: "Preis in Bearish OB/FVG", ok: (chart.smc || "").toLowerCase().includes("bearish") },
    { label: "Funding hoch/positiv", ok: (market.derivatives?.funding || "").toLowerCase().includes("hoch") },
    { label: "OI-Bestätigung", ok: false },
    { label: "ETF-Flow negativ", ok: (market.etf || []).some?.((e) => e.value?.startsWith?.("-")) || false },
    { label: "Makro-Event > 72h entfernt", ok: !macroUrgent },
    { label: "Multi-Timeframe-Konsistenz", ok: htfBull === ltfBull },
  ];

  return {
    confluence: {
      long: longChecks.filter((c) => c.ok).length,
      short: shortChecks.filter((c) => c.ok).length,
      max: 8,
    },
    longChecks,
    shortChecks,
  };
}

// ---------------------------------------------------------------
// SPOT-/LONGTERM-KONFLUENZ (Abschnitt 6c) — eigener Score, 0-7
// Bewertet Akkumulation statt Timing. Nutzt vorhandene Daten + die neuen
// Spot-Daten (MVRV, SMA200) aus Call B.
// ---------------------------------------------------------------
function computeSpotConfluence(chart, market) {
  const price = Number(chart.price) || null;
  const spot = market.spot || {};
  const mvrv = spot.mvrv != null ? Number(spot.mvrv) : null;
  const sma200 = spot.sma200 != null ? Number(spot.sma200) : null;
  const fearGreed = market.fearGreed != null ? Number(market.fearGreed) : null;
  const htfBull = (chart.htf?.bias || "").toLowerCase().includes("bull");

  // ETF: über 7 Tage netto positiv? (vorhanden sind die letzten Tage)
  const etfNetPositive = (market.etf || []).filter((e) => (e.value || "").startsWith("+")).length
    >= (market.etf || []).filter((e) => (e.value || "").startsWith("-")).length
    && (market.etf || []).length > 0;

  // Preis am oder unter dem 200-Tage-MA = historisch günstige Akkumulationszone
  const priceBelowSma200 = (price != null && sma200 != null) ? price <= sma200 * 1.05 : false;

  // MVRV < 1,5 = Unterbewertung (klassisches Akkumulations-Signal)
  const mvrvUndervalued = (mvrv != null) ? mvrv < 1.5 : false;

  // Golden Pocket / Bullish OB im HTF sichtbar?
  const inHtfDemand = (chart.smc || "").toLowerCase().includes("bullish")
    || (chart.fibonacci || "").toLowerCase().includes("0.6")
    || (chart.fibonacci || "").toLowerCase().includes("golden");

  const spotChecks = [
    { label: "Preis am/unter 200-Tage-MA (günstige Zone)", ok: priceBelowSma200 },
    { label: "HTF in Akkumulation / frühem Aufwärtszyklus", ok: htfBull },
    { label: "MVRV signalisiert Unterbewertung (< 1,5)", ok: mvrvUndervalued },
    { label: "ETF-Flows mittelfristig netto positiv", ok: etfNetPositive },
    { label: "Fear & Greed im Angst-Bereich (< 40)", ok: (fearGreed != null && fearGreed < 40) },
    { label: "Preis in HTF Demand / Golden Pocket", ok: inHtfDemand },
    { label: "Kein Überhitzungs-Signal (MVRV < 3)", ok: (mvrv == null ? true : mvrv < 3) },
  ];

  const score = spotChecks.filter((c) => c.ok).length;

  // Empfehlung nach Score-Tabelle aus Abschnitt 6c
  let recommendation, zone;
  if (score >= 6) { recommendation = "Prime Akkumulationszone — aggressiv akkumulieren"; zone = "prime"; }
  else if (score >= 4) { recommendation = "Solide Zone — Standard-DCA fortsetzen"; zone = "solide"; }
  else if (score >= 2) { recommendation = "Neutral / fair bewertet — DCA reduzieren, Reserve halten"; zone = "neutral"; }
  else { recommendation = "Überhitzt / teuer — Akkumulation pausieren, ggf. Teilgewinne"; zone = "teuer"; }

  return {
    spot: {
      score,
      max: 7,
      zone,
      recommendation,
      data: { mvrv, sma200, realizedPrice: spot.realizedPrice ?? null },
    },
    spotChecks,
  };
}

function buildDecision(chart, market, confluence) {
  const macroUrgent = (market.macro || []).some((m) => m.urgent);
  if (macroUrgent) {
    const event = (market.macro || []).find((m) => m.urgent);
    return `Nicht einsteigen. ${event?.event || "Ein wichtiges Makro-Event"} ist zeitlich zu nah (${event?.time || ""}) — No-Trade-Zone aktiv, bis die Reaktion verdaut ist.`;
  }
  if (confluence.long >= 5) {
    return `Long-Setup mit ${confluence.long}/8 Konfluenz — Entry-Plan unten beachten.`;
  }
  if (confluence.short >= 5) {
    return `Short-Setup mit ${confluence.short}/8 Konfluenz — Entry-Plan unten beachten.`;
  }
  return `Kein Trade — weder Long (${confluence.long}/8) noch Short (${confluence.short}/8) erreichen den Schwellenwert von 5/8.`;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Nur POST erlaubt" });
  }

  try {
    const { imageBase64, imageMediaType } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: "Kein Chart-Bild übermittelt" });
    }

    // Alle drei laufen PARALLEL. Kein vierter Call mehr danach nötig —
    // das Zusammenfügen unten ist reines JavaScript, dauert Millisekunden.
    const [chart, market, etfNews] = await Promise.all([
      analyzeChart(imageBase64, imageMediaType),
      fetchMarketAndMacro(),
      fetchEtfAndNews(),
    ]);

    const { confluence, longChecks, shortChecks } = computeConfluence(chart, market);
    const { spot, spotChecks } = computeSpotConfluence(chart, market);
    const decision = buildDecision(chart, market, confluence);

    const structured = {
      price: chart.price ?? null,
      change24h: market.change24h ?? null,
      decision,
      htf: chart.htf ?? {},
      ltf: chart.ltf ?? {},
      confluence,
      longChecks,
      shortChecks,
      spot,
      spotChecks,
      derivatives: market.derivatives ?? {},
      etf: market.etf ?? [],
      macro: market.macro ?? [],
      fearGreed: market.fearGreed ?? null,
      heatmap: chart.heatmap ?? {},
      news: etfNews.news ?? [],
    };

    // Lesbarer Text fürs Frontend (Fallback-Anzeige), aus den Fragmenten zusammengesetzt
    const readableText = [
      `ENTSCHEIDUNG: ${decision}`,
      ``,
      `FIBONACCI: ${chart.fibonacci || "—"}`,
      `SMART MONEY CONCEPTS: ${chart.smc || "—"}`,
      ``,
      `KONFLUENZ (Futures): Long ${confluence.long}/8 | Short ${confluence.short}/8`,
      `SPOT/LONGTERM: ${spot.score}/7 — ${spot.recommendation}`,
    ].join("\n");

    return res.status(200).json({
      success: true,
      analysis: readableText,
      structured,
    });
  } catch (error) {
    console.error("AIvest Scan Fehler:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Unbekannter Fehler beim Scan",
    });
  }
}