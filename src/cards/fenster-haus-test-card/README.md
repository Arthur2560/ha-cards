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
| Personen | farbiger Punkt pro Person, die sich im Raum aufhält (ersetzt den grauen Punkt) |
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

## Oben links: Text und wer zu Hause ist

![Ecke oben links](https://raw.githubusercontent.com/Arthur2560/ha-cards/main/docs/images/fenster-haus-test-card-corner.png)

*Alle zu Hause · S unterwegs · ohne Text · Avatare ausgeschaltet*

- **Text oben links** frei wählbar (z. B. „Zu Hause“); leer = kein Text.
- **Avatare** darunter (einschaltbar): drei Kreise mit Buchstabe – Standard **M** (blau), **S** (rosa),
  **A** (grün); Buchstabe und Farbe änderbar.
- Pro Avatar ein **Personen-Sensor** (`person.*`, `device_tracker.*` z. B. aus UniFi, oder ein
  Binärsensor/Helfer). Der Avatar erscheint nur, wenn die Person **zu Hause** ist (`home` bzw. `on`).
  Ohne Sensor – oder wenn der Sensor nicht existiert – wird er einfach nicht angezeigt.
- Größe passt sich dem Maßstab der Hauszeichnung an; Tippen auf einen Avatar öffnet den Sensor.

## Personen in den Räumen

Bis zu 3 Personen mit Name, Farbe und einer **Raum-Entität**, deren Zustand der aktuelle Raum ist
(z. B. Bermuda, ESPresense oder ein `input_select`). Die Person wird in dem Raum angezeigt, dessen
**„Raumname für Personen“** zum Zustand passt (Groß-/Kleinschreibung egal, mehrere Namen mit Komma).

Beispiel: Person 1 → `sensor.arthur_raum` hat den Zustand `Wohnzimmer`; beim Raum „Erdgeschoss links“ steht
als Raumname `Wohnzimmer, Wintergarten` → blauer Punkt im Erdgeschoss links.

## YAML (nur zur Info)

```yaml
type: custom:fenster-haus-test-card
corner_text: Zu Hause
avatar1_entity: person.m
avatar2_entity: device_tracker.s_handy
avatar3_entity: person.a
zones:
  oben_bad: [binary_sensor.fenster_bad_oben]
person1_name: Arthur
person1_entity: sensor.arthur_raum
unten_links_area: Wohnzimmer, Wintergarten
unten_links_temperature: sensor.wohnzimmer_temperatur
unten_links_lock: lock.gartentuer
mitte_flur_presence: binary_sensor.flur_praesenz
grid_options:
  columns: 12
  rows: 10
```
