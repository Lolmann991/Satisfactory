# Neon Tower – Satisfactory-Blueprints

Ein modularer Turm im Neon-Look (dunkler Beton mit Carbonstahl-Finish und Magenta-Leuchtelementen), aufgeteilt in stapelbare Blueprints. So passt du die Höhe selbst an.

| # | Blueprint | Fläche | Höhe | Status |
|---|---|---|---|---|
| 01 | **Sockel / Boden** | 14 × 28 Fundamente (112 × 224 m) | 24 m | ✅ fertig |
| 02 | **Mittelteil Standard** | 12 × 26 Fundamente (96 × 208 m) | 24 m | ✅ fertig |
| 03 | **Mittelteil Hoch** | 12 × 26 Fundamente (96 × 208 m) | 40 m | ✅ fertig |
| 04 | **Deko-/Lichtband** | 12 × 26 Fundamente (96 × 208 m) | 16 m | ✅ fertig |
| 05 | Kommando-Ebene (HUB, Space Elevator, Werkstatt, Blueprint-Designer mit Glasfront) | 12 × 26 | 56 m | geplant |
| 06 | Dach + Spitze | 12 × 26 | ca. 80 m | geplant |

Alle Segmente ab BP-02 haben dieselbe Grundfläche und dasselbe Etagenraster. Du kannst sie in beliebiger Reihenfolge und beliebig oft stapeln. Ihre Höhen sind Vielfache von 8 m, damit die Rampenkerne in jedem Segment auf derselben Seite ankommen und weiterlaufen.

## BP-01 Sockel – Inhalt

- **Fundamentblock:** Betonfundamente 8 × 8 × 4 m, Hallenboden auf +4 m. Insgesamt 780 Fundamente 8 × 8 × 4 m und 326 Platten 8 × 8 × 1 m (Dach).
- **Eingänge:** Vorne und hinten in der Mitte je 2 Rampen vom Gelände auf +4 m. Das Portal ist 16 m breit und 8 m hoch.
- **Fassade:** massive Betonwand aus flach **aufeinandergestapelten** Fundamenten 8 × 8 × 4 m, keine Wandteile und keine hochkant gestellten Fundamente. Der ganze äußere Ring wird aus 5 Lagen gebildet (+4 m bis +24 m). Die Wand ist damit 8 m dick. Die oberste Lage trägt ein Wegmuster und ist zugleich die Terrasse. An den Ecken stehen Pfeiler mit Positionslicht.
- **Neon:**
  - senkrechte Magenta-Lichtstreifen aus gekippten Label-Schildern
  - Leuchtwand aus Billboards links und rechts vom Eingang
  - Leuchtrahmen um das Portal
  - Billboard „NEON TOWER“ über beiden Eingängen
- **Laufwege**, als Wegmuster auf den Fundamenten:
  - Hauptgang längs durch die Mitte (16 m breit)
  - Eingangsgang von beiden Portalen zum Hauptgang
  - 2 weitere Quergänge
- **8 Bauzonen** (N1–N4, S1–S4), je ca. 40–48 × 40 m. Der Rand ist mit einer Zonenlinie markiert, die Fläche innen ist frei zum Bauen. An jeder Zone gibt es:
  - einen Zonenmast (Strommast Mk3, 5 Anschlüsse frei)
  - ein Leuchtschild „ZONE xx – FREI“
  - 4 Deckenlampen am Zonen-Stromkreis
- **Strom:**
  - 2 Verteilerräume (West und Ost)
  - je eine Wandsteckdose „EINSPEISUNG“ außen an der Seitenfassade, an die du dein Netz anschließt
  - je ein Verteilermast
  - je 4 **Priority Power Switches**: einer pro Zone, Name „ZONE N1 – frei“ usw., Prioritäten 1–8, umbenennbar. West versorgt N1, N2, S1, S2; Ost versorgt N3, N4, S3, S4.
- **2 Rampenkerne** (je 2 × 3 Fundamente) als Wendelrampe von +4 m bis aufs Dach.
- **Dachterrasse** auf +24 m mit Geländer. Der 8 m breite Wandkranz ist der umlaufende Laufweg. Die Zonenlinie zeigt, wo die nächsten Segmente (12 × 26) aufsetzen.
- **Dachplatte = Boden des ersten Mittelteils.** Sie trägt schon die Gänge und Zonenlinien für das Segment darüber.

Die Stückliste mit allen Baukosten steht in [`blueprints/NeonTower_01_Sockel.stueckliste.json`](blueprints/NeonTower_01_Sockel.stueckliste.json). Grob gerechnet: ca. 5 700 Beton, 2 000 Quickwire, 520 Draht, 410 Eisenplatten, 410 Quarzkristalle, 240 Stahlträger sowie Kleinkram.

## BP-02 Mittelteil Standard – Inhalt

- **Aufstellen:** auf die Dachplatte des Sockels oder auf ein anderes Segment, genau innerhalb der gelben Aufsetzkante (12 × 26). Die Rampenkerne und Verteilerräume liegen dann exakt über denen darunter.
- **Massive Wand:** im Außenring 6 Lagen Betonfundamente 8 × 8 × 4 m flach aufeinander, 0 bis 24 m, 8 m dick.
- **Kein eigener Boden:** Der Boden ist die Decke darunter. Die eigene Decke (Platten 8 × 8 × 1 m auf +24 m) ist der Boden des nächsten Segments und hat dessen Markierungen schon drauf.
- **Neon:**
  - senkrechte Magenta-Streifen in derselben Flucht wie am Sockel, vorne, hinten und an den Seiten
  - zwei lila leuchtende Panel-Bänder aus Billboards in der Mitte der Front und der Rückseite
  - Eckpfeiler mit Positionslicht
- **Laufwege:**
  - Hauptgang längs (16 m)
  - 2 Quergänge (Nord-West und Süd-Ost)
- **4 Bauzonen** (N1, N2, S1, S2), je 72 × 32 m, mit Zonenlinie, Zonenmast Mk3, Leuchtschild und 4 Deckenlampen. Jede Zone grenzt an den Hauptgang.
- **2 Lagerflächen** („LAGER W“, „LAGER O“, je 40 × 16 m) mit eigenem Mast und 2 Lampen.
- **Strom:**
  - 2 Verteilerräume (West und Ost) mit je einem Verteilermast
  - je 3 **Priority Power Switches** (2 Zonen und 1 Lager), Name „ZONE N1 – frei“ bzw. „LAGER W – frei“, Prioritäten 1–6, umbenennbar
- **2 Rampenkerne**, je 6 Rampen bis zur Decke. Man kommt an derselben Stelle an, an der die Rampe im Segment darüber weitergeht.

Stückliste: [`blueprints/NeonTower_02_Mittelteil.stueckliste.json`](blueprints/NeonTower_02_Mittelteil.stueckliste.json). Grob gerechnet pro Mittelteil: ca. 3 600 Beton, 1 300 Quickwire, 390 Eisenplatten, 390 Quarzkristalle, 320 Draht, 160 Stahlträger sowie Kleinkram.

## BP-03 Mittelteil Hoch – Inhalt

Gleiches Etagenraster wie BP-02, aber 40 m hoch: für hohe Maschinen, die in 24 m nicht passen. Passt auf den Sockel, auf BP-02 und auf sich selbst.

- **Massive Wand:** 10 Lagen Betonfundamente 8 × 8 × 4 m flach aufeinander, 0 bis 40 m, 8 m dick.
- **Galerie auf +20 m** über dem Hauptgang, 16 m breit:
  - Nordhälfte als Laufweg mit Wegmuster
  - Südhälfte als markierte Trasse für Förderbänder und Rohre
  - Geländer an beiden Kanten, Leuchtschild „GALERIE +20 M“ an beiden Enden
  - erreichbar über beide Rampenkerne: Das Podest auf +20 m geht direkt auf die Galerie
  - unter der Galerie hängen 4 Lampen für den Hauptgang, direkt an den Verteilermasten
- **Unter der Galerie** bleiben 19 m frei. Die Bauzonen daneben haben die vollen 39 m.
- **Neon:**
  - senkrechte Magenta-Streifen über die ganze Höhe, in derselben Flucht wie Sockel und BP-02
  - drei lila Panel-Bänder in der Mitte von Front und Rückseite
  - je ein Billboard 16 × 8 m „NEON TOWER“ an beiden Seiten
- **Zonen, Lager und Strom** genau wie bei BP-02: 4 Bauzonen, 2 Lager, 6 Priority Power Switches. Der Verteilermast reicht mit ca. 40 m Kabel zum Mast darunter.
- **2 Rampenkerne** mit je 10 Rampen.

Stückliste: [`blueprints/NeonTower_03_MittelteilHoch.stueckliste.json`](blueprints/NeonTower_03_MittelteilHoch.stueckliste.json). Grob gerechnet: ca. 5 500 Beton, 1 500 Quickwire, 610 Eisenplatten, 610 Quarzkristalle, 380 Draht, 180 Stahlträger, 130 ummantelte Industrieträger sowie Kleinkram.

## BP-04 Deko-/Lichtband – Inhalt

Eine niedrige Etage mit auffälliger Fassade. Setz sie zwischen die Mittelteile, um den Turm optisch zu gliedern. Gleiches Raster, passt auf und unter alle anderen Segmente.

- **Massive Wand:** 4 Lagen Betonfundamente 8 × 8 × 4 m flach aufeinander, 0 bis 16 m, 8 m dick.
- **Neon-Band** rundherum, ohne Unterbrechung über die Ecken:
  - in der Mitte 2 Reihen Magenta (zusammen 1 m hoch) auf +8 m
  - je eine lila Linie 2 m darüber und darunter
  - keine Eckpfeiler, damit das Band um die Ecken läuft; dafür Positionslichter an den oberen Ecken
- **Billboard 16 × 8 m „NEON TOWER“** in der Mitte von Front und Rückseite, das Band läuft links und rechts davon weg.
- **Innen** wie BP-02, nur 15 m hoch: Hauptgang, 2 Quergänge, 4 Bauzonen, 2 Lager, 6 Priority Power Switches, 2 Rampenkerne mit je 4 Rampen. Gut für Lager, Logistik oder flache Maschinen.

Stückliste: [`blueprints/NeonTower_04_Lichtband.stueckliste.json`](blueprints/NeonTower_04_Lichtband.stueckliste.json). Grob gerechnet: ca. 2 700 Beton, 2 400 Eisenplatten, 2 400 Quarzkristalle (fast alles für die 588 Leuchtschilder), 1 300 Quickwire, 320 Draht, 160 Stahlträger sowie Kleinkram.

## Installation

1. Lade zu jedem Blueprint die `.sbp`- und die `.sbpcfg`-Datei aus `blueprints/` herunter, z. B. `NeonTower_01_Sockel.sbp` und `NeonTower_01_Sockel.sbpcfg`.
2. Kopiere die Dateien nach
   `%LOCALAPPDATA%\FactoryGame\Saved\SaveGames\blueprints\<Name deiner Session>\`.
3. Starte das Spiel bzw. lade den Spielstand neu. Der Blueprint erscheint im Bau-Menü unter Blueprints.

> **Wichtig:** Die Datei wurde für **Satisfactory 1.2** erzeugt und nicht im Spiel getestet. Probiere sie zuerst in einem Test-Spielstand oder mache vorher ein Backup.

## Bekannte Punkte und Grenzen

- **Größer als der Blueprint Designer Mk3.** So große Blueprints kann man im Spiel nicht selbst bauen. Diese Datei ist extern erzeugt. Übergroße Blueprints sind aus der Community bekannt, die Datei hat aber noch kein Spiel gesehen.
- **Ausrichtung der Bodenmuster** (Wegpfeile, Zonenlinien): Die Drehung habe ich geschätzt. Falls ein Muster quer liegt, lässt es sich im Customizer mit einem Klick drehen.
- **Kabel:** Die Anschlüsse sind logisch verbunden. Die Kabel können optisch leicht neben dem Anschlusspunkt sitzen, vor allem am Priority Switch.
- **Zwischen den Segmenten** verbindet ein Blueprint keine Kabel. Pro Verteiler ziehst du nach dem Stapeln ein Kabel vom Verteilermast zum Verteilermast darüber. Die Masten stehen genau übereinander, das Kabel ist etwa 24 m lang und geht durch die Decke.
- **Rampenrichtung** und Schild-Vorderseiten habe ich aus echten Spielständen abgeleitet.

## Selbst neu erzeugen

```bash
npm install
node tools/bp01-sockel.js           # BP-01
node tools/bp02-mittelteil.js       # BP-02
node tools/bp03-mittelteil-hoch.js  # BP-03
node tools/bp04-lichtband.js        # BP-04
```

Das gemeinsame Etagenraster (Gänge, Zonen, Kerne, Verteiler) steht in `tools/etage.js`, der gemeinsame Segment-Aufbau in `tools/segment.js`.

`tools/vorlagen.json` enthält echte Spielobjekte als Vorlagen. Sie stammen aus den Testdateien von
[etothepii4/satisfactory-file-parser](https://github.com/etothepii4/satisfactory-file-parser) (MIT) und werden mit
`node tools/extract-templates.js <Ordner src/test>` neu erzeugt.
