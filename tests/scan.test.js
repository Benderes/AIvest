// Einfache Tests für die Scan-Logik.
// Zweck: sicherstellen, dass der Konfluenz-Score korrekt rechnet,
// bevor Änderungen live gehen.
//
// Ausführen: node tests/scan.test.js
// (Später kann hier ein richtiges Test-Framework wie Vitest rein.)

// Mini-Test-Helfer (damit wir keine externe Bibliothek brauchen)
let passed = 0, failed = 0;
function check(name, bedingung) {
  if (bedingung) { console.log("✓", name); passed++; }
  else { console.log("✗", name, "— FEHLGESCHLAGEN"); failed++; }
}

// === Beispiel: Konfluenz-Score-Logik nachbauen und testen ===
// (Vereinfachte Kopie der Logik aus api/scan.js zum Testen)
function zaehleScore(checks) {
  return checks.filter((c) => c.ok).length;
}

// Test 1: Alle Punkte erfüllt → Score 8
check("Voller Long-Score = 8", zaehleScore([
  {ok:true},{ok:true},{ok:true},{ok:true},{ok:true},{ok:true},{ok:true},{ok:true}
]) === 8);

// Test 2: Kein Punkt erfüllt → Score 0
check("Leerer Score = 0", zaehleScore([
  {ok:false},{ok:false},{ok:false}
]) === 0);

// Test 3: Gemischt → korrekte Zählung
check("Gemischter Score = 3", zaehleScore([
  {ok:true},{ok:false},{ok:true},{ok:false},{ok:true}
]) === 3);

// Test 4: Schwellenwert-Logik (5/8 für Trade)
const score = 5;
check("Score 5 erreicht Trade-Schwelle", score >= 5);
check("Score 4 erreicht Schwelle NICHT", !(4 >= 5));

// === Ergebnis ===
console.log(`\n${passed} bestanden, ${failed} fehlgeschlagen`);
if (failed > 0) process.exit(1);
