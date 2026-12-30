# Kleiderschrank

Lies zuerst [HANDOFF.md](HANDOFF.md) und die gemeinsamen Projektregeln in [AGENTS.md](AGENTS.md). Beide Werkzeuge nutzen dieselbe Übergabe. Vor dem Wechsel offene Änderungen und Testergebnisse abgleichen.

Für das Claude-Browserfenster definiert .claude/launch.json die Profile dev (5173) und preview (4173). Der Vorschau-Server benötigt einen aktuellen Produktions-Build. Bei abweichenden Versionsständen zuerst den Service Worker in einem isolierten Testprofil prüfen.

Die Skripte unter scripts/ erzeugen Demo-Daten oder Screenshots. Nur mit synthetischen Eingaben und einem lokalen Ausgabeordner verwenden. Keine parallelen Änderungen mit Codex im selben Arbeitsverzeichnis.
