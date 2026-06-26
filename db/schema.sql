-- AIvest Datenbank-Schema
-- Zweck: Scans pro Zugangscode zählen (Kostenschutz)
--
-- Einsetzbar mit Supabase oder Vercel Postgres.
-- Ausführen: in der Datenbank-Konsole einfügen und laufen lassen.

-- === Tabelle: scan_log ===
-- Protokolliert jeden Scan, damit wir pro Zugangscode + Tag zählen können.
CREATE TABLE IF NOT EXISTS scan_log (
  id          BIGSERIAL PRIMARY KEY,
  access_code TEXT NOT NULL,              -- z.B. "AIVEST2026"
  scanned_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip_hash     TEXT,                       -- optional: anonymisierte IP gegen Missbrauch
  success     BOOLEAN DEFAULT true
);

-- Index für schnelles Zählen pro Code + Zeitraum
CREATE INDEX IF NOT EXISTS idx_scan_log_code_time
  ON scan_log (access_code, scanned_at);

-- === Beispiel-Abfrage: Wie viele Scans heute für einen Code? ===
-- SELECT COUNT(*) FROM scan_log
-- WHERE access_code = 'AIVEST2026'
--   AND scanned_at >= date_trunc('day', now());

-- === Tabelle: access_codes (optional, für später) ===
-- Falls du mehrere Codes mit unterschiedlichen Limits verwalten willst.
CREATE TABLE IF NOT EXISTS access_codes (
  code            TEXT PRIMARY KEY,        -- der Zugangscode
  tier            TEXT DEFAULT 'beta',     -- beta / pro / quant
  max_per_day     INT DEFAULT 5,           -- Limit pro Tag
  active          BOOLEAN DEFAULT true,
  created_at      TIMESTAMPTZ DEFAULT now()
);

-- Beta-Code einfügen
INSERT INTO access_codes (code, tier, max_per_day)
VALUES ('AIVEST2026', 'beta', 5)
ON CONFLICT (code) DO NOTHING;
