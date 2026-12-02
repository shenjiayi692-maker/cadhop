# Deutsche Texte von CadHop – zur Durchsicht

Bitte lesen Sie die Texte wie ein deutscher Nutzer, der eine 3D-Datei umwandeln möchte. Markieren Sie alles, was holprig, falsch oder unüblich klingt, und schreiben Sie Ihren Vorschlag direkt dahinter (z. B. „→ besser: …“). Fachbegriffe (STL, STEP, Slicer) dürfen englisch bleiben, wenn man sie in Deutschland so sagt.

Please read these as a German user who wants to convert a 3D file. Mark anything that sounds awkward, wrong or unusual and write your suggestion right after it.

## https://cadhop.com/de/

**Titel (Browser-Tab, Google):** 3D-Dateien umwandeln & ansehen – STEP, STL, 3MF, OBJ – kostenlos

**Beschreibung (Google):** Kostenloser Online-Konverter und Viewer für STEP, STP, IGES, STL, 3MF, OBJ und GLB. Maße prüfen, im gewünschten Format speichern. Ohne Upload, ohne Limit.

**Überschrift:** 3D-Dateien im Browser umwandeln und ansehen

**Einleitung:** Ziehen Sie eine CAD- oder Netzdatei hierher. Sie sehen das Modell in 3D mit seinen Abmessungen und können es im gewünschten Format herunterladen. Alles läuft auf Ihrem Gerät – nichts wird hochgeladen.

**Schritte:**
1. Datei in das Feld ziehen (oder klicken und auswählen).
2. Modell drehen und die Größe unter der Vorschau prüfen.
3. Zielformat wählen und auf „Herunterladen“ klicken.

**Häufige Fragen:**

- **Werden meine Dateien hochgeladen?**
  Nein. Die Umwandlung läuft per WebAssembly direkt in Ihrem Browser. Die Datei wird nie an einen Server geschickt – auch Kundenteile oder unveröffentlichte Konstruktionen bleiben bei Ihnen.
- **Welche Formate kann ich öffnen?**
  STEP (.step, .stp), IGES (.iges, .igs), BREP, STL (binär und ASCII), 3MF, OBJ und glTF/GLB. Außerdem PNG- und JPG-Bilder, die als Relief in STL umgewandelt werden.
- **Gibt es ein Limit für Dateigröße oder Anzahl?**
  Nein, es gibt kein Tageslimit und keine Anmeldung. Die maximale Dateigröße hängt nur vom Arbeitsspeicher Ihres Computers ab; Dateien von einigen hundert MB funktionieren am Desktop meist problemlos.

## https://cadhop.com/de/stl-viewer/

**Titel (Browser-Tab, Google):** STL-Viewer online – STL-Datei kostenlos öffnen, ohne Upload

**Beschreibung (Google):** STL-Dateien kostenlos online öffnen: drehen, zoomen, Maße in mm und Dreiecksanzahl vor dem Druck prüfen. Binär und ASCII. Ohne Upload, ohne Anmeldung.

**Überschrift:** STL-Viewer online: STL-Datei öffnen und ansehen

**Einleitung:** Sie möchten eine STL-Datei öffnen, ohne ein Programm zu installieren? Ziehen Sie sie hierher: Sie sehen das Modell in 3D, seine Größe in Millimetern und die Anzahl der Dreiecke – praktisch, um ein Modell vor dem Slicen zu prüfen. Nichts wird hochgeladen.

**Schritte:**
1. STL-Datei in das Feld ziehen.
2. Mit der Maus drehen, mit dem Mausrad zoomen, mit der rechten Maustaste verschieben.
3. Größe und Dreiecksanzahl unter der Vorschau ablesen.

**Häufige Fragen:**

- **Wie öffne ich eine STL-Datei ohne Software?**
  Ziehen Sie die .stl-Datei in das Feld oben. Sie öffnet sich nach wenigen Sekunden direkt im Browser – unter Windows, macOS, Linux und auf dem Tablet, ohne Installation.
- **Welche Maße zeigt der Viewer an?**
  Die Außenmaße (Breite × Tiefe × Höhe) in Millimetern, so wie Ihr Slicer die Datei liest. STL hat keine eigene Einheit; fast alle Dateien sind in Millimetern angelegt.
- **Kann ich die STL-Datei hier bearbeiten?**
  Der Viewer zeigt und prüft das Modell und kann es skalieren und in 3MF, OBJ, GLB oder STEP umwandeln. Einzelne Flächen verschieben oder Teile wegschneiden geht hier nicht – dafür eignen sich Programme wie Blender oder Meshmixer.
- **Funktioniert das auch mit großen Dateien?**
  Ja. Eine feste Grenze gibt es nicht; sie hängt vom Arbeitsspeicher Ihres Computers ab. Am Desktop funktionieren auch große Dateien, auf dem Smartphone kann es bei sehr großen Modellen langsamer werden.

## https://cadhop.com/de/3mf-to-stl/

**Titel (Browser-Tab, Google):** 3MF in STL umwandeln – kostenlos, online, ohne Upload

**Beschreibung (Google):** 3MF-Dateien aus Bambu Studio, PrusaSlicer, Cura oder 3D Builder kostenlos in STL umwandeln. Läuft im Browser – ohne Upload, ohne Anmeldung, ohne Limit.

**Überschrift:** 3MF in STL umwandeln

**Einleitung:** Ihr Slicer-Projekt liegt als .3mf vor, aber ein anderes Programm nimmt nur STL? Ziehen Sie die 3MF-Datei hierher. Alle Objekte auf der Druckplatte bleiben an ihrer Position und werden zu einer STL zusammengefasst – oder Sie behalten sie als einzelne Teile in OBJ oder GLB.

**Schritte:**
1. 3MF-Datei in das Feld ziehen.
2. Vorschau und Gesamtgröße der Platte prüfen.
3. Auf „STL herunterladen“ klicken.

**Häufige Fragen:**

- **Was passiert mit mehreren Objekten auf der Platte?**
  Sie werden an ihrer Position in eine einzige STL-Datei geschrieben. Wenn Sie die Teile getrennt brauchen, wählen Sie OBJ oder GLB – dort bleiben sie einzelne Objekte.
- **Bleiben Farben und Druckeinstellungen erhalten?**
  Nein. STL speichert nur die Geometrie. Farben, Filamentzuordnung und Slicer-Einstellungen aus der 3MF gehen verloren. Wenn Sie die Farben behalten möchten, wählen Sie GLB.
- **Stimmt die Größe nach der Umwandlung?**
  Ja. Die Koordinaten werden unverändert übernommen. 3MF-Dateien aus Slicern sind in Millimetern angelegt, und genau so liest Ihr Slicer auch die STL.
- **Kann ich 3MF aus Bambu Studio umwandeln?**
  Ja, auch Projektdateien aus Bambu Studio, OrcaSlicer und PrusaSlicer funktionieren.

## https://cadhop.com/de/stl-to-step/

**Titel (Browser-Tab, Google):** STL in STEP umwandeln – kostenlos, online, ohne Upload (STL in STP)

**Beschreibung (Google):** STL-Netze kostenlos in STEP- oder STP-Dateien umwandeln, die sich in Fusion, SolidWorks, FreeCAD und Onshape öffnen lassen. Im Browser, ohne Upload, ohne Limit.

**Überschrift:** STL in STEP (.step / .stp) umwandeln

**Einleitung:** Sie müssen eine STL in ein CAD-Programm bringen, das nur STEP oder STP importiert? Ziehen Sie sie hierher. Sie erhalten eine STEP-Datei aus den Dreiecken des Netzes (einen facettierten Volumenkörper), die CAD-Programme öffnen, vermessen und als Referenz verwenden können.

**Schritte:**
1. STL-Datei in das Feld ziehen.
2. Vorschau und Dreiecksanzahl prüfen (sehr große Netze ergeben sehr große STEP-Dateien).
3. Auf „STEP herunterladen“ klicken.

**Häufige Fragen:**

- **Kann ich das Ergebnis in CAD weiter bearbeiten?**
  Sie können es öffnen, messen, als Referenz nutzen und einfache Operationen darauf anwenden. Die Flächen bestehen aber aus Dreiecken: Echte Rundungen oder Konstruktionshistorie entstehen dabei nicht. Für saubere Flächen muss das Teil im CAD nachkonstruiert werden.
- **Warum wird die STEP-Datei so groß?**
  Jedes Dreieck wird zu einer eigenen ebenen Fläche. Bei Netzen mit mehr als 300.000 Dreiecken bricht der Export ab – vereinfachen Sie das Netz vorher (z. B. in Blender mit „Decimate“).
- **Bekomme ich eine .stp statt .step?**
  Der Download ist eine normale STEP-Datei. Benennen Sie die Endung einfach von .step in .stp um, wenn Ihr Programm oder Ihr Lieferant STP verlangt – der Inhalt ist identisch.
- **Ist das Ergebnis ein geschlossener Volumenkörper?**
  Ja, wenn die STL wasserdicht ist. Offene Netze werden als Flächenmodell (Shell) gespeichert.

## https://cadhop.com/de/step-to-stl/

**Titel (Browser-Tab, Google):** STEP in STL umwandeln – kostenlos, online, ohne Upload (STP in STL)

**Beschreibung (Google):** STEP- und STP-Dateien kostenlos im Browser in STL für den 3D-Druck umwandeln. Netzqualität wählen, Maße prüfen, herunterladen. Ohne Upload, ohne Limit.

**Überschrift:** STEP (.step / .stp) in STL umwandeln

**Einleitung:** Sie haben eine STEP- oder STP-Datei aus einem CAD-Programm oder von einem Lieferanten und brauchen eine STL für den Slicer? Ziehen Sie die Datei hierher. Der Volumenkörper wird auf Ihrem Computer in ein Dreiecksnetz umgewandelt – gröber oder feiner, wie Sie es brauchen.

**Schritte:**
1. STEP- oder STP-Datei in das Feld ziehen.
2. Netzqualität wählen: „Fein“ für kleine runde Teile, „Normal“ für die meisten Drucke.
3. Größe in der Vorschau prüfen und auf „STL herunterladen“ klicken.

**Häufige Fragen:**

- **Wie wandle ich STP in STL um?**
  Genau wie STEP: .stp-Datei in das Feld ziehen, Netzqualität wählen und „STL herunterladen“ klicken. STP ist nur die andere Dateiendung für STEP.
- **Geht bei der Umwandlung etwas verloren?**
  Ja, die exakten Rundungen. STEP speichert mathematisch genaue Flächen, STL nähert sie mit Dreiecken an. Mit „Fein“ werden Rundungen glatter, die Datei aber größer.
- **In welcher Einheit ist die STL?**
  STL hat keine Einheit. Die Werte werden in der Einheit der STEP-Datei geschrieben – das sind fast immer Millimeter, so wie Ihr Slicer sie liest.
- **Funktioniert das auch mit Baugruppen?**
  Ja. Alle Teile einer Baugruppe werden an ihrer Position übernommen; in OBJ oder GLB bleiben sie einzelne Teile.
- **Kann ich auch IGES-Dateien umwandeln?**
  Ja, .iges und .igs funktionieren genauso.

## Bedienoberfläche (Knöpfe, Hinweise, Fehlermeldungen; gilt für alle deutschen Seiten)

| Schlüssel | Deutsch | Englisch (zum Vergleich) |
|---|---|---|
| dropTitle | {types}-Datei hier ablegen | Drop your {types} file here |
| uploadHint | oder klicken und auswählen · kostenlos, ohne Limit · Dateien bleiben auf Ihrem Computer | or click to choose · free, no limits · files stay on your computer |
| width | Breite (mm) | Width (mm) |
| base | Sockel (mm) | Base (mm) |
| relief | Reliefhöhe (mm) | Relief height (mm) |
| raised | Erhaben | Raised part |
| dark | Dunkle Bereiche | Dark areas |
| light | Helle Bereiche | Light areas |
| detail | Detail | Detail |
| detailLow | Niedrig (schnell) | Low (fast) |
| detailNormal | Normal | Normal |
| detailHigh | Hoch (große Datei) | High (big file) |
| shape | Form | Shape |
| shapeFlat | Flach | Flat |
| shapeCurved | Gebogen | Curved |
| shapeCylinder | Zylinder (360°) | Cylinder (360°) |
| angle | Biegung (°) | Curve (°) |
| frame | Rahmen (mm) | Frame (mm) |
| radiusNote | Innenradius {r} mm | Inner radius {r} mm |
| diameterNote | Innendurchmesser {d} mm | Inner diameter {d} mm |
| quality | Netzqualität | Mesh quality |
| coarse | Grob (kleine Datei) | Coarse (small file) |
| normal | Normal | Normal |
| fine | Fein (glatte Rundungen) | Fine (smooth curves) |
| scale | Skalierung | Scale |
| scaleAuto | Automatisch | Automatic |
| scaleKeep | Größe beibehalten | Keep size |
| inToMm | Zoll → mm (×25,4) | inches → mm (×25.4) |
| mToMm | Meter → mm (×1000) | metres → mm (×1000) |
| cmToMm | cm → mm (×10) | cm → mm (×10) |
| mmToIn | mm → Zoll | mm → inches |
| format | Format | Format |
| download | Herunterladen | Download |
| downloadFmt | {fmt} herunterladen | Download {fmt} |
| openAnother | Andere Datei öffnen | Open another file |
| howto | So funktioniert es | How to use it |
| questions | Häufige Fragen | Questions |
| otherTools | Weitere kostenlose Tools | Other free tools |
| footer | Die gesamte Umwandlung läuft in Ihrem Browser. Erstellt mit three.js und occt-import-js (Open CASCADE). Impressum · Datenschutz (englisch) · Lizenzen · Problem mit einer Datei? hello@cadhop.com | All conversion happens in your browser. Built with three.js and occt-import-js (Open CASCADE). Privacy · Impressum · Licenses · Problem with a file? hello@cadhop.com |
| ogAlt | {brand}: kostenloser STEP-, STL-, 3MF-, OBJ- und GLB-Konverter direkt im Browser | {brand}: free STEP, STL, 3MF, OBJ and GLB converter that runs in your browser |
| otherLang | English | Deutsch |
| unsupported | .{ext}-Dateien werden nicht unterstützt. Möglich sind STEP, STP, IGES, STL, 3MF, OBJ, GLB oder ein PNG-/JPG-Bild. | .{ext} files are not supported. Try STEP, STP, IGES, STL, 3MF, OBJ, GLB, or a PNG/JPG picture. |
| reading | {name} wird gelesen ({mb} MB)… | Reading {name} ({mb} MB)… |
| loaded | {file} geladen. | Loaded {file}. |
| loadedOther | {file} geladen (diese Seite ist für {types}-Dateien gedacht, aber auch diese Datei funktioniert). | Loaded {file} (this page is for {types} files, but this one works too). |
| cannotRead | Diese Datei konnte nicht gelesen werden: {msg}. Wenn sie sich in anderen Programmen öffnen lässt, schreiben Sie bitte an hello@cadhop.com. | Could not read this file: {msg}. If it opens in other programs, please email hello@cadhop.com. |
| readingCad | CAD-Datei wird gelesen… | Reading the CAD file… |
| engine | CAD-Engine wird geladen (ca. 7 MB, nur beim ersten Mal)… | Loading the CAD engine (about 7 MB, only the first time)… |
| meshing | Volumenkörper wird in ein Netz umgewandelt… (große Dateien brauchen etwas Zeit; die Seite bleibt bedienbar) | Turning the solid into a mesh… (large files can take a while; the page stays usable) |
| size | Voraussichtliche Exportgröße | Estimated export size |
| unitStl | mm (wie im Slicer) | mm (slicer interpretation) |
| unitM | m | m |
| unitMm | mm | mm |
| unitNone | Einheiten | units |
| triangles | Dreiecke | triangles |
| part | Teil | part |
| parts | Teile | parts |
| writing | {fmt} wird geschrieben… | Writing {fmt}… |
| done | Fertig – {file} liegt in Ihren Downloads. | Done — {file} is in your downloads. |
| exportFailed | Export fehlgeschlagen: {msg} | Export failed: {msg} |
| tooMany | mehr als 300.000 Dreiecke – bitte das Netz zuerst vereinfachen | more than 300,000 triangles — simplify the mesh first |
| engineFailed | CAD-Engine konnte nicht geladen werden | CAD engine failed to load |
| noSolids | keine Volumenkörper oder Flächen gefunden | no solids or surfaces found |
| tooSmall | Bild zu klein | image too small |
