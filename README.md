# AIvest Scan

KI-gestütztes Bitcoin-Analyse-Tool. User lädt einen 4H-TradingView-Chart hoch, klickt auf "Scan", und erhält eine vollständige Trading-Entscheidung mit Live-Marktdaten.

**Live:** `aivest-deploy.vercel.app` · **Beta-Code:** `AIVEST2026`

---

## Was ist das hier?

Dieses Repo enthält das komplette AIvest-Projekt in einer sauberen Ordnerstruktur. Jeder Ordner hat eine klare Aufgabe:

| Ordner | Inhalt |
|--------|--------|
| `web/` | Die Website (Frontend — was der User sieht) |
| `api/` | Das Backend (läuft auf Vercel, ruft Claude auf) |
| `prompt/` | Der AIvest-Analyse-Prompt (Versionen + Changelog) |
| `db/` | Datenbank-Aufbau (Scan-Counter, später mehr) |
| `docs/` | Dokumentation (Architektur, Setup, Entscheidungen) |
| `tests/` | Tests (prüfen ob der Scan korrekt arbeitet) |

## Schnellstart

1. Repo klonen oder in Claude Code öffnen
2. `docs/SETUP.md` lesen — dort steht, wie du alles einrichtest
3. `docs/ARCHITECTURE.md` lesen — dort steht, wie alles zusammenhängt

## Die drei Orte (wo was lebt)

- **GitHub** (hier) — wo der Code wohnt
- **Vercel** — was den Code ausführt (Frontend + Backend)
- **Datenbank** (Supabase / Vercel Postgres) — wo die Daten wohnen

## Wichtig: Geheimnisse

Der Anthropic API-Key und andere Secrets liegen **niemals** im Repo. Sie stehen in den **Vercel Environment Variables**. Im Repo gibt es nur `.env.example` als Vorlage.

---

*Solo-Projekt · Stand: Juni 2026*
