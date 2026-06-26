# Prompt-Changelog

Hält fest, was sich zwischen den Prompt-Versionen geändert hat. Neueste oben.

## v3.1 — 2026-06

- **Neu: Abschnitt 6c — Spot / Longterm-Holder.** Eigenständiger Akkumulations-Bereich neben dem Futures-Trading. Mit eigenem 7-Punkte-Konfluenz-Score, gestaffelten DCA-Zonen (fair / günstig / Kapitulation), DCA-Strategie und Profit-Taking-Logik. Bewusst ohne Hebel, ohne Stop-Loss.
- Executive Summary um eine SPOT/LONGTERM-Zeile ergänzt.
- Analyse-Regel 16 ergänzt: Spot immer getrennt von Futures ausweisen.

## v3.0 — Basis

- 8-Punkte-Konfluenz-Score (Long/Short) für Futures
- HTF Elliott Wave für Spot-Bias, LTF für Futures-Timing
- Makro-Event < 24h → automatisch NO-TRADE
- Quellen-Tier-System (Tier 1–3) mit Bias-Register
- CoinAnk Heatmap Pflichtmodul
- Kritische Preis-Validierung (max. 15 Min alt)

---

## ⚠️ Offene Inkonsistenzen (noch zu klären)

Diese Punkte sollten beim nächsten größeren Überarbeiten vereinheitlicht werden:

1. **Score-System uneinheitlich:** Mal "Mindest-Score 5/8", mal "4 von 7 Punkten". Im Dokument steht durchgängig 7 Punkte, andere Stellen sprechen von 8. Muss konsolidiert werden.
2. **Versionsbezug:** Der Text verweist am Ende auf "BTC Master Prompt v5.1", während das Framework selbst "v3.x" heißt.
3. **Preis-Aktualität:** Einmal gelten Daten > 24h als veraltet, an anderer Stelle > 15 Minuten für den Preis. Bewusst so gewollt? Falls ja, dokumentieren.
