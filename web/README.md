# Web (Frontend)

Hier liegt die Website — alles, was der User im Browser sieht.

## Dateien

- `index.html` — Landingpage (Hero, Features, Pricing, FAQ)
- `scan.html` — die eigentliche Scan-Seite (Chart hochladen, Ergebnis sehen)
- `styles/` — CSS (Aussehen)
- `assets/` — Bilder, Logos, Icons

## Wichtig

Das Frontend ruft das Backend unter `/api/scan` auf. Weil beide auf derselben Vercel-Domain liegen, ist das ein einfacher relativer Pfad — kein CORS nötig.

Der API-Key wird hier **niemals** verwendet. Das Frontend redet nur mit dem eigenen Backend, das Backend redet mit Claude. So bleibt der Key geheim.

## Hinweis zum aktuellen Stand

Die fertigen HTML-Designs (Landingpage + Scan-Terminal) wurden bereits gebaut. Sie müssen hier final einsortiert und an das Backend angebunden werden.
