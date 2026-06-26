# Setup — AIvest von Null einrichten

Diese Anleitung zeigt, wie du AIvest komplett neu aufsetzt — egal ob auf einem neuen Rechner oder wenn du verstehen willst, wie alles verbunden ist.

## Voraussetzungen

- Ein GitHub-Konto (hast du)
- Ein Vercel-Konto (hast du) — verbunden mit GitHub
- Ein Anthropic API-Key (hast du) — von console.anthropic.com
- Node.js auf dem Rechner (für lokales Testen)

## Schritt 1 — Repo holen

In Claude Code (Desktop-App) oder im Terminal:

```bash
git clone https://github.com/DEIN-USERNAME/aivest.git
cd aivest
```

## Schritt 2 — Geheimnisse einrichten

```bash
# Vorlage kopieren zur echten Datei (die NICHT ins Repo kommt)
cp .env.example .env.local
```

Dann `.env.local` öffnen und deine echten Werte eintragen (vor allem `ANTHROPIC_API_KEY`).

## Schritt 3 — Abhängigkeiten installieren

```bash
npm install
```

## Schritt 4 — Lokal testen

```bash
vercel dev
```

Öffnet die Seite lokal, damit du testen kannst, bevor etwas live geht.

## Schritt 5 — In Vercel die Keys eintragen

Im Vercel-Dashboard:
1. Projekt öffnen → **Settings** → **Environment Variables**
2. Dieselben Variablen wie in `.env.local` eintragen (mit echten Werten)
3. Speichern

## Schritt 6 — Live deployen

Sobald du etwas zu GitHub pushst, deployt Vercel automatisch:

```bash
git add .
git commit -m "Beschreibung der Änderung"
git push
```

Nach ~30 Sekunden ist die Änderung live.

---

## Wichtige Regel: Branches nutzen

Arbeite **niemals direkt auf `main`**. Erstelle für jede Änderung einen eigenen Branch:

```bash
git checkout -b spot-bereich-einbauen
# ... Änderungen machen ...
git push -u origin spot-bereich-einbauen
```

So bleibt deine funktionierende Live-Version unberührt, bis du die Änderung geprüft hast. Erst dann führst du sie über einen "Pull Request" mit `main` zusammen.
