// Tasten des ESPHome-Geräts "IR Blaster" (Name in ESPHome -> Taste auf der Karte).
// Die Entität wird über ihren Anzeigenamen gefunden ("<Gerätename> <Name>"),
// sonst über die übliche ID button.<geraet>_<name>.

export const DEFAULTS = {
  device_name: "IR Blaster",
  title: "",
};

export const BUTTONS = {
  // Roter Button: schaltet den Fernseher-Schalter um (kein IR-Befehl)
  power: { name: "Fernseher ein/aus", icon: "mdi:power", entity: "switch.wohnzimmer_ir_blaster_fernseher", service: ["switch", "toggle"] },
  ok: { name: "OK", label: "OK" },
  lauter: { name: "Lauter", icon: "mdi:plus" },
  leiser: { name: "Leiser", icon: "mdi:minus" },
  prog_up: { name: "Programm+", icon: "mdi:chevron-up" },
  prog_down: { name: "Programm-", icon: "mdi:chevron-down" },
  hoch: { name: "Hoch", icon: "mdi:chevron-up" },
  runter: { name: "Runter", icon: "mdi:chevron-down" },
  links: { name: "Links", icon: "mdi:chevron-left" },
  rechts: { name: "Rechts", icon: "mdi:chevron-right" },
  zurueck: { name: "Zurück", icon: "mdi:arrow-u-left-top" },
  exit: { name: "Exit", icon: "mdi:exit-to-app" },
  home: { name: "Home", icon: "mdi:home" },
  menu: { name: "Menü", icon: "mdi:menu" },
  stumm: { name: "Stumm", icon: "mdi:volume-off" },
  info: { name: "Info", icon: "mdi:information-variant" },
  netflix: { name: "Netflix", label: "NETFLIX" },
  ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [`n${n}`, { name: String(n), label: String(n) }])),
};

/** HA-ähnliches slugify: "Zurück" -> "zuruck", "Programm+" -> "programm" */
export function slugify(s) {
  return String(s)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/** Entität zu einer Taste finden */
export function resolveEntity(hass, deviceName, buttonName, override, fixed) {
  if (override) return override;
  if (fixed) return fixed;
  const wanted = `${deviceName} ${buttonName}`.trim().toLowerCase();
  for (const [id, st] of Object.entries(hass?.states || {})) {
    if (id.startsWith("button.") && String(st.attributes?.friendly_name || "").trim().toLowerCase() === wanted) return id;
  }
  return `button.${slugify(deviceName)}_${slugify(buttonName)}`;
}
