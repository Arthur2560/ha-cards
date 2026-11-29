# Fenster-Haus (Test)

![Fenster-Haus (Test)](https://raw.githubusercontent.com/Arthur2560/ha-cards/main/docs/images/fenster-haus-test-card.png)

*Links ohne Zusätze, Mitte mit Zusätzen (dunkles Theme), rechts mit Zusätzen (helles Theme).*

Test-Variante der [Fenster-Haus-Karte](../fenster-haus-card): gleiche Zeichnung und gleiche
Fenster-Funktion, aber die Raumnamen sind **echter Text** (im Editor umbenennbar) und pro Raum lassen
sich weitere Dinge anzeigen. **Alles ist optional** – ohne Zusätze sieht die Karte aus wie das Original.

## Pro Raum

| Funktion | Anzeige |
|----------|---------|
| Fenster / Türen | Raum wird rot pulsierend, wenn eine Entität offen ist (wie im Original) |
| Präsenzsensor | grauer Punkt unter dem Raumnamen, wenn jemand da ist |
| Personen | farbiger Punkt pro Person mit Raum-Sensor, die sich im Raum aufhält (ersetzt den grauen Punkt) – siehe unten |
| Temperatur | Wert als Text, z. B. „21,4°“ (Tippen öffnet den Sensor) |
| Schloss | linke Raumhälfte: **graues geschlossenes Schloss** = abgeschlossen, **rotes pulsierendes offenes Schloss** = offen |
| Beschriftung | eigener Raumname, „-“ = kein Text |

Sobald in einem Raum Präsenz, Temperatur oder ein Raumname für Personen eingestellt ist, rutscht der
Raumname etwas nach oben, damit darunter Platz für Punkte und Temperatur ist. Mit Schloss rückt der
Inhalt nach rechts. Der Raumname bleibt so groß wie möglich und **wird nur bei Bedarf kleiner**, damit
er nicht mit Schloss, Punkten oder Temperatur kollidiert (die tatsächliche Textbreite wird gemessen –
auch lange eigene Namen passen).

**Schloss-Entität:** `lock.*` (locked = abgeschlossen), `binary_sensor.*` (an = offen) oder
`input_boolean.*` (an = abgeschlossen) – so lässt sich das schon mit einem Helfer vorbereiten.

## Personen & Anwesenheit

Eine gemeinsame Personenliste für beides: **Avatare oben links** (wer ist zu Hause) und **farbige Punkte
in den Räumen** (wo ist wer).

![Personen](https://raw.githubusercontent.com/Arthur2560/ha-cards/main/docs/images/fenster-haus-test-card-persons.png)

*M und A zu Hause (Bad oben, Arthur), S unterwegs, ein Gast nur mit Raum-Sensor (Wohnzimmer).*

![Ecke oben links](https://raw.githubusercontent.com/Arthur2560/ha-cards/main/docs/images/fenster-haus-test-card-corner.png)

*Drei Personen zu Hause · sechs Personen (Umbruch in die nächste Zeile) · ohne Text · Avatare ausgeschaltet*

- **Text oben links** frei wählbar (z. B. „Zu Hause“); leer = kein Text. **Avatare** einschaltbar.
- **Beliebig viele Personen** (bis 20): Im Editor gibt es immer ein leeres Feld „Neue Person“ – ausfüllen,
  schon ist die Person angelegt und darunter erscheint das nächste leere Feld.
- Pro Person:
  - **Device-Tracker** (`person.*`, `device_tracker.*` z. B. aus UniFi, Binärsensor oder Helfer) –
    Avatar oben links erscheint nur, wenn die Person **zu Hause** ist (`home` bzw. `on`).
  - **Kürzel** und **Farbe** – Standard M (blau), S (rosa), A (grün); danach Anfangsbuchstabe und Palettenfarbe.
  - **Raum-Sensor (optional)** – Entität, deren Zustand der aktuelle Raum ist (z. B. Bermuda, ESPresense,
    `input_select`). Die Person erscheint als Punkt in ihrer Farbe in dem Raum, dessen **„Raumname für
    Personen“** zum Zustand passt (Groß-/Kleinschreibung egal, mehrere Namen mit Komma). Ist ein
    Device-Tracker eingetragen und die Person nicht zu Hause, wird kein Punkt angezeigt.
- Ohne Sensor – oder wenn der Sensor nicht existiert – wird nichts angezeigt, ohne Fehler.
- Avatare brechen nach ca. 4 in die nächste Zeile um; Größe passt sich der Hauszeichnung an.

## YAML (nur zur Info)

```yaml
type: custom:fenster-haus-test-card
corner_text: Zu Hause
avatar1_entity: person.m
avatar1_room: sensor.m_raum
avatar2_entity: device_tracker.s_handy
avatar3_entity: person.a
avatar4_entity: person.oma
avatar4_letter: O
avatar4_color: [255, 152, 0]
zones:
  oben_bad: [binary_sensor.fenster_bad_oben]
unten_links_area: Wohnzimmer, Wintergarten
unten_links_temperature: sensor.wohnzimmer_temperatur
unten_links_lock: lock.gartentuer
mitte_flur_presence: binary_sensor.flur_praesenz
grid_options:
  columns: 12
  rows: 10
```
