# Architektur — Wie AIvest zusammenhängt

Dieses Dokument erklärt, wie die einzelnen Teile von AIvest zusammenspielen. Lies es, wenn du verstehen willst, was wo passiert.

## Die Reise eines Scans (Schritt für Schritt)

```
   [User am Handy]
        │
        │ 1. lädt 4H-Chart hoch, klickt "Scan"
        ▼
   [web/ — Frontend auf Vercel]
        │
        │ 2. schickt Bild als base64 an das Backend
        ▼
   [api/scan.js — Backend auf Vercel]
        │
        │ 3. startet 3 Claude-Calls PARALLEL:
        │
        ├──> Call A: Chart auslesen (kein Web-Search, schnell)
        ├──> Call B: Markt + Makro (max. 2 Web-Suchen)
        └──> Call C: ETF-Flows + News (max. 2 Web-Suchen)
        │
        │ 4. rechnet Konfluenz-Score in JavaScript (kein 4. Call)
        │ 5. fügt alles zu einem Ergebnis zusammen
        ▼
   [zurück ans Frontend]
        │
        │ 6. zeigt Entscheidung: LONG / SHORT / NO-TRADE
        ▼
   [User sieht das Ergebnis]
```

## Warum 3 parallele Calls?

Vercel (Hobby-Plan) erlaubt einer Funktion maximal **60 Sekunden** Laufzeit. Würden die 3 Calls nacheinander laufen, wäre das zu langsam. Deshalb laufen sie **gleichzeitig** (`Promise.all`) — die Gesamtzeit ist nur so lang wie der langsamste Einzel-Call, nicht die Summe.

Der Konfluenz-Score wird bewusst in **JavaScript** berechnet (nicht per viertem Claude-Call), weil das Millisekunden statt Sekunden dauert.

→ Mehr dazu: dieser Tradeoff ist in `docs/DECISIONS.md` festgehalten.

## Die drei Orte

| Ort | Aufgabe | Was liegt dort |
|-----|---------|----------------|
| **GitHub** | Code-Lager | Dieses ganze Repo |
| **Vercel** | Ausführung | Frontend (`web/`) + Backend (`api/`) |
| **Datenbank** | Daten | Scan-Counter, später Nutzer-Daten |

Wichtig: Frontend UND Backend liegen beide auf Vercel, unter derselben Domain. Dadurch gibt es **kein CORS-Problem** (keine Sicherheits-Blockade zwischen verschiedenen Adressen).

## Wo kommt der Prompt ins Spiel?

Der Analyse-Prompt (`prompt/aivest-prompt.json`) ist die **Spezifikation**, wie analysiert werden soll. Aktuell ist die Logik in `api/scan.js` aufgeteilt:

- Call A nutzt einen kurzen Chart-Lese-Prompt
- Call B + C haben eigene Such-Prompts
- Der Konfluenz-Score steckt als Logik direkt im Code

Der große v3-Prompt im `prompt/`-Ordner dient als Referenz und Quelle der Wahrheit. Wenn die Backend-Logik erweitert wird (z.B. der Spot-/Longterm-Bereich), wird sie an dieser Spezifikation ausgerichtet.

## Datenfluss der Geheimnisse (Secrets)

```
   [.env.local auf deinem Rechner]  ← echte Keys, NIE im Repo
            │
            │ (zum Testen lokal)
            ▼
   [api/scan.js liest process.env.ANTHROPIC_API_KEY]
            ▲
            │ (in Produktion)
   [Vercel Environment Variables]   ← echte Keys, sicher in Vercel
```

Der Key ist an zwei Orten: lokal in `.env.local` (zum Testen) und in den Vercel-Einstellungen (für die Live-Version). Niemals im Code, niemals im Repo.

## Geplante Erweiterungen

- **Scan-Counter** (`db/`) — zählt Scans pro Zugangscode, schützt vor zu hohen API-Kosten
- **Spot-/Longterm-Bereich** — eigene Akkumulations-Analyse neben Futures (siehe Prompt v3.1)
- **TradingView-Automation** — Charts automatisch screenshotten statt manuell hochladen
