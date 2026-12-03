import { registerCard } from "../../shared/register.js";
import { TvRemoteCard } from "./card.js";
import { TvRemoteCardEditor } from "./editor.js";

registerCard({
  type: "tv-remote-card",
  name: "TV-Fernbedienung",
  description: "Grafische Fernbedienung für den ESPHome-IR-Blaster (Tasten als button-Entitäten).",
  card: TvRemoteCard,
  editor: TvRemoteCardEditor,
});
