import { DEFAULTS, BUTTONS, resolveEntity } from "./buttons.js";

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const BASE_W = 300; // Breite bei Maßstab 1
const BASE_H = 640; // benötigte Höhe bei Maßstab 1 (inkl. Rand)

export class TvRemoteCard extends HTMLElement {
  static getStubConfig() {
    return {};
  }

  set layout(value) {
    this._layout = value;
    this.toggleAttribute("grid", value === "grid");
    this._resize();
  }

  get layout() {
    return this._layout;
  }

  setConfig(config) {
    this._config = { ...DEFAULTS, ...config };
    this._build();
    this._update();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    // Nur bei Änderungen an der Verfügbarkeit neu einfärben
    const sig = this._ids()
      .map((id) => (hass.states[id] ? hass.states[id].state === "unavailable" : "x"))
      .join("");
    if (first || sig !== this._sig) {
      this._sig = sig;
      this._update();
    }
  }

  connectedCallback() {
    if (window.ResizeObserver && !this._ro) {
      this._ro = new ResizeObserver(() => this._resize());
      this._ro.observe(this);
    }
    this._resize();
  }

  disconnectedCallback() {
    this._ro?.disconnect();
    this._ro = null;
  }

  getCardSize() {
    return 10;
  }

  getGridOptions() {
    return { columns: 6, rows: 10, min_columns: 3, max_columns: 12, min_rows: 5, max_rows: 12 };
  }

  _entity(key) {
    const c = this._config;
    const b = BUTTONS[key];
    return resolveEntity(this._hass, c.device_name || DEFAULTS.device_name, b.name, c.entities?.[key], b.entity);
  }

  _ids() {
    return Object.keys(BUTTONS).map((k) => this._entity(k));
  }

  _resize() {
    const w = this.clientWidth || BASE_W;
    const h = this.hasAttribute("grid") && this.clientHeight ? this.clientHeight : Infinity;
    const s = Math.max(0.45, Math.min(2.2, w / BASE_W, h / BASE_H));
    if (s === this._s) return;
    this._s = s;
    this.style.setProperty("--s", s.toFixed(3));
  }

  // ---------- Aufbau ----------
  _btn(key, cls = "") {
    const b = BUTTONS[key];
    const inner = b.icon ? `<ha-icon icon="${b.icon}"></ha-icon>` : `<span>${esc(b.label ?? b.name)}</span>`;
    return `<button class="key ${cls}" data-key="${key}" aria-label="${esc(b.name)}" title="${esc(b.name)}">${inner}</button>`;
  }

  _build() {
    const c = this._config;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `
      ${this._style()}
      <ha-card>
        <div class="remote">
          ${c.title ? `<div class="title">${esc(c.title)}</div>` : ""}
          <div class="top">
            ${this._btn("power", "round power")}
            ${this._btn("netflix", "netflix")}
            ${this._btn("stumm", "round")}
          </div>

          <div class="numbers">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => this._btn(`n${n}`, "num")).join("")}
            <span></span>${this._btn("n0", "num")}<span></span>
          </div>

          <div class="nav">
            ${this._btn("zurueck", "small")}
            <span></span>
            ${this._btn("home", "small")}
            <div class="dpad">
              ${this._btn("hoch", "arrow up")}
              ${this._btn("links", "arrow left")}
              ${this._btn("ok", "ok")}
              ${this._btn("rechts", "arrow right")}
              ${this._btn("runter", "arrow down")}
            </div>
            ${this._btn("exit", "small")}
            <span></span>
            ${this._btn("menu", "small")}
          </div>

          <div class="rockers">
            <div class="rocker">${this._btn("lauter", "rk")}<span class="rk-label">VOL</span>${this._btn("leiser", "rk")}</div>
            ${this._btn("info", "small info")}
            <div class="rocker">${this._btn("prog_up", "rk")}<span class="rk-label">CH</span>${this._btn("prog_down", "rk")}</div>
          </div>
        </div>
      </ha-card>`;

    this.shadowRoot.querySelectorAll(".key").forEach((el) =>
      el.addEventListener("click", () => this._press(el))
    );
  }

  _press(el) {
    const id = this._entity(el.dataset.key);
    if (!this._hass?.states[id]) return;
    el.classList.remove("flash");
    void el.offsetWidth; // Animation neu starten
    el.classList.add("flash");
    const [domain, service] = BUTTONS[el.dataset.key].service || ["button", "press"];
    this._hass.callService(domain, service, { entity_id: id }).catch((e) => {
      console.error("[ha-cards] Taste konnte nicht gesendet werden", id, e);
      el.classList.add("error");
      setTimeout(() => el.classList.remove("error"), 1200);
    });
  }

  /** Tasten ohne (verfügbare) Entität ausgrauen */
  _update() {
    if (!this.shadowRoot || !this._hass) return;
    this.shadowRoot.querySelectorAll(".key").forEach((el) => {
      const id = this._entity(el.dataset.key);
      const st = this._hass.states[id];
      const ok = !!st && st.state !== "unavailable";
      el.disabled = !ok;
      el.title = ok ? BUTTONS[el.dataset.key].name : `${BUTTONS[el.dataset.key].name} – ${st ? "nicht verfügbar" : `${id} nicht gefunden`}`;
    });
  }

  _style() {
    return `<style>
      :host { display:block; }
      :host([grid]) { height:100%; }
      ha-card { height:100%; box-sizing:border-box; overflow:hidden; display:flex; justify-content:center; align-items:center; }
      .remote { width: calc(var(--s,1) * ${BASE_W}px); box-sizing:border-box;
                padding: calc(var(--s,1)*22px) calc(var(--s,1)*18px);
                display:flex; flex-direction:column; gap: calc(var(--s,1)*18px); }
      /* Im Raster: volle Kachelhöhe nutzen, übrigen Platz gleichmäßig zwischen den Tastengruppen verteilen */
      :host([grid]) .remote { height:100%; justify-content:space-evenly; }
      .title { text-align:center; font-size: calc(var(--s,1)*16px); font-weight:500; color: var(--primary-text-color); }

      .key { -webkit-appearance:none; appearance:none; border:none; margin:0; padding:0; cursor:pointer;
             display:flex; align-items:center; justify-content:center; font-family:inherit;
             background: var(--secondary-background-color, rgba(127,127,127,.15)); color: var(--primary-text-color);
             touch-action: manipulation; -webkit-tap-highlight-color: transparent; user-select:none; -webkit-user-select:none;
             transition: transform .08s ease, background .15s ease; }
      .key ha-icon { --mdc-icon-size: calc(var(--s,1)*24px); display:flex; }
      .key:active { transform: scale(.92); }
      .key:disabled { opacity:.3; cursor:default; }
      .key.flash { animation: flash .35s ease-out; }
      .key.error { background: rgba(229,57,53,.35); }
      @keyframes flash { 0% { box-shadow: 0 0 0 0 rgba(3,169,244,.55); } 100% { box-shadow: 0 0 0 calc(var(--s,1)*10px) rgba(3,169,244,0); } }

      /* Kopfzeile */
      .top { display:flex; align-items:center; justify-content:space-between; }
      .round { width: calc(var(--s,1)*52px); height: calc(var(--s,1)*52px); border-radius:50%; }
      .power { background:#e53935; color:#fff; }
      .power ha-icon { --mdc-icon-size: calc(var(--s,1)*28px); }
      
      /* Ziffern */
      .numbers { display:grid; grid-template-columns: repeat(3, 1fr); gap: calc(var(--s,1)*10px) calc(var(--s,1)*18px); }
      .num { height: calc(var(--s,1)*44px); border-radius: calc(var(--s,1)*22px); font-size: calc(var(--s,1)*20px); font-weight:500; }

      /* Steuerkreuz */
      .nav { display:grid; grid-template-columns: 1fr auto 1fr; grid-template-rows: auto auto auto; align-items:center; justify-items:center; }
      .nav > .key.small:nth-child(1), .nav > .key.small:nth-child(3) { align-self:start; }
      .dpad { grid-column: 1 / 4; grid-row: 1 / 4; position:relative; width: calc(var(--s,1)*176px); height: calc(var(--s,1)*176px);
              border-radius:50%; background: var(--secondary-background-color, rgba(127,127,127,.15)); z-index:0; }
      .nav > .key.small { z-index:1; }
      .small { width: calc(var(--s,1)*40px); height: calc(var(--s,1)*40px); border-radius:50%; }
      .small ha-icon { --mdc-icon-size: calc(var(--s,1)*20px); }
      .nav > :nth-child(1) { grid-column:1; grid-row:1; justify-self:start; }
      .nav > :nth-child(3) { grid-column:3; grid-row:1; justify-self:end; }
      .nav > :nth-child(5) { grid-column:1; grid-row:3; justify-self:start; align-self:end; }
      .nav > :nth-child(7) { grid-column:3; grid-row:3; justify-self:end; align-self:end; }
      .nav > span { display:none; }
      .arrow { position:absolute; width: calc(var(--s,1)*56px); height: calc(var(--s,1)*56px); border-radius:50%; background:transparent; }
      .arrow ha-icon { --mdc-icon-size: calc(var(--s,1)*32px); }
      .arrow.up { top: calc(var(--s,1)*4px); left:50%; margin-left: calc(var(--s,1)*-28px); }
      .arrow.down { bottom: calc(var(--s,1)*4px); left:50%; margin-left: calc(var(--s,1)*-28px); }
      .arrow.left { left: calc(var(--s,1)*4px); top:50%; margin-top: calc(var(--s,1)*-28px); }
      .arrow.right { right: calc(var(--s,1)*4px); top:50%; margin-top: calc(var(--s,1)*-28px); }
      .ok { position:absolute; left:50%; top:50%; width: calc(var(--s,1)*64px); height: calc(var(--s,1)*64px);
            margin: calc(var(--s,1)*-32px) 0 0 calc(var(--s,1)*-32px); border-radius:50%;
            background: var(--card-background-color, #fff); box-shadow: 0 0 0 1px var(--divider-color, rgba(127,127,127,.3));
            font-size: calc(var(--s,1)*17px); font-weight:600; }

      /* Lautstärke / Programm */
      .rockers { display:flex; justify-content:space-around; align-items:center; }
      .netflix { height: calc(var(--s,1)*36px); padding: 0 calc(var(--s,1)*16px); border-radius: calc(var(--s,1)*18px);
                 background:#141414; color:#e50914; font-size: calc(var(--s,1)*15px); font-weight:800;
                 letter-spacing:.06em; font-family: "Helvetica Neue", Arial, sans-serif; }
      .info ha-icon { --mdc-icon-size: calc(var(--s,1)*24px); }
      .rocker { display:flex; flex-direction:column; align-items:center; width: calc(var(--s,1)*56px);
                border-radius: calc(var(--s,1)*28px); background: var(--secondary-background-color, rgba(127,127,127,.15)); }
      .rk { width:100%; height: calc(var(--s,1)*48px); border-radius: calc(var(--s,1)*28px); background:transparent; }
      .rk ha-icon { --mdc-icon-size: calc(var(--s,1)*26px); }
      .rk-label { font-size: calc(var(--s,1)*11px); font-weight:600; letter-spacing:.08em; color: var(--secondary-text-color); padding: calc(var(--s,1)*2px) 0; }
    </style>`;
  }
}
