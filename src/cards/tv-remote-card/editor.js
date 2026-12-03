import { SchemaEditor } from "../../shared/schema-editor.js";
import { DEFAULTS } from "./buttons.js";

// Die Tasten-Entitäten sind fest hinterlegt (ESPHome-Gerät "IR Blaster") –
// auf ausdrücklichen Wunsch keine Entitäts-Auswahl im Editor.
export class TvRemoteCardEditor extends SchemaEditor {
  static schema = [
    { name: "title", selector: { text: {} } },
    { name: "device_name", selector: { text: {} } },
  ];

  static labels = { title: "Titel (optional)", device_name: "Gerätename in Home Assistant" };

  static helpers = {
    device_name: "Standard: IR Blaster – Tasten werden als „<Gerätename> <Taste>“ gesucht, z. B. „IR Blaster Power“",
  };

  toFormData(config) {
    return { ...DEFAULTS, ...config };
  }

  fromFormData(data, oldConfig) {
    const config = { ...oldConfig, ...data };
    for (const [k, v] of Object.entries(DEFAULTS)) if (config[k] === v) delete config[k];
    for (const k of Object.keys(config)) if (config[k] === "" || config[k] == null) delete config[k];
    return config;
  }
}
