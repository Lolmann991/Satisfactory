# Neon Tower – Satisfactory-Blueprints

Ein modularer Turm im Neon-Look (dunkler Beton mit Carbonstahl-Finish und Magenta-Leuchtelementen), aufgeteilt in stapelbare Blueprints. So passt du die Höhe selbst an.

| # | Blueprint | Fläche | Höhe | Status |
|---|---|---|---|---|
| 01 | **Sockel / Boden** | 14 × 28 Fundamente (112 × 224 m) | 24 m | ✅ fertig |
| 02 | Mittelteil Standard | 12 × 26 | 20 m | geplant |
| 03 | Mittelteil Hoch | 12 × 26 | 36 m | geplant |
| 04 | Deko-/Lichtband | 12 × 26 | 16 m | geplant |
| 05 | Kommando-Ebene (HUB, Space Elevator, Werkstatt, Blueprint-Designer mit Glasfront) | 12 × 26 | 56 m | geplant |
| 06 | Dach + Spitze | 12 × 26 | ca. 80 m | geplant |

## Vorschau BP-01 Sockel

![Außenansicht](vorschau/sockel_aussen.png)
![Innenansicht ohne Dach](vorschau/sockel_innen.png)

Die Bilder sind ein vereinfachtes 3D-Modell, erzeugt aus genau den Bauteilen, die im Blueprint stehen. Im Spiel sieht es detaillierter aus.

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

Die Stückliste mit allen Baukosten steht in [`blueprints/NeonTower_01_Sockel.stueckliste.json`](blueprints/NeonTower_01_Sockel.stueckliste.json). Grob gerechnet: ca. 5 700 Beton, 2 000 Quickwire, 520 Draht, 410 Eisenplatten, 410 Quarzkristalle, 240 Stahlträger sowie Kleinkram.

## Installation

1. Lade `blueprints/NeonTower_01_Sockel.sbp` und `blueprints/NeonTower_01_Sockel.sbpcfg` herunter.
2. Kopiere beide Dateien nach
   `%LOCALAPPDATA%\FactoryGame\Saved\SaveGames\blueprints\<Name deiner Session>\`.
3. Starte das Spiel bzw. lade den Spielstand neu. Der Blueprint erscheint im Bau-Menü unter Blueprints.

> **Wichtig:** Die Datei wurde für **Satisfactory 1.2** erzeugt und nicht im Spiel getestet. Probiere sie zuerst in einem Test-Spielstand oder mache vorher ein Backup.

## Bekannte Punkte und Grenzen

- **Größer als der Blueprint Designer Mk3.** So große Blueprints kann man im Spiel nicht selbst bauen. Diese Datei ist extern erzeugt. Übergroße Blueprints sind aus der Community bekannt, die Datei hat aber noch kein Spiel gesehen.
- **Ausrichtung der Bodenmuster** (Wegpfeile, Zonenlinien): Die Drehung habe ich geschätzt. Falls ein Muster quer liegt, lässt es sich im Customizer mit einem Klick drehen.
- **Kabel:** Die Anschlüsse sind logisch verbunden. Die Kabel können optisch leicht neben dem Anschlusspunkt sitzen, vor allem am Priority Switch.
- **Zwischen den Segmenten** verbindet ein Blueprint keine Kabel. Pro Verteiler ziehst du nach dem Stapeln ein Kabel vom Verteilermast zum Verteilermast darüber.
- **Rampenrichtung** und Schild-Vorderseiten habe ich aus echten Spielständen abgeleitet.

## Selbst neu erzeugen

```bash
npm install
node tools/bp01-sockel.js        # schreibt blueprints/ und vorschau/sockel.json
node tools/render-preview.js     # rendert die Vorschaubilder (braucht Playwright + Chromium)
```

`tools/vorlagen.json` enthält echte Spielobjekte als Vorlagen. Sie stammen aus den Testdateien von
[etothepii4/satisfactory-file-parser](https://github.com/etothepii4/satisfactory-file-parser) (MIT) und werden mit
`node tools/extract-templates.js <Ordner src/test>` neu erzeugt.
