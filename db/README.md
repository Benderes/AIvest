# Datenbank

Hier liegt der Aufbau der AIvest-Datenbank.

## Wofür?

Aktuell ein Zweck: **Scans pro Zugangscode zählen**, um die API-Kosten zu schützen. Ohne dieses Limit könnte ein einzelner User (oder Bot) durch viele Scans hohe Kosten verursachen.

## Welche Datenbank?

Empfehlung für AIvest: **Supabase** oder **Vercel Postgres**. Beide:
- haben einen kostenlosen Einstieg
- integrieren sich nahtlos mit Vercel
- nutzen PostgreSQL (das `schema.sql` passt für beide)

**Supabase** bietet zusätzlich eine schöne Web-Oberfläche zum Reinschauen — gut für den Anfang.

## Einrichten

1. Konto bei Supabase (supabase.com) oder Vercel Postgres anlegen
2. Neue Datenbank erstellen
3. Inhalt von `schema.sql` in die SQL-Konsole einfügen und ausführen
4. Die Verbindungs-URL kopieren → als `DATABASE_URL` in die Vercel Environment Variables

## Tabellen

- **scan_log** — protokolliert jeden Scan (Code, Zeitpunkt)
- **access_codes** — verwaltet Codes und ihre Tageslimits (optional, für später)

Siehe `schema.sql` für Details und Beispiel-Abfragen.
