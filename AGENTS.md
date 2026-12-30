# Kleiderschrank

Lies zu Beginn HANDOFF.md und README.md. Vor UI-Arbeit auch PRODUCT.md und DESIGN.md lesen. Die App ist eine deutschsprachige iPhone-PWA ohne Backend. Einhandbedienung und Offline-Nutzung haben Vorrang. Mia ist ein fiktiver Beispielname.

## Entwicklung

- Windows PowerShell, Node 24, npm.cmd. Versionen exakt pinnen und package-lock.json mitpflegen.
- npm.cmd run dev und npm.cmd run preview verwenden den Pfad /kleiderschrank/. Für PWA-Tests den Produktions-Build in einem isolierten Browserprofil verwenden.
- React 18, TypeScript strict, Vite 5. Hash-Routing und gemeinsamer Toast in src/App.tsx. Benachrichtigungen über notify bzw. onNotice.
- Im UI heißt eine Kombination „Look“, im Code bleibt outfit. Die Saison steuert „Heute“ und sortiert den Schrank, ohne Teile auszublenden.
- Farben, Typografie, Bedienmuster und Accessibility stehen in DESIGN.md. Änderungen in beiden Themes auf Desktop und Mobilgeräten prüfen. Echte Gerätetests getrennt dokumentieren.

## Daten und Kompatibilität


- **Bildschirme greifen nie direkt auf `db` zu**, sondern nur über `db/items.ts`, `db/outfits.ts`, `db/meta.ts` und `lib/backup.ts`.
- Gespeichert werden stabile englische IDs (`top`, `blue`, `winter`). Deutsche Labels kommen aus `lib/constants.ts`. Die Oberfläche ist komplett auf Deutsch.
- Schreibvorgänge über mehrere Tabellen laufen immer in **einer** Dexie-Transaktion: Teil + Foto anlegen, Teil löschen inkl. Entfernen aus Looks, Look + Tragebild anlegen/ändern/löschen, Backup-Import.
- **Backup-Format v1** (nicht ohne Migration ändern): `{ app: "kleiderschrank", version: 1, exportedAt, userName?, items, outfits, photos: [{ itemId, full: <base64> }], outfitPhotos: [{ outfitId, full: <base64> }] }`. `outfitPhotos` ist optional (ältere Sicherungen haben es nicht, Version bleibt 1). userName wird nur bei vorhandenem Feld übernommen. Der Import validiert die Sicherung und erzeugt Vorschauen vor dem Ersetzen.
- Fotos: Vollbild-JPEG mit max. 1200 px an der langen Kante, Qualität 0.85. Vorschaubild 360×480 (3:4), bei Teilen mittig, bei Tragebildern **oben bündig** zugeschnitten (`processPhoto(file, { anchor: 'top' })`). EXIF-Drehung über `imageOrientation: 'from-image'`.
- Schema-Änderungen nur über eine neue `this.version(n)` in `db/schema.ts` (aktuell Version 2: Tabelle `outfitPhotos` für Tragebilder). Bestehende Daten auf dem Gerät müssen erhalten bleiben.
- Vite `base` ist `/kleiderschrank/`. Wird das Repo umbenannt, muss auch `base` angepasst werden.

## Tests

- TDD: erst ein fehlschlagender Test, dann der Code. Vor jedem Commit `npm.cmd test` und `npm.cmd run build` ausführen.
- `*.test.ts` laufen in Node, `*.test.tsx` in jsdom (`environmentMatchGlobs` in `vite.config.ts`).
- `src/test/setup.ts` ersetzt in jsdom `Blob` durch Nodes `Blob`, weil fake-indexeddb jsdom-Blobs leer zurückgibt. Außerdem stubbt die Datei `URL.createObjectURL` und leert vor jedem Test alle Tabellen.
- Helfer in `src/test/factories.ts`: `makeItem`, `fakePhoto`, `seedItem`.
- Der Ansagebereich (`role="status"`) ist immer eingehängt. `findByRole('status')` kehrt deshalb sofort zurück; auf die Meldung immer mit `waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(…))` warten. Ebenso nach dem Speichern erst warten, bis das Formular weg ist, bevor man im Schrank nach einem Namen wie „Hose“ sucht (sonst trifft man den Kategorie-Anhänger).
- Werte aus `useLiveQuery` erscheinen asynchron. In Tests deshalb `findBy…` verwenden, nicht `getBy…`. Sonst werden die Tests wackelig.
- In Dateien mit `vi.mock(..., () => ({ x: vi.fn(...) }))` **kein** `vi.restoreAllMocks()` aufrufen, das leert die Mock-Implementierungen.
- Canvas und `createImageBitmap` gibt es in jsdom nicht. `lib/image.ts` wird in Screen-Tests gemockt. Echte Bildverarbeitung lässt sich im Entwicklungsbrowser per `await import('/kleiderschrank/src/lib/image.ts')` prüfen.

- Saison- und Zeitabhängigkeiten mit vi.setSystemTime und nur gefälschtem Date festsetzen. Test-Exitcode direkt prüfen.
- Tests nur mit synthetischen Daten. Bei Änderungen am Speicher alte v1-Backups, Fehler und Transaktionen prüfen.

## iPhone und Veröffentlichung

- Erst installieren, dann erfassen. Safari und installierte App können getrennte Datenbestände haben.
- Backup vorbereiten und Teilen getrennt halten. navigator.share braucht eine direkte Nutzergeste. Ein Download im Standalone-Modus zählt nicht als gesicherte Datei.
- Öffentliches Repository. Keine persönlichen Angaben, absoluten Benutzerpfade, privaten Fotos oder Sicherungen aufnehmen. CODEX_MIGRATION.md bleibt lokal.
- Vor Änderungen Git-Stand prüfen. Nur eine schreibende Sitzung je Arbeitsverzeichnis. Commit, Merge und Push jeweils ausdrücklich freigeben lassen. Jeder Push auf main startet Tests, Build und bei Erfolg GitHub Pages.
- Historische Specs und Pläne in docs/superpowers dienen als Hintergrund. Ihre Git-Schritte sind keine Freigabe.
