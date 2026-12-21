# Neon Tower – Satisfactory-Blueprints

Ein modularer Turm im Neon-Look (dunkler Beton mit Carbonstahl-Finish und Magenta-Leuchtelementen), aufgeteilt in stapelbare Blueprints. So passt du die Höhe selbst an.

| # | Blueprint | Fläche | Höhe | Status |
|---|---|---|---|---|
| 01 | **Sockel / Boden** | 14 × 28 Fundamente (112 × 224 m) | 24 m | ✅ fertig |
| 02 | **Mittelteil Standard** | 12 × 26 Fundamente (96 × 208 m) | 24 m | ✅ fertig |
| 03 | **Mittelteil Hoch** | 12 × 26 Fundamente (96 × 208 m) | 40 m | ✅ fertig |
| 04 | **Deko-/Lichtband** | 12 × 26 Fundamente (96 × 208 m) | 16 m | ✅ fertig |
| 05 | **Kommando-Ebene** (HUB, Space Elevator, Werkstatt, Blueprint Designer hinter Fensterfront) | 12 × 26 Fundamente (96 × 208 m) | 56 m | ✅ fertig |
| 05b | **Werkstatt-Einrichtung** (M.A.M., Craft Benches, Equipment Workshops) | 3 × 5 Fundamente (24 × 40 m) | – | ✅ fertig |
| 06 | **Dach + Spitze** | 12 × 26 Fundamente (96 × 208 m) | Spitze 80 m | ✅ fertig |

Alle Segmente ab BP-02 haben dieselbe Grundfläche und dasselbe Etagenraster. Du kannst sie in beliebiger Reihenfolge und beliebig oft stapeln. Ihre Höhen sind Vielfache von 8 m, damit die Rampenkerne in jedem Segment auf derselben Seite ankommen und weiterlaufen.

**Aufbau von unten nach oben:**

1. BP-01 Sockel
2. beliebig viele Mittelteile in beliebiger Reihenfolge: BP-02 (24 m), BP-03 (40 m), BP-04 (16 m)
3. BP-05 Kommando-Ebene (danach BP-05b auf die Werkstatt-Fläche)
4. BP-06 Dach + Spitze

Beispiel: Sockel + BP-02 + BP-04 + BP-03 + BP-05 + Dach ergibt 160 m bis zum Dach und 240 m bis zur Spitze.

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

## BP-05 Kommando-Ebene – Inhalt

Das oberste Segment, direkt unter dem Dach (BP-06). Es passt auf jedes andere Segment. Darüber kommt nur noch das Dach, weil der Space Elevator oben aus dem Turm herausragt.

- **Eigener Boden:** 4 m Beton (Fundamente 8 × 8 × 4 m) mit eigener Markierung. Die erste Rampe jedes Kerns führt genau auf diese Bodenhöhe. Die Halle ist darüber 51 m hoch.
- **Massive Wand:** 14 Lagen Betonfundamente flach aufeinander, 0 bis 56 m, 8 m dick.
- **Space Elevator:** markierte Fläche 56 × 56 m (der Space Elevator braucht 54 × 54 m). Darüber ist die Decke offen, weil er 118 m hoch ist. Er ragt also oben aus dem Turm heraus. Ringsum gibt es Gänge für die Förderbänder.
- **HUB:** markierte Fläche 24 × 48 m an der Ostseite.
- **Blueprint Designer Mk3:** markierte Fläche 48 × 48 m in einer eigenen Halle **hinter einer Fensterfront**:
  - 56 m breite Glasfront aus Beton-Fensterwänden in der Frontwand, von +4 m bis +52 m
  - Leuchtrahmen in Magenta um die ganze Fensterfront
  - Laufgang direkt hinter dem Glas und ein Seitengang neben der Designer-Fläche
- **Werkstatt:** markierte Fläche 40 × 24 m neben dem Rampenkern West. Dort stellst du **BP-05b** hin.
- **2 Lager** (W und O).
- **Laufwege:** Hauptgang Süd (16 m), Quergang West, Quergang zwischen Space Elevator und Designer, Vorplatz vor dem Space Elevator.
- **Strom:**
  - 2 Verteilerräume mit je 3 **Priority Power Switches**: „WERKSTATT“, „LAGER W“, „SPACE ELEVATOR“, „HUB“, „DESIGNER“, „LAGER O“ (jeweils „– frei“), Prioritäten 1–6, umbenennbar
  - jede Fläche hat einen Mast und ein Leuchtschild, dazu Lampen in den Gängen
  - HUB, Space Elevator und Designer brauchen selbst keinen Strom. Die Masten sind für das, was du dazubaust.
  - Kein Kabel läuft durch die Flächen von Space Elevator und Designer.
- **2 Rampenkerne** mit je 14 Rampen bis aufs Dach. Die Rampengruben sind mit Geländern gesichert.
- **Neon:**
  - Magenta-Streifen über die ganze Höhe
  - umlaufende Krone aus Magenta an der Oberkante
  - Billboard „NEON TOWER“ auf der Rückseite
  - Eckpfeiler mit Positionslicht

**Selbst bauen musst du:** HUB, Space Elevator und Blueprint Designer. Das Spiel lässt diese Gebäude nicht in Blueprints zu, darum gibt es dafür markierte Flächen.

Stückliste: [`blueprints/NeonTower_05_Kommando.stueckliste.json`](blueprints/NeonTower_05_Kommando.stueckliste.json). Grob gerechnet: ca. 7 400 Beton, 1 600 Eisenplatten, 1 600 Quarzkristalle, 1 150 Quickwire, 270 Draht, 170 Quarzsand, 140 Stahlträger sowie Kleinkram.

## BP-05b Werkstatt-Einrichtung – Inhalt

Ein kleiner Zusatz-Blueprint für die Werkstatt-Fläche der Kommando-Ebene. Er ist absichtlich getrennt: Falls das Spiel eines der Geräte in Blueprints nicht annimmt, betrifft das nur diese kleine Datei und nicht BP-05.

- **Nordreihe** (zum Weg vor dem Rampenkern): 1 M.A.M., 2 Craft Benches, 2 Equipment Workshops, jedes mit Leuchtschild
- **Mittelreihe:** Laufweg
- **Südreihe:** Schilder „AWESOME SHOP HIER“ und „LAGERKISTEN HIER“. Den AWESOME Shop und die Kisten baust du selbst dazu.

Stückliste: [`blueprints/NeonTower_05b_Werkstatt.stueckliste.json`](blueprints/NeonTower_05b_Werkstatt.stueckliste.json).

## BP-06 Dach + Spitze – Inhalt

Kommt auf die Kommando-Ebene (BP-05). Das Dach hat keinen eigenen Boden: Es ist die Decke von BP-05, und die trägt schon die Wege und Zonenlinien des Dachs.

- **Spitze** aus flach gestapelten Betonfundamenten, 80 m hoch:
  - Fuß 32 × 32 m, 16 m hoch
  - darauf 16 × 16 m bis 40 m
  - darauf eine Säule aus Betonpfeilern 4 × 4 m bis 80 m
  - Magenta-Streifen auf allen Seiten, Leuchtbänder an den Stufenkanten, Positionslichter ganz oben
- **Space Elevator:** Der Schacht bleibt offen, rundherum Geländer und Warnschilder. Der Space Elevator ragt 66 m über das Dach, die Spitze 80 m.
- **Promenade:** Die 8 m breite Wandkrone läuft ringsum, mit Geländer an der Außenkante.
- **Rampenausstiege:** Beide Rampenkerne kommen oben an. Die Öffnungen sind mit Geländern gesichert und beschildert.
- **5 Dachzonen** (DACH W, S, NO, O, SO) mit Zonenlinie, Mast und Leuchtschild, z. B. für Kraftwerke oder einen Radarturm.
- **Strom:**
  - 2 Dachverteiler, jeweils genau über dem Verteilermast von BP-05 (Kabel ca. 52 m senkrecht)
  - 5 **Priority Power Switches** „DACH W – frei“ usw., Prioritäten 1–5, umbenennbar

Stückliste: [`blueprints/NeonTower_06_Dach.stueckliste.json`](blueprints/NeonTower_06_Dach.stueckliste.json). Grob gerechnet: ca. 500 Beton, 700 Eisenplatten, 700 Quarzkristalle, 250 Quickwire, 220 Eisenstangen sowie Kleinkram.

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
- **Kommando-Ebene oben lassen:** Über BP-05 gehört nur das Dach (BP-06). Ein anderes Segment darüber würde den Schacht des Space Elevators zudecken.
- **Werkstatt-Geräte (BP-05b):** Wie herum M.A.M., Craft Bench und Workshop nach vorne zeigen, weiß ich nicht sicher. Sie stehen alle gleich gedreht. Falls dir eine Seite nicht passt, bau das Gerät einfach neu.

## Selbst neu erzeugen

```bash
npm install
node tools/bp01-sockel.js           # BP-01
node tools/bp02-mittelteil.js       # BP-02
node tools/bp03-mittelteil-hoch.js  # BP-03
node tools/bp04-lichtband.js        # BP-04
node tools/bp05-kommando.js         # BP-05
node tools/bp05b-werkstatt.js       # BP-05b
node tools/bp06-dach.js             # BP-06
```

Das gemeinsame Etagenraster (Gänge, Zonen, Kerne, Verteiler) steht in `tools/etage.js`, der gemeinsame Segment-Aufbau in `tools/segment.js`, der Dach-Grundriss in `tools/dach.js`.

`tools/vorlagen.json` enthält echte Spielobjekte als Vorlagen. Sie stammen aus den Testdateien von
[etothepii4/satisfactory-file-parser](https://github.com/etothepii4/satisfactory-file-parser) (MIT) und werden mit
`node tools/extract-templates.js <Ordner src/test>` neu erzeugt.
