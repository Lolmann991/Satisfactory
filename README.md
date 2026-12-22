# Neon Tower für Satisfactory

Ein Neon-Turm aus **3 Blueprints**. Er ist über die ganze Höhe 14 × 14 Fundamente groß (112 × 112 m), hat 4 Etagen und ein Dach (184 m) und endet mit der Spitze bei 336 m.

Den Plan mit Ansicht, Schnitt und allen Grundrissen findest du in [`uebersicht/index.html`](uebersicht/index.html). Lade die Datei herunter und öffne sie im Browser.

| Teil | Datei | Inhalt | Höhe |
|---|---|---|---|
| 1 | `NeonTower_Teil1_Sockel` | Bodenplatte, E0 Eingang + Lager, Fahrstuhl für das ganze Gebäude | 0–24 m |
| 2 | `NeonTower_Teil2_Mitte` | E1 Fertigung, E2 Energie | 24–120 m |
| 3 | `NeonTower_Teil3_Kommando` | E3 Kommando mit Werkstatt, Dach, Spitze | 120–336 m |

## Installation

1. Kopiere aus `blueprints/` jeweils die `.sbp` **und** die `.sbpcfg` nach
   `%LOCALAPPDATA%\FactoryGame\Saved\SaveGames\blueprints\<Name deiner Session>\`
2. Lade den Spielstand neu.

Du brauchst Spielversion 1.2.4 oder neuer. Dort wurde laut Patchnotes ein Absturz beim Bauen von Fahrstühlen in Blueprints behoben. Alle verbauten Teile müssen freigeschaltet sein.

## Aufbau

1. **Teil 1 setzen.** Der Fahrstuhl ragt zuerst frei nach oben, das ist richtig so.
2. **Teil 2 daraufsetzen.** Auf das markierte Feld in der Mitte der Decke zielen, gleiche Drehung. Der Fahrstuhl muss durch das Loch in der Nordwest-Ecke passen.
3. **Teil 3 daraufsetzen,** genauso.
4. **Zwei Kabel ziehen:** Im Kabelschacht hinter der Treppe hängen bei 24 m und bei 120 m je zwei Knoten übereinander (2,2 m Abstand, beschildert). Je ein Kabel verbindet die Teile.
5. **Strom anschließen** an „STROM REIN“ außen an der Nordwand.
6. **HUB, Blueprint Designer und Space Elevator** selbst auf ihre markierten Flächen bauen. Das Spiel erlaubt sie nicht in Blueprints.

## Was drin ist

- **Fahrstuhl** mit 5 Halten (E0–E3 und Dach) in der Nordwest-Ecke. Er hängt vor allen Schaltern am Strom.
- **Gerüsttreppe** aus Laufsteg-Teilen direkt daneben, auf jeder Etage an derselben Stelle, vom Boden bis zum Dach.
- **Kabel** laufen nur an den Wänden, gehalten von Wandsteckdosen Mk2. Eine Steigleitung im Schacht versorgt jede Etage. Darüber läuft eine zweite Leitung nur für das Licht.
- **Priority Power Switches:** je Etage 4 für die Bauflächen und 1 für das Licht, dazu 1 auf dem Dach. Alle sind umbenennbar. Neben jedem Flächen-Schalter sitzt ein Knoten mit 6 freien Anschlüssen.
- **Fassade:** Ecktürme, Pilaster und Lamellen aus Betonpfeilern, durchlaufende senkrechte Linien, 40 m hohe Ecktürme auf dem Dach, leuchtende Eckkerben, Neonstreifen in Magenta und Violett, Billboards. Die Wände sind massiv aus flach gestapelten Betonfundamenten, Finish Carbon Steel.
- **E3:** Fensterfront 56 × 60 m mit Terrasse, davor Platz für den Blueprint Designer Mk3. M.A.M., 2 Craft Benches, 2 Equipment Workshops und AWESOME Shop sind eingebaut.
- **Dach:** freie Fläche für den Space Elevator (54 × 54 m), ohne Decke darüber.

Die Materiallisten liegen als `.stueckliste.json` neben den Blueprints.

## Noch nicht im Spiel getestet

`npm run pruefen` prüft die Dateien rechnerisch: Maße, Überschneidungen, Kabelwege, Befestigungen, Treppen und Freiräume. Im Spiel solltest du beim ersten Aufbau auf diese Punkte achten:

- Richtung der Bodenmarkierungen
- Vorderseite der Werkstattgeräte und der Schalter
- Ausrichtung der Wandstrahler
- Einrasten von Teil 2 und 3 auf dem Raster darunter (bei Bedarf mit H fixieren und mit den Pfeiltasten schieben)

Die Baukosten des Fahrstuhls in der Stückliste sind geschätzt.

## Selbst erzeugen

```bash
npm install
npm run alles
```

`tools/raster.js` enthält Etagen, Zonen und Namen, `tools/turm.js` baut die drei Teile.
