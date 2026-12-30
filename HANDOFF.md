# Übergabe – Kleiderschrank

Stand 30.12.2026 nach lokaler Systemzeit. Lies zusätzlich AGENTS.md, README.md und vor UI-Arbeit PRODUCT.md und DESIGN.md.

## 1. Ziel des Projekts

Private iPhone-PWA für die schnelle Erfassung von Kleidung und die Auswahl saisonal passender Looks. Einhandbedienung, Offline-Nutzung und sichere Wiederherstellung haben Vorrang. Die endgültige Einrichtung mit echten Fotos und die Übergabe sind bewusst zurückgestellt.

## 2. Entscheidungen und Begründungen

- Statische App mit Hash-Routing für GitHub Pages. Kein Backend oder Konto. Dexie v2 trennt Teile, Looks, Fotos und Metadaten.
- Backup v1 enthält optional Tragebilder und den Begrüßungsnamen. Fehlt das Namensfeld, bleibt der lokale Name erhalten. Die Darstellung bleibt geräteabhängig. Kein Schemawechsel.
- Backup in zwei Schritten wegen der Nutzergeste für das Teilen. Alte Sicherungen manuell verwalten. Die JSON-Dateien enthalten unverschlüsselte Bilder.
- Gemeinsame Projektregeln in AGENTS.md, Claude-Hinweise in CLAUDE.md. Keine parallelen Schreibzugriffe. Historische Pläne sind keine offenen Aufträge.

## 3. Aktueller Stand

- Eigenständiger lokaler Neustart auf main ohne Remote. Das bisherige Repository und die veröffentlichte App bleiben unverändert.
- Die Arbeitskopie enthält die anonymisierten Übergabebilder, den optionalen Begrüßungsnamen in Backup v1 und Jost im Offline-Cache. Alle 272 Tests und der Produktions-Build inklusive Typprüfung liefen hier erfolgreich.
- Referenzlauf 268/269. Der Winter-Test erwartete einen Saisonwechsel trotz bereits gewähltem Winter. Datum im Test fixiert. Zwei neue Backup-Tests zunächst rot, danach gesamt 272/272 in 29 Dateien grün. React-act-Warnungen bleiben. TypeScript und Produktions-Build erfolgreich. Kein Lint-Skript.
- Alle drei Jost-Dateien im Precache. Edge mit frischem Profil, mobile Simulation 375×812 und Desktop 1280×800. Offline-Reload nach geleertem HTTP-Cache mit Jost erfolgreich. Separater Browser-Durchlauf über die Datenmodule mit sieben synthetischen Teilen und vier Looks, Löschen, Rückgängig und Wiederherstellung samt Name erfolgreich. Keine vollständige UI-Abnahme.
- Früherer iPhone-Test mit Demo-Daten laut alter Übergabe erfolgreich, vor den jüngsten Änderungen. Keine erneute Geräteprüfung.

## 4. Offene Aufgaben nach Priorität

1. Vor einer Veröffentlichung den GitHub-Stand erneut prüfen und die private Sicherung zusätzlich auf einem zweiten Datenträger sichern. Ein Ersatz der öffentlichen Historie erfordert eine gesonderte Freigabe und löst das Pages-Deployment aus. Alte Arbeitskopien nicht zurückpushen.
2. Auf einem Test-iPhone mit synthetischen Daten die README-Checkliste durchgehen. Insbesondere HEIC, Update mit vorhandenen Daten, Offline-Start, Teilen, Wiederherstellen großer Backups, VoiceOver, Dynamic Type, Hell/Dunkel und Nachtbegrüßung prüfen.
3. React-Testwarnungen untersuchen. Bei Import den Umgang mit dem lokalen Backup-Zeitpunkt bewerten.
4. Erst nach Rückmeldung Suche, Erkennbarkeit der Saisonsteuerung, Hilfe und angeschnittene Look-Namen bewerten. Erweiterungen wie Anlässe und Tragehistorie sind unbeschlossen.
5. Übergabe erst nach Freigabe. Geplante Reihenfolge sind Beispiel, Installation, Bedienung und Link. Zuerst installieren, dann erfassen.

## 5. Wichtige Dateien

- src/lib/backup.ts und backup.test.ts für den optionalen Namen, src/db/meta.ts für Metadaten.
- vite.config.ts für Manifest, Seitenpfad und Workbox. src/screens/WardrobeScreen.test.tsx für den Saison-Test.
- .gitignore schützt lokale Migrationsberichte und Sicherungen. docs/uebergabe/ enthält die Übergabevorlagen. scripts/ enthält Demo- und Aufnahmehilfen.
- DESIGN.md und .impeccable/surfaces/src.md beschreiben die Pflegeetikett-Gestaltung. Die Saison sortiert den Schrank und filtert die Vorschläge.

## 6. Bekannte Stolperfallen

- Eine alte Service-Worker-Version kann frühere Ansichten zeigen. In einem separaten Profil testen. Keine Nutzerdaten oder produktiven Caches löschen.
- jsdom ersetzt echte Bildverarbeitung nicht. Auf asynchrone Live Queries und Toast-Texte warten. Ältere quadratische Vorschauen können beschnitten wirken.
- Commit, Merge und Push separat freigeben lassen. Auch ein reiner Doku-Push auf main startet das Pages-Deployment.
