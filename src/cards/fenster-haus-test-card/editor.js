import { SchemaEditor } from "../../shared/schema-editor.js";
import { FLOORS, LABELS, ZONES, DEFAULT_TEXT, MAX_AVATARS, avatarDefault } from "./rooms.js";

const roomSchema = (z) => ({
  type: "expandable",
  name: `raum_${z}`,
  flatten: true,
  title: LABELS[z],
  schema: [
    { name: `${z}_text`, selector: { text: {} } },
    { name: `${z}_windows`, selector: { entity: { multiple: true, domain: ["binary_sensor", "cover", "input_boolean"] } } },
    {
      type: "grid",
      name: "",
      flatten: true,
      schema: [
        { name: `${z}_presence`, selector: { entity: { domain: ["binary_sensor", "input_boolean"] } } },
        { name: `${z}_temperature`, selector: { entity: { domain: "sensor", device_class: "temperature" } } },
        { name: `${z}_lock`, selector: { entity: { domain: ["lock", "binary_sensor", "input_boolean"] } } },
        { name: `${z}_area`, selector: { text: {} } },
      ],
    },
  ],
});

// Tiefe Kopie des Schemas (ohne structuredClone – iOS 15)
const structuredCloneSafe = (o) => JSON.parse(JSON.stringify(o));

export class FensterHausTestCardEditor extends SchemaEditor {
  static schema = [
    { name: "title", selector: { text: {} } },
    {
      type: "expandable",
      name: "zuhause",
      flatten: true,
      title: "Personen & Anwesenheit",
      icon: "mdi:home-account",
      schema: [
        {
          type: "grid",
          name: "",
          flatten: true,
          schema: [
            { name: "corner_text", selector: { text: {} } },
            { name: "show_avatars", selector: { boolean: {} } },
          ],
        },
        // Personen-Felder werden in getSchema() dynamisch eingefügt
      ],
    },
    ...FLOORS.map((f, i) => ({
      type: "expandable",
      name: `etage_${i}`,
      flatten: true,
      title: f.title,
      icon: f.icon,
      schema: f.zones.map(roomSchema),
    })),
  ];

  static labels = {
    title: "Titel (optional)",
    corner_text: "Text oben links",
    show_avatars: "Avatare anzeigen",
    ...Object.fromEntries(
      Object.keys(ZONES).flatMap((z) => [
        [`${z}_text`, "Beschriftung im Raum"],
        [`${z}_windows`, "Fenster / Türen (rot, wenn offen)"],
        [`${z}_presence`, "Präsenzsensor"],
        [`${z}_temperature`, "Temperatur"],
        [`${z}_lock`, "Schloss"],
        [`${z}_area`, "Raumname für Personen"],
      ])
    ),
  };

  static helpers = {
    corner_text: "z. B. „Zu Hause“ – leer = kein Text",
    ...Object.fromEntries(
      Object.keys(ZONES).flatMap((z) => [
        [`${z}_text`, `Standard: ${DEFAULT_TEXT[z] || "(kein Text)"} – „-“ = kein Text`],
        [`${z}_presence`, "Punkt im Raum, wenn jemand da ist"],
        [`${z}_lock`, "Abgeschlossen: graues Schloss · offen: rotes, pulsierendes Schloss"],
        [`${z}_area`, "Wird mit dem Raum-Sensor der Personen verglichen; mehrere Namen mit Komma, z. B. „Bad oben, Badezimmer“"],
      ])
    ),
  };

  /** Anzahl der Personen-Felder: alle belegten + ein leeres für eine neue Person */
  _avatarSlots(config) {
    let last = 0;
    for (let i = 1; i <= MAX_AVATARS; i++) if (config[`avatar${i}_entity`] || config[`avatar${i}_room`]) last = i;
    return Math.min(MAX_AVATARS, last + 1);
  }

  getSchema(config) {
    const schema = structuredCloneSafe(this.constructor.schema);
    const zuhause = schema.find((x) => x.name === "zuhause");
    for (let i = 1; i <= this._avatarSlots(config); i++) {
      const isNew = !config[`avatar${i}_entity`] && !config[`avatar${i}_room`];
      zuhause.schema.push({
        type: "grid",
        name: "",
        flatten: true,
        schema: [
          {
            name: `avatar${i}_entity`,
            label: isNew ? "Neue Person – Device-Tracker" : `Person ${i} – Device-Tracker`,
            helper: isNew ? "Auswählen, um eine weitere Person hinzuzufügen" : "Avatar erscheint nur, wenn die Person zu Hause ist",
            selector: { entity: { domain: ["person", "device_tracker", "binary_sensor", "input_boolean"] } },
          },
          { name: `avatar${i}_letter`, label: "Kürzel", selector: { text: {} } },
          { name: `avatar${i}_color`, label: "Farbe", selector: { color_rgb: {} } },
          {
            name: `avatar${i}_room`,
            label: "Raum-Sensor (optional)",
            helper: "Zustand = aktueller Raum (z. B. Bermuda/ESPresense) → Punkt in dieser Farbe im passenden Raum",
            selector: { entity: { domain: ["sensor", "device_tracker", "input_select", "input_text"] } },
          },
        ],
      });
    }
    return schema;
  }

  toFormData(config) {
    const data = { ...config };
    delete data.zones;
    for (const z of Object.keys(ZONES)) {
      if (config.zones?.[z]?.length) data[`${z}_windows`] = config.zones[z];
      if (data[`${z}_text`] == null) data[`${z}_text`] = DEFAULT_TEXT[z];
    }
    for (let i = 1; i <= MAX_AVATARS; i++) {
      const id = data[`avatar${i}_entity`];
      if (!id && !data[`avatar${i}_room`]) continue;
      const def = avatarDefault(i, this._hass?.states[id], id);
      if (data[`avatar${i}_letter`] == null) data[`avatar${i}_letter`] = def.letter;
      if (!data[`avatar${i}_color`]) data[`avatar${i}_color`] = def.color;
    }
    if (data.show_avatars == null) data.show_avatars = true;
    return data;
  }

  fromFormData(data, oldConfig) {
    const config = { type: oldConfig.type };
    const zones = {};
    for (const [k, v] of Object.entries(data)) {
      const m = k.match(/^(.+)_windows$/);
      if (m && ZONES[m[1]]) {
        if (v?.length) zones[m[1]] = v;
        continue;
      }
      if (v === "" || v == null) continue;
      config[k] = v;
    }
    config.zones = zones;
    for (const z of Object.keys(ZONES)) if (config[`${z}_text`] === DEFAULT_TEXT[z]) delete config[`${z}_text`];
    for (let i = 1; i <= MAX_AVATARS; i++) {
      const id = config[`avatar${i}_entity`];
      const def = avatarDefault(i, this._hass?.states[id], id);
      if (config[`avatar${i}_letter`] === def.letter) delete config[`avatar${i}_letter`];
      if (JSON.stringify(config[`avatar${i}_color`]) === JSON.stringify(def.color)) delete config[`avatar${i}_color`];
    }
    if (config.show_avatars === true) delete config.show_avatars;
    if (data.show_avatars === false) config.show_avatars = false;
    return config;
  }
}
