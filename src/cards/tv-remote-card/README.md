# TV-Fernbedienung

![TV-Fernbedienung](https://raw.githubusercontent.com/Arthur2560/ha-cards/main/docs/images/tv-remote-card.png)

Grafische Fernbedienung für den ESPHome-**IR Blaster** (`ir-blaster`): Power, Netflix, Stumm,
Ziffern 0–9, Steuerkreuz mit OK, Zurück, Home, Exit, Menü sowie Wippen für Lautstärke und Programm mit Info dazwischen.
Jede Taste löst `button.press` auf der passenden Button-Entität aus (mit kurzer visueller Rückmeldung).
Ausnahme: Der **rote Power-Button** schaltet `switch.wohnzimmer_ir_blaster_fernseher` um (`switch.toggle`).

**Ausnahme von der Editor-Regel:** Die Tasten-Entitäten sind auf ausdrücklichen Wunsch **fest hinterlegt**
(Namen aus der ESPHome-Konfiguration) und werden nicht im visuellen Editor ausgewählt.

## Wie die Entitäten gefunden werden

Jede Taste wird über ihren Anzeigenamen gesucht – „IR Blaster Power“, „IR Blaster Programm+“ usw.
(Gerätename im Editor änderbar). Nur wenn kein passender Name gefunden wird, wird die übliche ID
verwendet, z. B. `button.ir_blaster_power`. So funktionieren auch Tasten mit Sonderzeichen, deren ID
nicht eindeutig ist: „Programm+“ und „Programm-“ ergeben beide `…_programm` (eine davon `_2`),
„Zurück“ wird `…_zuruck`, „Menü“ `…_menu`.

Tasten ohne gefundene oder verfügbare Entität werden ausgegraut.

| Taste | ESPHome-Name | Taste | ESPHome-Name |
|-------|--------------|-------|--------------|
| ⏻ (rot) | `switch.wohnzimmer_ir_blaster_fernseher` (umschalten) | ▲ ▼ ◀ ▶ | Hoch, Runter, Links, Rechts |
| NETFLIX | Netflix | OK | OK |
| 🔇 (oben rechts) | Stumm | ↩ / ⌂ | Zurück, Home |
| i (zwischen den Wippen) | Info | | |
| 0–9 | 0 … 9 | ⇥ / ☰ | Exit, Menü |
| VOL + / − | Lauter, Leiser | CH ▲ / ▼ | Programm+, Programm- |

## Visueller Editor

| Feld | Schlüssel | Standard |
|------|-----------|----------|
| Titel (optional) | `title` | – |
| Gerätename in Home Assistant | `device_name` | IR Blaster |

Optional (nur YAML) lassen sich einzelne Tasten fest zuordnen, falls eine Entität anders heißt:

```yaml
type: custom:tv-remote-card
entities:
  prog_up: button.ir_blaster_programm
  prog_down: button.ir_blaster_programm_2
```

Schlüssel: `power, netflix, stumm, info, n0 … n9, hoch, runter, links, rechts, ok, zurueck, home, exit, menu, lauter, leiser, prog_up, prog_down`.

Größe: Standard 6 × 10 im Sections-Dashboard, **5 bis 12 Zeilen hoch** und 3 bis 12 Spalten breit. Die
Tasten skalieren mit der Kachel; bei hohen Kacheln wird der zusätzliche Platz gleichmäßig zwischen den
Tastengruppen verteilt, mit Innenabstand zum Rand.
