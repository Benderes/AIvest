# Entscheidungen — Warum wurde was so gebaut

Dieses Dokument hält fest, **warum** bestimmte Entscheidungen getroffen wurden. Als Solo-Entwickler ist das Gold wert: In 3 Monaten weißt du sonst nicht mehr, warum du etwas so gemacht hast.

Format: Neueste Entscheidung oben.

---

## 2026-06 — Monorepo statt mehrere Repos

**Entscheidung:** Alles in einem Repo mit klaren Ordnern, statt 4 getrennte Repos.

**Warum:** Solo-Projekt. Mehrere Repos bringen Verwaltungsaufwand ohne echten Nutzen, solange nur eine Person arbeitet. Die Trennung wird über Ordner erreicht (`web/`, `api/`, `prompt/`, `db/`). Falls später ein Team dazukommt, können einzelne Teile herausgelöst werden.

---

## 2026-06 — Bei Vercel bleiben

**Entscheidung:** Frontend + Backend bleiben zusammen auf Vercel.

**Warum:** Funktioniert bereits. Beide auf derselben Domain = kein CORS-Problem. Das 60-Sekunden-Timeout reicht beim aktuellen Umfang. Wechsel zu Railway/Render erst relevant, wenn TradingView-Automation (dauerhaft laufender Browser) kommt.

---

## 2026-06 — 3 parallele Claude-Calls, Score in JavaScript

**Entscheidung:** Drei Claude-Calls laufen parallel; Konfluenz-Score wird in JS berechnet, nicht per viertem Call.

**Warum:** Vercel-Limit von 60s. Parallel = Gesamtzeit nur so lang wie der langsamste Call. Score in JS = Millisekunden statt eines weiteren langsamen Claude-Aufrufs. Bewusster Tradeoff für Geschwindigkeit.

---

## 2026-06 — API-Key niemals im Frontend/Repo

**Entscheidung:** Key liegt nur in Vercel Environment Variables + lokal in `.env.local`.

**Warum:** Ein Key im Frontend oder Repo ist öffentlich lesbar und wird von Anthropic automatisch gesperrt, sobald er auf GitHub auftaucht. Sicherheitskritisch.

---

## Offene Punkte (noch zu entscheiden)

- **Datenbank:** Supabase oder Vercel Postgres? (für Scan-Counter)
- **Score-System vereinheitlichen:** Prompt nutzt mal 4/7, mal 5/8 — muss konsolidiert werden
- **Pricing final:** Beta (gratis) / Pro / Quant-Prompt — Preise noch nicht fix
