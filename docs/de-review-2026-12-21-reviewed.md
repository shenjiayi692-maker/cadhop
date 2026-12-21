CadHop · Deutsche Texte zur Durchsicht · 21. Dezember 2026
Original und Vorschlag. Angaben in eckigen Klammern sind Hinweise für die Redaktion. Unmarkierte Zeilen sind sprachlich in Ordnung. „Anleitung“ und „Fragen“ vor den H2 sind als redaktionelle Labels gelesen; als sichtbare Überschriften genügt jeweils der Text dahinter.

## Nachtrag 2026-12-10

### https://cadhop.com/de/stl-to-step/

**Häufige Fragen (neu):**
- **Kann ich Bohrungsdurchmesser oder Verrundungen in der STEP-Datei ändern?**
  → besser: Kann ich den Durchmesser einer Bohrung oder den Radius einer Verrundung nachträglich ändern?

  - Nein.
  - CadHop schreibt jedes Dreieck als ebene Fläche und erkennt keine Ebenen, Zylinder oder Verrundungen.
  - Eine Bohrung bleibt deshalb eine facettierte Bohrung, deren Durchmesser Sie im CAD-Programm nicht ändern können.
  → besser: Nicht direkt über ein Maß. CadHop übernimmt jedes Dreieck als eigene ebene Fläche. Eine Bohrung besteht deshalb auch in der STEP-Datei aus einzelnen Facetten. Sie hat keinen Durchmesserparameter, den Sie im CAD-Programm ändern könnten. [Ersatz für die vorstehenden 3 Zeilen.]

  - Sie können das Modell aber vermessen, andere Bauteile daran ausrichten und neue Konstruktionselemente darauf aufbauen.
  - Wenn Sie bearbeitbare Flächen benötigen, verwenden Sie einen Konverter mit Flächen- bzw. Feature-Erkennung, oder konstruieren Sie das Teil im CAD-Programm neu und nutzen Sie die STEP-Datei dabei als Referenz.
  → besser: Wenn Sie Bohrungen oder Verrundungen parametrisch bearbeiten möchten, nutzen Sie eine Software mit Feature-Erkennung oder modellieren Sie das Teil anhand der STEP-Datei neu.



## Nachtrag 2026-12-12: neue Texte der Oberfläche (alle deutschen Seiten, noch nicht von einer Muttersprachlerin geprüft)

| Stelle | Neuer Text |
|---|---|
| Ablagefeld, Überschrift, nur Startseite /de/ | 3D-Datei hier ablegen |
| Zeile unter der Vorschau, genau ein Dreieck | 1 Dreieck |
| Statt der 3D-Vorschau, wenn der Browser kein WebGL hat | Dieser Browser kann die 3D-Vorschau nicht anzeigen (WebGL ist deaktiviert oder nicht verfügbar). Ihre Datei wurde trotzdem eingelesen: Prüfen Sie unten die Abmessungen und laden Sie die umgewandelte Datei herunter. |
  → besser: Die 3D-Vorschau ist nicht verfügbar, weil WebGL deaktiviert ist oder vom Browser nicht unterstützt wird. Ihre Datei wurde eingelesen. Sie können die Abmessungen unten prüfen und die umgewandelte Datei herunterladen.

| Fehlermeldung, abgeschnittene oder beschädigte Datei | Die Datei ist offenbar unvollständig oder beschädigt (möglicherweise wurde sie nicht vollständig heruntergeladen oder gespeichert) |
  → besser: Die Datei scheint unvollständig oder beschädigt zu sein. Laden Sie sie erneut herunter oder speichern Sie sie noch einmal.

| Fehlermeldung, Bild nicht lesbar | Das Bild konnte nicht gelesen werden (speichern Sie es erneut als PNG oder JPG) |
  → besser: Das Bild lässt sich nicht öffnen. Speichern Sie es erneut als PNG oder JPG.

| Fehlermeldung, zu wenig Arbeitsspeicher | Dem Browser ist bei dieser Datei der Arbeitsspeicher ausgegangen (schließen Sie andere Tabs oder versuchen Sie es an einem Computer) |
  → besser: Der Arbeitsspeicher reicht für diese Datei nicht aus. Schließen Sie andere Tabs oder öffnen Sie die Datei auf einem Gerät mit mehr Arbeitsspeicher.

| Nach dem ersten Download, kleine Zeile | Fehlt Ihnen etwas? |
| … Schaltfläche 1 | Ich möchte viele Dateien auf einmal umwandeln |
  → besser: Mehrere Dateien auf einmal umwandeln

| … Schaltfläche 2 (nur beim STEP-Export) | Ich brauche STEP mit glatten, bearbeitbaren Flächen |
  → besser: STEP-Dateien mit glatten, bearbeitbaren Flächen erzeugen

| … nach dem Klick | Danke, das ist notiert. Gezählt wurde nur der Klick; sonst wurde nichts gesendet. |
  → besser: Danke für Ihre Rückmeldung! Ihre Auswahl wurde gezählt.

| Fußzeile, neuer Satz | Der STEP-Export für Dreiecksnetze ist Open Source. |
  → besser: Der Quellcode für den STEP-Export von Dreiecksnetzen ist öffentlich verfügbar. [Bei bestätigter Open-Source-Lizenz ist auch das Original passend.]



## Nachtrag 2026-12-12 (Fußzeile)

| Stelle | Neuer Text |
|---|---|
| Fußzeile, zweite Zeile (alle deutschen Seiten) | Erstellt von Jiayi · hello@cadhop.com |

## Nachtrag 2026-12-12 (neue Seiten, noch nicht online)

Zwei neue Seiten, komplett neu (noch nicht veröffentlicht). Bitte alle Sätze prüfen. Die Suchwörter, auf die Titel und Überschrift zielen, stehen jeweils im Hinweis.

### https://cadhop.com/de/obj-to-stl/

> Hinweis: Suchwörter: „OBJ in STL umwandeln“ (Titel), „OBJ-Datei in STL umwandeln“ (H1), „OBJ in STL konvertieren“ (Frage 1). Aufbau wie /de/3mf-to-stl/.

**Titel (≤ 60 Zeichen):**
- OBJ in STL umwandeln – kostenlos, online, ohne Upload
  → besser: OBJ in STL umwandeln – kostenlos und ohne Upload [48 Zeichen einschließlich Leerzeichen.]


**Überschrift (H1):**
- OBJ-Datei in STL umwandeln

**Beschreibung:**
- OBJ-Dateien aus Blender, SketchUp oder 3D-Scan-Apps kostenlos im Browser in STL umwandeln.
- Alle Objekte in einer Datei, Maßstab vorab prüfen.
  → besser: Prüfen Sie die Abmessungen und speichern Sie alle Objekte in einer STL-Datei.

- Ohne Upload.

**Einleitung:**
- Sie haben eine OBJ-Datei aus Blender, SketchUp, ZBrush oder einer 3D-Scan-App, aber Ihr Druckdienst, Slicer oder CAD-Programm verlangt STL?
- Ziehen Sie nur die .obj-Datei in das Feld.
- CadHop speichert alle enthaltenen Objekte gemeinsam in einer STL-Datei.
- Unter der Vorschau sehen Sie die Abmessungen, die später auch Ihr Slicer anzeigt.
  → besser: Unter der Vorschau sehen Sie, wie groß das Modell bei einem STL-Import in Millimetern sein wird.

- So erkennen Sie Probleme mit der Maßeinheit schon vor dem Download.

**Zwischenüberschriften (H2):**
- Anleitung: OBJ-Datei aus Blender oder SketchUp in STL umwandeln
- Fragen: Häufige Fragen zur Umwandlung von OBJ in STL

**Anleitung (Schritte):**
- 1. OBJ-Datei in das Feld ziehen.
  Die MTL-Datei und die Texturbilder werden nicht benötigt.
- 2. Abmessungen unter der Vorschau prüfen.
  Wurde das Modell in Metern angelegt (zum Beispiel eine maßstabsgetreue Blender-Szene), wählen Sie unter „Skalierung“ die Option „Meter → mm (×1000)“, bei Zentimetern „cm → mm (×10)“.
  → besser: Sind die Koordinaten der OBJ-Datei in Metern angegeben, wählen Sie unter „Skalierung“ die Option „Meter → mm (×1000)“. Für Zentimeter wählen Sie „cm → mm (×10)“.

- 3. STL als Zielformat lassen und auf „STL herunterladen“ klicken.
  → besser: 3. STL als Zielformat beibehalten und auf „STL herunterladen“ klicken.

  Wenn jedes Objekt ein eigenes Teil bleiben soll, wählen Sie stattdessen 3MF.
- 4. Die STL-Datei im Slicer öffnen und das Modell flach auf die Druckplatte legen, falls es gekippt ankommt.
  → besser: 4. Die STL-Datei im Slicer öffnen und bei Bedarf die gewünschte Auflagefläche auf dem Druckbett ausrichten.


**Abschnitt – H2: Was mit MTL-Datei, Texturen, Objekten und Normalen passiert**
- Ein OBJ-Export besteht oft aus drei Arten von Dateien: der .obj-Datei mit der Geometrie, einer .mtl-Datei mit den Materialfarben und den Texturbildern.
  → besser: Die OBJ-Datei enthält die Geometrie. Zum Export können außerdem eine MTL-Datei mit Materialangaben und separate Texturbilder gehören.

- CadHop liest nur den Text der .obj-Datei.
- STL kann weder Farben noch Bilder speichern, deshalb geht nichts verloren, wenn Sie die anderen Dateien weglassen.
  → besser: Für den STL-Export genügt die OBJ-Datei. Materialfarben und Texturen werden beim Export ohnehin nicht übernommen. [Ersatz für die vorstehenden 2 Zeilen.]

- Jedes Objekt und jede Gruppe in der OBJ-Datei (Zeilen mit o und g) wird als eigenes Teil eingelesen.
  → besser: CadHop kann Objekte und Gruppen mit Flächen als einzelne Teile einlesen. In der OBJ-Datei sind sie mit „o“ bzw. „g“ gekennzeichnet.

- Wie viele Teile CadHop gefunden hat, steht unter der Vorschau.
- Beim STL-Export werden alle Teile an ihrer ursprünglichen Position in einer Datei gespeichert.
- Sollen sie getrennt bleiben, wählen Sie 3MF: Dort wird jedes Teil ein eigenes, benanntes Objekt in Millimetern, das Sie im Slicer einzeln anordnen oder einem eigenen Filament zuweisen können.
  → besser: Wenn die Teile einzeln auswählbar bleiben sollen, wählen Sie 3MF. CadHop speichert die eingelesenen Teile als einzelne Objekte mit Millimetern als Maßeinheit. Wie Sie diese anordnen oder Filamente zuweisen, hängt vom Slicer ab.

- Flächen mit vier oder mehr Ecken werden in Dreiecke zerlegt.
- STL speichert pro Dreieck eine Normale, die sich aus der Reihenfolge der Eckpunkte ergibt.
- Die vn-Normalen und die Glättung aus der OBJ-Datei werden deshalb nicht verwendet.
  → besser: CadHop berechnet die Flächennormalen für den STL-Export neu. Gespeicherte Eckpunktnormalen („vn“) und Glättungsgruppen werden dabei nicht übernommen.

- Zeigt der Slicer eine Fläche als umgedreht an, ist sie schon in der Quelldatei falsch orientiert.
  → besser: Erscheint eine Fläche im Slicer umgedreht, prüfen Sie die Ausrichtung der Flächen im Ausgangsmodell.

- ⚑ Korrigieren Sie das in Blender mit Mesh > Normals > Recalculate Outside (englische Oberfläche) und exportieren Sie erneut.
  → besser: Wechseln Sie in Blender in den Bearbeitungsmodus und wählen Sie die betroffenen Flächen aus. Mit „Mesh → Normals → Recalculate Outside“ (Umschalt + N) berechnen Sie die Normalen neu. Prüfen Sie die Ausrichtung vor dem erneuten Export. [⚑ In der englischen Oberfläche bestätigt. Bei offenen, ebenen Flächen ist die Außenseite nicht immer eindeutig. Quelle 1.]

- Tabellenzeile: In der OBJ-Datei | In der STL-Datei
- Tabellenzeile: Dreiecke und Polygone | Bleiben erhalten, Polygone werden in Dreiecke zerlegt
  → besser: Dreiecke und andere Polygone | Dreiecke bleiben erhalten. Polygone mit mehr als drei Ecken werden in Dreiecke zerlegt.

- Tabellenzeile: Mehrere Objekte oder Gruppen | Bleiben an ihrer Position, gemeinsam in einer Datei
- Tabellenzeile: Objektnamen | Gehen verloren (in 3MF bleiben sie erhalten)
  → besser: Objektnamen | Werden in der STL-Datei nicht als getrennte Objektnamen gespeichert.

- Tabellenzeile: Vertex-Normalen, Glättung | Ersetzt durch eine Normale pro Dreieck
  → besser: Eckpunktnormalen und Glättungsgruppen | Die STL-Datei enthält eine Flächennormale pro Dreieck.

- Tabellenzeile: Farben aus der MTL-Datei, Texturbilder, UV-Koordinaten | Gehen verloren
- Tabellenzeile: Linien und Punkte (l, p) | Gehen verloren, nur Flächen werden geschrieben
- Tabellenzeile: Größe | Gleiche Zahlenwerte, sofern Sie keine Skalierung wählen

**Abschnitt – H2: Maßeinheit und Skalierung bei OBJ-Dateien**
- Eine OBJ-Datei speichert nur Zahlen, ohne Maßeinheit.
- Slicer lesen die Zahlen einer STL-Datei als Millimeter.
- Die Einheit, in der das Modell angelegt wurde, entscheidet also über die Druckgröße.
- In der Standardszene von Blender gilt 1 Einheit = 1 Meter: Eine 5 cm große Figur, die in Originalgröße modelliert wurde, ist als 0,05 gespeichert und würde als winziger Punkt gedruckt.
  → besser: OBJ legt keine Maßeinheit für die Koordinaten fest. Beim STL-Import gehen viele Slicer von Millimetern aus. Beispiel: Ist eine 5 cm hohe Figur in der OBJ-Datei 0,05 Einheiten hoch, entsprechen die Werte Metern. Ohne Umrechnung erscheint sie im Slicer bei Millimeter-Import nur 0,05 mm hoch. [Blender-Szeneneinheit und OBJ-Exportmaßstab können unterschiedlich eingestellt sein.] [Ersatz für die vorstehenden 4 Zeilen.]

- Am schnellsten prüfen Sie das mit den Abmessungen unter der Vorschau.
- Sie zeigen die Größe nach der gewählten Skalierung.
- Tabellenzeile: Modell angelegt in | Skalierung | Beispiel: Ein 5 cm großes Teil wird angezeigt als
  → besser: Einheit der OBJ-Koordinaten | Skalierung in CadHop | Angezeigte Höhe nach der Umrechnung

- Tabellenzeile: Millimetern | Automatisch oder Größe beibehalten | 50 mm
- Tabellenzeile: Zentimetern | cm → mm (×10) | 50 mm (vor der Skalierung 5)
  → besser: Zentimeter | cm → mm (×10) | 50 mm bei einem Ausgangswert von 5

- Tabellenzeile: Metern (Blender-Standard) | Meter → mm (×1000) | 50 mm (vor der Skalierung 0,05)
  → besser: Meter | Meter → mm (×1000) | 50 mm bei einem Ausgangswert von 0,05

- Tabellenzeile: Zoll | Zoll → mm (×25,4) | 50,8 mm bei einem 2 Zoll großen Teil
  → besser: Zoll | Zoll → mm (×25,4) | 50,8 mm bei einem Ausgangswert von 2

- Auch Scans aus Smartphone-Apps sind oft in Metern gespeichert.
  → besser: Bei einem Smartphone-Scan prüfen Sie am besten ein bekanntes Maß, etwa die Breite des gescannten Gegenstands.

- Bei GLB- und glTF-Dateien ist das anders: Diese Formate speichern immer Meter, und CadHop rechnet sie bei automatischer Skalierung ohne weitere Auswahl in Millimeter um.
  → besser: Bei GLB und glTF ist Meter als Längeneinheit festgelegt. Beim Export als STL rechnet CadHop die Koordinaten mit der Einstellung „Automatisch“ in Millimeter um.


**Häufige Fragen:**
- **Muss ich OBJ überhaupt in STL konvertieren? Mein Slicer öffnet OBJ.**
  → besser: Muss ich OBJ in STL konvertieren, wenn mein Slicer OBJ öffnen kann?

  - ⚑ Nicht unbedingt: Bambu Studio, OrcaSlicer, PrusaSlicer und Cura können .obj-Dateien direkt importieren.
  → besser: Nein. Bambu Studio, OrcaSlicer, PrusaSlicer und UltiMaker Cura können OBJ-Dateien direkt öffnen. [⚑ Für Modellgeometrie bestätigt. Quellen 3–6.]

  - Eine STL-Datei brauchen Sie, wenn ein Druckdienst, ein älterer Slicer oder ein CAD-Programm STL verlangt oder wenn Sie eine einzelne Datei ohne MTL-Datei weitergeben möchten.
  → besser: Eine Umwandlung lohnt sich, wenn der Empfänger ausdrücklich STL verlangt oder Sie nur die Geometrie als STL-Datei weitergeben möchten.

- **Kann ich die OBJ-Datei zusammen mit MTL-Datei und Texturen oder als ZIP-Archiv hineinziehen?**
  → besser: Kann ich eine OBJ-Datei mit Materialien und Texturen als ZIP-Archiv öffnen?

  - Ziehen Sie nur die .obj-Datei in das Feld.
  - CadHop öffnet jeweils eine Datei und liest keine ZIP-Archive.
  - Entpacken Sie das Archiv also zuerst und wählen Sie die .obj-Datei aus.
  - MTL-Datei und Bilder werden für eine STL-Datei nicht benötigt.
- **Nach der Umwandlung ist mein Modell viel zu klein oder zu groß. Warum?**
  - OBJ speichert keine Maßeinheit, und Slicer lesen die Zahlen als Millimeter.
  - Ein in Metern angelegtes Modell (in Blender und bei Scan-Apps häufig) ist deshalb 1000-mal zu klein, ein in Zentimetern angelegtes 10-mal.
  - Die Abmessungen unter der Vorschau zeigen, was Ihr Slicer anzeigen wird.
  → besser: OBJ speichert keine Maßeinheit. Liest Ihr Slicer die STL-Koordinaten als Millimeter, erscheint ein in Metern exportiertes Modell ohne Umrechnung um den Faktor 1000 zu klein. Bei Zentimetern beträgt der Faktor 10. Vergleichen Sie ein bekanntes Maß mit den Abmessungen unter der Vorschau. [Ersatz für die vorstehenden 3 Zeilen.]

  - Wählen Sie vor dem Download die passende Option unter „Skalierung“.
- **Warum liegt mein Modell im Slicer auf dem Rücken?**
  - OBJ-Dateien aus Blender und den meisten 3D-Programmen verwenden die Y-Achse als Hochachse, Slicer dagegen die Z-Achse.
  - CadHop übernimmt die ursprünglichen Koordinaten, deshalb kann das Modell um 90° gekippt ankommen.
  → besser: Beim OBJ-Export kann die Y- oder die Z-Achse als Hochachse eingestellt sein. Blender selbst verwendet Z als Hochachse. CadHop übernimmt die exportierten Koordinaten. Zeigt in der OBJ-Datei Y nach oben, kann das Modell im Slicer auf der Seite liegen. [Ersatz für die vorstehenden 2 Zeilen.]

  - Legen Sie es im Slicer mit der Funktion zum Auflegen einer Fläche auf die Druckplatte hin oder drehen Sie es einmal.
  → besser: Wählen Sie im Slicer die Fläche, die auf dem Druckbett liegen soll, oder drehen Sie das Modell um 90° um die passende Achse.

  - ⚑ Sie können auch in Blender beim OBJ-Export Z als Hochachse einstellen („Up: Z“ in der englischen Oberfläche).
  → besser: Alternativ können Sie beim OBJ-Export in Blender unter den Achseneinstellungen Z als Hochachse wählen. [⚑ Bestätigt. Die Beschriftung des Felds kann je nach Blender-Version abweichen. Quelle 2.]

- **Bleiben die Farben aus der MTL-Datei erhalten?**
  - Nein.
  - CadHop liest die MTL-Datei nicht.
  - Farben und Texturen fehlen deshalb in der STL-Datei und auch in einer hier erstellten 3MF- oder GLB-Datei.
  → besser: Farben aus der MTL-Datei und externe Texturen werden deshalb auch beim Export dieser OBJ-Datei als 3MF oder GLB nicht übernommen.

  - Für einen Farbdruck behalten Sie die ursprüngliche OBJ-Datei mit MTL-Datei für ein Programm, das sie lesen kann, oder färben Sie das Modell im Slicer ein.
  → besser: Für einen Farbdruck öffnen Sie die OBJ-Datei samt MTL-Datei und Texturbildern in einem Programm mit Materialimport. Alternativ können Sie das Modell im Slicer einfärben.

- **Lässt sich ein Modell aus vielen einzelnen Objekten drucken?**
  - Ja.
  - Alle Objekte werden an ihrer ursprünglichen Position in eine STL-Datei geschrieben, und Slicer behandeln sich berührende oder überlappende Objekte als einen Körper.
  → besser: Ja, sofern die Geometrie druckbar ist. CadHop speichert die Objekte in ihrer ursprünglichen Anordnung. Prüfen Sie in der Schichtvorschau des Slicers, ob sich berührende oder überlappende Teile wie gewünscht verbunden sind. [Ersatz für die vorstehenden 2 Zeilen.]

  - Löcher oder fehlende Flächen in der OBJ-Datei bleiben in der STL-Datei erhalten, denn CadHop repariert keine Netze.
  - ⚑ Meldet der Slicer Fehler, nutzen Sie seine Reparaturfunktion oder die 3D-Print Toolbox in Blender.
  → besser: Meldet der Slicer Netzfehler, prüfen Sie das Modell mit seiner Reparaturfunktion, sofern vorhanden. In Blender können Sie dazu die Erweiterung „3D Print Toolbox“ verwenden. [⚑ Als Erweiterung zur Netzprüfung bestätigt. Nicht jeder Befund lässt sich automatisch reparieren. Quelle 7.]


### https://cadhop.com/de/step-file-viewer/

> Hinweis: Suchwörter: „STEP-Viewer online“, „STP-Datei öffnen“, „kostenlos“ (Titel), „STEP-Datei online öffnen“ (H1), „STP-Datei ohne CAD-Programm öffnen“ (Frage 2). Aufbau wie /de/stl-viewer/. Auf dieser Seite gibt es die Teileliste; ihre Texte stehen am Ende dieses Nachtrags.

**Titel (≤ 60 Zeichen):**
- STEP-Viewer online – STP-Datei kostenlos öffnen, ohne Upload
  → besser: STEP-Viewer online – STP-Datei öffnen, kostenlos und lokal [58 Zeichen einschließlich Leerzeichen.]


**Überschrift (H1):**
- STEP-Datei online öffnen: Teile ansehen und Maße prüfen

**Beschreibung:**
- STEP- und STP-Dateien kostenlos im Browser öffnen.
- Alle Teile mit Maßen in mm, Teile aus- und einblenden, nur benötigte Teile herunterladen.
  → besser: Prüfen Sie die Abmessungen in Millimetern, blenden Sie Teile aus und laden Sie gezielt die sichtbaren Teile herunter.

- Ohne Upload.

**Einleitung:**
- Sie haben eine STEP- oder STP-Datei bekommen, aber kein CAD-Programm zur Hand?
- Dieser STEP-Viewer öffnet die Datei direkt im Browser und listet alle enthaltenen Teile mit ihren Maßen in Millimetern auf.
  → besser: CadHop öffnet die Datei im Browser. In der Teileliste sehen Sie die erkannten Teile und ihre Außenmaße in Millimetern.

- Blenden Sie Teile aus oder isolieren Sie ein einzelnes Teil, um in eine Baugruppe hineinzusehen.
  → besser: Blenden Sie einzelne Teile aus, um ins Innere der Baugruppe zu sehen. Mit „Isolieren“ können Sie ein Teil für sich betrachten.

- Nur die Teile, die Sie brauchen, laden Sie als STL, 3MF, OBJ oder GLB herunter.
  → besser: Die sichtbaren Teile können Sie als STL, 3MF, OBJ oder GLB herunterladen.

- Nichts wird installiert, nichts wird hochgeladen.
  → besser: Ihre Datei bleibt auf Ihrem Gerät. Sie brauchen kein CAD-Programm zu installieren.


**Zwischenüberschriften (H2):**
- Anleitung: STEP- oder STP-Datei im Browser öffnen und Teile ansehen
- Fragen: Häufige Fragen zum STEP-Viewer

**Anleitung (Schritte):**
- 1. STEP- oder STP-Datei in das Feld ziehen.
  Beim ersten Mal lädt CadHop das CAD-Modul (ca. 7 MB), danach öffnen sich Dateien schneller.
  → besser: Beim ersten Öffnen einer CAD-Datei lädt der Browser das CAD-Modul (ca. 7 MB).

- 2. Am Computer mit gedrückter linker Maustaste drehen, mit dem Mausrad zoomen und mit gedrückter rechter Maustaste die Ansicht verschieben.
  Auf dem Smartphone oder Tablet mit einem Finger drehen, mit zwei Fingern zoomen und verschieben.
- 3. In der Teileliste auf einen Namen klicken, um das Teil hervorzuheben.
  Häkchen entfernen, um Teile auszublenden, oder mit „Isolieren“ ein Teil allein anzeigen.
  → besser: Zum Ausblenden eines Teils das Häkchen neben seinem Namen entfernen. Mit „Isolieren“ lässt sich das hervorgehobene Teil einzeln anzeigen.

- 4. Maße der Teile in Millimetern ablesen.
  Wenn Sie ein Dreiecksnetz brauchen, ein Zielformat wählen und die sichtbaren Teile herunterladen.
  → besser: Für den Export ein Zielformat wählen und die sichtbaren Teile herunterladen.


**Abschnitt – H2: Was der STEP-Viewer anzeigt**
- Über der Liste sehen Sie die Anzahl der Teile, die Gesamtgröße des Modells und die Anzahl der Dreiecke.
  → besser: Über der Liste stehen die Anzahl der Teile, die Außenmaße des Modells und die Anzahl der Dreiecke.

- Jede Zeile der Liste zeigt:
- den Namen des Teils, wie ihn das CAD-Programm gespeichert hat (Körper ohne Namen heißen Teil 1, Teil 2 …; doppelte Namen erhalten #1, #2),
  → besser: den Namen des Teils aus der CAD-Datei (fehlende Namen ersetzt CadHop durch „Teil 1“, „Teil 2“ usw., gleichnamige Teile werden nummeriert),

- seine Farbe aus der Datei,
  → besser: die Modellfarbe, sofern die Datei eine enthält,

- seine Abmessungen als Breite × Tiefe × Höhe in Millimetern,
- die Anzahl der Dreiecke im Vorschaunetz.
- Bei mehr als 15 Teilen erscheint ein Suchfeld.
- Geben Sie mehrere Wörter ein, müssen alle passen.
  → besser: Bei mehreren Suchbegriffen zeigt die Liste nur Teile an, deren Name alle Begriffe enthält.

- Die Schaltflächen zum Ein- und Ausblenden und „Isolieren“ wirken dann nur auf die gefundenen Teile.
  → besser: Während der Suche können Sie die Treffer gemeinsam ein- oder ausblenden. Mit „Isolieren“ lassen sich nur die Treffer anzeigen.

- Das hilft bei großen Baugruppen, wenn Sie sich zum Beispiel nur für die Teile mit Winkel im Namen interessieren.
  → besser: Suchen Sie zum Beispiel nach „Winkel“, um die passenden Teile einer großen Baugruppe zu finden.

- Beim Öffnen rechnet CadHop STEP- und IGES-Dateien in Millimeter um, egal in welcher Einheit sie gespeichert wurden.
  → besser: Beim Einlesen rechnet CadHop die Längenangaben aus STEP- und IGES-Dateien in Millimeter um.

- Die Maße werden am Vorschaunetz gemessen.
- Es folgt den exakten Flächen bis auf 0,1 % der Gesamtgröße des Modells.
- Das genügt, um ein Teil eines Lieferanten mit Ihrer Zeichnung abzugleichen, ersetzt aber keine Messung in der Qualitätsprüfung.
  → besser: CadHop ermittelt die Außenmaße anhand des Dreiecksnetzes der Vorschau. Damit können Sie zum Beispiel die ungefähre Breite eines Lieferteils mit Ihrer Zeichnung vergleichen. Für eine Toleranzprüfung benötigen Sie die exakte CAD-Geometrie oder eine Messung am Bauteil. [Die relative Netztoleranz ist keine garantierte Maßgenauigkeit.] [Ersatz für die vorstehenden 3 Zeilen.]

- Typische Gründe, eine STEP-Datei hier zu öffnen:
- Ein Lieferant oder Kunde hat Ihnen eine .step- oder .stp-Datei geschickt, und auf diesem Rechner ist kein CAD-Programm installiert, oder Sie sind gerade am Smartphone.
  → besser: Sie möchten eine STEP-Datei eines Kunden oder Lieferanten öffnen, etwa auf dem Smartphone oder an einem Rechner ohne CAD-Programm.

- Sie möchten vor dem Bestellen, Drucken oder Erstellen eines Angebots prüfen, wie groß ein Teil ist oder aus wie vielen Teilen eine Baugruppe besteht.
  → besser: Vor einer Bestellung, einem Druck oder einem Angebot möchten Sie die Außenmaße oder die Anzahl der Teile prüfen.

- Sie brauchen ein einzelnes Teil einer Baugruppe als STL: die übrigen Teile ausblenden und herunterladen.
  → besser: Sie brauchen nur ein Bauteil als STL. Blenden Sie die übrigen Teile aus und laden Sie das sichtbare Teil herunter.

- Die Datei ist vertraulich: Sie wird auf Ihrem Gerät gelesen und nirgendwohin gesendet.
  → besser: Sie möchten eine vertrauliche Datei direkt auf Ihrem Gerät prüfen.


**Abschnitt – H2: Was der Viewer nicht kann – und welche Seite weiterhilft**
  → besser: Funktionsumfang und Grenzen des STEP-Viewers

- Keine Bearbeitung.
- Sie können Teile nicht ändern, verschieben oder als STEP zurückspeichern.
- Heruntergeladen werden Dreiecksnetze (STL, 3MF, OBJ, GLB).
  → besser: Sie können Teile ein- und ausblenden und die sichtbare Geometrie als STL, 3MF, OBJ oder GLB exportieren. Die Konstruktion selbst lässt sich hier weder bearbeiten noch als STEP-Datei neu speichern. [Ersatz für die vorstehenden 2 Zeilen.]

- Keine Messung zwischen zwei Punkten.
- Angezeigt werden die umschließenden Quader der einzelnen Teile und des ganzen Modells.
  → besser: Der Viewer zeigt Länge, Breite und Höhe des achsenparallelen Hüllquaders an. [Alternativ bei durchgängigem X/Y/Z-Wording: „Sie sehen die Außenmaße entlang der drei Modellachsen.“]

- Kein Baugruppenbaum.
- Die Teile stehen in einer flachen Liste.
- Die Gliederung in Unterbaugruppen aus dem CAD-Programm wird nicht angezeigt.
- Keine Zeichnungen oder Anmerkungen.
- Gelesen werden nur die 3D-Formen.
- So geht es weiter:
- STEP in STL umwandeln: dieselbe Umwandlung mit wählbarer Netzqualität („Grob“, „Normal“, „Fein“) für den 3D-Druck.
- Dieser Viewer verwendet immer „Normal“.
  → besser: Für den Export mit wählbarer Netzqualität nutzen Sie „STEP in STL umwandeln“. Dort stehen „Grob“, „Normal“ und „Fein“ zur Auswahl. Der Viewer verwendet „Normal“. [Ersatz für die vorstehenden 2 Zeilen.]

- Direkt auf dieser Seite mit ausgeblendeten Teilen herunterladen: STL fasst die sichtbaren Teile in einer Datei zusammen, 3MF, OBJ und GLB behalten sie als einzelne Objekte.
  → besser: Blenden Sie die gewünschten Teile ein und laden Sie Ihre Auswahl direkt hier herunter. STL fasst die sichtbaren Teile in einer Datei zusammen. Bei 3MF, OBJ und GLB bleiben sie als einzelne Objekte erhalten.

- Sie haben stattdessen eine Netzdatei?
- Dann nutzen Sie den STL-Viewer.
  → besser: Für STL-Dateien können Sie den STL-Viewer verwenden. [Ersatz für die vorstehenden 2 Zeilen.]


**Häufige Fragen:**
- **Was ist eine STP-Datei?**
  - Eine .stp-Datei ist eine STEP-Datei: ein 3D-CAD-Modell im Austauschformat nach ISO 10303.
  → besser: Eine Datei mit der Endung .stp enthält ein CAD-Modell im STEP-Austauschformat nach ISO 10303.

  - ⚑ Damit lassen sich Modelle zwischen Programmen wie SOLIDWORKS, Autodesk Fusion, Creo und FreeCAD austauschen.
  → besser: Über STEP lassen sich 3D-Modelle zwischen CAD-Programmen wie SOLIDWORKS, Autodesk Fusion, Creo und FreeCAD austauschen. [⚑ STEP-Unterstützung laut Produktdokumentation bestätigt. Ob alle Eigenschaften erhalten bleiben, hängt von STEP-Variante und Importer ab. Quellen 8–11.]

  - Die Datei beschreibt Körper mathematisch exakt und nicht als Dreiecke.
  - Deshalb brauchen Sie zum Öffnen ein CAD-Programm oder einen Viewer wie diesen.
  → besser: STEP kann Körper und gekrümmte Flächen mathematisch exakt beschreiben. Zum Betrachten genügt ein STEP-Viewer. [Ersatz für die vorstehenden 2 Zeilen.]

- **Wie öffne ich eine STP-Datei ohne CAD-Programm?**
  → besser: Wie kann ich eine STP-Datei ohne CAD-Programm öffnen?

  - Ziehen Sie die .stp-Datei in das Feld oben.
  - Sie öffnet sich im Browser: Sie können das Modell drehen, die Teile durchsehen und ihre Maße ablesen.
  → besser: Das Modell erscheint im Browser. Dort können Sie es drehen, einzelne Teile auswählen und die Abmessungen ablesen.

  - Sie müssen nichts installieren, und die Datei wird nirgendwohin gesendet.
  → besser: Die Datei bleibt auf Ihrem Gerät. Eine Installation ist nicht erforderlich.

- **Funktioniert der STEP-Viewer auf dem Smartphone?**
  - Ja.
  - Tippen Sie auf das Feld, um die Datei auszuwählen.
  - Drehen Sie das Modell mit einem Finger, zoomen Sie mit zwei Fingern und ziehen Sie mit zwei Fingern, um die Ansicht zu verschieben.
  → besser: Drehen Sie das Modell mit einem Finger. Ziehen Sie zwei Finger auseinander oder zusammen, um zu zoomen. Bewegen Sie beide Finger gemeinsam, um die Ansicht zu verschieben.

  - Das CAD-Modul ist etwa 7 MB groß und wird beim ersten Mal geladen.
  - Eine große Baugruppe braucht auf dem Smartphone deshalb länger als am Computer.
  → besser: Bei großen Baugruppen kann das Einlesen auf dem Smartphone länger dauern. [Das betrifft die Verarbeitung des Modells und ist unabhängig vom einmaligen Download des CAD-Moduls.]

- **Wie blende ich Teile aus oder zeige ein Teil allein an?**
  → besser: Wie blende ich Teile aus oder zeige nur ein einzelnes Teil an?

  - Entfernen Sie das Häkchen vor einem Teil, um es auszublenden, oder klicken Sie auf „Alle ausblenden“ und setzen Sie dann die Häkchen bei den gewünschten Teilen.
  - Ein Klick auf einen Namen hebt das Teil hervor, die anderen werden durchscheinend.
  - Ein zweiter Klick hebt die Hervorhebung wieder auf.
  - „Isolieren“ zeigt nur das hervorgehobene Teil oder nur die Teile, die zu Ihrer Suche passen.
- **Kann ich nur einzelne Teile herunterladen?**
  - Ja.
  - Ausgeblendete Teile sind im Download nicht enthalten, und in der Teileliste steht, wie viele Teile exportiert werden.
  → besser: In der Teileliste sehen Sie, wie viele Teile exportiert werden. Der Download enthält nur die sichtbaren Teile.

  - Die Abmessungen unter der Vorschau beziehen sich dann auf die sichtbaren Teile.
- **Kann ich Teile vermessen?**
  - Für jedes Teil werden die Abmessungen seines umschließenden Quaders in Millimetern angezeigt, über der Liste außerdem die Gesamtgröße des Modells.
  → besser: Für jedes Teil sehen Sie Breite, Tiefe und Höhe in Millimetern. Über der Liste stehen die Außenmaße des gesamten Modells.

  - Abstände zwischen zwei Punkten können Sie noch nicht messen.
- **Ist eine .stp-Datei dasselbe wie eine .step-Datei?**
  → besser: Sind .stp und .step dasselbe Format?

  - Ja.
  - STP und STEP sind zwei Dateiendungen für dasselbe Format (ISO 10303, „STEP“).
  - Manche Programme speichern .stp, andere .step; dieser Viewer behandelt beide gleich.
  → besser: Der Viewer öffnet Dateien mit beiden Endungen auf dieselbe Weise.

  - Er öffnet außerdem IGES-Dateien (.iges, .igs) und BREP-Dateien mit derselben Teileliste.
  - Bei BREP-Dateien rechnet CadHop die Maße nicht in Millimeter um.
  - Prüfen Sie dort die angezeigten Werte.
  → besser: Vergleichen Sie die angezeigten Abmessungen bei BREP-Dateien mit einem bekannten Maß.


### Teileliste auf /de/step-file-viewer/ (neue Texte der Oberfläche)

{name}, {k} usw. werden durch Namen bzw. Zahlen ersetzt.

| Stelle | Neuer Text | English |
|---|---|---|
| Name eines Teils ohne Namen (Teil 1, Teil 2 …) | Teil | Part |
| Überschrift | Teile | Parts |
| Vor dem Öffnen einer Datei | Ziehen Sie oben eine STEP-Datei in das Feld, um ihre Teile aufzulisten. | Drop a STEP file above to list its parts. |
  → besser: Ziehen Sie eine STEP-Datei in das Feld oben. Die Teile erscheinen dann in dieser Liste.

| Suchfeld, Platzhalter | Teile nach Namen suchen | Search parts by name |
| Suchfeld, für Screenreader | Teile suchen | Search parts |
  → besser: Teile nach Namen suchen

| Schaltfläche | Alle einblenden | Show all |
| Schaltfläche | Alle ausblenden | Hide all |
| Schaltfläche während einer Suche | Treffer einblenden | Show matches |
| Schaltfläche während einer Suche | Treffer ausblenden | Hide matches |
| Schaltfläche | Isolieren | Isolate |
| Tooltip der Schaltfläche „Isolieren“ | Nur das hervorgehobene Teil (oder die Suchtreffer) anzeigen | Show only the highlighted part (or the search matches) |
| Kästchen vor einem Teil, für Screenreader | {name} anzeigen | Show {name} |
| Tooltip auf einem Teilenamen | {name}: zum Hervorheben anklicken | {name}: click to highlight |
| in jeder Zeile | Dreiecke | triangles |
| Einheit bei OBJ-Dateien | Einheiten | units |
| Suche ohne Treffer | Kein Teil passt zur Suche. | No part matches. |
  → besser: Keine passenden Teile gefunden.

| Schaltfläche unter langen Listen | {k} weitere anzeigen ({left} noch nicht aufgeführt) | Show {k} more ({left} not listed) |
  → besser: Weitere anzeigen ({k} von {left}) [Sofern {left} die vor dem Klick noch ausstehenden Teile zählt.]

| Hinweis bei hervorgehobenem Teil | Hervorgehoben: {name}, {dims} {unit}. Klicken Sie erneut auf den Namen, um die Hervorhebung aufzuheben. | Highlighted: {name}, {dims} {unit}. Click its name again to clear. |
| Hinweis, wenn Teile ausgeblendet sind (zweiter Satz) | Abmessungen der sichtbaren Teile: {dims} {unit}. | Size of the visible parts: {dims} {unit}. |
| Zusammenfassung, genau ein Teil | Teil | part |
| Zusammenfassung | Teile | parts |
| Zusammenfassung: „18 Teile · gesamt 200 × 150 × 84 mm“ | gesamt | overall |
| Datei ohne Flächen | Diese Datei enthält keine Teile mit Flächen. | This file has no parts with surfaces. |
  → besser: In dieser Datei wurden keine Flächen gefunden.

| Hinweis bzw. Fehlermeldung beim Download, wenn alle Teile ausgeblendet sind | Alle Teile sind ausgeblendet. Blenden Sie mindestens ein Teil ein, um etwas herunterzuladen. | All parts are hidden: show at least one part to download. |
  → besser: Alle Teile sind ausgeblendet. Blenden Sie für den Export mindestens ein Teil ein.

| Hinweis, wenn Teile ausgeblendet sind (erster Satz) | Exportiert werden {v} von {t} Teilen. Ausgeblendete Teile sind im Download nicht enthalten. | Exporting {v} of {t} parts: hidden parts are left out of the download. |
  → besser: Für den Export ausgewählt: {v} von {t}. Ausgeblendete Teile werden übersprungen.


**Menü (alle deutschen Seiten), neuer Eintrag:** STEP-Viewer

Quellen der Fachprüfung (21. Dezember 2026)
1 Blender · Flächennormalen https://docs.blender.org/manual/en/latest/modeling/meshes/editing/mesh/normals.html
2 Blender · Achsen beim OBJ-Export https://docs.blender.org/manual/en/4.2/files/import_export/obj.html
3 Bambu Studio · Dateitypen im Öffnen-Dialog https://github.com/bambulab/BambuStudio/blob/master/src/slic3r/GUI/GUI_App.cpp
4 OrcaSlicer · Import und Export https://github.com/OrcaSlicer/OrcaSlicer/wiki/import_export
5 PrusaSlicer · Unterstützte Dateiformate https://help.prusa3d.com/article/supported-file-formats_1772
6 UltiMaker Cura · OBJ-Importer https://github.com/Ultimaker/Cura/tree/main/plugins/FileHandlers/OBJReader
7 Blender Extensions · 3D Print Toolbox https://extensions.blender.org/add-ons/print3d-toolbox/
8 SOLIDWORKS · Unterstützte Austauschformate https://help.solidworks.com/2026/english/SolidWorks/sldworks/c_import_export_file_information.htm
9 Autodesk Fusion · Unterstützte Dateiformate https://help.autodesk.com/cloudhelp/ENU/Fusion-Designs/files/TPD-SUPPORTED-FILE-FORMATS.htm
10 Creo · STEP-Dateien https://support.ptc.com/help/creo/creo_pma/r13/usascii/data_exchange/interface/About_STEP_Files.html
11 FreeCAD · Import und Export https://github.com/FreeCAD/FreeCAD-documentation/blob/main/wiki/Manual_Import_and_export_to_other_filetypes.md
