/**
 * Genergy Dashboard v2.33.0 — Bundled Distribution
 * 
 * Self-contained Lit Element cards for Home Assistant.
 * No build step required — loads directly as an ES module.
 * 
 * Cards included:
 *   - sigenergy-settings-card (4-tab configuration)
 * 
 * Usage in HA resources:
 *   url: /local/sigenergy-dashboard/dist/sigenergy-dashboard.js
 *   type: module
 */

// Auto-detect base URL for HACS/manual install compatibility
const _SIGENERGY_SCRIPT_URL = import.meta.url;
// JS may be served from /js/ endpoint but images live under /frontend/
const _SIGENERGY_SCRIPT_DIR = new URL('.', _SIGENERGY_SCRIPT_URL).pathname.replace('/js/', '/frontend/');

// House card auto-load is deferred until after SigConfigStore is initialised (see below)
// Smart load card auto-load
import('./sigenergy-smart-load-card.js').catch(e => console.warn('Smart load card import failed:', e));

// ═══════════════════════════════════════════════════════════
// Config Store (singleton)
// ═══════════════════════════════════════════════════════════

const STORAGE_KEY = 'sigenergy-dashboard-config';

const DEFAULT_ENTITIES = {
  solar_power: '',
  load_power: '',
  battery_power: '',
  battery_soc: '',
  grid_power: '',
  solar_energy_today: '',
  third_party_pv_energy_today: '',
  load_energy_today: '',
  battery_charge_today: '',
  battery_discharge_today: '',
  grid_import_today: '',
  grid_export_today: '',
  grid_import_high_tariff: '',
  grid_import_low_tariff: '',
  grid_export_high_tariff: '',
  grid_export_low_tariff: '',
  weather: '',
  ev_charger_power: '',
  ev_charger_state: '',
  ev_plugged: '',
  ev_soc: '',
  ev_range: '',
  ev_time_to_full: '',   // optional: EV integration's "time to full charge" sensor
  // Second EV charger (shown when features.num_ev_chargers >= 2). EV 1 keeps
  // the unprefixed keys above for backward compatibility with existing configs.
  ev2_charger_power: '',
  ev2_charger_state: '',
  ev2_plugged: '',
  ev2_soc: '',
  ev2_range: '',
  ev2_time_to_full: '',
  heat_pump_power: '',
  emhass_mode: '',
  emhass_reason: '',
  mpc_battery: '',
  mpc_grid: '',
  mpc_pv: '',
  buy_price: '',
  sell_price: '',
  mpc_soc: '',
  mpc_load: '',
  mpc_optim_status: '',
  emhass_savings_today: '',
  emhass_net_cost_today: '',
  emhass_battery_action: '',
  nordpool: '',
  price_forecast: '',
  battery_pack1_soc: '',
  battery_pack2_soc: '',
  battery_pack3_soc: '',
  battery_pack4_soc: '',
  battery_pack5_soc: '',
  battery_pack6_soc: '',
  battery_pack7_soc: '',
  battery_pack8_soc: '',
  inverter_temp: '',
  battery_temp: '',
  grid_voltage: '',
  grid_voltage_l2: '',
  grid_voltage_l3: '',
  grid_frequency: '',
  // Additional system entities
  grid_power_ct: '',
  grid_active_power: '',
  emhass_enabled: '',
  // Device/inverter entities
  battery_voltage: '',
  battery_current: '',
  pv1_power: '',
  pv2_power: '',
  pv3_power: '',
  pv4_power: '',
  pv5_power: '',
  pv6_power: '',
  inverter_rated_power: '',
  inverter_output_power: '',
  inverter_internal_temp: '',
  rated_power: '',
  // EMHASS financial entities
  emhass_net_cost_month: '',
  emhass_savings_month: '',
  emhass_projected_bill: '',
  emhass_projected_savings: '',
  emhass_last_decision: '',
  // Automation entities
  automation_mpc_optimizer: '',
  automation_battery_control: '',
  // Solar forecast entities (Solcast / forecast.solar)
  solcast_today: '',
  solcast_tomorrow: '',
  solcast_remaining: '',
  solcast_forecast_power: '',
  forecast_solar_today: '',
  // Battery capacity & SoC limits (for runtime estimate)
  battery_capacity: '',
  battery_max_soc: '',
  battery_min_soc: '',
  battery_reserved_soc: '',
  // EMHASS Deferrable Loads
  mpc_deferrable0: '',
  mpc_deferrable1: '',
  deferrable0_label: 'Heat Pump',
  deferrable1_label: 'Boiler',
  deferrable0_power: '',
  deferrable1_power: '',
  mpc_deferrable2: '',
  mpc_deferrable3: '',
  mpc_deferrable4: '',
  deferrable2_label: '',
  deferrable3_label: '',
  deferrable4_label: '',
  deferrable2_power: '',
  deferrable3_power: '',
  deferrable4_power: '',
  // MPC Cost
  mpc_cost_fun: '',
  // Actual price entities (live)
  current_import_price: '',
  current_export_price: '',
  // Additional EMHASS financial
  emhass_export_earnings_daily: '',
  emhass_import_cost_daily: '',
  emhass_grid_only_cost_daily: '',
  emhass_projected_bill_without_opt: '',
  // HAEO (Home Assistant Energy Optimizer) entities
  haeo_battery_charge: '',
  haeo_battery_discharge: '',
  haeo_battery_soc: '',
  haeo_grid_power: '',
  haeo_solar_power: '',
  haeo_load_power: '',
  haeo_optim_status: '',
  haeo_optim_cost: '',
  haeo_optim_duration: '',
  haeo_import_price: '',
  haeo_export_price: '',
  // EV / Heat Pump daily energy (for Sankey)
  ev_energy_today: '',
  ev2_energy_today: '',
  heat_pump_energy_today: '',
  // Utility meter entities (auto-created for cumulative sensors)
  ev_energy_daily_meter: '',
  ev2_energy_daily_meter: '',
  hp_energy_daily_meter: '',
  // Energy Manager (Node-RED) entities
  em_decision: '',
  em_buy_price: '',
  em_sell_price: '',
  // Daily cost/revenue (HA Energy Dashboard — works without any EMS)
  grid_import_cost_today: '',
  grid_export_revenue_today: '',
};

const DEFAULT_CONFIG = {
  entities: { ...DEFAULT_ENTITIES },
  features: {
    ev_charger: false,
    ev_vehicle: false,
    ev_vehicle_auto: false,
    ev_vehicle_power_threshold: 100,
    // Number of EV chargers to show (1 or 2). EV 1 uses the house-card garage
    // node + the unprefixed ev_* entities; EV 2 (and the per-EV stats panel)
    // appear when this is 2. See ev2_* entities.
    num_ev_chargers: 1,
    // Two-garage house scene for a 2nd EV (needs the two-EV asset pack + num_ev_chargers=2).
    two_ev_garage: false,
    // Where EV info is surfaced. Panel = the per-EV stat cards below the house; labels = the
    // EV 1/EV 2 text on the house scene. Both on by default.
    ev_show_panel: true,
    ev_show_labels: true,
    heat_pump: false,
    gateway: false,
    grid_connection: true,
    hide_cables: false,
    battery_packs: 0,
    emhass: false,
    emhass_forecasts: true,
    deferrable_loads: false,
    ems_provider: 'none',
    haeo_forecasts: true,
    forecast_table: false,
    financial_tracking: false,
    solar_forecast: false,
    weather_widget: true,
    sunrise_sunset: false,
    three_phase: false,
    dual_tariff: false,
    show_ev_in_sankey: false,
    show_ev2_in_sankey: false,
    show_hp_in_sankey: false,
    third_party_pv_separate: false,
    show_losses_in_sankey: true,
    home_includes_devices: true,
    ev_energy_is_cumulative: false,
    ev2_energy_is_cumulative: false,
    hp_energy_is_cumulative: false,
    battery_positive_charging: true,
    battery_runtime: true,
    pv_strings: 2,
    smart_loads: false,
    smart_load_columns: 4,
    smart_load_sort: 'power',
    smart_load_standby_threshold: 5,
    smart_load_hide_inactive: false,
    interactive_house: true,
    smart_load_modals: true,
    expandable_forecast: true,
  },
  smart_loads: [],
  profiles: [],
  click_zones: {},
  label_positions: {},
  heat_pump_position: null,
  battery_stack_position: null,
  ammeter_position: null,
  gateway_position: null,
  custom_lines: [],
  smart_load_sections: [],
  pricing: {
    source: 'custom',
    cheap_threshold: 0.10,
    expensive_threshold: 0.25,
    currency: '€',
    show_price_overlay: true,
    show_price_badge: true,
    show_color_coding: true,
    battery_value_mode: 'auto',
    battery_value_solar: 'export',
    battery_value_fixed: '',
    battery_value_entity: '',
    battery_value_reserve: '',
  },
  display: {
    theme: 'dark',
    power_threshold: 1000,
    decimal_places: 1,
    chart_range: 'today',
    chart_refresh_interval: '5min',
    chart_mode: 'detailed',
    chart_layout: 'classic',
    soc_ring_low: 40,
    soc_ring_high: 60,
    kiosk_mode: false,
    heat_pump_label: 'HEAT PUMP',
    ev_charger_label: '',
    ev2_charger_label: '',
    solar_label: '',
    home_label: '',
    grid_label: '',
    inverter_label: '',
    ev_range_unit: '',
    swap_battery_colors: false,
    battery_deadband_w: 0,
    hp_image_style: 'outdoor',
    sankey_color_theme: 'modern',
    modal_animation: 'scale',
    default_forecast_view: 'combined',
    show_battery_stack: false,
    show_house_card: true,
    show_sankey: true,
    show_chart: true,
    show_smart_loads: true,
    show_insights: true,
    show_battery_value: false,
  },
};

const SANKEY_THEMES = {
  modern:  { solar: '#D4C850', battery: '#4ECDC4', grid_import: '#6B8FD4', home: '#9B7AB8', grid_export: '#7B8FD4', ev: '#E8705A', ev2: '#D4605A', hp: '#E8A799', solar3p: '#A8C46A', losses: '#444444' },
  vibrant: { solar: '#c8b84a', battery: '#00d4b8', grid_import: '#6b7fd4', home: '#e8337f', grid_export: '#7c5cbf', ev: '#ff69b4', ev2: '#e05580', hp: '#e67e22', solar3p: '#8fbf4a', losses: '#444444' },
};

// ── Daily or lifetime energy counter? ─────────────────────────────────────────────
// What makes a counter "daily" is that it falls back to ~0 once a day; a lifetime counter
// never goes down. Size says little (a big battery or PV array passes 50 kWh/day), and the
// reset is not always at 00:00 (many inverters reset on their own clock, or at wake-up /
// first PV), so this looks for a sustained drop anywhere in the last 3 days of hourly
// statistics. Result: { kind: 'daily'|'lifetime'|'unknown', resets, hours, kwh, why }.
const _genergyCounterCache = {};
const _GENERGY_COUNTER_TTL = 30 * 60 * 1000;

// Pure: hourly end-of-hour values (kWh, oldest first, nulls allowed) → verdict
function _genergyCounterVerdict(vals) {
  const pts = vals.map((v, i) => ({ v, i })).filter(p => p.v != null && isFinite(p.v));
  const hours = pts.length ? pts[pts.length - 1].i - pts[0].i + 1 : 0;
  if (pts.length < 24) return { kind: 'unknown', resets: 0, hours, why: 'not enough history' };
  let resets = 0;
  for (let n = 1; n < pts.length; n++) {
    const prev = pts[n - 1].v, cur = pts[n].v;
    if (!(prev >= 0.2 && cur < prev * 0.5)) continue;
    // Sustained: still below half of the old value an hour later (a lifetime counter that
    // glitches to 0 for one update jumps straight back)
    const next = pts[n + 1] ? pts[n + 1].v : cur;
    if (next < prev * 0.5) resets++;
  }
  const rose = pts[pts.length - 1].v > pts[0].v + 0.05 || resets > 0;
  if (resets >= Math.max(1, Math.floor(hours / 24) - 1)) return { kind: 'daily', resets, hours, why: `reset ${resets}× in the last ${Math.round(hours / 24)} days` };
  if (resets === 0 && hours >= 36 && rose) return { kind: 'lifetime', resets, hours, why: `never reset in the last ${Math.round(hours / 24 * 10) / 10} days` };
  return { kind: 'unknown', resets, hours, why: resets ? 'resets less than once a day' : 'did not change' };
}

async function _genergyCounterKind(hass, eid) {
  const st = eid && hass?.states?.[eid];
  if (!st) return { kind: 'unknown', why: 'entity not found' };
  const lr = Date.parse(st.attributes?.last_reset || '');
  // state_class total with a last_reset in the past ~26 h: a periodically resetting meter
  if (isFinite(lr) && Date.now() - lr < 26 * 3600000) return { kind: 'daily', why: 'last_reset ' + st.attributes.last_reset };
  const hit = _genergyCounterCache[eid];
  if (hit && Date.now() - hit.at < _GENERGY_COUNTER_TTL) return hit.res;
  const entry = _genergyCounterCache[eid] = { at: Date.now(), res: (async () => {
    if (!['total', 'total_increasing'].includes(st.attributes?.state_class)) return { kind: 'unknown', why: 'no statistics (no state_class)' };
    try {
      const end = new Date(); end.setMinutes(0, 0, 0);
      const start = new Date(end.getTime() - 72 * 3600000);
      const stats = await hass.connection.sendMessagePromise({
        type: 'recorder/statistics_during_period', start_time: start.toISOString(), end_time: end.toISOString(),
        statistic_ids: [eid], period: 'hour', types: ['state'],
      });
      const f = _genergyKwhFactor(hass, eid);
      const byHour = {};
      for (const p of stats?.[eid] || []) if (p.state != null) byHour[Math.round((p.start - start.getTime()) / 3600000)] = p.state * f;
      const vals = Array.from({ length: 72 }, (_, i) => byHour[i] ?? null);
      return _genergyCounterVerdict(vals);
    } catch (e) {
      return { kind: 'unknown', why: 'statistics unavailable' };
    }
  })() };
  const res = await entry.res;
  entry.res = res;
  return res;
}

// Without enough history: the old size rule, but scaled to the battery for battery counters
// (a 58 kWh battery can charge more than 50 kWh in a day).
function _genergyLifetimeBySize(hass, eid, key, cfg) {
  const st = hass?.states?.[eid];
  if (!st) return false;
  const lower = eid.toLowerCase();
  if (/daily|_today|_day(_|$)|summary_day/.test(lower)) return false;
  const u = st.attributes?.unit_of_measurement || '';
  if (!['kWh', 'MWh', 'Wh'].includes(u) || !['total', 'total_increasing'].includes(st.attributes?.state_class)) return false;
  const kwh = parseFloat(st.state) * _genergyKwhFactor(hass, eid);
  let limit = 50;
  if (/battery/.test(key || '')) {
    const cap = cfg ? _genergyBatteryKwh(hass, cfg.entities || {}) : null;
    if (cap) limit = Math.max(limit, cap * 3);
  }
  return kwh > limit;
}

// One answer for the settings banner and the auto-created helpers.
// → { lifetime: bool, kwh, why, kind }
async function _genergyIsLifetimeCounter(hass, eid, key, cfg) {
  const st = hass?.states?.[eid];
  if (!st) return { lifetime: false, kind: 'unknown', why: 'entity not found' };
  const kwh = parseFloat(st.state) * _genergyKwhFactor(hass, eid);
  const v = await _genergyCounterKind(hass, eid);
  if (v.kind === 'daily') return { lifetime: false, kwh, kind: v.kind, why: v.why };
  if (v.kind === 'lifetime') return { lifetime: true, kwh, kind: v.kind, why: v.why };
  const bySize = _genergyLifetimeBySize(hass, eid, key, cfg);
  return { lifetime: bySize, kwh, kind: 'unknown', why: bySize ? (v.why === 'not enough history' || /statistics/.test(v.why || '') ? 'no history yet to check for a daily reset' : 'it does not reset every day') : v.why };
}

class SigConfigStore {
  constructor() {
    this._config = null;
    this._listeners = new Set();
    this._hass = null;
    this._haLoaded = false;
  }

  setHass(hass) {
    this._hass = hass;
    if (!this._haLoaded && hass) {
      this._haLoaded = true;
      this._loadFromHA().then(cfg => {
        if (cfg) {
          this._base = JSON.parse(JSON.stringify(cfg));
          // Only overwrite if HA config is newer than localStorage config
          const localTs = this._config?._ts || 0;
          const haTs = cfg._ts || 0;
          if (haTs >= localTs) {
            // Defensive: preserve smart_loads array if HA version is empty but local has data
            // This prevents stale HA config from wiping smart loads configured on this device
            const localLoads = this._config?.smart_loads;
            if (Array.isArray(localLoads) && localLoads.length > 0 &&
                (!cfg.smart_loads || cfg.smart_loads.length === 0)) {
              cfg.smart_loads = localLoads;
            }
            // If BOTH HA and local config have empty smart_loads but backup exists, restore from backup
            if (!cfg.smart_loads || cfg.smart_loads.length === 0) {
              try {
                const backup = localStorage.getItem('genergy_smart_loads_backup');
                if (backup) {
                  const parsed = JSON.parse(backup);
                  if (Array.isArray(parsed) && parsed.length > 0) {
                    cfg.smart_loads = parsed;
                  }
                }
              } catch(e) {}
            }
            this._config = cfg;
            // Migrate profiles from localStorage to config store if not yet migrated
            if ((!cfg.profiles || cfg.profiles.length === 0)) {
              try {
                const lsProfiles = localStorage.getItem('sigenergy_dashboard_profiles');
                if (lsProfiles) {
                  const parsed = JSON.parse(lsProfiles);
                  if (Array.isArray(parsed) && parsed.some(p => p != null)) {
                    cfg.profiles = parsed;
                    this._saveToHA(cfg);
                  }
                }
              } catch(e) {}
            }
            // Also update localStorage cache
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...cfg, _version: 1, _saved: new Date().toISOString() })); } catch(e) {}
            this._notify();
          }
        }
      });
    }
  }

  get() {
    if (!this._config) {
      this._config = this._load();
      if (!this._base) this._base = JSON.parse(JSON.stringify(this._config));
      // Recover smart_loads from backup if main config lost them
      if ((!this._config.smart_loads || this._config.smart_loads.length === 0) && this._config.features?.smart_loads) {
        try {
          const backup = localStorage.getItem('genergy_smart_loads_backup');
          if (backup) {
            const parsed = JSON.parse(backup);
            if (Array.isArray(parsed) && parsed.length > 0) {
              this._config.smart_loads = parsed;
            }
          }
        } catch(e) {}
      }
    }
    return this._config;
  }

  getEntity(key) {
    return this.get().entities?.[key] || DEFAULT_ENTITIES[key] || '';
  }

  getFeature(key) {
    return this.get().features?.[key] ?? DEFAULT_CONFIG.features[key];
  }

  getPricing(key) {
    return this.get().pricing?.[key] ?? DEFAULT_CONFIG.pricing[key];
  }

  getDisplay(key) {
    return this.get().display?.[key] ?? DEFAULT_CONFIG.display[key];
  }

  update(section, key, value) {
    const cfg = this.get();
    if (!cfg[section]) cfg[section] = {};
    cfg[section][key] = value;
    this._save(cfg);
    this._notify();
  }

  save(config) {
    this._save(config);
    this._notify();
  }

  subscribe(callback) {
    this._listeners.add(callback);
    return () => this._listeners.delete(callback);
  }

  _load() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return this._merge(DEFAULT_CONFIG, parsed);
      }
    } catch (e) { /* ignore */ }
    return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
  }

  async _loadFromHA() {
    if (!this._hass) return null;
    try {
      const config = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
      const view = config?.views?.find(v => v.path === 'overview');
      // Try cards[0] first (primary location), then search all cards for _sigenergy_config
      let stored = view?.cards?.[0]?._sigenergy_config;
      if (!stored && view?.cards) {
        for (const c of view.cards) {
          if (c?._sigenergy_config) { stored = c._sigenergy_config; break; }
        }
      }
      if (stored) {
        const merged = this._merge(DEFAULT_CONFIG, stored);
        // Recover smart_loads from backup if HA config lost them
        if ((!merged.smart_loads || merged.smart_loads.length === 0) && merged.features?.smart_loads) {
          try {
            const backup = localStorage.getItem('genergy_smart_loads_backup');
            if (backup) {
              const parsed = JSON.parse(backup);
              if (Array.isArray(parsed) && parsed.length > 0) {
                merged.smart_loads = parsed;
              }
            }
          } catch(e) {}
        }
        return merged;
      }
    } catch (e) { console.warn('SigConfig: failed to load from HA', e); }
    return null;
  }

  _save(config) {
    // Stamp config with a timestamp for conflict resolution
    config._ts = Date.now();
    this._config = config;
    // Write to localStorage (fast cache)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        ...config, _version: 1, _saved: new Date().toISOString(),
      }));
    } catch (e) { /* ignore */ }
    // Backup smart_loads independently — survives config overwrites
    if (config.smart_loads && config.smart_loads.length > 0) {
      try { localStorage.setItem('genergy_smart_loads_backup', JSON.stringify(config.smart_loads)); } catch(e) {}
    }
    // Write to HA dashboard config (permanent storage) — awaited to prevent stale reads on refresh
    // (one at a time, so a later save never works from a half-finished earlier one)
    this._saveToHAPromise = Promise.resolve(this._saveToHAPromise).then(() => this._saveToHA(config));
  }

  // Another device may have saved since this page loaded its settings. Everything that was not
  // changed here then takes the stored value, so an old open tab cannot undo settings made elsewhere.
  _keepOtherChanges(config, stored) {
    const base = this._base;
    if (!base || !stored || !((stored._ts || 0) > (base._ts || 0))) return;
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const section = (v) => v && typeof v === 'object' && !Array.isArray(v);
    for (const key of Object.keys(stored)) {
      if (key[0] === '_') continue;
      if (section(stored[key]) && section(config[key])) {
        const from = base[key] || {};
        for (const k of Object.keys(stored[key])) {
          if (same(config[key][k], from[k])) config[key][k] = stored[key][k];
        }
      } else if (same(config[key], base[key])) {
        config[key] = stored[key];
      }
    }
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...config, _version: 1, _saved: new Date().toISOString() })); } catch (e) { /* ignore */ }
  }

  async _saveToHA(config, retries = 2) {
    if (!this._hass) return;
    try {
      const dashConfig = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
      const view = dashConfig?.views?.find(v => v.path === 'overview');
      if (view?.cards?.[0]) {
        this._keepOtherChanges(config, view.cards[0]._sigenergy_config);
        view.cards[0]._sigenergy_config = config;
        const written = JSON.parse(JSON.stringify(config));
        await this._hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config: dashConfig });
        this._base = written;
      } else {
        console.warn('SigConfig: dashboard-sigenergy overview view or layout card not found — config only saved to browser localStorage');
      }
    } catch (e) {
      if (retries > 0) {
        await new Promise(r => setTimeout(r, 1500));
        return this._saveToHA(config, retries - 1);
      }
      console.warn('SigConfig: failed to save to HA after retries — config only in localStorage', e);
    }
  }

  _merge(defaults, overrides) {
    const result = {};
    for (const key of Object.keys(defaults)) {
      if (typeof defaults[key] === 'object' && defaults[key] !== null && !Array.isArray(defaults[key])) {
        result[key] = { ...defaults[key], ...(overrides[key] || {}) };
      } else {
        result[key] = overrides[key] !== undefined ? overrides[key] : defaults[key];
      }
    }
    // Preserve metadata keys (_ts, _version, _saved) from overrides
    if (overrides._ts !== undefined) result._ts = overrides._ts;
    if (overrides._version !== undefined) result._version = overrides._version;
    if (overrides._saved !== undefined) result._saved = overrides._saved;
    // Backward compat: migrate old boolean emhass flag to ems_provider
    if (result.features && (overrides.features || {}).ems_provider === undefined) {
      result.features.ems_provider = result.features.emhass === true ? 'emhass' : 'none';
    }
    return result;
  }

  _notify() {
    for (const cb of this._listeners) {
      try { cb(this._config); } catch (e) { /* ignore */ }
    }
  }
}

window.SigenergyConfig = new SigConfigStore();

// ── Settings view quick-reference tiles (built from the Settings-card entity mapping) ──
function _genergyQuickRefTiles(cfg, hass) {
  const e = cfg.entities || {};
  const cur = cfg.pricing?.currency || '€';
  const has = (k) => !!e[k];
  const st = (k) => "states('" + e[k] + "')";
  const tileStyle = (primary, secondary) => ({ style: {
    'ha-tile-info$': '.primary { ' + primary + ' } .secondary { ' + secondary + ' }',
    '.': 'ha-card { background-color: #22273a !important; border: 1px solid #2d3451 !important; border-radius: 16px !important; }',
  } });
  const bigWhite = 'font-size: 20px !important; font-weight: bold !important; color: white !important;';
  const bigGreen = 'font-size: 20px !important; font-weight: bold !important; color: #00c875 !important;';
  const small = 'color: #8892a4 !important; font-size: 10px !important;';
  const money = (k, label, icon, iconColor, primaryCss) => ({
    type: 'custom:mushroom-template-card',
    primary: '{{ ' + st(k) + ' | float(0) | round(2) }}' + cur,
    secondary: label, icon, icon_color: iconColor, multiline_secondary: true,
    card_mod: tileStyle(primaryCss, small),
  });
  const grid = (columns, cards) => cards.length ? [{ type: 'grid', columns: Math.min(columns, cards.length), square: false, cards }] : [];
  const tiles = [];

  if (has('emhass_mode')) {
    const mode = "{% set mode = " + st('emhass_mode') + " %}";
    tiles.push({
      type: 'custom:mushroom-template-card',
      primary: '{{ ' + st('emhass_mode') + ' }}',
      secondary: has('emhass_reason') ? '{{ ' + st('emhass_reason') + ' }}' : '',
      icon: mode + "{% if 'CHARGE' in mode %}mdi:battery-charging{% elif 'DISCHARGE' in mode %}mdi:battery-arrow-down{% else %}mdi:battery-clock{% endif %}",
      icon_color: mode + "{% if 'CHARGE' in mode %}green{% elif 'DISCHARGE' in mode %}orange{% else %}blue{% endif %}",
      card_mod: tileStyle('font-size: 22px !important; font-weight: bold !important; color: #00d4b8 !important;', 'font-size: 12px !important; color: #8892a4 !important;'),
    });
  }

  const priceRow = [];
  if (has('buy_price')) priceRow.push({ type: 'custom:mushroom-template-card', primary: '{{ ' + st('buy_price') + ' | float(0) | round(4) }}',
    secondary: 'Buy Price (' + cur + '/kWh)', icon: 'mdi:cash-plus', icon_color: 'red', card_mod: tileStyle(bigWhite, small) });
  if (has('sell_price')) priceRow.push({ type: 'custom:mushroom-template-card', primary: '{{ ' + st('sell_price') + ' | float(0) | round(4) }}',
    secondary: 'Sell Price (' + cur + '/kWh)', icon: 'mdi:cash-minus', icon_color: 'green', card_mod: tileStyle(bigWhite, small) });
  if (has('emhass_savings_today')) priceRow.push(money('emhass_savings_today', 'Savings Today', 'mdi:piggy-bank', 'amber', bigGreen));
  tiles.push(...grid(3, priceRow));

  const monthRow = [];
  if (has('emhass_net_cost_month')) monthRow.push(money('emhass_net_cost_month', 'Net Cost This Month', 'mdi:cash',
    '{% if ' + st('emhass_net_cost_month') + ' | float(0) < 0 %}green{% else %}red{% endif %}', bigWhite));
  if (has('emhass_savings_month')) monthRow.push(money('emhass_savings_month', 'Savings This Month', 'mdi:cash-check', 'green', bigGreen));
  if (has('emhass_projected_bill')) monthRow.push(money('emhass_projected_bill', 'Projected Monthly Bill', 'mdi:receipt-text', 'blue', bigWhite));
  if (has('emhass_projected_savings')) monthRow.push(money('emhass_projected_savings', 'Projected Monthly Savings', 'mdi:hand-coin', 'teal', bigGreen));
  tiles.push(...grid(2, monthRow));

  const textTile = (k, label, icon, iconColor, size) => has(k) && tiles.push({
    type: 'custom:mushroom-template-card', primary: '{{ ' + st(k) + ' }}', secondary: label, icon, icon_color: iconColor,
    card_mod: tileStyle('font-size: ' + size + 'px !important; color: white !important;', 'font-size: 11px !important; color: #8892a4 !important;'),
  });
  textTile('emhass_battery_action', 'Battery Action Summary', 'mdi:robot', 'teal', 14);
  textTile('emhass_last_decision', 'Last MPC Decision', 'mdi:brain', 'purple', 12);

  if (has('mpc_optim_status')) {
    const lastRunEid = e.mpc_battery || e.mpc_optim_status;
    tiles.push({
      type: 'custom:mushroom-template-card',
      primary: '{{ ' + st('mpc_optim_status') + ' }}',
      secondary: "MPC Optimizer Status | Last run: {{ as_timestamp(states['" + lastRunEid + "'].last_updated, 0) | timestamp_custom('%H:%M') if states['" + lastRunEid + "'] is defined else '—' }}",
      icon: 'mdi:chart-bell-curve-cumulative',
      icon_color: "{% if " + st('mpc_optim_status') + " == 'Optimal' %}green{% else %}red{% endif %}",
      multiline_secondary: true,
      card_mod: tileStyle('font-size: 20px !important; font-weight: bold !important; color: #00d4b8 !important;', 'font-size: 11px !important; color: #8892a4 !important;'),
    });
  }

  const autoRow = [];
  const autoCard = (k, name, icon) => has(k) && autoRow.push({ type: 'custom:mushroom-entity-card', entity: e[k], name, icon,
    tap_action: { action: 'toggle' }, multiline_secondary: true,
    card_mod: { style: { '.': 'ha-card { background-color: #22273a !important; border: 1px solid #2d3451 !important; border-radius: 16px !important; }' } } });
  autoCard('automation_mpc_optimizer', 'MPC Optimizer', 'mdi:robot');
  autoCard('automation_battery_control', 'Battery Control', 'mdi:battery-sync');
  tiles.push(...grid(2, autoRow));

  if (has('inverter_rated_power') || has('inverter_temp')) {
    // Title: user label → inverter device's manufacturer + model from the registry → generic
    let title = cfg.display?.inverter_label || '';
    if (!title && hass) {
      const devId = hass.entities?.[e.inverter_rated_power || e.inverter_temp]?.device_id;
      const dev = devId && hass.devices?.[devId];
      if (dev) title = [dev.manufacturer, dev.model].filter(Boolean).join(' ');
    }
    const parts = [];
    if (has('inverter_rated_power')) parts.push("Rated: {{ " + st('inverter_rated_power') + " | float(0) | round(0) | int }} {{ state_attr('" + e.inverter_rated_power + "', 'unit_of_measurement') or 'W' }}");
    if (has('inverter_temp')) parts.push("Temp: {{ " + st('inverter_temp') + " | float(0) | round(1) }} {{ state_attr('" + e.inverter_temp + "', 'unit_of_measurement') or '°C' }}");
    tiles.push({
      type: 'custom:mushroom-template-card', primary: title || 'Inverter', secondary: parts.join(' | '),
      icon: 'mdi:solar-power-variant', icon_color: 'amber', multiline_secondary: true,
      card_mod: tileStyle('font-size: 16px !important; font-weight: bold !important; color: white !important;', 'font-size: 11px !important; color: #8892a4 !important;'),
    });
  }
  return tiles;
}


// Shared theme resolver — used by all Genergy components
window._sigenergyResolveTheme = function(hass) {
  var cfg = window.SigenergyConfig ? window.SigenergyConfig.get() : {};
  var theme = (cfg.display && cfg.display.theme) || 'dark';
  if (theme !== 'auto') return theme;
  // Auto-detect from HA
  if (hass && hass.themes && hass.themes.darkMode !== undefined) return hass.themes.darkMode ? 'dark' : 'light';
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  var bg = getComputedStyle(document.documentElement).getPropertyValue('--primary-background-color').trim();
  if (bg) { var m = bg.match(/(\d+)/g); if (m && m.length >= 3) { var lum = 0.299 * parseInt(m[0]) + 0.587 * parseInt(m[1]) + 0.114 * parseInt(m[2]); return lum < 128 ? 'dark' : 'light'; } }
  return 'dark';
};

// Auto-load house card from same directory (after ConfigStore is available)

// ── Kiosk mode ───────────────────────────────────────────
// Hides HA sidebar + header for fullscreen wall-tablet experience
window._sigenergyKioskStyleId = 'sigenergy-kiosk-css';
window._sigenergyApplyKiosk = function(enable) {
  // Inject/remove a <style> in each shadow root level
  const _inject = (root, id, css, on) => {
    if (!root) return;
    let tag = root.getElementById ? root.getElementById(id) : root.querySelector('#' + id);
    if (on && !tag) {
      tag = document.createElement('style');
      tag.id = id;
      tag.textContent = css;
      root.appendChild(tag);
    } else if (!on && tag) {
      tag.remove();
    }
  };

  try {
    // Level 1: home-assistant shadow root → hide sidebar + make main full-width
    const ha = document.querySelector('home-assistant');
    if (!ha || !ha.shadowRoot) return;
    const haMain = ha.shadowRoot.querySelector('home-assistant-main');
    if (!haMain || !haMain.shadowRoot) return;

    _inject(haMain.shadowRoot, window._sigenergyKioskStyleId + '-main',
      'ha-sidebar { display: none !important; } ' +
      'ha-drawer { --mdc-drawer-width: 0px !important; } ' +
      ':host { --mdc-top-app-bar-width: 100% !important; }',
      enable);

    // Level 2: panel-lovelace → hui-root → hide toolbar header + big-screen scaling
    const panel = haMain.shadowRoot.querySelector('ha-panel-lovelace');
    if (panel && panel.shadowRoot) {
      const huiRoot = panel.shadowRoot.querySelector('hui-root');
      if (huiRoot && huiRoot.shadowRoot) {
        _inject(huiRoot.shadowRoot, window._sigenergyKioskStyleId + '-header',
          '.header { display: none !important; }',
          enable);

        // Big-screen scaling CSS — injected into hui-root shadow
        const bigScreenCSS = `
          /* 1080p kiosk: add padding and increase card gap */
          @media (min-width: 1200px) {
            #view { padding: 12px 16px !important; }
          }
          /* 1440p+ kiosk: larger spacing */
          @media (min-width: 1800px) {
            #view { padding: 16px 24px !important; }
            #view hui-view { --grid-card-gap: 8px !important; }
          }
          /* 4K kiosk: even more spacing */
          @media (min-width: 2400px) {
            #view { padding: 24px 32px !important; }
          }
        `;
        _inject(huiRoot.shadowRoot, window._sigenergyKioskStyleId + '-bigscreen',
          bigScreenCSS, enable);

        // Level 3: hui-view — inject card-level scaling
        const huiView = huiRoot.shadowRoot.querySelector('#view hui-view');
        if (huiView && huiView.shadowRoot) {
          const viewCSS = `
            @media (min-width: 1200px) {
              :host { --card-primary-font-size: 22px !important; --card-secondary-font-size: 13px !important; }
            }
            @media (min-width: 1800px) {
              :host { --card-primary-font-size: 26px !important; --card-secondary-font-size: 15px !important; }
            }
          `;
          _inject(huiView.shadowRoot, window._sigenergyKioskStyleId + '-viewscale',
            viewCSS, enable);
        }
      }
    }
  } catch (e) {
    console.warn('[Genergy] Kiosk mode error:', e);
  }

  // Add/remove floating exit button
  const _exitId = 'sigenergy-kiosk-exit';
  let _exitBtn = document.getElementById(_exitId);
  if (enable && !_exitBtn) {
    _exitBtn = document.createElement('div');
    _exitBtn.id = _exitId;
    _exitBtn.innerHTML = '✕';
    _exitBtn.style.cssText = 'position:fixed;top:12px;right:12px;z-index:99999;width:36px;height:36px;background:rgba(42,48,72,0.85);border:1px solid rgba(255,255,255,0.15);border-radius:50%;color:rgba(255,255,255,0.5);font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);transition:all 0.2s;';
    _exitBtn.addEventListener('mouseenter', () => { _exitBtn.style.background = 'rgba(231,76,60,0.9)'; _exitBtn.style.color = '#fff'; });
    _exitBtn.addEventListener('mouseleave', () => { _exitBtn.style.background = 'rgba(42,48,72,0.85)'; _exitBtn.style.color = 'rgba(255,255,255,0.5)'; });
    _exitBtn.addEventListener('click', () => {
      const _cfg = window.SigenergyConfig ? window.SigenergyConfig.get() : {};
      if (_cfg.display) _cfg.display.kiosk_mode = false;
      if (window.SigenergyConfig) window.SigenergyConfig.save(_cfg);
      window._sigenergyApplyKiosk(false);
      location.reload();
    });
    document.body.appendChild(_exitBtn);
  } else if (!enable && _exitBtn) {
    _exitBtn.remove();
  }
};

// Apply kiosk on load if previously enabled
try {
  const _kioskCfg = window.SigenergyConfig ? window.SigenergyConfig.get() : {};
  if (_kioskCfg.display && _kioskCfg.display.kiosk_mode) {
    // Delay to let HA finish rendering its shadow DOM hierarchy
    setTimeout(() => window._sigenergyApplyKiosk(true), 2000);
    setTimeout(() => window._sigenergyApplyKiosk(true), 5000);
  }
} catch (e) { /* ignore */ }

// Auto-load house card from same directory (after ConfigStore is available)
if (!customElements.get('sigenergy-house-card')) {
  const _hcUrl = new URL('sigenergy-house-card.js', _SIGENERGY_SCRIPT_URL);
  // Forward cache-buster from parent module URL (set by __init__.py)
  const _parentV = new URL(_SIGENERGY_SCRIPT_URL).searchParams.get('v');
  if (_parentV) _hcUrl.searchParams.set('v', _parentV);
  import(_hcUrl.href).catch(() => {});
}

// ═══════════════════════════════════════════════════════════
// GenergyModal — reusable modal system for all Genergy cards
// Supports sizes, tabs, dark theme, mobile auto-fullscreen
// ═══════════════════════════════════════════════════════════

class GenergyModal {
  /**
   * @param {Object} opts
   * @param {string}   opts.title    - Modal title text
   * @param {string}   [opts.size]   - 'small' | 'medium' | 'large' | 'fullscreen' (default: 'medium')
   * @param {string}   [opts.icon]   - MDI icon string, e.g. 'mdi:chart-line'
   * @param {Array}    [opts.tabs]   - Array of { label, icon? } for tab bar
   * @param {Function} [opts.onClose] - Callback when modal is closed
   */
  constructor({ title, size, icon, tabs, onClose } = {}) {
    this.title = title || 'Modal';
    this.size = size || 'medium';
    this.icon = icon || '';
    this.tabs = tabs || [];
    this.onClose = onClose || null;
    this._activeTab = 0;
    this._overlayEl = null;
    this._bodyEl = null;
    this._contentRenderer = null;
    this._boundKeyHandler = this._onKeyDown.bind(this);
    this._open = false;
  }

  /** Size map: CSS max-width values */
  static get SIZES() {
    return {
      small:      { maxWidth: '400px',  maxHeight: '80vh' },
      medium:     { maxWidth: '600px',  maxHeight: '85vh' },
      large:      { maxWidth: '900px',  maxHeight: '90vh' },
      fullscreen: { maxWidth: '95vw',   maxHeight: '90vh' },
    };
  }

  /**
   * Open the modal and render content.
   * @param {Function} contentRenderer - Called with (bodyEl, activeTabIndex).
   *   The function should populate bodyEl with DOM content.
   */
  open(contentRenderer) {
    if (this._open) return;
    this._contentRenderer = contentRenderer;
    this._open = true;

    const sizeConfig = GenergyModal.SIZES[this.size] || GenergyModal.SIZES.medium;
    const isMobile = window.innerWidth < 768;

    // Build overlay
    const overlay = document.createElement('div');
    overlay.className = 'genergy-modal-overlay';
    Object.assign(overlay.style, {
      position: 'fixed',
      top: '0', left: '0', right: '0', bottom: '0',
      zIndex: '9999',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'rgba(0,0,0,0.7)',
      backdropFilter: 'blur(4px)',
      WebkitBackdropFilter: 'blur(4px)',
      opacity: '0',
      transition: 'opacity 200ms ease',
    });

    // Build modal container
    const modal = document.createElement('div');
    modal.className = 'genergy-modal-container';
    Object.assign(modal.style, {
      background: 'var(--ha-card-background, #22273a)',
      border: '1px solid rgba(0,212,184,0.3)',
      borderRadius: isMobile ? '0' : '16px',
      width: isMobile ? '100vw' : '90vw',
      maxWidth: isMobile ? '100vw' : sizeConfig.maxWidth,
      height: isMobile ? '100vh' : 'auto',
      maxHeight: isMobile ? '100vh' : sizeConfig.maxHeight,
      display: 'flex',
      flexDirection: 'column',
      boxShadow: '0 16px 48px rgba(0,0,0,0.5)',
      overflow: 'hidden',
      transform: 'scale(0.95)',
      transition: 'transform 200ms ease',
    });

    // -- Header --
    const header = document.createElement('div');
    header.className = 'genergy-modal-header';
    Object.assign(header.style, {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '16px 20px',
      borderBottom: '1px solid rgba(0,212,184,0.15)',
      flexShrink: '0',
    });

    if (this.icon) {
      const iconEl = document.createElement('ha-icon');
      iconEl.setAttribute('icon', this.icon);
      Object.assign(iconEl.style, { color: 'rgb(0,212,184)', '--mdc-icon-size': '24px', flexShrink: '0' });
      header.appendChild(iconEl);
    }

    const titleEl = document.createElement('span');
    titleEl.className = 'genergy-modal-title';
    titleEl.textContent = this.title;
    Object.assign(titleEl.style, {
      flex: '1',
      fontSize: '18px',
      fontWeight: '600',
      color: 'var(--primary-text-color, #e0e4ec)',
    });
    header.appendChild(titleEl);

    const closeBtn = document.createElement('button');
    closeBtn.className = 'genergy-modal-close';
    closeBtn.setAttribute('aria-label', 'Close');
    closeBtn.textContent = '✕';
    Object.assign(closeBtn.style, {
      background: 'none',
      border: '1px solid rgba(0,212,184,0.2)',
      borderRadius: '8px',
      color: 'var(--primary-text-color, #e0e4ec)',
      cursor: 'pointer',
      width: '36px',
      height: '36px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '18px',
      transition: 'background 0.15s',
      flexShrink: '0',
    });
    closeBtn.addEventListener('mouseenter', () => { closeBtn.style.background = 'rgba(255,255,255,0.1)'; });
    closeBtn.addEventListener('mouseleave', () => { closeBtn.style.background = 'none'; });
    closeBtn.addEventListener('click', () => this.close());
    header.appendChild(closeBtn);

    modal.appendChild(header);

    // -- Tab bar (optional) --
    if (this.tabs.length > 0) {
      const tabBar = document.createElement('div');
      tabBar.className = 'genergy-modal-tabs';
      Object.assign(tabBar.style, {
        display: 'flex',
        gap: '0',
        borderBottom: '1px solid rgba(0,212,184,0.15)',
        flexShrink: '0',
        overflowX: 'auto',
      });

      this.tabs.forEach((tab, idx) => {
        const tabBtn = document.createElement('button');
        tabBtn.className = 'genergy-modal-tab';
        tabBtn.dataset.tabIndex = idx;
        Object.assign(tabBtn.style, {
          background: 'none',
          border: 'none',
          borderBottom: idx === this._activeTab ? '2px solid rgb(0,212,184)' : '2px solid transparent',
          color: idx === this._activeTab ? 'rgb(0,212,184)' : 'var(--secondary-text-color, #9ea4b4)',
          padding: '10px 18px',
          fontSize: '13px',
          fontWeight: idx === this._activeTab ? '600' : '400',
          cursor: 'pointer',
          transition: 'color 0.15s, border-color 0.15s',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          whiteSpace: 'nowrap',
          flexShrink: '0',
        });
        if (tab.icon) {
          const tabIcon = document.createElement('ha-icon');
          tabIcon.setAttribute('icon', tab.icon);
          tabIcon.style.cssText = '--mdc-icon-size:16px;';
          tabBtn.appendChild(tabIcon);
        }
        const tabLabel = document.createElement('span');
        tabLabel.textContent = tab.label || ('Tab ' + (idx + 1));
        tabBtn.appendChild(tabLabel);

        tabBtn.addEventListener('click', () => this.setTab(idx));
        tabBar.appendChild(tabBtn);
      });
      modal.appendChild(tabBar);
      this._tabBarEl = tabBar;
    }

    // -- Body --
    const body = document.createElement('div');
    body.className = 'genergy-modal-body';
    Object.assign(body.style, {
      flex: '1',
      overflowY: 'auto',
      padding: '0',
      WebkitOverflowScrolling: 'touch',
    });
    modal.appendChild(body);
    this._bodyEl = body;

    // Prevent modal clicks from closing overlay
    modal.addEventListener('click', (e) => e.stopPropagation());

    overlay.appendChild(modal);

    // Click-outside to close
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) this.close();
    });

    document.body.appendChild(overlay);
    this._overlayEl = overlay;
    this._modalEl = modal;

    // Trigger entrance animation on next frame
    requestAnimationFrame(() => {
      overlay.style.opacity = '1';
      modal.style.transform = 'scale(1)';
    });

    // Keyboard handler
    document.addEventListener('keydown', this._boundKeyHandler);

    // Render content
    if (this._contentRenderer) {
      this._contentRenderer(this._bodyEl, this._activeTab);
    }
  }

  /**
   * Close the modal with fade-out animation.
   */
  close() {
    if (!this._open || !this._overlayEl) return;
    this._open = false;
    document.removeEventListener('keydown', this._boundKeyHandler);

    // Animate out
    this._overlayEl.style.opacity = '0';
    if (this._modalEl) this._modalEl.style.transform = 'scale(0.95)';

    setTimeout(() => {
      if (this._overlayEl && this._overlayEl.parentNode) {
        this._overlayEl.parentNode.removeChild(this._overlayEl);
      }
      this._overlayEl = null;
      this._modalEl = null;
      this._bodyEl = null;
      this._tabBarEl = null;
      if (this.onClose) this.onClose();
    }, 200);
  }

  /**
   * Switch to a different tab and re-render the body.
   * @param {number} index - Tab index to activate
   */
  setTab(index) {
    if (index < 0 || index >= this.tabs.length) return;
    this._activeTab = index;

    // Update tab bar visual state
    if (this._tabBarEl) {
      const btns = this._tabBarEl.querySelectorAll('.genergy-modal-tab');
      btns.forEach((btn, i) => {
        const isActive = i === index;
        btn.style.borderBottom = isActive ? '2px solid rgb(0,212,184)' : '2px solid transparent';
        btn.style.color = isActive ? 'rgb(0,212,184)' : 'var(--secondary-text-color, #9ea4b4)';
        btn.style.fontWeight = isActive ? '600' : '400';
      });
    }

    // Re-render body
    if (this._bodyEl && this._contentRenderer) {
      this._bodyEl.innerHTML = '';
      this._contentRenderer(this._bodyEl, this._activeTab);
    }
  }

  /** @returns {number} Currently active tab index */
  get activeTab() { return this._activeTab; }

  /** @returns {boolean} Whether the modal is currently open */
  get isOpen() { return this._open; }

  _onKeyDown(e) {
    if (e.key === 'Escape' && this._open) {
      e.preventDefault();
      this.close();
    }
  }
}

// Export GenergyModal globally for cross-card access
window.GenergyModal = GenergyModal;

const _GENERGY_MODAL_TYPES = {
  solar: { title: 'Solar', icon: 'mdi:solar-panel', color: '#F0D850' },
  home: { title: 'Home Consumption', icon: 'mdi:home-lightning-bolt', color: '#3498db' },
  battery: { title: 'Battery', icon: 'mdi:battery-charging-60', color: '#2ecc71' },
  grid: { title: 'Grid', icon: 'mdi:transmission-tower', color: '#e74c3c' },
  ev: { title: 'EV / Charger', icon: 'mdi:car-electric', color: '#ff69b4' },
  ev2: { title: 'EV 2 / Charger', icon: 'mdi:car-electric', color: '#ff69b4' },
  heatpump: { title: 'Heat Pump', icon: 'mdi:heat-pump', color: '#e67e22' },
  forecast: { title: 'Energy Forecast', icon: 'mdi:chart-timeline-variant', color: '#00d4b8' },
  smart_load: { title: 'Smart Load', icon: 'mdi:lightning-bolt', color: '#00d4b8' },
};

function _genergyEsc(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function _genergyState(hass, entityId) {
  if (!hass || !entityId) return null;
  return hass.states?.[entityId] || null;
}

function _genergyNum(hass, entityId) {
  const st = _genergyState(hass, entityId);
  if (!st) return null;
  const n = parseFloat(st.state);
  return Number.isFinite(n) ? n : null;
}

function _genergyEntity(cfg, keys) {
  const entities = cfg?.entities || {};
  for (const key of keys) {
    if (entities[key]) return entities[key];
  }
  return '';
}

function _genergyFormat(value, unit = '') {
  if (value == null || value === '' || Number.isNaN(value)) return '—';
  const n = Number(value);
  if (!Number.isFinite(n)) return _genergyEsc(value);
  if (unit === 'W') return Math.abs(n) >= 1000 ? `${(n / 1000).toFixed(1)} kW` : `${Math.round(n)} W`;
  if (unit === 'kWh') return `${n.toFixed(n >= 10 ? 1 : 2)} kWh`;
  if (unit === 'MWh' && Math.abs(n) < 1) return _genergyFormat(n * 1000, 'kWh');
  if (unit === 'Wh') return _genergyFormat(n / 1000, 'kWh');
  if (unit === '%') return `${Math.round(n)}%`;
  // '€' / '€/kWh' are placeholder fallback units: show the currency from Pricing settings
  const cur = (window.SigenergyConfig && window.SigenergyConfig.get().pricing?.currency) || '€';
  if (unit === '€') return `${cur}${n.toFixed(2)}`;
  if (unit === '€/kWh') return `${cur}${n.toFixed(3)}/kWh`;
  return `${n.toFixed(Math.abs(n) >= 10 ? 1 : 2)}${unit ? ' ' + unit : ''}`;
}

function _genergyStateDisplay(hass, entityId, fallbackUnit = '') {
  const st = _genergyState(hass, entityId);
  if (!st) return '—';
  const unit = st.attributes?.unit_of_measurement || fallbackUnit;
  const n = parseFloat(st.state);
  if (Number.isFinite(n)) return _genergyFormat(n, unit);
  return _genergyEsc(st.state);
}

function _genergyMetric(label, value, color = '#00d4b8') {
  return `<div style="padding:14px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;min-width:0;">
    <div style="font-size:11px;color:#8892a4;text-transform:uppercase;letter-spacing:.04em;margin-bottom:6px;">${_genergyEsc(label)}</div>
    <div style="font-size:22px;font-weight:700;color:${color};overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${value}</div>
  </div>`;
}

function _genergyEntityRows(hass, rows) {
  const html = rows.filter(r => r?.entityId).map(r => {
    const st = _genergyState(hass, r.entityId);
    const stateText = st ? _genergyStateDisplay(hass, r.entityId, r.unit) : 'not configured';
    return `<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.06);">
      <div style="min-width:0;">
        <div style="font-size:13px;color:var(--primary-text-color,#e0e4ec);">${_genergyEsc(r.label)}</div>
        <div style="font-size:10px;color:#667085;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${_genergyEsc(r.entityId)}</div>
      </div>
      <div style="font-size:13px;font-weight:600;color:${st ? 'var(--primary-text-color,#e0e4ec)' : '#667085'};white-space:nowrap;">${stateText}</div>
    </div>`;
  }).join('');
  return html || '<div style="padding:12px;color:#8892a4;text-align:center;">No matching entities are configured yet.</div>';
}

function _genergySection(title, body) {
  return `<section style="margin-top:16px;">
    <div style="font-size:12px;font-weight:700;color:#8892a4;text-transform:uppercase;letter-spacing:.05em;margin-bottom:8px;">${_genergyEsc(title)}</div>
    <div style="background:rgba(45,52,81,0.45);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:12px;">${body}</div>
  </section>`;
}

function _genergyPrimaryLabel(type) {
  return ({
    solar: 'Live production',
    home: 'Live consumption',
    battery: 'Battery power / SoC',
    grid: 'Live grid flow',
    ev: 'Charging status',
    ev2: 'Charging status',
    heatpump: 'Live heat-pump load',
    forecast: 'Forecast snapshot',
  })[type] || 'Live value';
}

function _genergyStatusLabel(type) {
  return ({
    solar: 'Solar state',
    home: 'Load state',
    battery: 'Charge state',
    grid: 'Grid direction',
    ev: 'Connection state',
    ev2: 'Connection state',
    heatpump: 'Operating state',
  })[type] || 'Status';
}

function _genergyElementRows(type, cfg, hass) {
  const e = cfg?.entities || {};
  if (type === 'solar') {
    return [
      { label: 'Solar power', entityId: e.solar_power, unit: 'W' },
      { label: 'Solar yield today', entityId: e.solar_energy_today, unit: 'kWh' },
      { label: 'Forecast remaining', entityId: e.solcast_remaining, unit: 'kWh' },
      { label: 'Forecast today', entityId: e.solcast_today || e.forecast_solar_today, unit: 'kWh' },
      { label: 'Forecast tomorrow', entityId: e.solcast_tomorrow, unit: 'kWh' },
      { label: 'PV string 1', entityId: e.pv1_power, unit: 'W' },
      { label: 'PV string 2', entityId: e.pv2_power, unit: 'W' },
      { label: 'PV string 3', entityId: e.pv3_power, unit: 'W' },
      { label: 'PV string 4', entityId: e.pv4_power, unit: 'W' },
    ];
  }
  if (type === 'battery') {
    return [
      { label: 'State of charge', entityId: e.battery_soc || e.mpc_soc, unit: '%' },
      { label: 'Charge/discharge power', entityId: e.battery_power || e.mpc_battery, unit: 'W' },
      { label: 'Charge today', entityId: e.battery_charge_today, unit: 'kWh' },
      { label: 'Discharge today', entityId: e.battery_discharge_today, unit: 'kWh' },
      { label: 'Voltage', entityId: e.battery_voltage, unit: 'V' },
      { label: 'Current', entityId: e.battery_current, unit: 'A' },
      { label: 'Temperature', entityId: e.battery_temp, unit: '°C' },
      { label: 'Pack 1 SoC', entityId: e.battery_pack1_soc, unit: '%' },
      { label: 'Pack 2 SoC', entityId: e.battery_pack2_soc, unit: '%' },
      { label: 'Pack 3 SoC', entityId: e.battery_pack3_soc, unit: '%' },
      { label: 'Pack 4 SoC', entityId: e.battery_pack4_soc, unit: '%' },
    ];
  }
  if (type === 'grid') {
    return [
      { label: 'Grid power', entityId: e.grid_active || e.grid_power || e.grid_active_power || e.haeo_grid_power, unit: 'W' },
      { label: 'Import today', entityId: e.grid_import_today, unit: 'kWh' },
      { label: 'Export today', entityId: e.grid_export_today, unit: 'kWh' },
      { label: 'Import price', entityId: _genergyLivePrice(hass, e, 'import'), unit: '€/kWh' },
      { label: 'Export price', entityId: _genergyLivePrice(hass, e, 'export'), unit: '€/kWh' },
      { label: 'Import cost today', entityId: e.emhass_import_cost_daily || e.emhass_net_cost_today, unit: '€' },
      { label: 'Export earnings today', entityId: e.emhass_export_earnings_daily, unit: '€' },
      { label: 'Voltage L1', entityId: e.grid_voltage, unit: 'V' },
      { label: 'Voltage L2', entityId: e.grid_voltage_l2, unit: 'V' },
      { label: 'Voltage L3', entityId: e.grid_voltage_l3, unit: 'V' },
      { label: 'Frequency', entityId: e.grid_frequency, unit: 'Hz' },
    ];
  }
  if (type === 'home') {
    return [
      { label: 'Home load', entityId: e.load_power || e.mpc_load || e.haeo_load_power, unit: 'W' },
      { label: 'Consumption today', entityId: e.load_energy_today, unit: 'kWh' },
      { label: 'Solar production', entityId: e.solar_power || e.haeo_solar_power, unit: 'W' },
      { label: 'Battery power', entityId: e.battery_power || e.haeo_battery_discharge || e.haeo_battery_charge, unit: 'W' },
      { label: 'Grid power', entityId: e.grid_active || e.grid_power || e.haeo_grid_power, unit: 'W' },
    ];
  }
  if (type === 'ev') {
    return [
      { label: 'Charging power', entityId: e.ev_charger_power, unit: 'W' },
      { label: 'Charger state', entityId: e.ev_charger_state },
      { label: 'Vehicle SoC', entityId: e.ev_soc, unit: '%' },
      { label: 'Time to full', entityId: e.ev_time_to_full },
      { label: 'Vehicle range', entityId: e.ev_range, unit: 'km' },
      { label: 'EV energy today', entityId: e.ev_energy_daily_meter, unit: 'kWh' },
    ];
  }
  if (type === 'ev2') {
    return [
      { label: 'Charging power', entityId: e.ev2_charger_power, unit: 'W' },
      { label: 'Charger state', entityId: e.ev2_charger_state },
      { label: 'Vehicle SoC', entityId: e.ev2_soc, unit: '%' },
      { label: 'Time to full', entityId: e.ev2_time_to_full },
      { label: 'Vehicle range', entityId: e.ev2_range, unit: 'km' },
      { label: 'EV energy today', entityId: e.ev2_energy_daily_meter, unit: 'kWh' },
    ];
  }
  if (type === 'heatpump') {
    return [
      { label: 'Heat pump power', entityId: e.heat_pump_power || e.deferrable0_power, unit: 'W' },
      { label: 'Heat pump energy today', entityId: e.hp_energy_daily_meter, unit: 'kWh' },
      { label: e.deferrable0_label || 'Deferrable load 0', entityId: e.mpc_deferrable0 },
      { label: e.deferrable1_label || 'Deferrable load 1', entityId: e.mpc_deferrable1 },
    ];
  }
  return [];
}

// Renders the "where it went / came from" flow-breakdown section for a Sankey
// stream modal. detail.breakdown is set by SigenergyEnergyFlowCard._openNodeModal
// (an array of {name,color,kwh,pct}); returns '' when opened from elsewhere.
function _genergyFlowBreakdownSection(detail) {
  if (!Array.isArray(detail.breakdown)) return '';
  const bd = detail.breakdown;
  const dirLabel = detail.direction === 'out' ? 'Where it went' : 'Where it came from';
  const bars = bd.length ? bd.map(b => `
    <div style="display:flex;align-items:center;gap:12px;margin:11px 0;">
      <div style="width:12px;height:12px;border-radius:4px;background:${b.color};flex-shrink:0;"></div>
      <div style="flex:1;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:13px;">
          <span style="color:var(--primary-text-color,#e0e4ec);font-weight:600;">${b.name}</span>
          <span style="color:#8892a4;white-space:nowrap;">${b.kwh.toFixed(2)} kWh · ${b.pct.toFixed(0)}%</span>
        </div>
        <div style="height:7px;border-radius:5px;background:rgba(255,255,255,0.07);margin-top:5px;overflow:hidden;">
          <div style="height:100%;width:${Math.max(3, Math.min(100, b.pct))}%;background:${b.color};border-radius:5px;transition:width 0.45s ease;"></div>
        </div>
      </div>
    </div>`).join('')
    : `<div style="color:#8892a4;font-size:12px;padding:6px 0;">No flow breakdown for this stream today.</div>`;
  return `<div style="margin-top:22px;font-size:11px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;color:#8892a4;">${dirLabel}</div><div style="margin-top:6px;">${bars}</div>`;
}

function _genergyOpenElementModal(type, detail, cfg, hass) {
  const meta = _GENERGY_MODAL_TYPES[type];
  if (!meta) return false;
  const title = detail.label || meta.title;
  const color = detail.color || meta.color;
  const rows = _genergyElementRows(type, cfg, hass);
  const modal = new GenergyModal({
    title,
    icon: meta.icon,
    size: type === 'forecast' ? 'large' : 'medium',
    tabs: type === 'forecast'
      ? [{ label: 'Combined', icon: 'mdi:chart-line' }, { label: 'Power', icon: 'mdi:solar-power' }, { label: 'SoC', icon: 'mdi:battery' }, { label: 'Price', icon: 'mdi:currency-eur' }, { label: 'Loads', icon: 'mdi:home-lightning-bolt' }]
      : [{ label: 'Overview', icon: 'mdi:view-dashboard' }, { label: 'Entities', icon: 'mdi:database' }],
  });
  modal.open((body, tab) => {
    if (type === 'forecast') {
      const groups = [
        { title: 'Power forecast', rows: _genergyElementRows('solar', cfg, hass).slice(0, 5) },
        { title: 'Battery / SoC forecast', rows: _genergyElementRows('battery', cfg, hass).slice(0, 2).concat([{ label: 'MPC SoC', entityId: cfg.entities?.mpc_soc, unit: '%' }, { label: 'MPC battery', entityId: cfg.entities?.mpc_battery, unit: 'W' }]) },
        { title: 'Pricing', rows: _genergyElementRows('grid', cfg, hass).slice(3, 7) },
        { title: 'Loads', rows: _genergyElementRows('home', cfg, hass).concat([{ label: 'MPC load', entityId: cfg.entities?.mpc_load, unit: 'W' }]) },
      ];
      const visibleGroups = tab === 0 ? groups : [groups[Math.max(0, tab - 1)]];
      body.innerHTML = `<div style="padding:20px;color:var(--primary-text-color,#e0e4ec);">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;">
          ${_genergyMetric('Solar now', _genergyStateDisplay(hass, _genergyEntity(cfg, ['solar_power', 'haeo_solar_power']), 'W'), '#F0D850')}
          ${_genergyMetric('Load now', _genergyStateDisplay(hass, _genergyEntity(cfg, ['load_power', 'mpc_load', 'haeo_load_power']), 'W'), '#3498db')}
          ${_genergyMetric('Battery SoC', _genergyStateDisplay(hass, _genergyEntity(cfg, ['battery_soc', 'mpc_soc', 'haeo_battery_soc']), '%'), '#2ecc71')}
          ${_genergyMetric('Import price', _genergyStateDisplay(hass, _genergyLivePrice(hass, cfg.entities, 'import'), '€/kWh'), '#e74c3c')}
        </div>
        ${visibleGroups.map(g => _genergySection(g.title, _genergyEntityRows(hass, g.rows))).join('')}
      </div>`;
      return;
    }
    if (tab === 1) {
      body.innerHTML = `<div style="padding:20px;color:var(--primary-text-color,#e0e4ec);">${_genergySection('Configured entities', _genergyEntityRows(hass, rows))}</div>`;
      return;
    }
    const mainEntity = rows.find(r => r.entityId)?.entityId;
    body.innerHTML = `<div style="padding:20px;color:var(--primary-text-color,#e0e4ec);">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;">
        ${_genergyMetric(detail.primaryLabel || _genergyPrimaryLabel(type), detail.primary || _genergyStateDisplay(hass, mainEntity), color)}
        ${detail.statusLine ? _genergyMetric(_genergyStatusLabel(type), _genergyEsc(detail.statusLine), color) : _genergyMetric('Data source', mainEntity ? _genergyEsc(mainEntity.split('.')[0]) : '—', color)}
      </div>
      ${_genergyFlowBreakdownSection(detail)}
      <div class="genergy-battery-stack-slot"></div>
      ${_genergySection('Live detail', _genergyEntityRows(hass, rows.slice(0, type === 'battery' ? 7 : 6)))}
      ${type === 'battery' ? _genergySection('Limits', _genergyEntityRows(hass, [
        { label: 'Capacity', entityId: cfg.entities?.battery_capacity, unit: 'kWh' },
        { label: 'Maximum SoC', entityId: cfg.entities?.battery_max_soc, unit: '%' },
        { label: 'Minimum SoC', entityId: cfg.entities?.battery_min_soc, unit: '%' },
        { label: 'Reserved SoC', entityId: cfg.entities?.battery_reserved_soc, unit: '%' },
      ])) : ''}
      ${type === 'home' && Array.isArray(cfg.smart_loads) && cfg.smart_loads.length ? _genergySection('Configured smart loads', cfg.smart_loads.slice(0, 8).map(load => `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.06);"><span>${_genergyEsc(load.label || load.entity_power)}</span><span style="color:#8892a4;">${_genergyStateDisplay(hass, load.entity_power, 'W')}</span></div>`).join('')) : ''}
    </div>`;
    if (type === 'battery' && customElements.get('sigenergy-device-card')) {
      const slot = body.querySelector('.genergy-battery-stack-slot');
      const card = document.createElement('sigenergy-device-card');
      card.setConfig({ battery_packs: cfg.features?.battery_packs || 2 });
      card.hass = hass;
      Object.assign(card.style, { display: 'block', marginTop: '16px', marginBottom: '4px' });
      slot?.appendChild(card);
    }
  });
  return true;
}

function _genergyOpenSmartLoadModal(detail, cfg, hass) {
  const entityId = detail.entityId;
  const loadCfg = (cfg.smart_loads || []).find(load => load.entity_power === entityId || load.label === detail.label) || {};
  const switchEntity = loadCfg.entity_switch || loadCfg.switch_entity || loadCfg.entity_control || '';
  const appType = detail.applianceType || loadCfg.type || 'plug_socket';
  const meta = _GENERGY_MODAL_TYPES.smart_load;
  const modal = new GenergyModal({
    title: detail.label || loadCfg.label || 'Smart Load',
    icon: meta.icon,
    size: 'small',
    tabs: [{ label: 'Status', icon: 'mdi:lightning-bolt' }, { label: 'Entities', icon: 'mdi:database' }],
  });
  modal.open((body, tab) => {
    const power = _genergyNum(hass, entityId);
    const rows = [
      { label: 'Power', entityId, unit: 'W' },
      { label: 'Energy', entityId: loadCfg.entity_energy || loadCfg.entity_daily_energy, unit: 'kWh' },
      { label: 'Control switch', entityId: switchEntity },
    ];
    if (tab === 1) {
      body.innerHTML = `<div style="padding:20px;color:var(--primary-text-color,#e0e4ec);">${_genergySection('Configured entities', _genergyEntityRows(hass, rows))}</div>`;
      return;
    }
    const isActive = (power ?? parseFloat(detail.power || '0')) > (cfg.features?.smart_load_standby_threshold || 5);
    body.innerHTML = `<div style="padding:20px;color:var(--primary-text-color,#e0e4ec);text-align:center;">
      <div style="font-size:44px;font-weight:800;color:${isActive ? '#00d4b8' : '#8892a4'};">${_genergyStateDisplay(hass, entityId, 'W')}</div>
      <div style="font-size:13px;color:#8892a4;margin-top:4px;">${_genergyEsc(appType.replace(/_/g, ' '))}</div>
      <div style="margin:16px auto 0;display:inline-flex;padding:7px 12px;border-radius:999px;border:1px solid ${isActive ? 'rgba(0,212,184,.35)' : 'rgba(136,146,164,.25)'};color:${isActive ? '#00d4b8' : '#8892a4'};background:${isActive ? 'rgba(0,212,184,.1)' : 'rgba(136,146,164,.08)'};">${isActive ? 'Active' : 'Idle / standby'}</div>
      ${_genergySection('Live detail', _genergyEntityRows(hass, rows))}
      ${switchEntity ? '<button class="genergy-smart-toggle" style="margin-top:14px;width:100%;padding:12px;border:none;border-radius:10px;background:#00d4b8;color:#071512;font-weight:700;cursor:pointer;">Toggle device</button>' : '<div style="margin-top:14px;font-size:11px;color:#8892a4;">Add entity_switch to this smart load config to enable control from the modal.</div>'}
    </div>`;
    const toggle = body.querySelector('.genergy-smart-toggle');
    if (toggle && hass?.callService) {
      toggle.addEventListener('click', async () => {
        toggle.disabled = true;
        toggle.textContent = 'Toggling...';
        try {
          await hass.callService('homeassistant', 'toggle', { entity_id: switchEntity });
          toggle.textContent = 'Toggled';
        } catch (err) {
          console.error('Genergy smart load toggle failed', err);
          toggle.textContent = 'Toggle failed';
          toggle.disabled = false;
        }
      });
    }
  });
  return true;
}

function _genergyHandleModalEvent(type, detail, cfg, hass) {
  if (type === 'smart_load') return _genergyOpenSmartLoadModal(detail, cfg, hass);
  if (_GENERGY_MODAL_TYPES[type]) return _genergyOpenElementModal(type, detail, cfg, hass);
  return false;
}

// ═══════════════════════════════════════════════════════════
// Global genergy-modal event listener
// Catches bubbling CustomEvents from house card labels,
// smart load tiles, and forecast charts, then opens modals.
// ═══════════════════════════════════════════════════════════
document.addEventListener('genergy-modal', (e) => {
  const detail = e.detail || {};
  const type = detail.type;
  if (!type) return;

  const cfg = detail.config || window.SigenergyConfig?.get() || {};
  const modalAnim = cfg.display?.modal_animation || 'scale';
  if (_genergyHandleModalEvent(type, detail, cfg, detail.hass)) return;

  switch (type) {
    // 'solar' / 'home' / 'battery' / 'grid' / 'ev' / 'heatpump' are handled above
    // by _genergyOpenElementModal (via _genergyHandleModalEvent at the top of this
    // listener), which now also renders the Sankey flow breakdown when
    // detail.breakdown is present. They never reach this switch.
    case 'smart_load': {
      const appType = detail.applianceType || 'plug_socket';
      const m = new GenergyModal({
        title: detail.label || 'Smart Load',
        icon: 'mdi:lightning-bolt',
        size: 'small',
      });
      m.open((body) => {
        const w = parseFloat(detail.power) || 0;
        const pwrStr = Math.abs(w) >= 1000 ? (Math.abs(w)/1000).toFixed(1) + ' kW' : Math.round(Math.abs(w)) + ' W';
        body.innerHTML = `<div style="padding:20px;color:var(--primary-text-color,#e0e4ec);text-align:center;">
          <div style="font-size:48px;font-weight:700;color:${w > 5 ? '#00d4b8' : '#8892a4'};margin-bottom:8px;">${pwrStr}</div>
          <div style="font-size:14px;color:#8892a4;margin-bottom:16px;">${detail.label}</div>
          <div style="display:flex;gap:8px;justify-content:center;">
            <div style="padding:8px 16px;background:rgba(0,212,184,0.1);border:1px solid rgba(0,212,184,0.3);border-radius:8px;font-size:12px;color:#00d4b8;">
              ${w > 5 ? '🟢 Active' : w > 0 ? '🟡 Standby' : '⚫ Off'}
            </div>
          </div>
          <div style="margin-top:20px;padding:16px;background:rgba(45,52,81,0.5);border-radius:12px;">
            <div style="font-size:11px;color:#8892a4;">Entity: ${detail.entityId || '—'}</div>
            <div style="font-size:11px;color:#8892a4;margin-top:4px;">Type: ${appType}</div>
          </div>
          <div style="margin-top:16px;padding:12px;background:rgba(0,212,184,0.06);border:1px solid rgba(0,212,184,0.15);border-radius:8px;">
            <div style="font-size:10px;color:#8892a4;">ON/OFF toggle + history coming in Phase 8</div>
          </div>
        </div>`;
      });
      break;
    }
    case 'forecast-chart': {
      // Find the already-initialized inline apexcharts-card and move it into a fullscreen modal.
      // This avoids re-fetching 24h history for 21 series — the chart is already live.
      function _findApexEl() {
        function walk(root, depth) {
          if (depth > 25) return null;
          try { const d = root.querySelector('apexcharts-card'); if (d) return d; } catch(e) {}
          for (const ch of root.querySelectorAll('*')) {
            if (ch.shadowRoot) { const f = walk(ch.shadowRoot, depth + 1); if (f) return f; }
          }
          return null;
        }
        return walk(document, 0);
      }
      // the Lanes layout is a Genergy card: move it and let it fill the space
      const _findLaneCard = (root, depth) => {
        for (const el of depth > 25 ? [] : root.querySelectorAll('*')) {
          if (el.localName === 'sigenergy-forecast-card' && el.offsetWidth) return el;
          const found = el.shadowRoot && _findLaneCard(el.shadowRoot, depth + 1);
          if (found) return found;
        }
        return null;
      };
      const laneCard = _findLaneCard(document, 0);
      if (laneCard) {
        const slot = document.createElement('div');
        slot.style.height = laneCard.offsetHeight + 'px';
        laneCard.parentNode.insertBefore(slot, laneCard);
        new GenergyModal({
          title: 'Energy Forecast Chart', icon: 'mdi:chart-areaspline', size: 'fullscreen',
          onClose: () => {
            // after a rebuild of the dashboard a new card is already in place
            if (slot.isConnected) slot.parentNode.insertBefore(laneCard, slot);
            else laneCard.remove();
            slot.remove();
            laneCard.fillHeight = undefined;
          },
        }).open((body) => {
          body.style.cssText = 'overflow:hidden auto;padding:0;';
          body.appendChild(laneCard);
          requestAnimationFrame(() => { laneCard.fillHeight = Math.max(420, window.innerHeight * (window.innerWidth < 768 ? 1 : 0.9) - 82); });
        });
        return;
      }
      const apexEl = _findApexEl();
      if (!apexEl) {
        console.warn('genergy-modal forecast-chart: no inline apexcharts-card found');
        return;
      }

      // Save original parent + style so we can restore on close
      const origParent = apexEl.parentElement;
      const origStyle = apexEl.getAttribute('style') || '';

      // Create a placeholder to hold its place in the layout (marks the exact slot)
      const placeholder = document.createElement('div');
      placeholder.style.cssText = `height:${apexEl.offsetHeight}px;`;
      origParent?.insertBefore(placeholder, apexEl);

      // Captured when we expand, so onClose can undo the inline graph-wrapper height.
      let _graphDiv = null, _graphOrigH = '', _graphOrigMinH = '';

      const m = new GenergyModal({
        title: 'Energy Forecast Chart',
        icon: 'mdi:chart-areaspline',
        size: 'fullscreen',
        onClose: () => {
          try {
            apexEl.setAttribute('style', origStyle);
            // Restore to the original slot ONLY if it still exists. A dashboard rebuild
            // (e.g. Save/Apply, auto-refresh) while the modal was open replaces the stack,
            // so the fresh chart is already in place — reinserting the stale one there is
            // what left an orphan + "Configuration error". In that case just drop it.
            if (placeholder.isConnected && placeholder.parentNode) {
              placeholder.parentNode.insertBefore(apexEl, placeholder);
              placeholder.remove();
            } else if (placeholder.parentNode) {
              placeholder.remove();
            }
            // Nudge apex to recompute size for the restored (smaller) container.
            // NOTE: coerce to a NUMBER — apex's programmatic updateOptions wants a number;
            // a '500px' string is silently ignored and it keeps the stale 650 expand height.
            const cfgH = apexEl._config?.apex_config?.chart?.height;
            const restoreH = (typeof cfgH === 'string' ? parseInt(cfgH, 10) : cfgH) || 500;
            const h = apexEl._apexChart;
            if (h?.updateOptions) h.updateOptions({ chart: { height: restoreH } }, false, false);
            try { window.dispatchEvent(new Event('resize')); } catch(e) {}
            // CRITICAL ORDERING: apex re-lays-out the #graph wrapper asynchronously in
            // REACTION to updateOptions + resize above, re-stamping it with the expand
            // height (that's why last session's "restore before updateOptions" left the
            // 650px gap: the clear happened, then apex clobbered it). So clear the wrapper
            // AFTER apex settles, across a double-rAF, and re-query #graph LIVE each time
            // (updateOptions can recreate the node, orphaning the captured _graphDiv).
            const clearGraphWrapper = () => {
              const gd = apexEl.shadowRoot?.querySelector('#graph');
              if (gd) {
                gd.style.height = _graphOrigH;
                gd.style.minHeight = _graphOrigMinH;
              }
            };
            clearGraphWrapper();
            requestAnimationFrame(() => {
              clearGraphWrapper();
              requestAnimationFrame(clearGraphWrapper);
            });
          } catch (e) { console.warn('genergy-modal forecast-chart: restore failed', e); }
        },
      });

      m.open((body) => {
        body.style.cssText = 'overflow:hidden auto;display:flex;flex-direction:column;padding:0;';
        apexEl.style.cssText = 'display:block;width:100%;flex:1;';
        body.appendChild(apexEl);

        // Expand the chart to fill the modal
        let expandH = Math.round(window.innerHeight * 0.75);
        requestAnimationFrame(() => {
          try {
            const graphDiv = apexEl.shadowRoot?.querySelector('#graph');
            // what is left under the card's own header, so the time axis and legend stay visible
            const card = apexEl.shadowRoot?.querySelector('ha-card');
            if (graphDiv && card) {
              const free = body.getBoundingClientRect().bottom - body.getBoundingClientRect().top - (card.offsetHeight - graphDiv.offsetHeight) - 12;
              if (body.clientHeight > 0) expandH = Math.max(320, Math.min(expandH, Math.round(free)));
            }
            if (graphDiv) {
              // Remember the pre-expand inline values so onClose restores them exactly.
              _graphDiv = graphDiv;
              _graphOrigH = graphDiv.style.height || '';
              _graphOrigMinH = graphDiv.style.minHeight || '';
              graphDiv.style.height = expandH + 'px';
              graphDiv.style.minHeight = expandH + 'px';
            }
            const chart = apexEl._apexChart;
            if (chart?.updateOptions) chart.updateOptions({ chart: { height: expandH } }, false, false);
          } catch(e) {}
        });
      });
      break;
    }
    default:
      console.log('genergy-modal: unhandled type', type, detail);
  }
});

document.addEventListener('genergy-zone-editor-save', async (e) => {
  const zones = e.detail?.click_zones;
  if (!zones) return;
  const store = window.SigenergyConfig;
  const cfg = store?.get?.() || {};
  cfg.click_zones = zones;
  store?.save?.(cfg);
  const hass = e.detail?.hass || store?._hass;
  if (!hass?.callWS) return;
  try {
    const config = await hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
    const patch = (obj) => {
      if (!obj || typeof obj !== 'object') return false;
      if (obj.type === 'custom:sigenergy-house-card') {
        obj.click_zones = zones;
        obj.edit_zones = false;
        return true;
      }
      for (const v of Object.values(obj)) {
        if (Array.isArray(v)) {
          for (const item of v) { if (patch(item)) return true; }
        } else if (typeof v === 'object' && v !== null) {
          if (patch(v)) return true;
        }
      }
      return false;
    };
    if (patch(config)) {
      await hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });
    }
  } catch (err) {
    console.error('Genergy zone save failed', err);
  }
});

document.addEventListener('genergy-label-editor-save', async (e) => {
  const labels = e.detail?.label_positions;
  if (!labels) return;
  const store = window.SigenergyConfig;
  const cfg = store?.get?.() || {};
  cfg.label_positions = labels;
  store?.save?.(cfg);
  const hass = e.detail?.hass || store?._hass;
  if (!hass?.callWS) return;
  try {
    const config = await hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
    const patch = (obj) => {
      if (!obj || typeof obj !== 'object') return false;
      if (obj.type === 'custom:sigenergy-house-card') {
        obj.label_positions = labels;
        obj.edit_labels = false;
        return true;
      }
      for (const v of Object.values(obj)) {
        if (Array.isArray(v)) {
          for (const item of v) { if (patch(item)) return true; }
        } else if (typeof v === 'object' && v !== null) {
          if (patch(v)) return true;
        }
      }
      return false;
    };
    if (patch(config)) {
      await hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });
    }
  } catch (err) {
    console.error('Genergy label save failed', err);
  }
});

// House card colours a user can override (Settings > Display). Defaults match the card's.
const _GENERGY_HOUSE_COLOR_KEYS = [
  ['solar', 'Solar', '#F0D850'], ['home', 'Home', '#3498db'],
  ['battery_charge', 'Battery charge', '#2ecc71'], ['battery_discharge', 'Battery discharge', '#e74c3c'],
  ['grid_import', 'Grid import', '#e74c3c'], ['grid_export', 'Grid export', '#2ecc71'],
  ['ev', 'EV', '#ff69b4'], ['heat_pump', 'Heat pump', '#e67e22'],
];
function _genergyHouseColors(cfg) {
  const src = cfg?.display?.house_colors || {};
  const out = {};
  for (const [k] of _GENERGY_HOUSE_COLOR_KEYS) if (/^#[0-9a-f]{6}$/i.test(src[k] || '')) out[k] = src[k];
  return out;
}
const _GENERGY_WALL_POS_KEYS = ['battery_stack_position', 'ammeter_position', 'gateway_position'];
document.addEventListener('genergy-asset-position-save', async (e) => {
  const pos = e.detail?.heat_pump_position;
  const evPos = e.detail?.ev_charger_position;
  const ev2Pos = e.detail?.ev2_charger_position;
  const wall = {};
  for (const k of _GENERGY_WALL_POS_KEYS) if (e.detail?.[k]) wall[k] = e.detail[k];
  if (!pos && !evPos && !ev2Pos && !Object.keys(wall).length) return;
  const store = window.SigenergyConfig;
  const cfg = store?.get?.() || {};
  if (pos) cfg.heat_pump_position = pos;
  if (evPos) cfg.ev_charger_position = evPos;
  if (ev2Pos) cfg.ev2_charger_position = ev2Pos;
  Object.assign(cfg, wall);
  store?.save?.(cfg);
  const hass = e.detail?.hass || store?._hass;
  if (!hass?.callWS) return;
  try {
    const config = await hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
    const patch = (obj) => {
      if (!obj || typeof obj !== 'object') return false;
      if (obj.type === 'custom:sigenergy-house-card') {
        if (pos) obj.heat_pump_position = pos;
        if (evPos) obj.ev_charger_position = evPos;
        if (ev2Pos) obj.ev2_charger_position = ev2Pos;
        Object.assign(obj, wall);
        obj.edit_assets = false;
        return true;
      }
      for (const v of Object.values(obj)) {
        if (Array.isArray(v)) {
          for (const item of v) { if (patch(item)) return true; }
        } else if (typeof v === 'object' && v !== null) {
          if (patch(v)) return true;
        }
      }
      return false;
    };
    if (patch(config)) {
      await hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });
    }
  } catch (err) {
    console.error('Genergy asset position save failed', err);
  }
});

class SigenergyForecastModalButton extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._hass = null;
    this._config = {};
  }

  setConfig(config) {
    this._config = config || {};
    this._render();
  }

  getCardSize() { return 1; }

  static getConfigElement() { return document.createElement('div'); }

  static getStubConfig() { return {}; }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  connectedCallback() {
    this._render();
  }

  _render() {
    const cfg = window.SigenergyConfig?.get() || {};
    if (cfg.features?.expandable_forecast === false) {
      this.shadowRoot.innerHTML = '';
      return;
    }
    if (this._rendered) return;
    this._rendered = true;
    if (this._expanded === undefined) this._expanded = false;
    this.shadowRoot.innerHTML = `
      <style>
        :host { display:block; }
        .btn-row { display:flex; gap:8px; }
        button {
          flex:1;
          display:flex;
          align-items:center;
          justify-content:center;
          gap:8px;
          padding:10px 12px;
          border:1px solid rgba(0,212,184,.25);
          border-radius:12px;
          background:rgba(0,212,184,.08);
          color:var(--primary-text-color,#e0e4ec);
          font-size:13px;
          font-weight:700;
          cursor:pointer;
        }
        button:hover { background:rgba(0,212,184,.14); }
        button.active { background:rgba(0,212,184,.22); border-color:rgba(0,212,184,.5); }
        ha-icon { color:#00d4b8; --mdc-icon-size:18px; }
      </style>
      <div class="btn-row">
        <button type="button" class="details-btn" aria-label="Open forecast details modal">
          <ha-icon icon="mdi:table-eye"></ha-icon>
          Forecast Details
        </button>
        <button type="button" class="expand-btn" aria-label="Expand chart view">
          <ha-icon icon="mdi:arrow-expand"></ha-icon>
          Expand Chart
        </button>
      </div>
    `;
    this.shadowRoot.querySelector('.details-btn')?.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('genergy-modal', {
        bubbles: true,
        composed: true,
        detail: { type: 'forecast', label: 'Energy Forecast', config: cfg, hass: this._hass },
      }));
    });
    this.shadowRoot.querySelector('.expand-btn')?.addEventListener('click', () => {
      const cfg = window.SigenergyConfig?.get() || {};
      this.dispatchEvent(new CustomEvent('genergy-modal', {
        bubbles: true, composed: true,
        detail: { type: 'forecast-chart', config: cfg, hass: this._hass },
      }));
    });
  }
}

if (!customElements.get('sigenergy-forecast-modal-button')) {
  customElements.define('sigenergy-forecast-modal-button', SigenergyForecastModalButton);
}

// ═══════════════════════════════════════════════════════════
// Battery Value card: what the energy stored in the battery is worth
// Quantity = live SoC × capacity (optionally only above a reserve SoC).
// Price per kWh, by pricing.battery_value_mode:
//   auto    average cost of the energy that went in, from the last 7 days of hourly
//           recorder statistics. Per hour, solar left after the house charges the battery
//           first; the rest of the charge came from the grid. Grid kWh cost that hour's
//           import price, solar kWh that hour's export price (the feed-in given up) or
//           nothing. Discharge removes energy at the running average, and the running
//           total is held to the stored energy (hourly mean SoC). Every input except the
//           battery charge counter and an import price is optional; a missing one only
//           makes the split rougher (see _genergyBvInputs), and when automatic can't run
//           it falls back to the current import price and says why.
//   import  current import price (what buying the same energy now would cost)
//   export  current export price (what selling it now would earn)
//   manual  fixed price (battery_value_fixed)
//   entity  any sensor giving a price per kWh (battery_value_entity)
// ═══════════════════════════════════════════════════════════

const _GENERGY_BV_DAYS = 7;
const _GENERGY_BV_TTL = 10 * 60 * 1000;
const _genergyBvCache = {};
// Where the import / export price can come from, in order (same entities the chart and
// EMS cards use; HAEO and Energy Manager last since those are often forecast sensors)
const _GENERGY_BV_IMPORT_KEYS = ['current_import_price', 'buy_price', 'nordpool', 'haeo_import_price', 'em_buy_price'];
const _GENERGY_BV_EXPORT_KEYS = ['current_export_price', 'sell_price', 'haeo_export_price', 'em_sell_price'];

function _genergyBvNum(hass, eid) {
  const st = eid && hass?.states?.[eid];
  if (!st) return null;
  const v = parseFloat(st.state);
  return isFinite(v) ? v : null;
}

// Price unit → factor to currency per kWh (€/MWh, c/kWh, ct/kWh, p/kWh, öre/kWh, øre/kWh)
function _genergyPriceFactorFromUnit(unit) {
  const u = String(unit || '').trim().toLowerCase();
  if (/\/\s*mwh$/.test(u)) return 0.001;
  if (/^(c|¢|€c|€ct|c€|eurocent|ct|cts|cent|cents|p|pence|öre|ore|øre|rp|gr)\s*\/\s*kwh$/.test(u)) return 0.01;
  return 1;
}

function _genergyPriceFactor(hass, eid) {
  return _genergyPriceFactorFromUnit(hass?.states?.[eid]?.attributes?.unit_of_measurement);
}

function _genergyPriceNow(hass, eid) {
  const v = _genergyBvNum(hass, eid);
  return v == null ? null : v * _genergyPriceFactor(hass, eid);
}

// Battery capacity in kWh, resolved like the house card's runtime estimate: Manual
// Capacity (kWh) first, else the Battery Capacity entity (Wh / kWh / MWh, Ah at 51.2 V)
function _genergyBatteryKwh(hass, e) {
  const manual = parseFloat(e.battery_capacity_kwh);
  if (manual > 0) return manual;
  const eid = e.battery_capacity;
  const v = _genergyBvNum(hass, eid);
  if (v == null || v <= 0) return null;
  const u = String(hass.states[eid].attributes?.unit_of_measurement || '').trim();
  if (u === 'Ah') return v * 51.2 / 1000;
  if (u === 'Wh') return v / 1000;
  if (u === 'MWh') return v * 1000;
  return v;   // kWh or no unit
}

// Is this entity a unit price (currency per kWh) or a running cost / earnings total?
// 'cost': a currency amount that accumulates (unit without "/…Wh", state_class total or
// total_increasing), e.g. HA Energy's "…_cost" or a daily import cost. 'other': some other
// unit (€/h, W, %…). 'price' otherwise; unit-less sensors get the benefit of the doubt.
// Entity names do not count: EMHASS templates call a €/kWh price sensor.current_import_cost.
function _genergyPriceKind(hass, eid) {
  const st = eid && hass?.states?.[eid];
  if (!st) return 'unknown';
  const a = st.attributes || {};
  const u = String(a.unit_of_measurement || '').trim();
  if (!u) return 'price';
  if (/\/\s*[kmg]?wh$/i.test(u)) return 'price';
  if (u.includes('/') || /^([kmg]?w|[kmg]?wh|%|v|a|°c|°f)$/i.test(u)) return 'other';
  if (['total', 'total_increasing'].includes(a.state_class)) return 'cost';
  if (a.device_class === 'monetary' || /^[^\d\s]{1,4}$/.test(u)) return 'price';   // bare "€"/"EUR" measurement: likely a price
  return 'other';
}

// First configured key of `keys`; with hass, skips entities that are clearly not a unit
// price (a cost total or another unit) so a wrong entity in one slot falls through
function _genergyBvFirst(e, keys, hass) {
  const skipped = [];
  for (const k of keys) {
    if (!e[k]) continue;
    const kind = hass ? _genergyPriceKind(hass, e[k]) : 'price';
    if (kind === 'cost' || kind === 'other') { skipped.push({ key: k, eid: e[k], kind }); continue; }
    return { key: k, eid: e[k], skipped };
  }
  return skipped.length ? { key: '', eid: '', skipped } : null;
}

// Live import / export price entity: Import/Export Price, else Buy/Sell Price, skipping a
// cost total or a non-price unit (with hass)
function _genergyLivePrice(hass, e, dir) {
  const keys = dir === 'import' ? ['current_import_price', 'buy_price'] : ['current_export_price', 'sell_price'];
  return _genergyBvFirst(e || {}, keys, hass)?.eid || '';
}

// Settings text for price entities that were passed over
function _genergyPriceSkipNote(hass, skipped) {
  return (skipped || []).map(x => {
    const u = hass?.states?.[x.eid]?.attributes?.unit_of_measurement || 'no unit';
    return `${x.eid} (${x.key}) skipped: ${x.kind === 'cost' ? `a running total in ${u}, not a price per kWh` : `unit ${u} is not a price per kWh`}`;
  }).join('; ');
}

function _genergyBvEntities(cfg, hass) {
  const e = cfg.entities || {}, f = cfg.features || {};
  // Same inputs as the Sankey: 3rd-party PV is solar too; an EV / heat pump not already
  // inside Load Energy Today is extra consumption
  const solar = [e.solar_energy_today, e.third_party_pv_energy_today].filter(Boolean);
  const load = [e.load_energy_today, ..._genergyDeviceEntities(f, e)
    .filter(d => d.entity && !_genergyDeviceInLoad(f, d.dev)).map(d => d.entity)].filter(Boolean);
  const imp = _genergyBvFirst(e, _GENERGY_BV_IMPORT_KEYS, hass), exp = _genergyBvFirst(e, _GENERGY_BV_EXPORT_KEYS, hass);
  return {
    soc: e.battery_soc || '', charge: e.battery_charge_today || '', discharge: e.battery_discharge_today || '',
    solar, load,
    importPrice: imp?.eid || '', importKey: imp?.key || '',
    exportPrice: exp?.eid || '', exportKey: exp?.key || '',
    importSkipped: imp?.skipped || [], exportSkipped: exp?.skipped || [],
  };
}

// The automatic mode's inputs with their state, for the card and the settings view.
// `checked` (a finished statistics fetch: { change: Set, mean: Set }) replaces the
// state_class hint once available. status: ok | missing | no_history | unavailable.
function _genergyBvInputs(hass, cfg, checked) {
  const ids = _genergyBvEntities(cfg, hass);
  const solarFree = cfg.pricing?.battery_value_solar === 'free';
  const st = (eid) => hass?.states?.[eid];
  const status = (eids, kind) => {
    if (!eids.length) return 'missing';
    if (eids.some(id => !st(id))) return 'unavailable';
    const ok = (id) => checked
      ? (kind === 'energy' ? checked.change.has(id) : checked.mean.has(id))
      : (kind === 'energy' ? ['total', 'total_increasing'].includes(st(id).attributes?.state_class) : st(id).attributes?.state_class === 'measurement');
    return eids.every(ok) ? 'ok' : 'no_history';
  };
  const row = (id, label, eids, kind, required, ifMissing, ifNoHistory, warn = '') => {
    const s = status(eids, kind);
    return { id, label, entities: eids, kind, required, status: s, verified: !!checked, effect: s === 'ok' ? '' : (s === 'no_history' ? ifNoHistory : ifMissing), warn };
  };
  const energyHint = 'has no energy statistics (needs state_class total or total_increasing)';
  return [
    row('charge', 'Battery charge energy', [ids.charge].filter(Boolean), 'energy', true,
      'Required: without it the card uses the current import price', energyHint + ': the card uses the current import price'),
    row('import', 'Import price', [ids.importPrice].filter(Boolean), 'price', true,
      'Required: set an import price entity in Settings → Entities, or pick Fixed price above', 'no price history: its current value is used for every hour', _genergyPriceSkipNote(hass, ids.importSkipped)),
    row('solar', 'Solar energy', ids.solar, 'energy', false,
      'All battery charge counts as grid charge', energyHint + ': all battery charge counts as grid charge'),
    row('load', 'Home load energy', ids.load, 'energy', false,
      'Solar is assumed to charge the battery before the house, which overstates the solar share', energyHint + ': solar is assumed to charge the battery before the house'),
    ...(solarFree ? [] : [row('export', 'Export price', [ids.exportPrice].filter(Boolean), 'price', false,
      'Solar charge counts as free', 'no price history: its current value is used for every hour', _genergyPriceSkipNote(hass, ids.exportSkipped))]),
    row('soc', 'Battery SoC history', [ids.soc].filter(Boolean), 'price', false,
      'The average is not held to what is stored', 'no SoC statistics: the average is not held to what is stored'),
    row('discharge', 'Battery discharge energy', [ids.discharge].filter(Boolean), 'energy', false,
      'Discharge is followed through the SoC only', energyHint + ': discharge is followed through the SoC only'),
  ];
}

// Pure: replay hourly totals → { avg, gridShare, solarShare, chargeHours } or null.
// `hours`: [{ solar, charge, discharge, load, pImp, pExp, storedKwh }] oldest first;
// pImp is required per hour, pExp null counts solar as free.
function _genergyBatteryCostReplay(hours, solarFree) {
  let E = 0, V = 0, Eg = 0, Es = 0, used = 0, seeded = false;
  for (const h of hours) {
    if (h.pImp == null) continue;
    if (!seeded && h.storedKwh != null) {
      // Seed what was already in the battery at the start of the window (valued at that
      // hour's import price; it fades out as the battery cycles)
      seeded = true;
      if (h.storedKwh > 0) { E = h.storedKwh; V = E * h.pImp; Eg = E; }
    }
    // Discharge first (removes at the running average), then this hour's charge
    if (h.discharge > 0 && E > 0) {
      const k = Math.min(h.discharge, E) / E;
      V -= V * k; Eg -= Eg * k; Es -= Es * k; E -= E * k;
    }
    if (h.charge > 0) {
      // Solar serves the house first, then the battery (the Sankey's priority); grid
      // import / export never change that split, so they aren't needed here
      const fromSolar = Math.min(h.charge, Math.max(0, (h.solar || 0) - (h.load || 0)));
      const fromGrid = h.charge - fromSolar;
      const pSolar = solarFree || h.pExp == null ? 0 : Math.max(0, h.pExp);
      V += fromGrid * h.pImp + fromSolar * pSolar;
      E += h.charge; Eg += fromGrid; Es += fromSolar;
      used++;
    }
    // Never hold more than the battery actually stores (the hour's mean SoC: checked at the
    // end of the hour, not after each of its 5-minute steps)
    if (!h.midHour && h.storedKwh != null && E > h.storedKwh && E > 0) {
      const k = (E - h.storedKwh) / E;
      V -= V * k; Eg -= Eg * k; Es -= Es * k; E = h.storedKwh;
    }
  }
  if (E <= 1e-6 || !used) return null;
  return { avg: V / E, gridShare: Eg / E, solarShare: Es / E, chargeHours: used };
}

// Pure: recorder statistics → replay input. `factors`: { [eid]: kWh or price factor }.
function _genergyBvHours(stats, ids, factors, capKwh, nowPrices) {
  const byT = {};
  const slot = (t) => (byT[t] = byT[t] || { t, solar: 0, charge: 0, discharge: 0, load: 0, pImp: null, pExp: null, storedKwh: null });
  const change = { has: new Set() }, mean = { has: new Set() };
  const addChange = (eid, field) => (stats[eid] || []).forEach(p => {
    if (p.change == null) return;
    change.has.add(eid); slot(p.start)[field] += Math.max(0, p.change * (factors[eid] ?? 1));
  });
  const addMean = (eid, field, factor) => (stats[eid] || []).forEach(p => {
    if (p.mean == null) return;
    mean.has.add(eid); slot(p.start)[field] = p.mean * factor;
  });
  if (ids.charge) addChange(ids.charge, 'charge');
  if (ids.discharge) addChange(ids.discharge, 'discharge');
  ids.solar.forEach(id => addChange(id, 'solar'));
  ids.load.forEach(id => addChange(id, 'load'));
  if (ids.importPrice) addMean(ids.importPrice, 'pImp', factors[ids.importPrice] ?? 1);
  if (ids.exportPrice) addMean(ids.exportPrice, 'pExp', factors[ids.exportPrice] ?? 1);
  if (ids.soc && capKwh) addMean(ids.soc, 'storedKwh', capKwh / 100);
  // An energy input only counts when every one of its entities has statistics
  const solarOk = ids.solar.length && ids.solar.every(id => change.has.has(id));
  const loadOk = ids.load.length && ids.load.every(id => change.has.has(id));
  const hours = Object.values(byT).sort((a, b) => a.t - b.t);
  hours.forEach(h => { if (!solarOk) h.solar = 0; if (!loadOk) h.load = 0; });
  // Price without history: its current value for every hour; otherwise carry the last
  // known price over hours without a mean (sensor briefly unavailable)
  const impHist = mean.has.has(ids.importPrice), expHist = mean.has.has(ids.exportPrice);
  let li = null, le = null;
  hours.forEach(h => {
    if (!impHist) h.pImp = nowPrices.imp; else if (h.pImp == null) h.pImp = li; else li = h.pImp;
    if (!expHist) h.pExp = nowPrices.exp; else if (h.pExp == null) h.pExp = le; else le = h.pExp;
  });
  return { hours, checked: { change: change.has, mean: mean.has } };
}

// Hours whose totals hide the order of events: the battery charged AND discharged, or charged
// while both solar and the house were active (solar may have charged it at 12:10 and the
// house run on the grid at 12:40, which the hour's net makes look like grid charge). Same
// idea as the Sankey's mixed-hour split (#56).
function _genergyBvMixed(h) {
  return h.charge >= 0.05 && (h.discharge >= 0.05 || (h.solar >= 0.05 && h.load >= 0.05));
}

// Pure: replace each mixed hour by its 5-minute steps (energy scaled to the hour's totals,
// prices and stored energy from the hour). `five`: { t: { solar, charge, discharge, load } }.
function _genergyBvSplitHours(hours, five) {
  const out = [];
  for (const h of hours) {
    const steps = _genergyBvMixed(h) ? Object.keys(five).map(Number).filter(t => t >= h.t && t < h.t + 3600000).sort((a, b) => a - b) : [];
    if (!steps.length) { out.push(h); continue; }
    const sub = steps.map(t => ({ ...h, t, midHour: true, solar: five[t].solar || 0, charge: five[t].charge || 0, discharge: five[t].discharge || 0, load: five[t].load || 0 }));
    for (const f of ['solar', 'charge', 'discharge', 'load']) {
      const sum = sub.reduce((a, x) => a + x[f], 0);
      if (sum > 1e-9) sub.forEach(x => { x[f] *= h[f] / sum; });
      else { sub.forEach(x => { x[f] = 0; }); sub[sub.length - 1][f] = h[f]; }
    }
    sub[sub.length - 1].midHour = false;
    out.push(...sub);
  }
  return out;
}

let _genergyBvFiveCache = null;

async function _genergyFetchBatteryCost(hass, cfg) {
  const ids = _genergyBvEntities(cfg, hass);
  const capKwh = _genergyBatteryKwh(hass, cfg.entities || {});
  const energyIds = [ids.charge, ids.discharge, ...ids.solar, ...ids.load].filter(Boolean);
  const meanIds = [ids.importPrice, ids.exportPrice, ids.soc].filter(Boolean);
  const all = [...new Set([...energyIds, ...meanIds])];
  const end = new Date(), start = new Date(end.getTime() - _GENERGY_BV_DAYS * 86400000);
  const stats = all.length ? await hass.connection.sendMessagePromise({
    type: 'recorder/statistics_during_period', start_time: start.toISOString(), end_time: end.toISOString(),
    statistic_ids: all, period: 'hour', types: ['change', 'mean'],
  }) : {};
  const factors = {};
  energyIds.forEach(id => { factors[id] = _genergyKwhFactor(hass, id); });
  [ids.importPrice, ids.exportPrice].filter(Boolean).forEach(id => { factors[id] = _genergyPriceFactor(hass, id); });
  const nowPrices = { imp: _genergyPriceNow(hass, ids.importPrice), exp: _genergyPriceNow(hass, ids.exportPrice) };
  let { hours, checked } = _genergyBvHours(stats || {}, ids, factors, capKwh, nowPrices);
  // Mixed hours from the short-term 5-minute statistics (kept ~10 days, so the whole window)
  const mixed = hours.filter(h => _genergyBvMixed(h) && Date.now() - h.t < _GENERGY_SHORT_TERM_DAYS * 86400000);
  if (mixed.length && checked.change.has(ids.charge)) {
    try {
      // Completed hours' 5-minute steps are kept between refreshes; only newer ones are fetched
      const key = JSON.stringify([ids.charge, ids.discharge, ids.solar, ids.load]);
      let c = _genergyBvFiveCache;
      if (!c || c.key !== key) c = _genergyBvFiveCache = { key, byT: {}, until: 0 };
      const from = Math.max(mixed[0].t, c.until);
      const to = Math.min(end.getTime(), mixed[mixed.length - 1].t + 3600000);
      if (to > from) {
        const five = await hass.connection.sendMessagePromise({
          type: 'recorder/statistics_during_period', start_time: new Date(from).toISOString(), end_time: new Date(to).toISOString(),
          statistic_ids: energyIds, period: '5minute', types: ['change'],
        });
        if (Array.isArray(five?.[ids.charge]) && five[ids.charge].length) {
          const add = (eid, field) => (five?.[eid] || []).forEach(p => {
            if (p.change == null) return;
            const x = c.byT[p.start] = c.byT[p.start] || {};
            x[field] = (x[field] || 0) + Math.max(0, p.change * (factors[eid] ?? 1));
          });
          for (const t of Object.keys(c.byT)) if (+t >= from) delete c.byT[t];
          if (ids.charge) add(ids.charge, 'charge');
          if (ids.discharge) add(ids.discharge, 'discharge');
          if (ids.solar.every(id => checked.change.has(id))) ids.solar.forEach(id => add(id, 'solar'));
          if (ids.load.every(id => checked.change.has(id))) ids.load.forEach(id => add(id, 'load'));
          const hourStart = new Date(end); hourStart.setMinutes(0, 0, 0);
          c.until = Math.min(to, hourStart.getTime());   // the current hour is fetched again next time
        }
      }
      for (const t of Object.keys(c.byT)) if (+t < start.getTime() - 3600000) delete c.byT[t];
      if (Object.keys(c.byT).length) hours = _genergyBvSplitHours(hours, c.byT);
    } catch (e) { /* no short-term statistics: hourly */ }
  }
  const replay = checked.change.has(ids.charge)
    ? _genergyBatteryCostReplay(hours, cfg.pricing?.battery_value_solar === 'free') : null;
  return { replay, checked };
}

// Cached accessor: the last fetch result (or null while loading); onReady fires after a fetch
function _genergyBatteryCost(hass, cfg, onReady) {
  const ids = _genergyBvEntities(cfg, hass);
  const key = JSON.stringify([ids, cfg.pricing?.battery_value_solar || 'export', cfg.entities?.battery_capacity_kwh || '', cfg.entities?.battery_capacity || '']);
  let entry = _genergyBvCache[key];
  if (!entry || (!entry.pending && Date.now() - entry.fetchedAt > _GENERGY_BV_TTL)) {
    entry = _genergyBvCache[key] = { ...(entry || {}), pending: true, fetchedAt: Date.now(), listeners: new Set(entry?.listeners || []) };
    _genergyFetchBatteryCost(hass, cfg)
      .then(r => { entry.result = r; })
      .catch(err => { console.warn('Genergy: battery value statistics unavailable', err); entry.result = { replay: null, checked: null, failed: true }; })
      .finally(() => { entry.pending = false; entry.fetchedAt = Date.now(); entry.listeners.forEach(fn => { try { fn(); } catch (e) {} }); entry.listeners.clear(); });
  }
  if (onReady && entry.pending) entry.listeners.add(onReady);
  return entry.result || null;
}

// Everything the card and the settings preview show, for the current config + live states
function _genergyBatteryValue(hass, cfg, onReady) {
  const e = cfg.entities || {}, p = cfg.pricing || {};
  const mode = p.battery_value_mode || 'auto';
  const capKwh = _genergyBatteryKwh(hass, e);
  const soc = _genergyBvNum(hass, e.battery_soc);
  const reserveSet = p.battery_value_reserve !== '' && p.battery_value_reserve != null && isFinite(parseFloat(p.battery_value_reserve));
  const reserve = reserveSet ? Math.min(100, Math.max(0, parseFloat(p.battery_value_reserve))) : 0;
  const out = { mode, capKwh, soc, reserve, kwh: null, price: null, value: null, note: '', notes: [], shares: null, error: '', inputs: null };
  const ids = _genergyBvEntities(cfg, hass);
  const importNow = () => {
    out.price = _genergyPriceNow(hass, ids.importPrice);
    if (out.price == null) out.error = ids.importPrice ? `Import price ${ids.importPrice} is unavailable` : 'No import price entity: set one in Settings → Entities, or choose Fixed price';
  };
  if (mode === 'manual') {
    const v = parseFloat(p.battery_value_fixed);
    if (isFinite(v)) { out.price = v; out.note = 'fixed price'; } else out.error = 'Enter a fixed price in Settings → Pricing';
  } else if (mode === 'entity') {
    out.price = _genergyPriceNow(hass, p.battery_value_entity);
    out.note = 'price entity';
    if (out.price == null) out.error = p.battery_value_entity ? `Price entity ${p.battery_value_entity} is unavailable` : 'Pick a price entity in Settings → Pricing';
  } else if (mode === 'import') {
    importNow(); out.note = 'at the current import price';
  } else if (mode === 'export') {
    out.price = _genergyPriceNow(hass, ids.exportPrice); out.note = 'at the current export price';
    if (out.price == null) out.error = ids.exportPrice ? `Export price ${ids.exportPrice} is unavailable` : 'No export price entity: set one in Settings → Entities';
  } else {
    const r = hass?.connection && ids.importPrice && ids.charge ? _genergyBatteryCost(hass, cfg, onReady) : null;
    out.inputs = _genergyBvInputs(hass, cfg, r?.checked || null);
    const missing = out.inputs.filter(i => i.status !== 'ok');
    if (!ids.importPrice) { importNow(); }
    else if (ids.charge && !r) { out.note = 'calculating…'; }
    else if (r?.replay) {
      out.price = r.replay.avg; out.shares = { grid: r.replay.gridShare, solar: r.replay.solarShare };
      out.note = `average cost, last ${_GENERGY_BV_DAYS} days`;
      out.notes = missing.filter(i => !i.required || i.id === 'import').map(i => `${i.label}: ${i.effect}`);
    } else {
      // Automatic can't run: be explicit about why, use the current import price
      importNow();
      const why = !ids.charge ? 'no Battery Charge Today entity'
        : r?.failed ? 'statistics request failed'
        : r?.checked && !r.checked.change.has(ids.charge) ? `${ids.charge} has no energy statistics`
        : `no battery charge in the last ${_GENERGY_BV_DAYS} days`;
      out.note = `current import price (automatic: ${why})`;
    }
  }
  if (capKwh == null) out.error = 'Battery capacity unknown: set Battery Capacity in Settings → Entities, or Manual Capacity (kWh) in Settings → Features → Battery';
  else if (soc == null) out.error = e.battery_soc ? `Battery SoC ${e.battery_soc} is unavailable` : 'Set the Battery SoC entity in Settings → Entities';
  if (!out.error) {
    out.kwh = Math.max(0, (soc - reserve) / 100) * capKwh;
    if (out.price != null) out.value = out.kwh * out.price;
  }
  return out;
}

class SigenergyBatteryValueCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._hass = null;
    this._config = {};
    this._expanded = false;
    this._lastSig = '';
  }
  setConfig(config) { this._config = config || {}; }
  getCardSize() { return 1; }
  static getStubConfig() { return {}; }
  set hass(hass) { this._hass = hass; this._render(); }
  connectedCallback() {
    const store = window.SigenergyConfig;
    if (store && !this._unsub) this._unsub = store.subscribe(() => { this._lastSig = ''; this._render(); });
    this._render();
  }
  disconnectedCallback() { if (this._unsub) { this._unsub(); this._unsub = null; } }

  _render() {
    if (!this.shadowRoot || !this._hass) return;
    const cfg = window.SigenergyConfig?.get?.() || {};
    const cur = cfg.pricing?.currency || '€';
    const d = _genergyBatteryValue(this._hass, cfg, () => { this._lastSig = ''; this._render(); });
    const dark = (window._sigenergyResolveTheme ? window._sigenergyResolveTheme(this._hass) : 'dark') !== 'light';
    const money = (v, dp) => (v < 0 ? '-' : '') + cur + Math.abs(v).toFixed(dp);
    const main = d.value != null ? money(d.value, 2) : (d.error ? '—' : '…');
    const sub = d.error ? d.error
      : (d.kwh != null && d.price != null ? `${d.kwh.toFixed(1)} kWh × ${money(d.price, 3)}/kWh` : d.note);
    const shares = d.shares ? `${Math.round(d.shares.solar * 100)}% solar · ${Math.round(d.shares.grid * 100)}% grid` : '';
    const detail = d.error ? '' : [[d.note, shares, d.reserve > 0 ? `above ${d.reserve}% reserve` : ''].filter(Boolean).join(' · '), ...(d.notes || [])].filter(Boolean).join('. ');
    const sig = [main, sub, detail, dark, this._expanded].join('|');
    if (sig === this._lastSig) return;
    this._lastSig = sig;
    const accent = dark ? '#7fb3ff' : '#3d7bd9';
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; min-width: 0; }
        .card {
          display: flex; align-items: center; gap: 12px; box-sizing: border-box; height: 100%;
          padding: 12px; border-radius: 16px; cursor: pointer; overflow: hidden;
          background: ${dark ? 'linear-gradient(135deg, rgba(127,179,255,0.12), rgba(45,52,81,0.5))' : 'linear-gradient(135deg, rgba(61,123,217,0.08), rgba(255,255,255,0.9))'};
          border: 1px solid ${dark ? 'rgba(127,179,255,0.2)' : 'rgba(61,123,217,0.2)'};
          box-shadow: ${dark ? '0 4px 16px rgba(127,179,255,0.1), inset 0 1px 0 rgba(127,179,255,0.1)' : '0 2px 12px rgba(61,123,217,0.1)'};
          backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
          color: var(--primary-text-color, ${dark ? '#e0e4ec' : '#1a1f2e'});
        }
        .icon {
          flex: 0 0 auto; width: 42px; height: 42px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          background: ${dark ? 'rgba(127,179,255,0.2)' : 'rgba(61,123,217,0.15)'};
        }
        ha-icon { color: ${accent}; --mdc-icon-size: 22px; }
        .text { min-width: 0; flex: 1 1 auto; }
        .primary { font-size: 14px; font-weight: 700; line-height: 1.3; }
        .value { font-size: 18px; font-weight: 600; color: ${accent}; line-height: 1.35; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .sub { font-size: 11px; color: var(--secondary-text-color, #8892a4); line-height: 1.3; overflow-wrap: anywhere; }
        .detail { display: ${this._expanded ? 'block' : 'none'}; margin-top: 2px; }
      </style>
      <div class="card" role="button" tabindex="0" title="${(sub + (detail ? ' · ' + detail : '')).replace(/"/g, '&quot;')}">
        <div class="icon"><ha-icon icon="mdi:battery-heart-variant"></ha-icon></div>
        <div class="text">
          <div class="primary">Battery Value</div>
          <div class="value">${main}</div>
          <div class="sub">${sub}</div>
          ${detail ? `<div class="sub detail">${detail}</div>` : ''}
        </div>
      </div>`;
    const card = this.shadowRoot.querySelector('.card');
    const toggle = () => { this._expanded = !this._expanded; this._lastSig = ''; this._render(); };
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(); } });
  }
}

window.__sigCardClasses = window.__sigCardClasses || {};
window.__sigCardClasses['sigenergy-battery-value-card'] = SigenergyBatteryValueCard;
if (!customElements.get('sigenergy-battery-value-card')) {
  customElements.define('sigenergy-battery-value-card', SigenergyBatteryValueCard);
}

// ═══════════════════════════════════════════════════════════
// Settings Card (Lit Element)
// ═══════════════════════════════════════════════════════════

class SigenergySettingsCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._activeTab = parseInt(sessionStorage.getItem('genergy_settings_tab') || '0') || 0;
    this._config = {};
    this._hass = null;
    this._pathEditorOn = false;
    this._zoneEditorOn = false;
    this._labelEditorOn = false;
    this._assetEditorOn = false;
    this._pathEditorChecked = false;
    this._draftProfileNames = {};
  }

  set hass(hass) {
    const firstHass = !this._hass;
    this._hass = hass;
    // Provide hass to the config store for permanent HA-based storage
    const store = window.SigenergyConfig;
    if (store && hass) {
      if (typeof store.setHass === 'function') {
        store.setHass(hass);
      } else {
        store._hass = hass;
      }
    }
    // Check path editor state once
    if (!this._pathEditorChecked && hass) {
      this._pathEditorChecked = true;
      this._checkPathEditorState();
    }
    // First hass → full render. Subsequent hass updates → only update state badges inline.
    // This prevents full DOM teardown/rebuild on every HA state push, which was
    // destroying event listeners mid-click and causing sluggish/missed toggles.
    if (firstHass) {
      this._render();
    } else {
      this._updateStateBadges();
    }
  }

  _updateStateBadges() {
    if (!this.shadowRoot) return;
    this.shadowRoot.querySelectorAll('.row-state[data-entity]').forEach(badge => {
      const entityId = badge.dataset.entity;
      const state = this._getState(entityId);
      if (badge.textContent !== state) {
        badge.textContent = state;
        badge.className = 'row-state' + (state.startsWith('❌') ? ' err' : '');
      }
    });
  }

  setConfig(config) {
    this._config = config;
  }

  static getConfigElement() { return document.createElement('div'); }
  static getStubConfig() { return {}; }
  getCardSize() { return 8; }

  _getState(entityId) {
    if (!this._hass || !entityId) return 'N/A';
    const s = this._hass.states[entityId];
    if (!s) return '❌ Not found';
    const u = s.attributes.unit_of_measurement || '';
    // Round numeric values to reasonable precision for the settings view
    const raw = s.state;
    const num = parseFloat(raw);
    if (!isNaN(num) && isFinite(num) && String(num) === raw.trim()) {
      // Convert MWh → kWh and Wh → kWh for clearer energy display
      if (u === 'MWh') return `${(num * 1000).toFixed(2)} kWh`;
      if (u === 'Wh') return `${(num / 1000).toFixed(2)} kWh`;
      // Convert MW → kW for clearer power display
      if (u === 'MW') return `${(num * 1000).toFixed(2)} kW`;
      let decimals;
      if (u === 'V' || u === 'W' || u === 'VA') decimals = 1;
      else if (u === 'kW' || u === 'kWh') decimals = 2;
      else if (u === '%') decimals = 0;
      else if (u === '°C' || u === '°F') decimals = 1;
      else decimals = Math.abs(num) >= 100 ? 1 : 2;
      return `${num.toFixed(decimals)}${u ? ' ' + u : ''}`;
    }
    return `${raw}${u ? ' ' + u : ''}`;
  }

  // ── Extra (user-defined) power lines on the house card ─────────────────────
  static get CUSTOM_LINE_COLORS() { return ['#00bcd4', '#b388ff', '#ffc107', '#8bc34a', '#ff7043', '#90a4ae']; }

  _renderCustomLinesSection(cfg) {
    const lines = Array.isArray(cfg.custom_lines) ? cfg.custom_lines : [];
    const pal = SigenergySettingsCard.CUSTOM_LINE_COLORS;
    const states = this._hass?.states || {};
    const powerIds = Object.keys(states).filter(id => id.startsWith('sensor.') &&
      /^(W|kW|MW)$/.test(states[id]?.attributes?.unit_of_measurement || '')).sort();
    const inputStyle = 'background:var(--card-background-color,#1a1f2e);color:var(--primary-text-color,#e0e6f0);border:1px solid var(--divider-color,#2d3451);border-radius:6px;padding:4px 6px;font-size:11px;';
    const rows = lines.map((l, i) => {
      const st = l.entity ? states[l.entity] : null;
      const unit = st?.attributes?.unit_of_measurement || '';
      const warn = !l.entity ? 'No sensor: drawn as a plain cable, without flow or label.'
        : !st ? 'Entity not found.'
        : !/^(W|kW|MW)$/.test(unit) ? `This entity is in ${this._esc(unit || 'no unit')}; a power sensor in W or kW is expected.` : '';
      return `
        <div class="cl-row" style="display:grid;grid-template-columns:1fr 1.6fr 34px 30px;gap:6px;align-items:center;margin-top:6px;">
          <input class="cl-field" data-idx="${i}" data-field="name" type="text" value="${this._esc(l.name || '')}" placeholder="Name, e.g. Hot water" style="${inputStyle}" />
          <input class="cl-field" data-idx="${i}" data-field="entity" type="text" list="cl-power-entities" value="${this._esc(l.entity || '')}" placeholder="sensor.…_power" style="${inputStyle}" />
          <input class="cl-field" data-idx="${i}" data-field="color" type="color" value="${this._esc(l.color || pal[i % pal.length])}" title="Line colour" style="width:34px;height:26px;padding:0;border:none;background:none;cursor:pointer;" />
          <button class="cl-remove" data-idx="${i}" title="Remove this line" style="height:26px;background:rgba(231,76,60,0.12);border:1px solid rgba(231,76,60,0.35);border-radius:6px;color:#e74c3c;cursor:pointer;">✕</button>
        </div>
        ${warn ? `<div style="font-size:10px;color:#f39c12;padding:2px 0 0 4px;">⚠️ ${warn}</div>` : ''}`;
    }).join('');
    return `
      <div class="section">
        <div class="section-title">〰️ Extra Power Lines</div>
        <div style="font-size:10px;color:#666;margin-bottom:6px;line-height:1.45;">Add your own flow lines to the house card, e.g. a Shelly-monitored hot water tank or a pool pump. Each line gets a label with its live power and an animated flow: positive power flows out of the house along the line, negative power flows back. New lines start as a short stub: draw the real route with the <b>Cable Path Editor</b> and move the label with the <b>Label Position Editor</b> (Developer section below). These lines show on the house card only, not in the Sankey.</div>
        ${rows}
        <datalist id="cl-power-entities">${powerIds.map(id => `<option value="${this._esc(id)}">${this._esc(states[id]?.attributes?.friendly_name || '')}</option>`).join('')}</datalist>
        <button id="cl-add" style="margin-top:8px;width:100%;padding:8px;background:rgba(0,212,184,0.12);border:1px solid rgba(0,212,184,0.3);border-radius:8px;color:#00d4b8;font-size:11px;font-weight:600;cursor:pointer;" ${lines.length >= 6 ? 'disabled title="Up to 6 lines"' : ''}>➕ Add Power Line</button>
      </div>`;
  }

  _bindCustomLines(el) {
    const commit = (mutate) => {
      const cfg2 = this._storeGet();
      cfg2.custom_lines = Array.isArray(cfg2.custom_lines) ? cfg2.custom_lines.map(l => ({ ...l })) : [];
      mutate(cfg2.custom_lines);
      this._storeSave(cfg2);
      // Rebuild so the house card picks the lines up (same as a feature toggle).
      const done = () => this._render();
      if (this._hass) this._buildDashboard().then(done).catch(err => { console.error('Dashboard rebuild failed:', err); done(); });
      else done();
    };
    el.querySelector('#cl-add')?.addEventListener('click', () => commit(lines => {
      if (lines.length >= 6) return;
      const pal = SigenergySettingsCard.CUSTOM_LINE_COLORS;
      const used = new Set(lines.map(l => l.id));
      let id; do { id = Math.random().toString(36).slice(2, 8); } while (used.has(id));
      lines.push({ id, name: `Power line ${lines.length + 1}`, entity: '', color: pal[lines.length % pal.length] });
    }));
    el.querySelectorAll('.cl-remove').forEach(btn => btn.addEventListener('click', () => commit(lines => {
      lines.splice(parseInt(btn.dataset.idx, 10), 1);
    })));
    el.querySelectorAll('.cl-field').forEach(inp => inp.addEventListener('change', () => commit(lines => {
      const l = lines[parseInt(inp.dataset.idx, 10)];
      if (l) l[inp.dataset.field] = inp.value.trim();
    })));
  }

  _storeGet() { return window.SigenergyConfig.get(); }

  _storeSave(data) {
    const store = window.SigenergyConfig;
    if (typeof store.save === 'function') { store.save(data); }
    else { store._save(data); store._notify(); }
  }

  /**
   * Check if an entity is cumulative (total_increasing with large state),
   * and if so, create a daily utility_meter helper via HA config flow API.
   * Returns { isCumulative, dailyEntity } where dailyEntity is the utility meter entity_id.
   */
  async _ensureDailyMeter(sourceEntityId, meterName, { force = false } = {}) {
    if (!this._hass || !sourceEntityId) return { isCumulative: false, dailyEntity: sourceEntityId };

    const stateObj = this._hass.states[sourceEntityId];
    if (!stateObj) return { isCumulative: false, dailyEntity: sourceEntityId };

    // Only lifetime counters get a daily helper: decided from whether the counter resets
    // each day (statistics), falling back to its size when there is no history yet.
    // `force`: the user clicked Create Daily Helper.
    if (!force) {
      const verdict = await _genergyIsLifetimeCounter(this._hass, sourceEntityId, meterName, this._storeGet());
      if (!verdict.lifetime) return { isCumulative: false, dailyEntity: sourceEntityId };
    }

    // Check if a daily utility meter already exists for this source
    const expectedPrefix = 'sensor.genergy_' + meterName + '_daily';
    const existingMeter = Object.keys(this._hass.states).find(k => k.startsWith(expectedPrefix) || k === expectedPrefix);
    if (existingMeter) {
      return { isCumulative: true, dailyEntity: existingMeter };
    }

    // Create utility_meter via config_entries flow (HA helper, using REST API)
    try {
      const friendlyName = 'Genergy ' + meterName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) + ' Daily';

      // Step 1: Start the config flow for utility_meter
      const flowResult = await this._hass.callApi('POST', 'config/config_entries/flow', {
        handler: 'utility_meter',
        show_advanced_options: false
      });

      if (flowResult && flowResult.flow_id) {
        // Step 2: Submit the form with utility meter config
        const createResult = await this._hass.callApi('POST', 'config/config_entries/flow/' + flowResult.flow_id, {
          name: friendlyName,
          source: sourceEntityId,
          cycle: 'daily',
          offset: 0,
          net_consumption: false,
          tariffs: [],
          always_available: true,
          periodically_resetting: false,
        });

        if (createResult && createResult.type === 'create_entry') {
          console.log('Created utility meter:', friendlyName, 'from', sourceEntityId);
          // Wait a moment for HA to register the new entity
          await new Promise(r => setTimeout(r, 3000));
          // Try to force-initialize by requesting a state update on the source entity
          try { await this._hass.callService('homeassistant', 'update_entity', { entity_id: sourceEntityId }); } catch(e) {}
          await new Promise(r => setTimeout(r, 1000));
          // Find the newly created entity
          const newMeter = Object.keys(this._hass.states).find(k =>
            k.includes('genergy_' + meterName) && k.includes('daily')
          );
          return { isCumulative: true, dailyEntity: newMeter || expectedPrefix };
        }
      }
    } catch (err) {
      console.warn('Failed to create utility meter for', sourceEntityId, err);
    }

    // Fallback: return the source entity with cumulative flag
    return { isCumulative: true, dailyEntity: sourceEntityId };
  }

  _evDetectKeywords() {
    return ['ev', 'electric_vehicle', 'electric vehicle', 'charger', 'wallbox', 'laadpaal',
      'tesla', 'teslemetry', 'charging', 'zaptec', 'easee', 'ocpp', 'juicebox', 'grizzl-e',
      'grizzl_e', 'chargepoint', 'emporia', 'openevse', 'zappi', 'myenergi', 'go-e', 'go_e',
      'keba', 'fronius_wattpilot', 'wattpilot', 'pulsar', 'copper', 'evnex', 'podpoint',
      'rolec', 'ohme', 'hypervolt', 'alfen', 'evbox', 'schneider_evlink',
      'siemens_versicharge', 'nrgkick', 'warp', 'wall_connector', 'charge_cable',
      'charge_port', 'bmw_connected', 'fordpass', 'bluelink', 'kia_uvo', 'volkswagen',
      'we_connect', 'cupra', 'skoda', 'renault', 'nissan_leaf', 'polestar', 'volvo',
      'hyundai', 'ioniq', 'kona', 'kia', 'ev6', 'niro', 'audi', 'porsche', 'mercedes',
      'mini', 'fiat', 'peugeot', 'opel', 'vauxhall', 'citroen', 'mg_ev', 'mg4',
      'byd_car', 'atto', 'dolphin', 'ora', 'smart_ev'];
  }

  _entityText(entityId) {
    const st = this._hass?.states?.[entityId];
    return (entityId + ' ' + (st?.attributes?.friendly_name || '')).toLowerCase();
  }

  _matchesEvEntity(entityId) {
    const text = this._entityText(entityId);
    return this._evDetectKeywords().some(k => text.includes(k));
  }

  _evEntityPrefix(entityId) {
    const id = (entityId || '').toLowerCase();
    const cut = id.search(/_(charger|charging|charge|status|state|power|energy|battery|range|soc|plug|plugged|cable|connector|vehicle|session|added|total|level)/);
    return cut > 8 ? id.slice(0, cut + 1) : '';
  }

  _isLikelyNonEvSystemEntity(entityId) {
    const text = this._entityText(entityId);
    if (/(tesla|teslemetry|ev|electric_vehicle|wallbox|wall_connector|zappi|myenergi|easee|zaptec|ocpp|go_e|go-e|keba|openevse|wattpilot|chargepoint|alfen|evbox|ohme|hypervolt|podpoint|rolec|juicebox|emporia|grizzl|nrgkick|warp|volkswagen|we_connect|cupra|skoda|renault|nissan_leaf|polestar|volvo|bmw_connected|fordpass|bluelink|kia_uvo|hyundai|ioniq|kona|kia|ev6|niro|audi|porsche|mercedes|mini|fiat|peugeot|opel|vauxhall|citroen|mg_ev|mg4|byd_car|atto|dolphin|ora|smart_ev)/.test(text)) {
      return false;
    }
    return /(inverter|deye|sigen|sunsynk|goodwe|solax|victron|huawei|luna|pylontech|byd|home_battery|house_battery|battery_monitor|bms|grid|solar|pv|load|home_load|heat_pump|boiler|emhass|mpc|haeo)/.test(text);
  }

  _pickBestEntity(candidates, preferredTerms = []) {
    if (!candidates.length) return null;
    const score = (entityId) => {
      const text = this._entityText(entityId);
      let total = 0;
      preferredTerms.forEach((term, idx) => { if (text.includes(term)) total += 100 - idx; });
      if (text.includes('dummy')) total += 5;
      return total;
    };
    return [...candidates].sort((a, b) => score(b) - score(a) || a.localeCompare(b))[0];
  }

  async _autoDetectEvEntities(cfg2, found, prefs = null) {
    if (!this._hass?.states) return 0;
    const allKeys = Object.keys(this._hass.states);
    const isSensor = (entityId) => entityId.startsWith('sensor.');
    const unitOf = (entityId) => this._hass.states[entityId]?.attributes?.unit_of_measurement || '';
    const deviceClassOf = (entityId) => this._hass.states[entityId]?.attributes?.device_class || '';
    const prefixes = new Set();
    for (const key of allKeys) {
      if (this._matchesEvEntity(key) && !this._isLikelyNonEvSystemEntity(key)) {
        const prefix = this._evEntityPrefix(key);
        if (prefix) prefixes.add(prefix);
      }
    }
    const sameEvDevice = (entityId) => {
      if (this._matchesEvEntity(entityId) && !this._isLikelyNonEvSystemEntity(entityId)) return true;
      const lower = entityId.toLowerCase();
      return [...prefixes].some(prefix => prefix && lower.startsWith(prefix));
    };
    const rememberPrefix = (entityId) => {
      const prefix = this._evEntityPrefix(entityId);
      if (prefix) prefixes.add(prefix);
    };
    let detected = 0;

    let energyEntity = null;
    const devs = prefs?.device_consumption || [];
    const evDevices = devs.filter(d => {
      const text = ((d.name || '') + ' ' + (d.stat_consumption || '')).toLowerCase();
      return this._evDetectKeywords().some(k => text.includes(k));
    });
    if (evDevices.length > 0) {
      energyEntity = evDevices[0].stat_consumption;
    }
    if (!energyEntity) {
      const energyCandidates = allKeys.filter(k => {
        const unit = unitOf(k);
        return isSensor(k) && sameEvDevice(k) &&
          (['kWh', 'MWh', 'Wh'].includes(unit) || deviceClassOf(k) === 'energy');
      });
      energyEntity = this._pickBestEntity(energyCandidates, ['today', 'daily', 'energy', 'consumption', 'total']);
    }
    if (energyEntity && !cfg2.entities.ev_energy_today) {
      rememberPrefix(energyEntity);
      const result = await this._ensureDailyMeter(energyEntity, 'ev_energy');
      cfg2.entities.ev_energy_today = energyEntity;
      cfg2.features.ev_energy_is_cumulative = result.isCumulative;
      if (result.isCumulative && result.dailyEntity !== energyEntity) cfg2.entities.ev_energy_daily_meter = result.dailyEntity;
      cfg2.features.show_ev_in_sankey = true;
      found.push('EV energy: ' + energyEntity + (result.isCumulative && result.dailyEntity !== energyEntity ? ' → ' + result.dailyEntity : ''));
      detected++;
    }

    const powerEntity = this._pickBestEntity(allKeys.filter(k => {
      const unit = unitOf(k);
      const text = this._entityText(k);
      return isSensor(k) && sameEvDevice(k) && !this._isLikelyNonEvSystemEntity(k) &&
        (unit === 'W' || unit === 'kW' || deviceClassOf(k) === 'power') &&
        !/(energy|today|daily|total|voltage|current|soc|range)/.test(text);
    }), ['charger_power', 'charging_power', 'active_power', 'power']);
    if (powerEntity && !cfg2.entities.ev_charger_power) {
      rememberPrefix(powerEntity);
      cfg2.entities.ev_charger_power = powerEntity;
      found.push('EV charger power: ' + powerEntity);
      detected++;
    }

    const stateEntity = this._pickBestEntity(allKeys.filter(k => {
      const text = this._entityText(k);
      return sameEvDevice(k) && !this._isLikelyNonEvSystemEntity(k) &&
        /(^sensor\.|^binary_sensor\.|^switch\.|^select\.)/.test(k) &&
        /(state|status|connected|connection|plugged|plug|cable|charge_cable|charging_mode|charging|mode)/.test(text) &&
        !/(power|energy|voltage|current|soc|range|temperature)/.test(text);
    }), ['vehicle_connected', 'charger_state', 'charging_status', 'charge_cable', 'plugged', 'connected', 'cable', 'status', 'state']);
    if (stateEntity && !cfg2.entities.ev_charger_state) {
      rememberPrefix(stateEntity);
      cfg2.entities.ev_charger_state = stateEntity;
      found.push('EV charger state: ' + stateEntity);
      detected++;
    }

    const socEntity = this._pickBestEntity(allKeys.filter(k => {
      const text = this._entityText(k);
      return isSensor(k) && sameEvDevice(k) && unitOf(k) === '%' &&
        /(soc|state_of_charge|battery|charge_level)/.test(text) &&
        !/(charger|limit|max|min|backup|reserve)/.test(text);
    }), ['soc', 'state_of_charge', 'battery_level', 'charge_level']);
    if (socEntity && !cfg2.entities.ev_soc) {
      rememberPrefix(socEntity);
      cfg2.entities.ev_soc = socEntity;
      found.push('EV SoC: ' + socEntity);
      detected++;
    }

    const rangeEntity = this._pickBestEntity(allKeys.filter(k => {
      const text = this._entityText(k);
      return isSensor(k) && sameEvDevice(k) && /(range|remaining_distance|distance_to_empty)/.test(text) &&
        ['km', 'mi', 'miles'].includes(unitOf(k));
    }), ['range', 'remaining_distance', 'distance_to_empty']);
    if (rangeEntity && !cfg2.entities.ev_range) {
      cfg2.entities.ev_range = rangeEntity;
      found.push('EV range: ' + rangeEntity);
      detected++;
    }

    if (cfg2.entities.ev_charger_power || cfg2.entities.ev_charger_state) {
      cfg2.features.ev_vehicle_auto = true;
      cfg2.features.ev_vehicle = false;
      cfg2.features.ev_charger = false;
      if (cfg2.features.ev_vehicle_power_threshold == null) cfg2.features.ev_vehicle_power_threshold = 100;
    }
    if (detected > 0) this._storeSave(cfg2);
    return detected;
  }

  /**
   * Check which required HACS frontend cards are missing.
   * Returns an array of { name, tag, hacs, purpose } objects for missing cards.
   */
  _checkPrerequisites() {
    const REQUIRED_CARDS = [
      { name: 'Layout Card', tag: 'layout-card', hacs: 'layout-card', repo: 'thomasloven/lovelace-layout-card', hacsId: '156434866', owner: 'thomasloven', repository: 'lovelace-layout-card', purpose: 'Responsive grid layout' },
      { name: 'ApexCharts Card', tag: 'apexcharts-card', hacs: 'apexcharts-card', repo: 'RomRider/apexcharts-card', hacsId: '331701152', owner: 'RomRider', repository: 'apexcharts-card', purpose: 'Energy time-series charts' },
      { name: 'Mushroom Cards', tag: 'mushroom-template-card', hacs: 'mushroom', repo: 'piitaya/lovelace-mushroom', hacsId: '444350375', owner: 'piitaya', repository: 'lovelace-mushroom', purpose: 'Status pills and cards' },
      { name: 'Card Mod', tag: 'mod-card', hacs: 'lovelace-card-mod', repo: 'thomasloven/lovelace-card-mod', hacsId: '190927524', owner: 'thomasloven', repository: 'lovelace-card-mod', purpose: 'CSS styling injection' },
    ];
    const missing = [];
    for (const card of REQUIRED_CARDS) {
      if (!customElements.get(card.tag)) {
        missing.push(card);
      }
    }
    return missing;
  }

  _render() {
    const cfg = this._storeGet();
    const tab = this._activeTab;

    // Check prerequisites on first render
    const missingCards = this._checkPrerequisites();
    const prereqDismissed = localStorage.getItem('genergy_prereq_dismissed') === 'true';
    const showPrereqBanner = missingCards.length > 0 && !prereqDismissed;

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; }
        * { box-sizing: border-box; }
        .card {
          background: var(--ha-card-background, #22273a);
          border: 1px solid var(--divider-color, #2d3451);
          border-radius: 16px;
          padding: 16px;
          color: var(--primary-text-color, #fff);
          font-family: var(--ha-card-header-font-family, inherit);
        }
        h2 { margin: 0 0 12px; font-size: 18px; font-weight: 600; }
        .tabs {
          display: flex; gap: 2px;
          margin-bottom: 16px;
          border-bottom: 1px solid var(--divider-color, #2d3451);
          padding-bottom: 0;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        .tab {
          padding: 10px 14px;
          cursor: pointer;
          font-size: 13px; font-weight: 500;
          color: var(--secondary-text-color, #8892a4);
          border: none; background: none;
          border-bottom: 2px solid transparent;
          white-space: nowrap;
          transition: color 0.2s, background 0.2s, border-bottom-color 0.2s;
        }
        .tab:hover { color: var(--primary-text-color, #fff); background: rgba(0,212,184,0.08); }
        .tab.active { color: #00d4b8; border-bottom-color: #00d4b8; }
        .section { margin-bottom: 16px; }
        .section-title {
          font-size: 12px; font-weight: 700; text-transform: uppercase;
          letter-spacing: 1.2px; color: #00d4b8;
          margin-bottom: 8px; padding-bottom: 4px;
          border-bottom: 1px solid rgba(0,212,184,0.2);
        }
        .row {
          display: flex; align-items: center; gap: 8px;
          margin-bottom: 6px; padding: 6px 8px;
          background: var(--secondary-background-color, rgba(45,52,81,0.4)); border-radius: 8px;
        }
        .row-label { min-width: 100px; max-width: 140px; font-size: 12px; color: var(--secondary-text-color, #8892a4); overflow: hidden; text-overflow: ellipsis; }
        .row-input {
          flex: 1; min-width: 0; width: 100%; background: var(--card-background-color, #1a1f2e);
          border: 1px solid var(--divider-color, #2d3451);
          border-radius: 6px; padding: 6px 10px;
          color: var(--primary-text-color, #fff);
          font-size: 11px; font-family: 'SF Mono', 'Fira Code', monospace;
          text-overflow: ellipsis;
        }
        .row-input:focus { outline: none; border-color: #00d4b8; }
        .row-state {
          min-width: 80px; text-align: right; font-size: 11px;
          font-weight: 600; color: #00d4b8; white-space: nowrap;
        }
        .row-state.err { color: #e74c3c; }
        .toggle-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 10px 12px; background: var(--secondary-background-color, rgba(45,52,81,0.4));
          border-radius: 8px; margin-bottom: 6px;
        }
        .toggle-text { flex: 1; }
        .toggle-name { font-size: 13px; color: var(--primary-text-color, #fff); }
        .toggle-desc { font-size: 11px; color: var(--secondary-text-color, #8892a4); margin-top: 2px; }
        .switch {
          width: 44px; height: 24px; border-radius: 12px;
          position: relative; cursor: pointer;
          transition: background 0.3s; flex-shrink: 0;
        }
        .switch.off { background: #3a4058; }
        .switch.on { background: #00d4b8; }
        .switch::after {
          content: ''; position: absolute;
          width: 20px; height: 20px; border-radius: 50%;
          background: white; top: 2px; left: 2px;
          transition: transform 0.3s;
        }
        .switch.on::after { transform: translateX(20px); }
        .price-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 14px; }
        .price-btn {
          padding: 12px 8px; border: 2px solid var(--divider-color, #2d3451);
          border-radius: 10px; background: var(--card-background-color, #1a1f2e);
          color: var(--primary-text-color, #fff);
          cursor: pointer; text-align: center; font-size: 13px;
          font-weight: 500; transition: border-color 0.2s, background 0.2s;
        }
        .price-btn:hover { border-color: #00d4b8; }
        .price-btn.active { border-color: #00d4b8; background: rgba(0,212,184,0.12); }
        .save-btn {
          display: block; width: 100%; padding: 12px;
          margin-top: 14px; background: #00d4b8; color: #1a1f2e;
          border: none; border-radius: 8px; font-size: 14px;
          font-weight: 700; cursor: pointer; transition: opacity 0.2s;
          letter-spacing: 0.5px;
        }
        .save-btn:hover { opacity: 0.88; }
        select.row-input { cursor: pointer; }
        .entity-input-wrap { position: relative; flex: 1; min-width: 0; }
        .entity-dropdown {
          position: absolute; left: 0; right: 0; top: 100%;
          background: var(--card-background-color, #1a1f2e);
          border: 1px solid var(--divider-color, #ccc);
          border-radius: 4px; max-height: 200px; overflow-y: auto;
          z-index: 9999; box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          display: none;
        }
        .entity-dropdown.open { display: block; }
        .entity-dropdown-item {
          padding: 6px 8px; cursor: pointer; font-size: 12px;
          border-bottom: 1px solid var(--divider-color, #2d3451);
        }
        .entity-dropdown-item:hover { background: var(--primary-color, #03a9f4); color: #fff; }
        .entity-dropdown-item .entity-name { font-weight: 500; }
        .entity-dropdown-item .entity-state { opacity: 0.6; font-size: 11px; margin-left: 6px; }
        .section-detect-btn {
          background: none; border: 1px solid rgba(0,212,184,0.3); border-radius: 4px;
          color: #00d4b8; cursor: pointer; font-size: 11px; padding: 2px 6px;
          margin-left: 8px; transition: background 0.2s, border-color 0.2s;
        }
        .section-detect-btn:hover { background: rgba(0,212,184,0.15); border-color: #00d4b8; }
        .candidate-picker {
          margin-top: 4px; padding: 6px; background: rgba(0,212,184,0.05);
          border: 1px solid rgba(0,212,184,0.2); border-radius: 6px; font-size: 11px;
        }
        .candidate-picker .cp-header { color: #00d4b8; font-weight: 600; margin-bottom: 4px; }
        .candidate-item {
          display: flex; align-items: center; justify-content: space-between;
          padding: 4px 6px; margin: 2px 0; cursor: pointer; border-radius: 4px;
          background: rgba(255,255,255,0.03); border: 1px solid transparent;
          transition: background 0.2s, border-color 0.2s;
        }
        .candidate-item:hover { border-color: #00d4b8; background: rgba(0,212,184,0.1); cursor: pointer; }
        .candidate-item.cand-disabled { opacity: 0.5; cursor: help; }
        .candidate-item .ci-id { font-family: monospace; font-size: 10px; }
        .candidate-item .ci-fn { font-family: sans-serif; color: #8892a4; font-style: italic; }
        .candidate-item .ci-val { font-size: 10px; color: #8892a4; }
        .candidate-item .ci-badge {
          font-size: 9px; padding: 1px 4px; border-radius: 3px;
          background: rgba(230,126,34,0.2); color: #e67e22;
        }
        @media (max-width: 500px) {
          .row { flex-wrap: wrap; }
          .row-label { min-width: 100%; margin-bottom: 4px; }
          .row-state { min-width: 100%; text-align: left; margin-top: 4px; white-space: normal; overflow-wrap: anywhere; }
          .row-warn { margin-left: 0 !important; }
          .tabs { gap: 0; }
          .tab { flex: 1 1 auto; padding: 10px 6px; font-size: 12px; text-align: center; }
        }
        .prereq-banner {
          background: rgba(231,76,60,0.12);
          border: 1px solid rgba(231,76,60,0.4);
          border-radius: 10px;
          padding: 14px 16px;
          margin-bottom: 14px;
        }
        .prereq-banner h3 {
          margin: 0 0 8px; font-size: 14px; font-weight: 700;
          color: #e74c3c; display: flex; align-items: center; gap: 6px;
        }
        .prereq-banner p {
          margin: 0 0 10px; font-size: 12px; color: var(--secondary-text-color, #8892a4);
        }
        .prereq-list { list-style: none; padding: 0; margin: 0 0 10px; }
        .prereq-list li {
          display: flex; align-items: center; gap: 8px;
          padding: 6px 8px; margin-bottom: 4px;
          background: rgba(45,52,81,0.4); border-radius: 6px;
          font-size: 12px;
        }
        .prereq-list .card-name { font-weight: 600; color: #e74c3c; min-width: 130px; }
        .prereq-list .card-purpose { flex: 1; color: var(--secondary-text-color, #8892a4); }
        .prereq-list .card-link {
          color: #00d4b8; text-decoration: none; font-weight: 600; font-size: 11px;
          padding: 3px 8px; border: 1px solid rgba(0,212,184,0.4);
          border-radius: 4px; white-space: nowrap;
        }
        .prereq-list .card-link:hover { background: rgba(0,212,184,0.15); }
        .prereq-dismiss {
          background: none; border: 1px solid rgba(231,76,60,0.4);
          color: var(--secondary-text-color, #8892a4); font-size: 11px;
          padding: 4px 10px; border-radius: 4px; cursor: pointer;
        }
        .prereq-dismiss:hover { background: rgba(231,76,60,0.1); }
        .prereq-refresh {
          background: none; border: 1px solid rgba(0,212,184,0.4);
          color: #00d4b8; font-size: 11px;
          padding: 4px 10px; border-radius: 4px; cursor: pointer; margin-left: 6px;
        }
        .prereq-refresh:hover { background: rgba(0,212,184,0.1); }
      </style>

      <div class="card">
        <h2>⚙️ Genergy Settings</h2>
        ${showPrereqBanner ? `
        <div class="prereq-banner">
          <h3>⚠️ Missing Required Cards</h3>
          <p>The following HACS frontend plugins are required for the dashboard to work properly. Install them, then hard-refresh your browser (Ctrl+Shift+R).</p>
          <ul class="prereq-list">
            ${missingCards.map(c => `
              <li>
                <span class="card-name">${c.name}</span>
                <span class="card-purpose">${c.purpose}</span>
                <a class="card-link" href="https://my.home-assistant.io/redirect/hacs_repository/?owner=${c.owner}&repository=${c.repository}" target="_blank" rel="noopener">Install via HACS</a>
              </li>
            `).join('')}
          </ul>
          <p style="font-size:11px;color:var(--secondary-text-color,#8892a4);margin:0 0 10px;">
            Or open <a href="/hacs/integrations" target="_top" style="color:#00d4b8">HACS</a> and search for: ${missingCards.map(c => '<b>' + c.hacs + '</b>').join(', ')}
          </p>
          <button class="prereq-dismiss" id="prereq-dismiss">Dismiss</button>
          <button class="prereq-refresh" id="prereq-recheck">Re-check</button>
        </div>
        ` : ''}
        <div class="tabs">
          <button class="tab ${tab===0?'active':''}" data-tab="0">⚡ Entities</button>
          <button class="tab ${tab===1?'active':''}" data-tab="1">🔧 Features</button>
          <button class="tab ${tab===2?'active':''}" data-tab="2">💰 Pricing</button>
          <button class="tab ${tab===3?'active':''}" data-tab="3">🎨 Display</button>
        </div>
        <div id="content"></div>
        <div id="action-bar" style="margin-top:16px;padding-top:14px;border-top:2px solid rgba(0,212,184,0.3);">
          <div style="background:rgba(255,165,0,0.1);border:1px solid rgba(255,165,0,0.4);border-radius:10px;padding:10px 14px;margin-bottom:12px;display:flex;align-items:center;gap:10px;">
            <span style="font-size:20px;">⚠️</span>
            <div>
              <div style="font-size:12px;font-weight:700;color:#FFA500;">Don't forget to Apply!</div>
              <div style="font-size:11px;color:#8892a4;line-height:1.4;">After changing entities or features, click <b>Apply Settings to Dashboard</b> below to rebuild the dashboard with your new settings. Changes are saved automatically, but the dashboard only updates when you Apply.</div>
            </div>
          </div>
          <button class="save-btn" id="global-save-btn">💾 Save All Settings</button>
          <button class="save-btn" id="global-apply-btn" style="margin-top:8px;background:#3F51B5;">🔄 Apply Settings to Dashboard</button>
          <div id="global-apply-status" style="text-align:center;margin-top:8px;font-size:12px;color:#8892a4;display:none;"></div>
        </div>
      </div>
    `;

    // Tab clicks
    this.shadowRoot.querySelectorAll('.tab').forEach(btn => {
      btn.addEventListener('click', () => {
        this._activeTab = parseInt(btn.dataset.tab);
        try { sessionStorage.setItem('genergy_settings_tab', String(this._activeTab)); } catch(e) {}
        this._render();
      });
    });

    // Prerequisite banner buttons
    const dismissBtn = this.shadowRoot.getElementById('prereq-dismiss');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', () => {
        localStorage.setItem('genergy_prereq_dismissed', 'true');
        this._render();
      });
    }
    const recheckBtn = this.shadowRoot.getElementById('prereq-recheck');
    if (recheckBtn) {
      recheckBtn.addEventListener('click', () => {
        localStorage.removeItem('genergy_prereq_dismissed');
        this._render();
      });
    }

    const content = this.shadowRoot.getElementById('content');
    if (tab === 0) this._renderEntities(content, cfg);
    else if (tab === 1) this._renderFeatures(content, cfg);
    else if (tab === 2) this._renderPricing(content, cfg);
    else if (tab === 3) this._renderDisplay(content, cfg);

    // Global Save button
    const globalSaveBtn = this.shadowRoot.getElementById('global-save-btn');
    if (globalSaveBtn) {
      globalSaveBtn.addEventListener('click', () => {
        const cfg2 = this._storeGet();
        this._storeSave(cfg2);
        globalSaveBtn.textContent = '✅ Saved!';
        globalSaveBtn.style.background = '#2ecc71';
        setTimeout(() => {
          globalSaveBtn.textContent = '💾 Save All Settings';
          globalSaveBtn.style.background = '#00d4b8';
        }, 2000);
      });
    }

    // Global Apply to Dashboard button
    const globalApplyBtn = this.shadowRoot.getElementById('global-apply-btn');
    if (globalApplyBtn) {
      globalApplyBtn.addEventListener('click', async () => {
        const statusEl = this.shadowRoot.getElementById('global-apply-status');
        statusEl.style.display = 'block';
        statusEl.textContent = '⏳ Rebuilding dashboard...';
        statusEl.style.color = '#FFA500';
        globalApplyBtn.disabled = true;
        globalApplyBtn.style.opacity = '0.5';
        try {
          const ok = await this._buildDashboard();
          if (ok) {
            statusEl.textContent = '✅ Dashboard rebuilt! Refresh the page to see changes.';
            statusEl.style.color = '#2ecc71';
            globalApplyBtn.textContent = '✅ Applied!';
            globalApplyBtn.style.background = '#2ecc71';
          } else {
            statusEl.textContent = '❌ Failed to rebuild dashboard. Check console.';
            statusEl.style.color = '#e74c3c';
          }
        } catch (err) {
          statusEl.textContent = '❌ Error: ' + err.message;
          statusEl.style.color = '#e74c3c';
        }
        globalApplyBtn.disabled = false;
        globalApplyBtn.style.opacity = '1';
        setTimeout(() => {
          globalApplyBtn.textContent = '🔄 Apply Settings to Dashboard';
          globalApplyBtn.style.background = '#3F51B5';
        }, 3000);
      });
    }
  }

  // Per-device "is this already inside Load Energy Today?" switch (Sankey double-count guard).
  // Unset devices follow the pre-2.28.1 global home_includes_devices option (default on).
  _inLoadRow(dev, cfg) {
    const on = _genergyDeviceInLoad(cfg.features || {}, dev);
    return `
              <div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px;">
                <div>
                  <div style="font-size:11px;font-weight:600;color:${on ? '#aaa' : '#8892a4'};">🏠 Included in Load Energy Today</div>
                  <div style="font-size:10px;color:#8892a4;margin-top:1px;">On: your load sensor already counts this device (usual for an inverter's house load), so the Sankey subtracts it from Home instead of counting it twice. Turn off if it is wired outside what the load sensor measures.</div>
                  <div class="inload-warn" data-dev="${dev}" style="display:none;font-size:10px;color:#f39c12;margin-top:4px;"></div>
                </div>
                <div class="switch ${on ? 'on' : 'off'}" data-inload="${dev}" style="flex-shrink:0;margin-left:12px;"></div>
              </div>`;
  }

  // Warn when a device used more energy on some day than the whole load sensor: then the
  // load cannot include it. Only that direction can be detected from the numbers.
  // "Create Daily Helper" buttons (also the ones _checkLifetimeSlots adds later)
  _bindDailyHelperButtons(el) {
    el.querySelectorAll('.create-daily-helper-btn').forEach(btn => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', async (ev) => {
        ev.preventDefault();
        const key = btn.dataset.key;
        const source = btn.dataset.source;
        if (!key || !source) return;
        btn.disabled = true;
        btn.textContent = 'Creating...';
        const meterName = key.replace('_today', '').replace('_energy', '_energy').replace('_tariff', '');
        try {
          const result = await this._ensureDailyMeter(source, meterName, { force: true });
          if (result.isCumulative && result.dailyEntity) {
            const cfg2 = this._storeGet();
            cfg2.entities[key] = result.dailyEntity;
            this._storeSave(cfg2);
            // Try to force-initialize the utility meter by updating the source entity
            try { await this._hass.callService('homeassistant', 'update_entity', { entity_id: source }); } catch(e) {}
            btn.textContent = '✓ Created: ' + result.dailyEntity;
            btn.style.background = '#00d4b8';
            const infoDiv = document.createElement('div');
            infoDiv.style.cssText = 'font-size:10px;color:#8892a4;margin-top:4px;';
            infoDiv.textContent = 'ℹ️ Helper may show "unknown" until the source sensor updates (usually within minutes). This is normal.';
            btn.parentElement.appendChild(infoDiv);
            setTimeout(() => this._render(), 3000);
          } else {
            btn.textContent = 'Not needed (entity is already daily)';
            btn.style.background = '#8892a4';
          }
        } catch (err) {
          btn.textContent = '❌ Failed: ' + (err.message || 'Unknown error');
          btn.style.background = '#e74c3c';
        }
      });
    });
  }

  // Fill the "Lifetime entity detected" slots rendered by _entityRow
  async _checkLifetimeSlots(el) {
    const slots = [...el.querySelectorAll('.lifetime-slot')];
    if (!this._hass || !slots.length) return;
    const cfg = this._storeGet();
    await Promise.all(slots.map(async (slot) => {
      const id = slot.dataset.source, key = slot.dataset.key;
      const v = await _genergyIsLifetimeCounter(this._hass, id, key, cfg);
      if (!v.lifetime || !slot.isConnected) return;
      slot.outerHTML = `<div style="margin:-2px 0 4px 110px;padding:6px 10px;background:rgba(255,165,0,0.1);border:1px solid rgba(255,165,0,0.3);border-radius:6px;font-size:11px;color:#ffa726;">⚠️ Not a daily counter: ${isFinite(v.kwh) ? this._esc(String(Math.round(v.kwh))) + ' kWh now, ' : ''}${this._esc(v.why)}. <button class="create-daily-helper-btn" data-key="${this._esc(key)}" data-source="${this._esc(id)}" style="background:#FF8F00;color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-size:11px;margin-left:6px;">Create Daily Helper</button><br><span style="font-size:10px;color:#8892a4;margin-top:3px;display:inline-block;">ℹ️ Creates a utility meter helper that resets daily. May show <b>unknown</b> until the source sensor updates (usually within minutes).</span></div>`;
    }));
    this._bindDailyHelperButtons(el);
  }

  async _checkInLoad(el) {
    const cfg = this._storeGet(), f = cfg.features || {}, e = cfg.entities || {};
    const devs = _genergyDeviceEntities(f, e).filter(d => d.entity && _genergyDeviceInLoad(f, d.dev));
    const warns = el.querySelectorAll('.inload-warn');
    if (!this._hass || !e.load_energy_today || !devs.length || !warns.length) return;
    const ids = [e.load_energy_today, ...devs.map(d => d.entity)], key = ids.join(',');
    if (!this._inLoadCheck || this._inLoadCheck.key !== key || Date.now() - this._inLoadCheck.at > 3600000) {
      this._inLoadCheck = { key, at: Date.now(), res: (async () => {
        const end = new Date(); end.setHours(0, 0, 0, 0);
        const stats = await this._hass.connection.sendMessagePromise({
          type: 'recorder/statistics_during_period', start_time: new Date(end.getTime() - 7 * 86400000).toISOString(),
          end_time: end.toISOString(), statistic_ids: ids, period: 'day', types: ['change'],
        });
        const day = (id) => { const k = _genergyKwhFactor(this._hass, id), o = {}; (stats[id] || []).forEach(p => { if (p.change != null) o[p.start] = p.change * k; }); return o; };
        const load = day(e.load_energy_today), out = {};
        for (const d of devs) {
          const dv = day(d.entity);
          const bad = Object.keys(dv).filter(t => load[t] != null && dv[t] >= 0.5 && dv[t] > load[t] + 0.1);
          if (bad.length) out[d.dev] = bad.length;
        }
        return out;
      })().catch(() => ({})) };
    }
    const res = await this._inLoadCheck.res;
    warns.forEach(w => {
      const n = res[w.dataset.dev];
      w.style.display = n ? '' : 'none';
      if (n) w.textContent = `⚠ On ${n} of the last 7 days this device used more energy than Load Energy Today in total, so your load sensor probably does not include it. Consider turning this off.`;
    });
  }

  _entityRow(label, key, entities) {
    const id = entities[key] || '';
    const state = this._getState(id);
    const isErr = state.startsWith('❌');
    const candidates = this._candidates && this._candidates[key] ? this._candidates[key] : [];
    const candidateHTML = candidates.length > 1 || (candidates.length > 0 && !id) ? `
      <div class="candidate-picker" data-cand-key="${key}">
        <div class="cp-header">Choose entity:</div>
        ${candidates.map(c => `<div class="candidate-item${c.disabled ? ' cand-disabled' : ''}" data-cand-id="${this._esc(c.id)}"><span class="ci-id">${this._esc(c.id)}${c.friendly_name ? ' <span class="ci-fn">(' + this._esc(c.friendly_name) + ')</span>' : ''}</span><span class="ci-val">= ${this._esc(String(c.value))}${c.unit ? ' ' + this._esc(c.unit) : ''}</span>${c.disabled ? '<span class="ci-badge">disabled</span>' : ''}</div>`).join('')}
      </div>` : '';
    // Daily energy field fed by a lifetime counter → offer a daily helper. Decided async
    // (does the counter reset each day?) and filled in by _checkLifetimeSlots after render.
    let helperHTML = '';
    const dailyKeys = ['solar_energy_today','third_party_pv_energy_today','load_energy_today','battery_charge_today','battery_discharge_today','grid_import_today','grid_export_today','ev_energy_today','heat_pump_energy_today','grid_import_high_tariff','grid_import_low_tariff','grid_export_high_tariff','grid_export_low_tariff'];
    // EV / heat pump fields with "cumulative" on already read their daily meter
    const f0 = this._storeGet().features || {};
    const usesMeter = (key === 'ev_energy_today' && f0.ev_energy_is_cumulative && entities.ev_energy_daily_meter)
      || (key === 'heat_pump_energy_today' && f0.hp_energy_is_cumulative && entities.hp_energy_daily_meter);
    if (id && dailyKeys.includes(key) && this._hass?.states?.[id] && !usesMeter) {
      helperHTML = `<div class="lifetime-slot" data-key="${key}" data-source="${this._esc(id)}" style="display:none;"></div>`;
    }
    const kindWarning = this._entityKindWarning(key, id);
    const warningHTML = kindWarning
      ? `<div class="row-warn" style="margin:-2px 0 4px 110px;padding:6px 10px;background:rgba(231,76,60,0.1);border:1px solid rgba(231,76,60,0.28);border-radius:6px;font-size:11px;color:#ff8a80;">${kindWarning}</div>`
      : '';
    return `
      <div class="row">
        <span class="row-label">${label}</span>
        <div class="entity-input-wrap">
          <input class="row-input entity-ac-input" value="${this._esc(id)}" placeholder="sensor.entity_id" data-key="${key}" autocomplete="off" />
          <div class="entity-dropdown" data-dropdown-for="${key}"></div>
          ${candidateHTML}
        </div>
        <span class="row-state ${isErr?'err':''}" data-entity="${this._esc(id)}">${state}</span>
      </div>${warningHTML}${helperHTML}`;
  }

  _esc(str) { return (str||'').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

  _entityKindWarning(key, entityId) {
    if (!entityId || !this._hass?.states?.[entityId]) return '';
    const st = this._hass.states[entityId];
    const unit = st?.attributes?.unit_of_measurement || '';
    const deviceClass = st?.attributes?.device_class || '';
    const stateClass = st?.attributes?.state_class || '';
    const powerKeys = new Set([
      'solar_power', 'load_power', 'battery_power', 'grid_power', 'grid_power_ct',
      'grid_active_power', 'ev_charger_power', 'heat_pump_power', 'inverter_output_power',
      'inverter_rated_power', 'rated_power', 'pv1_power', 'pv2_power', 'pv3_power',
      'pv4_power', 'pv5_power', 'pv6_power', 'haeo_grid_power', 'haeo_solar_power',
      'haeo_load_power', 'deferrable0_power', 'deferrable1_power', 'deferrable2_power', 'deferrable3_power',
      'deferrable4_power'
    ]);
    const dailyEnergyKeys = new Set([
      'solar_energy_today', 'load_energy_today', 'battery_charge_today',
      'battery_discharge_today', 'grid_import_today', 'grid_export_today',
      'ev_energy_today', 'heat_pump_energy_today', 'grid_import_high_tariff',
      'grid_import_low_tariff', 'grid_export_high_tariff', 'grid_export_low_tariff'
    ]);
    const isPower = deviceClass === 'power' || unit === 'W' || unit === 'kW' || unit === 'MW';
    const isEnergy = deviceClass === 'energy' || unit === 'Wh' || unit === 'kWh' || unit === 'MWh';
    if (powerKeys.has(key) && isEnergy) {
      return '⚠️ This field expects live power (W/kW). The selected entity looks like energy (' + this._esc(unit || deviceClass) + '), so flows/charts may show incorrect values.';
    }
    if (dailyEnergyKeys.has(key) && isPower) {
      return '⚠️ This field expects daily energy (kWh), not live power (W/kW). Use an HA Energy Dashboard statistic or a daily utility_meter helper.';
    }
    if (key === 'price_forecast' && !Array.isArray(st?.attributes?.raw_forecast)) {
      return '⚠️ This field expects a sensor of the Energy Price Forecast EU integration with a raw_forecast list (Current retail price or Price forecast series). This entity has none, so no forecast line is drawn.';
    }
    const priceKeys = new Set(['current_import_price', 'current_export_price', 'buy_price', 'sell_price', 'nordpool', 'em_buy_price', 'em_sell_price', 'price_forecast']);
    if (priceKeys.has(key)) {
      const kind = _genergyPriceKind(this._hass, entityId);
      if (kind === 'cost') return '⚠️ This field expects a price per kWh. The selected entity is a running total in ' + this._esc(unit) + ' (a cost or earnings sum), so it is ignored where a price is needed. Pick the sensor that shows the current ' + this._esc(unit) + '/kWh price.';
      if (kind === 'other') return '⚠️ This field expects a price per kWh. The selected entity is in ' + this._esc(unit) + ', so it is ignored where a price is needed.';
    }
    if (/(^|_)soc($|_)|state_of_charge|battery_pack\d+_soc/.test(key) && unit && unit !== '%') {
      return '⚠️ This field expects a percentage SoC sensor (%).';
    }
    return '';
  }

  async _togglePathEditor(enable) {
    if (!this._hass) return;
    try {
      const config = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
      const patch = (obj) => {
        if (!obj || typeof obj !== 'object') return false;
        if (obj.type === 'custom:sigenergy-house-card') {
          obj.edit_paths = enable;
          return true;
        }
        for (const v of Object.values(obj)) {
          if (Array.isArray(v)) {
            for (const item of v) { if (patch(item)) return true; }
          } else if (typeof v === 'object' && v !== null) {
            if (patch(v)) return true;
          }
        }
        return false;
      };
      if (patch(config)) {
        await this._hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });
        this._pathEditorOn = enable;
        this._render();
      }
    } catch (e) { console.error('Toggle path editor failed:', e); }
  }

  async _toggleZoneEditor(enable) {
    if (!this._hass) return;
    try {
      const config = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
      const patch = (obj) => {
        if (!obj || typeof obj !== 'object') return false;
        if (obj.type === 'custom:sigenergy-house-card') {
          obj.edit_zones = enable;
          if (enable) obj.edit_paths = false;
          return true;
        }
        for (const v of Object.values(obj)) {
          if (Array.isArray(v)) {
            for (const item of v) { if (patch(item)) return true; }
          } else if (typeof v === 'object' && v !== null) {
            if (patch(v)) return true;
          }
        }
        return false;
      };
      if (patch(config)) {
        await this._hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });
        this._zoneEditorOn = enable;
        if (enable) this._pathEditorOn = false;
        this._render();
      }
    } catch (e) { console.error('Toggle zone editor failed:', e); }
  }

  async _toggleLabelEditor(enable) {
    if (!this._hass) return;
    try {
      const config = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
      const patch = (obj) => {
        if (!obj || typeof obj !== 'object') return false;
        if (obj.type === 'custom:sigenergy-house-card') {
          obj.edit_labels = enable;
          if (enable) {
            obj.edit_paths = false;
            obj.edit_zones = false;
          }
          return true;
        }
        for (const v of Object.values(obj)) {
          if (Array.isArray(v)) {
            for (const item of v) { if (patch(item)) return true; }
          } else if (typeof v === 'object' && v !== null) {
            if (patch(v)) return true;
          }
        }
        return false;
      };
      if (patch(config)) {
        await this._hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });
        this._labelEditorOn = enable;
        if (enable) {
          this._pathEditorOn = false;
          this._zoneEditorOn = false;
        }
        this._render();
      }
    } catch (e) { console.error('Toggle label editor failed:', e); }
  }

  async _toggleAssetEditor(enable) {
    if (!this._hass) return;
    try {
      const config = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
      const patch = (obj) => {
        if (!obj || typeof obj !== 'object') return false;
        if (obj.type === 'custom:sigenergy-house-card') {
          obj.edit_assets = enable;
          if (enable) { obj.edit_paths = false; obj.edit_zones = false; obj.edit_labels = false; }
          return true;
        }
        for (const v of Object.values(obj)) {
          if (Array.isArray(v)) {
            for (const item of v) { if (patch(item)) return true; }
          } else if (typeof v === 'object' && v !== null) {
            if (patch(v)) return true;
          }
        }
        return false;
      };
      if (patch(config)) {
        await this._hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });
        this._assetEditorOn = enable;
        if (enable) { this._pathEditorOn = false; this._zoneEditorOn = false; this._labelEditorOn = false; }
        this._render();
      }
    } catch (e) { console.error('Toggle asset editor failed:', e); }
  }

  async _checkPathEditorState() {
    if (!this._hass) return;
    try {
      const config = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
      const find = (obj) => {
        if (!obj || typeof obj !== 'object') return undefined;
        if (obj.type === 'custom:sigenergy-house-card') return { paths: obj.edit_paths === true, zones: obj.edit_zones === true, labels: obj.edit_labels === true, assets: obj.edit_assets === true };
        for (const v of Object.values(obj)) {
          if (Array.isArray(v)) {
            for (const item of v) { const r = find(item); if (r !== undefined) return r; }
          } else if (typeof v === 'object' && v !== null) {
            const r = find(v); if (r !== undefined) return r;
          }
        }
        return undefined;
      };
      const state = find(config);
      if (state !== undefined) {
        if (typeof state === 'object') {
          this._pathEditorOn = state.paths;
          this._zoneEditorOn = state.zones;
          this._labelEditorOn = state.labels;
          this._assetEditorOn = state.assets || false;
        } else {
          this._pathEditorOn = state;
        }
        this._render();
      }
    } catch (e) { /* ignore */ }
  }

  // Features that should be synced to the house card's dashboard config
  static get SYNCED_FEATURES() {
    return { ev_charger: 'ev_charger', ev_vehicle: 'ev_vehicle', ev_vehicle_auto: 'ev_vehicle_auto', heat_pump: 'heat_pump', gateway: 'gateway', grid_connection: 'grid', hide_cables: 'hide_cables', emhass: 'emhass', solar_forecast: 'solar_forecast', emhass_forecasts: 'emhass_forecasts', deferrable_loads: 'deferrable_loads', financial_tracking: 'financial_tracking', battery_runtime: 'battery_runtime', ems_provider: 'ems_provider', haeo_forecasts: 'haeo_forecasts', interactive_house: 'interactive_house' };
  }

  async _syncFeatureToDashboard(settingsKey, value) {
    const cardKey = SigenergySettingsCard.SYNCED_FEATURES[settingsKey];
    if (!cardKey || !this._hass) return;
    try {
      const config = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
      const patch = (obj) => {
        if (!obj || typeof obj !== 'object') return false;
        if (obj.type === 'custom:sigenergy-house-card') {
          if (!obj.features) obj.features = {};
          obj.features[cardKey] = value;
          return true;
        }
        for (const v of Object.values(obj)) {
          if (Array.isArray(v)) {
            for (const item of v) { if (patch(item)) return true; }
          } else if (typeof v === 'object' && v !== null) {
            if (patch(v)) return true;
          }
        }
        return false;
      };
      if (patch(config)) {
        await this._hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });
      }
    } catch (e) { console.error('Sync feature to dashboard failed:', e); }
  }

  async _syncEntityToDashboard(entityKey, entityId, previousEntityId) {
    if (!this._hass) return;
    try {
      const config = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
      // Use the previous stored value for find-and-replace, falling back to default
      const oldId = previousEntityId || DEFAULT_ENTITIES[entityKey];
      let changed = false;

      // 1. Sync to house card entities
      const patchHouse = (obj) => {
        if (!obj || typeof obj !== 'object') return false;
        if (obj.type === 'custom:sigenergy-house-card') {
          if (!obj.entities) obj.entities = {};
          obj.entities[entityKey] = entityId;
          return true;
        }
        for (const v of Object.values(obj)) {
          if (Array.isArray(v)) {
            for (const item of v) { if (patchHouse(item)) return true; }
          } else if (typeof v === 'object' && v !== null) {
            if (patchHouse(v)) return true;
          }
        }
        return false;
      };
      if (patchHouse(config)) changed = true;

      // 2. Replace ALL occurrences of the old entity ID with the new one
      // This updates sankey charts, mushroom cards, apex charts, etc.
      if (oldId && entityId && oldId !== entityId) {
        const configStr = JSON.stringify(config);
        if (configStr.includes(oldId)) {
          const updatedStr = configStr.split(oldId).join(entityId);
          const updatedConfig = JSON.parse(updatedStr);
          Object.assign(config, updatedConfig);
          changed = true;
        }
      }

      if (changed) {
        await this._hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });
      }
    } catch (e) { console.error('Sync entity to dashboard failed:', e); }
  }

  _renderEntities(el, cfg) {
    const e = cfg.entities || {};
    const emsProvider = cfg.features?.ems_provider || (cfg.features?.emhass === true ? 'emhass' : 'none');
    const emhassOn = emsProvider === 'emhass';
    const haeoOn = emsProvider === 'haeo';
    const emOn = emsProvider === 'energy_manager';
    el.innerHTML = `
      <div style="margin-bottom:16px;padding:12px;background:rgba(0,212,184,0.08);border:1px solid rgba(0,212,184,0.25);border-radius:10px;">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <div>
            <div style="font-size:13px;font-weight:600;color:#00d4b8;">🔍 Auto-Detect from HA Energy Dashboard</div>
            <div style="font-size:11px;color:#8892a4;margin-top:2px;">Automatically detect energy sources, solar forecasts (Solcast/forecast.solar), EV chargers, and heat pumps from your HA configuration</div>
            <div style="font-size:10px;color:#e67e22;margin-top:3px;">⚠️ This will overwrite any manually configured entities. Use the per-section 🔍 buttons below to detect only specific sections.</div>
          </div>
          <button class="auto-detect-btn" data-key="auto_detect_energy" style="flex-shrink:0;margin-left:12px;padding:8px 16px;background:#00d4b8;color:#1a1f2e;border:none;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;">Detect All</button>
        </div>
        <div class="auto-detect-status" style="margin-top:6px;font-size:11px;color:#8892a4;display:none;"></div>
      </div>
      <div class="section">
        <div class="section-title" style="display:flex;align-items:center;">☀️ Core Power <button class="section-detect-btn" data-section="core_power" title="Auto-detect core power entities">🔍</button></div>
        <div style="font-size:10px;color:#666;margin-bottom:6px;">Real-time power sensors in <b>W</b> or <b>kW</b>. Do not use daily/lifetime kWh energy sensors here.</div>
        ${this._entityRow('Solar Power', 'solar_power', e)}
        ${this._entityRow('Home Load', 'load_power', e)}
        ${this._entityRow('Battery Power', 'battery_power', e)}
        ${this._entityRow('Battery SoC', 'battery_soc', e)}
        ${this._entityRow('Battery Capacity', 'battery_capacity', e)}
        <div style="font-size:10px;color:#666;padding:0 0 4px 4px;">Rated capacity sensor (<b>kWh</b>, <b>Wh</b>, or <b>Ah</b>). Used for runtime estimation. Leave blank if you set manual capacity on Features tab.</div>
        ${this._entityRow('Max SoC Entity', 'battery_max_soc', e)}
        ${this._entityRow('Min SoC Entity', 'battery_min_soc', e)}
        ${this._entityRow('Reserved SoC Entity', 'battery_reserved_soc', e)}
        <div style="font-size:10px;color:#666;padding:0 0 4px 4px;">SoC limit entities (typically <b>number.*</b> domain). Max = charge cutoff, Min = discharge cutoff, Reserved = backup reserve for outages. Auto-detected or set manually on the Features → Battery section.</div>
        ${this._entityRow('Grid Power (live W/kW)', 'grid_power', e)}
        <div style="font-size:10px;color:#666;padding:0 0 4px 4px;">⚡ <b>Live power sensor</b> (W or kW) — used for the house card animation and live grid display. <b>Not</b> used by the Sankey chart. For the Sankey, set <i>Grid Import/Export Today (kWh)</i> in the Daily Energy section below.</div>
      </div>
      <div class="section">
        <div class="section-title" style="display:flex;align-items:center;">📊 Daily Energy <button class="section-detect-btn" data-section="daily_energy" title="Auto-detect daily energy entities">🔍</button></div>
        <div style="font-size:10px;color:#666;margin-bottom:6px;">Daily energy counters in <b>kWh</b>. These drive the daily Sankey. Do <b>not</b> use live W/kW power sensors here — they will fluctuate and produce incorrect totals.</div>
        ${this._entityRow('Solar Energy Today (kWh)', 'solar_energy_today', e)}
        ${this._entityRow('3rd-Party PV Energy Today (kWh)', 'third_party_pv_energy_today', e)}
        <div style="font-size:9px;color:#666;padding:0 0 4px 4px;">Optional: added to Solar in the Sankey (e.g. sensor.sigen_plant_daily_third_party_inverter_energy), or shown as its own node below.</div>
        ${e.third_party_pv_energy_today ? `
        <div style="display:flex;align-items:center;justify-content:space-between;padding:2px 4px 8px 4px;">
          <div style="font-size:11px;color:#8892a4;">Show 3rd-party PV as a separate Sankey node</div>
          <div class="switch ${cfg.features?.third_party_pv_separate ? 'on' : 'off'}" data-key="third_party_pv_separate_toggle" style="flex-shrink:0;margin-left:12px;"></div>
        </div>` : ''}
        ${this._entityRow('Load Energy Today (kWh)', 'load_energy_today', e)}
        ${this._entityRow('Battery Charge Today (kWh)', 'battery_charge_today', e)}
        ${this._entityRow('Battery Discharge Today (kWh)', 'battery_discharge_today', e)}
      </div>
      <div class="section" style="border:1px solid ${cfg.features?.dual_tariff ? '#00d4b8' : '#2d3451'};border-radius:12px;padding:12px;transition:all 0.3s;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:${cfg.features?.dual_tariff ? '12' : '0'}px;">
          <div>
            <div style="font-size:14px;font-weight:700;color:${cfg.features?.dual_tariff ? '#00d4b8' : '#8892a4'};">⚡ Grid Energy Metering</div>
            <div style="font-size:11px;color:#8892a4;margin-top:2px;">Toggle dual tariff if your smart meter reports separate high/low tariff readings</div>
          </div>
          <div class="switch ${cfg.features?.dual_tariff ? 'on' : 'off'}" data-key="dual_tariff_toggle" style="flex-shrink:0;margin-left:12px;"></div>
        </div>
        ${cfg.features?.dual_tariff ? `
          <div style="border-top:1px solid rgba(107,127,212,0.2);padding-top:10px;">
            <div class="toggle-desc" style="margin-bottom:8px;color:#8892a4;font-size:11px;">Your smart meter provides separate high and low tariff counters. The dashboard will automatically sum them for daily totals.</div>
            <div class="section-title" style="font-size:11px;">Import (Grid → Home)</div>
            ${this._entityRow('Import High Tariff', 'grid_import_high_tariff', e)}
            ${this._entityRow('Import Low Tariff', 'grid_import_low_tariff', e)}
            <div class="section-title" style="font-size:11px;margin-top:8px;">Export (Home → Grid)</div>
            ${this._entityRow('Export High Tariff', 'grid_export_high_tariff', e)}
            ${this._entityRow('Export Low Tariff', 'grid_export_low_tariff', e)}
          </div>
        ` : `
          <div style="border-top:1px solid rgba(45,52,81,0.5);padding-top:10px;">
            <div class="toggle-desc" style="margin-bottom:8px;color:#8892a4;font-size:11px;">Single daily kWh entities for grid import/export totals. If you only have lifetime counters, use the daily helper prompt.</div>
            ${this._entityRow('Grid Import Today (kWh)', 'grid_import_today', e)}
            ${this._entityRow('Grid Export Today (kWh)', 'grid_export_today', e)}
          </div>
        `}
      </div>
      <div class="section">
        <div class="section-title" style="display:flex;align-items:center;">💰 Price Entities <button class="section-detect-btn" data-section="prices" title="Auto-detect price entities">🔍</button></div>
        <div style="font-size:10px;color:#666;margin-bottom:6px;">Electricity price sensors in <b>${this._esc((cfg.pricing?.currency || '€') + '/kWh')}</b> (or your local currency). Configure source integration on the Pricing tab.</div>
        ${this._entityRow('Import Price (live)', 'current_import_price', e)}
        ${this._entityRow('Export Price (live)', 'current_export_price', e)}
        <div style="font-size:9px;color:#666;margin:-2px 0 6px;">The price you pay / get right now. Used first by the chart price lines, Insights and the Battery Value card; leave blank to use Buy / Sell Price. Not a cost total (€ today).</div>
        ${this._entityRow('Buy Price', 'buy_price', e)}
        ${this._entityRow('Sell Price', 'sell_price', e)}
        ${this._entityRow('Nordpool', 'nordpool', e)}
        ${this._entityRow('Price Forecast (EPF)', 'price_forecast', e)}
        <div style="font-size:9px;color:#666;margin:-2px 0 6px;">Optional: the <b>Current retail price</b> or <b>Price forecast series</b> sensor of the <i>Energy Price Forecast EU</i> integration (HACS). Draws its forecast for the hours whose prices are not published yet as a dashed line.</div>
        <div style="margin-top:8px;border-top:1px solid rgba(255,255,255,0.06);padding-top:8px;">
          <div style="font-size:11px;font-weight:600;color:#8892a4;margin-bottom:4px;">Daily Cost / Revenue (No EMS)</div>
          <div style="font-size:9px;color:#666;margin-bottom:4px;">Leave blank to auto-use <code>sensor.imported_energy_total_cost</code> / <code>sensor.exported_energy_total_compensation</code> from the HA Energy Dashboard. Set these if your sensors have different names.</div>
          ${this._entityRow('Import Cost Today', 'grid_import_cost_today', e)}
          ${this._entityRow('Export Revenue Today', 'grid_export_revenue_today', e)}
        </div>
      </div>
      <div class="section" style="border:1px solid ${emhassOn ? '#00d4b8' : haeoOn ? '#7c4dff' : emOn ? '#ff9800' : '#2d3451'};border-radius:12px;padding:12px;transition:all 0.3s;">
        <div style="margin-bottom:${emhassOn || haeoOn || emOn ? '12' : '0'}px;">
          <div style="font-size:14px;font-weight:700;color:${emhassOn ? '#00d4b8' : haeoOn ? '#7c4dff' : emOn ? '#ff9800' : '#8892a4'};display:flex;align-items:center;">🤖 Energy Management System (EMS) <button class="section-detect-btn" data-section="ems" title="Auto-detect EMS/HAEO/EMHASS entities" style="margin-left:8px;">🔍</button></div>
          <div style="font-size:11px;color:#8892a4;margin-top:2px;">Select your energy optimizer. Configure entities below after selecting a provider.</div>
          <div style="display:flex;gap:8px;margin-top:10px;">
            <button class="ems-btn ${emsProvider === 'none' ? 'active' : ''}" data-ems="none" style="flex:1;padding:8px 6px;border:1px solid ${emsProvider === 'none' ? '#8892a4' : '#2d3451'};background:${emsProvider === 'none' ? 'rgba(136,146,164,0.15)' : 'transparent'};color:${emsProvider === 'none' ? '#fff' : '#8892a4'};border-radius:8px;font-size:11px;font-weight:600;cursor:pointer;">None</button>
            <button class="ems-btn ${emhassOn ? 'active' : ''}" data-ems="emhass" style="flex:1;padding:8px 6px;border:1px solid ${emhassOn ? '#00d4b8' : '#2d3451'};background:${emhassOn ? 'rgba(0,212,184,0.15)' : 'transparent'};color:${emhassOn ? '#00d4b8' : '#8892a4'};border-radius:8px;font-size:11px;font-weight:600;cursor:pointer;">EMHASS</button>
            <button class="ems-btn ${haeoOn ? 'active' : ''}" data-ems="haeo" style="flex:1;padding:8px 6px;border:1px solid ${haeoOn ? '#7c4dff' : '#2d3451'};background:${haeoOn ? 'rgba(124,77,255,0.15)' : 'transparent'};color:${haeoOn ? '#7c4dff' : '#8892a4'};border-radius:8px;font-size:11px;font-weight:600;cursor:pointer;">HAEO</button>
            <button class="ems-btn ${emOn ? 'active' : ''}" data-ems="energy_manager" style="flex:1;padding:8px 6px;border:1px solid ${emOn ? '#ff9800' : '#2d3451'};background:${emOn ? 'rgba(255,152,0,0.15)' : 'transparent'};color:${emOn ? '#ff9800' : '#8892a4'};border-radius:8px;font-size:11px;font-weight:600;cursor:pointer;">Energy Mgr</button>
          </div>
        </div>
        ${emhassOn ? `
          <div style="border-top:1px solid rgba(0,212,184,0.2);padding-top:10px;">
            <div class="section-title" style="font-size:11px;">MPC Forecast Entities</div>
            <div class="toggle-desc" style="margin-bottom:4px;color:#8892a4;font-size:10px;">Core EMHASS sensors with forecast attributes. The V2 card auto-discovers standard names (sensor.p_batt_forecast, sensor.mpc_batt_power, etc.) — only set these if your entities differ.</div>
            ${this._entityRow('MPC Battery', 'mpc_battery', e)}
            ${this._entityRow('MPC Grid', 'mpc_grid', e)}
            ${this._entityRow('MPC PV', 'mpc_pv', e)}
            ${this._entityRow('MPC SoC', 'mpc_soc', e)}
            ${this._entityRow('MPC Load', 'mpc_load', e)}
            ${this._entityRow('Optim Status', 'mpc_optim_status', e)}
          </div>
          <div style="margin-top:8px;">
            <div class="section-title" style="font-size:11px;">EMHASS Status</div>
            <div class="toggle-desc" style="margin-bottom:4px;color:#8892a4;font-size:10px;">Optional — only available if using custom EMHASS integration (sensor.emhass_*). Leave blank for standard EMHASS add-on.</div>
            ${this._entityRow('Mode', 'emhass_mode', e)}
            ${this._entityRow('Reason', 'emhass_reason', e)}
            ${this._entityRow('Battery Action', 'emhass_battery_action', e)}
          </div>
          <div style="margin-top:8px;">
            <div class="section-title" style="font-size:11px;">EMHASS Financial</div>
            <div class="toggle-desc" style="margin-bottom:4px;color:#8892a4;font-size:10px;">Optional — only available with custom EMHASS cost tracking sensors. Standard EMHASS users can leave these blank.</div>
            ${this._entityRow('Savings Today', 'emhass_savings_today', e)}
            ${this._entityRow('Net Cost Today', 'emhass_net_cost_today', e)}
            ${this._entityRow('Net Cost Month', 'emhass_net_cost_month', e)}
            ${this._entityRow('Savings Month', 'emhass_savings_month', e)}
            ${this._entityRow('Projected Bill', 'emhass_projected_bill', e)}
            ${this._entityRow('Projected Savings', 'emhass_projected_savings', e)}
            ${this._entityRow('Last Decision', 'emhass_last_decision', e)}
          </div>
          <div style="margin-top:8px;">
            <div class="section-title" style="font-size:11px;">EMHASS Automations</div>
            ${this._entityRow('MPC Optimizer', 'automation_mpc_optimizer', e)}
            ${this._entityRow('Battery Control', 'automation_battery_control', e)}
          </div>
          <div style="margin-top:8px;">
            <div class="section-title" style="font-size:11px;">Cost Function</div>
            <div class="toggle-desc" style="margin-bottom:4px;color:#8892a4;font-size:10px;">Live Import / Export Price are set under 💰 Price Entities above</div>
            ${this._entityRow('MPC Cost Fun', 'mpc_cost_fun', e)}
          </div>
          <div style="margin-top:8px;">
            <div class="section-title" style="font-size:11px;">Additional Financial</div>
            <div class="toggle-desc" style="margin-bottom:4px;color:#8892a4;font-size:10px;">Optional — advanced cost tracking entities. Only available if using custom EMHASS templates (e.g. for detailed bill projections).</div>
            ${this._entityRow('Export Earn Daily', 'emhass_export_earnings_daily', e)}
            ${this._entityRow('Import Cost Daily', 'emhass_import_cost_daily', e)}
            ${this._entityRow('Grid-Only Cost', 'emhass_grid_only_cost_daily', e)}
            ${this._entityRow('Bill w/o Optim', 'emhass_projected_bill_without_opt', e)}
          </div>
          ${cfg.features?.deferrable_loads ? `
          <div style="margin-top:8px;">
            <div class="section-title" style="font-size:11px;">Deferrable Loads</div>
            <div class="toggle-desc" style="margin-bottom:4px;color:#8892a4;font-size:10px;">EMHASS deferrable load scheduling (heat pump, boiler, etc.)</div>
            ${this._entityRow('Deferrable 0', 'mpc_deferrable0', e)}
            <div class="row"><span class="row-label">Label 0</span><input class="row-input" value="${this._esc(e.deferrable0_label||'Heat Pump')}" data-key="deferrable0_label" /><span class="row-state" style="min-width:40px;"></span></div>
            ${this._entityRow('Actual Power 0', 'deferrable0_power', e)}
            ${this._entityRow('Deferrable 1', 'mpc_deferrable1', e)}
            <div class="row"><span class="row-label">Label 1</span><input class="row-input" value="${this._esc(e.deferrable1_label||'Boiler')}" data-key="deferrable1_label" /><span class="row-state" style="min-width:40px;"></span></div>
            ${this._entityRow('Actual Power 1', 'deferrable1_power', e)}
            ${[2, 3, 4].map(n => `${this._entityRow('Deferrable ' + n, 'mpc_deferrable' + n, e)}
            <div class="row"><span class="row-label">Label ${n}</span><input class="row-input" value="${this._esc(e['deferrable' + n + '_label'] || '')}" placeholder="Deferrable ${n}" data-key="deferrable${n}_label" /><span class="row-state" style="min-width:40px;"></span></div>
            ${this._entityRow('Actual Power ' + n, 'deferrable' + n + '_power', e)}`).join('')}
          </div>
          ` : ''}
        ` : ''}
        ${haeoOn ? `
          <div style="border-top:1px solid rgba(124,77,255,0.2);padding-top:10px;">
            <div style="font-size:10px;color:#666;margin-bottom:8px;">Requires the <a href="https://github.com/hass-energy/haeo" target="_blank" style="color:#7c4dff;">HAEO integration</a> (HACS). Sensors are named <b>sensor.{element_name}_{type}</b>.</div>
            <div class="section-title" style="font-size:11px;">HAEO Schedule Entities</div>
            <div class="toggle-desc" style="margin-bottom:4px;color:#8892a4;font-size:10px;">Optimization output sensors — each includes a <code>forecast</code> attribute with future schedule</div>
            ${this._entityRow('Battery Charge', 'haeo_battery_charge', e)}
            <div style="font-size:9px;color:#666;padding:0 0 4px 4px;">sensor.{battery_name}_power_consumed — optimal charge power (kW)</div>
            ${this._entityRow('Battery Discharge', 'haeo_battery_discharge', e)}
            <div style="font-size:9px;color:#666;padding:0 0 4px 4px;">sensor.{battery_name}_power_produced — optimal discharge power (kW)</div>
            ${this._entityRow('Battery SoC', 'haeo_battery_soc', e)}
            <div style="font-size:9px;color:#666;padding:0 0 4px 4px;">sensor.{battery_name}_soc — planned state of charge (%)</div>
            ${this._entityRow('Grid Power', 'haeo_grid_power', e)}
            ${this._entityRow('Solar Power', 'haeo_solar_power', e)}
            ${this._entityRow('Load Power', 'haeo_load_power', e)}
          </div>
          <div style="margin-top:8px;">
            <div class="section-title" style="font-size:11px;">HAEO Network Status</div>
            ${this._entityRow('Optim Status', 'haeo_optim_status', e)}
            <div style="font-size:9px;color:#666;padding:0 0 4px 4px;">sensor.{network_name}_network_optimization_status — success / failed / pending</div>
            ${this._entityRow('Optim Cost', 'haeo_optim_cost', e)}
            ${this._entityRow('Optim Duration', 'haeo_optim_duration', e)}
          </div>
          <div style="margin-top:8px;">
            <div class="section-title" style="font-size:11px;">Price Entities</div>
            <div class="toggle-desc" style="margin-bottom:4px;color:#8892a4;font-size:10px;">Live Import / Export Price are set under 💰 Price Entities above</div>
            <div class="toggle-desc" style="margin-top:6px;margin-bottom:4px;color:#8892a4;font-size:10px;">HAEO price forecast entities — with <code>forecast</code> attribute for timeline table</div>
            ${this._entityRow('Import Price Forecast', 'haeo_import_price', e)}
            <div style="font-size:9px;color:#666;padding:0 0 4px 4px;">number.grid_import_price — includes forecast attribute with future import prices</div>
            ${this._entityRow('Export Price Forecast', 'haeo_export_price', e)}
            <div style="font-size:9px;color:#666;padding:0 0 4px 4px;">number.grid_export_price — includes forecast attribute with future export prices</div>
          </div>
        ` : ''}
        ${emOn ? `
          <div style="border-top:1px solid rgba(255,152,0,0.2);padding-top:10px;">
            <div style="font-size:10px;color:#666;margin-bottom:8px;">Requires the <a href="https://github.com/Roving-Ronin/myHomeAssistant" target="_blank" style="color:#ff9800;">Energy Manager</a> Node-RED flow. Uses <b>sensor.energy_manager_plan</b> and Sigenergy inverter sensors.</div>
            <div class="section-title" style="font-size:11px;">Core Entities</div>
            <div class="toggle-desc" style="margin-bottom:4px;color:#8892a4;font-size:10px;">The EM card uses hardcoded Sigenergy sensor names. Override if your entity IDs differ.</div>
            ${this._entityRow('EM Decision', 'em_decision', e)}
            <div style="font-size:9px;color:#666;padding:0 0 4px 4px;">sensor.energy_manager_decision — current operating mode</div>
          </div>
          <div style="margin-top:8px;">
            <div class="section-title" style="font-size:11px;">Price Entities</div>
            <div class="toggle-desc" style="margin-bottom:4px;color:#8892a4;font-size:10px;">Node-RED buy/sell price sensors for cost tracking</div>
            ${this._entityRow('Buy Price', 'em_buy_price', e)}
            <div style="font-size:9px;color:#666;padding:0 0 4px 4px;">sensor.nodered_buyprice — current buy price from your provider</div>
            ${this._entityRow('Sell Price', 'em_sell_price', e)}
            <div style="font-size:9px;color:#666;padding:0 0 4px 4px;">sensor.nodered_sellprice — current sell/feed-in price</div>
          </div>
        ` : ''}
      </div>
      <div class="section" style="border:1px solid ${cfg.features?.show_ev_in_sankey ? '#E8705A' : '#2d3451'};border-radius:12px;padding:12px;transition:all 0.3s;">
        <div class="section-title" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span>🔌 ${(cfg.features?.num_ev_chargers || 1) >= 2 ? 'EV 1 / Charger' : 'EV / Charger'}</span>
          <button class="auto-detect-btn" data-key="auto_detect_ev" style="flex-shrink:0;padding:6px 12px;background:#E8705A;color:#fff;border:none;border-radius:6px;font-size:10px;font-weight:600;cursor:pointer;" title="Auto-detect EV charger power/state, vehicle SoC/range, and EV energy">🔍 Detect EV</button>
        </div>
        <div class="ev-detect-status" style="font-size:10px;color:#8892a4;display:none;margin-bottom:6px;"></div>
        ${this._entityRow('Charger Power', 'ev_charger_power', e)}
        ${this._entityRow('Charger State', 'ev_charger_state', e)}
        ${this._entityRow('Plugged In', 'ev_plugged', e)}
        <div style="font-size:9px;color:#666;padding:0 0 4px 4px;">Optional — a plug sensor (e.g. <code>binary_sensor.*_car_plugged</code>). When set it decides Connected/Disconnected, while Charger State and power still drive "Charging". Use it when your charger's state sensor reports e.g. "Ready" with no car attached.</div>
        ${this._entityRow('EV SoC', 'ev_soc', e)}
        <div style="font-size:9px;color:#666;padding:0 0 4px 4px;">EV SoC shows on the house card EV node. The EV node must be visible — enable <b>Always Show EV Vehicle</b> in Features → EV if your car is not auto-detected.</div>
        ${this._entityRow('EV Range', 'ev_range', e)}
        ${this._entityRow('Time to Full', 'ev_time_to_full', e)}
        <div style="font-size:9px;color:#666;padding:0 0 4px 4px;">Optional — your EV integration's "time to full charge" sensor (e.g. Tesla, Easee, Zaptec, Wallbox). Shown in the EV detail modal when set.</div>
        <div style="margin-top:8px;border-top:1px solid rgba(155,89,182,0.2);padding-top:8px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <div>
              <div style="font-size:12px;font-weight:600;color:${cfg.features?.show_ev_in_sankey ? '#E8705A' : '#8892a4'};">📊 Show EV in Sankey Graph</div>
              <div style="font-size:10px;color:#8892a4;margin-top:1px;">Add EV consumption as a destination node in the energy flow chart</div>
            </div>
            <div class="switch ${cfg.features?.show_ev_in_sankey ? 'on' : 'off'}" data-key="show_ev_in_sankey_toggle" style="flex-shrink:0;margin-left:12px;"></div>
          </div>
          ${cfg.features?.show_ev_in_sankey ? `
            <div style="margin-top:8px;">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
                <div style="flex:1;">${this._entityRow('EV Energy Today', 'ev_energy_today', e)}</div>
                <button class="auto-detect-btn" data-key="auto_detect_ev" style="flex-shrink:0;padding:6px 12px;background:#E8705A;color:#fff;border:none;border-radius:6px;font-size:10px;font-weight:600;cursor:pointer;" title="Auto-detect from HA Energy Dashboard device list">🔍 Detect</button>
              </div>
              <div class="ev-detect-status" style="font-size:10px;color:#8892a4;display:none;margin-bottom:4px;"></div>
              ${cfg.features?.ev_energy_is_cumulative ? `
                <div style="background:rgba(155,89,182,0.1);border:1px solid rgba(155,89,182,0.3);border-radius:8px;padding:8px;margin-bottom:6px;">
                  <div style="font-size:10px;font-weight:600;color:#E8705A;">📊 Cumulative sensor detected</div>
                  <div style="font-size:10px;color:#8892a4;margin-top:2px;">Source entity tracks lifetime total. ${e.ev_energy_daily_meter ? 'Using daily utility meter: <b>' + e.ev_energy_daily_meter + '</b>' : 'No daily meter configured yet — click Detect to auto-create one.'}</div>
                  ${e.ev_energy_daily_meter ? this._entityRow('Daily Meter', 'ev_energy_daily_meter', e) : ''}
                </div>
              ` : ''}
              <div class="toggle-desc" style="color:#8892a4;font-size:10px;">Daily EV charging energy (kWh). Click Detect to scan your HA Energy Dashboard — if a cumulative sensor is found, a daily utility meter will be auto-created.</div>
              ${this._inLoadRow('ev', cfg)}
            </div>
          ` : ''}
        </div>
      </div>
      ${(cfg.features?.num_ev_chargers || 1) >= 2 ? `
      <div class="section" style="border:1px solid ${cfg.features?.show_ev2_in_sankey ? '#D4605A' : '#2d3451'};border-radius:12px;padding:12px;transition:all 0.3s;">
        <div class="section-title"><span>🔌 EV 2 / Charger</span></div>
        ${this._entityRow('Charger Power', 'ev2_charger_power', e)}
        ${this._entityRow('Charger State', 'ev2_charger_state', e)}
        ${this._entityRow('Plugged In', 'ev2_plugged', e)}
        ${this._entityRow('EV SoC', 'ev2_soc', e)}
        ${this._entityRow('EV Range', 'ev2_range', e)}
        ${this._entityRow('Time to Full', 'ev2_time_to_full', e)}
        <div style="font-size:9px;color:#666;padding:0 0 4px 4px;">EV 2 shows in the <b>EV Chargers</b> panel (Power / SoC / Range / State), and — with the <b>Two-Garage House Scene</b> enabled (Features tab) — also gets its own bay, car and charger on the house card.</div>
        <div style="margin-top:8px;border-top:1px solid rgba(212,96,90,0.2);padding-top:8px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <div>
              <div style="font-size:12px;font-weight:600;color:${cfg.features?.show_ev2_in_sankey ? '#D4605A' : '#8892a4'};">📊 Show EV 2 in Sankey Graph</div>
              <div style="font-size:10px;color:#8892a4;margin-top:1px;">Add EV 2 consumption as a separate destination node in the energy flow chart</div>
            </div>
            <div class="switch ${cfg.features?.show_ev2_in_sankey ? 'on' : 'off'}" data-key="show_ev2_in_sankey_toggle" style="flex-shrink:0;margin-left:12px;"></div>
          </div>
          ${cfg.features?.show_ev2_in_sankey ? `
            <div style="margin-top:8px;">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
                <div style="flex:1;">${this._entityRow('EV 2 Energy Today', 'ev2_energy_today', e)}</div>
              </div>
              ${cfg.features?.ev2_energy_is_cumulative ? `
                <div style="background:rgba(212,96,90,0.1);border:1px solid rgba(212,96,90,0.3);border-radius:8px;padding:8px;margin-bottom:6px;">
                  <div style="font-size:10px;font-weight:600;color:#D4605A;">📊 Cumulative sensor detected</div>
                  <div style="font-size:10px;color:#8892a4;margin-top:2px;">Source entity tracks lifetime total. ${e.ev2_energy_daily_meter ? 'Using daily utility meter: <b>' + e.ev2_energy_daily_meter + '</b>' : 'No daily meter configured yet.'}</div>
                  ${e.ev2_energy_daily_meter ? this._entityRow('Daily Meter', 'ev2_energy_daily_meter', e) : ''}
                </div>
              ` : ''}
              <div class="toggle-desc" style="color:#8892a4;font-size:10px;">Daily EV 2 charging energy (kWh). Set the daily energy sensor for EV 2 to show it in the Sankey.</div>
              ${this._inLoadRow('ev2', cfg)}
            </div>
          ` : ''}
        </div>
      </div>
      ` : ''}
      <div class="section" style="border:1px solid ${cfg.features?.show_hp_in_sankey ? '#e67e22' : '#2d3451'};border-radius:12px;padding:12px;transition:all 0.3s;">
        <div class="section-title">♨️ Heat Pump / HVAC</div>
        ${this._entityRow('HP Power', 'heat_pump_power', e)}
        <div style="margin-top:8px;border-top:1px solid rgba(230,126,34,0.2);padding-top:8px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <div>
              <div style="font-size:12px;font-weight:600;color:${cfg.features?.show_hp_in_sankey ? '#e67e22' : '#8892a4'};">📊 Show Heat Pump in Sankey Graph</div>
              <div style="font-size:10px;color:#8892a4;margin-top:1px;">Add heat pump/HVAC consumption as a destination node in the energy flow chart</div>
            </div>
            <div class="switch ${cfg.features?.show_hp_in_sankey ? 'on' : 'off'}" data-key="show_hp_in_sankey_toggle" style="flex-shrink:0;margin-left:12px;"></div>
          </div>
          ${cfg.features?.show_hp_in_sankey ? `
            <div style="margin-top:8px;">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
                <div style="flex:1;">${this._entityRow('HP Energy Today', 'heat_pump_energy_today', e)}</div>
                <button class="auto-detect-btn" data-key="auto_detect_hp" style="flex-shrink:0;padding:6px 12px;background:#e67e22;color:#fff;border:none;border-radius:6px;font-size:10px;font-weight:600;cursor:pointer;" title="Auto-detect from HA Energy Dashboard device list">🔍 Detect</button>
              </div>
              <div class="hp-detect-status" style="font-size:10px;color:#8892a4;display:none;margin-bottom:4px;"></div>
              ${cfg.features?.hp_energy_is_cumulative ? `
                <div style="background:rgba(230,126,34,0.1);border:1px solid rgba(230,126,34,0.3);border-radius:8px;padding:8px;margin-bottom:6px;">
                  <div style="font-size:10px;font-weight:600;color:#e67e22;">📊 Cumulative sensor detected</div>
                  <div style="font-size:10px;color:#8892a4;margin-top:2px;">Source entity tracks lifetime total. ${e.hp_energy_daily_meter ? 'Using daily utility meter: <b>' + e.hp_energy_daily_meter + '</b>' : 'No daily meter configured yet — click Detect to auto-create one.'}</div>
                  ${e.hp_energy_daily_meter ? this._entityRow('Daily Meter', 'hp_energy_daily_meter', e) : ''}
                </div>
              ` : ''}
              <div class="toggle-desc" style="color:#8892a4;font-size:10px;">Daily heat pump energy (kWh). Click Detect to scan your HA Energy Dashboard — if a cumulative sensor is found, a daily utility meter will be auto-created.</div>
              ${this._inLoadRow('hp', cfg)}
            </div>
          ` : ''}
        </div>
      </div>
      <div class="section" style="border:1px solid ${cfg.features?.show_losses_in_sankey ? '#444' : '#2d3451'};border-radius:12px;padding:12px;transition:all 0.3s;">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <div>
            <div style="font-size:12px;font-weight:600;color:${cfg.features?.show_losses_in_sankey ? '#aaa' : '#8892a4'};">📉 Show Losses in Sankey Graph</div>
            <div style="font-size:10px;color:#8892a4;margin-top:1px;">Show energy the sources delivered that no destination accounts for (inverter and battery losses, sensor mismatch) as a Losses node</div>
          </div>
          <div class="switch ${cfg.features?.show_losses_in_sankey ? 'on' : 'off'}" data-key="show_losses_in_sankey_toggle" style="flex-shrink:0;margin-left:12px;"></div>
        </div>
      </div>
      <div class="section" style="border:1px solid ${cfg.features?.solar_forecast ? '#FFA500' : '#2d3451'};border-radius:12px;padding:12px;transition:all 0.3s;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:${cfg.features?.solar_forecast ? '12' : '0'}px;">
          <div>
            <div style="font-size:14px;font-weight:700;color:${cfg.features?.solar_forecast ? '#FFA500' : '#8892a4'};">☀️ Solar Forecasting</div>
            <div style="font-size:11px;color:#8892a4;margin-top:2px;">Enable for Solcast or forecast.solar integration (works without EMHASS)</div>
          </div>
          <div class="switch ${cfg.features?.solar_forecast ? 'on' : 'off'}" data-key="solar_forecast_toggle" style="flex-shrink:0;margin-left:12px;"></div>
        </div>
        ${cfg.features?.solar_forecast ? `
          <div style="border-top:1px solid rgba(255,165,0,0.2);padding-top:10px;">
            <div class="section-title" style="font-size:11px;">Solcast Entities</div>
            <div class="toggle-desc" style="margin-bottom:4px;color:#8892a4;font-size:10px;">Install the Solcast PV Forecast integration from HACS for these entities</div>
            ${this._entityRow('Today kWh', 'solcast_today', e)}
            ${this._entityRow('Tomorrow kWh', 'solcast_tomorrow', e)}
            ${this._entityRow('Remaining kWh', 'solcast_remaining', e)}
            ${this._entityRow('Forecast Power', 'solcast_forecast_power', e)}
            <div style="margin-top:8px;"><div class="section-title" style="font-size:11px;">Forecast.Solar (alternative)</div></div>
            ${this._entityRow('Today kWh', 'forecast_solar_today', e)}
          </div>
        ` : ''}
      </div>
      <div class="section">
        <div class="section-title" style="display:flex;align-items:center;">🌡️ System <button class="section-detect-btn" data-section="system" title="Auto-detect system entities">🔍</button></div>
        <div style="font-size:10px;color:#666;margin-bottom:6px;">Temperature (<b>°C</b>), voltage (<b>V</b>), and frequency (<b>Hz</b>) sensors. Found in <i>HA → Settings → Devices</i>.</div>
        ${this._entityRow('Weather', 'weather', e)}
        ${this._entityRow('Inverter Temp', 'inverter_temp', e)}
        ${this._entityRow('Inv Internal Temp', 'inverter_internal_temp', e)}
        ${this._entityRow('Battery Temp', 'battery_temp', e)}
        <div style="border:1px solid ${cfg.features?.three_phase ? '#F0D850' : '#2d3451'};border-radius:10px;padding:10px;margin:8px 0;transition:all 0.3s;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:${cfg.features?.three_phase ? '8' : '0'}px;">
            <div>
              <div style="font-size:13px;font-weight:600;color:${cfg.features?.three_phase ? '#F0D850' : '#8892a4'};">⚡ Grid Voltage</div>
              <div style="font-size:10px;color:#8892a4;margin-top:1px;">Enable 3-phase to configure per-phase voltage sensors</div>
            </div>
            <div class="switch ${cfg.features?.three_phase ? 'on' : 'off'}" data-key="three_phase_toggle" style="flex-shrink:0;margin-left:12px;"></div>
          </div>
          ${cfg.features?.three_phase ? `
            <div style="border-top:1px solid rgba(200,184,74,0.2);padding-top:8px;">
              ${this._entityRow('Voltage L1', 'grid_voltage', e)}
              ${this._entityRow('Voltage L2', 'grid_voltage_l2', e)}
              ${this._entityRow('Voltage L3', 'grid_voltage_l3', e)}
            </div>
          ` : `
            <div style="border-top:1px solid rgba(45,52,81,0.5);padding-top:8px;">
              ${this._entityRow('Grid Voltage', 'grid_voltage', e)}
            </div>
          `}
        </div>
        ${this._entityRow('Grid Frequency', 'grid_frequency', e)}
        ${this._entityRow('Grid CT Clamp', 'grid_power_ct', e)}
        ${this._entityRow('Net Grid Power', 'grid_active_power', e)}
        ${emhassOn ? this._entityRow('EMHASS Enabled', 'emhass_enabled', e) : ''}
      </div>
      <div class="section">
        <div class="section-title">🔌 Inverter & PV</div>
        <div style="font-size:10px;color:#666;margin-bottom:6px;">Power sensors in <b>W</b> or <b>kW</b>. Individual PV string monitoring for detailed solar analysis.</div>
        ${this._entityRow('Inverter Output', 'inverter_output_power', e)}
        ${this._entityRow('Inverter Rated', 'inverter_rated_power', e)}
        ${this._entityRow('Rated Power', 'rated_power', e)}
        <div style="display:flex;align-items:center;gap:8px;margin:8px 0 4px;">
          <span style="font-size:12px;font-weight:600;color:#F0D850;">☀️ PV Strings</span>
          <select class="pv-strings-select" data-key="pv_strings" style="background:var(--card-background-color,#1a1f2e);color:var(--primary-text-color,#e0e6f0);border:1px solid var(--divider-color,#2d3451);border-radius:6px;padding:3px 8px;font-size:11px;">
            ${[1,2,3,4,5,6].map(n => `<option value="${n}" ${(cfg.features?.pv_strings || 2) == n ? 'selected' : ''}>${n} string${n > 1 ? 's' : ''}</option>`).join('')}
          </select>
        </div>
        ${Array.from({length: cfg.features?.pv_strings || 2}, (_, i) => this._entityRow('PV' + (i+1) + ' Power', 'pv' + (i+1) + '_power', e)).join('\n        ')}
      </div>
      <div class="section">
        <div class="section-title">🔋 Battery System</div>
        <div class="toggle-desc" style="margin-bottom:4px;color:#8892a4;font-size:11px;">Battery voltage, current, and individual pack SoC sensors. Leave pack SoC blank to use the main Battery SoC entity as fallback.</div>
        <div style="font-size:10px;color:#666;margin-bottom:8px;padding:6px 8px;background:rgba(0,212,184,0.07);border-radius:6px;border-left:2px solid rgba(0,212,184,0.4);">💡 <b>Pack SoC</b> unlocks the battery detail panel (click ▶ on each pack in the battery card). Set it to your BMS's per-pack SoC entity — e.g. <code>sensor.gobel_pack_01_view_soc</code>, <code>sensor.seplos_pack_01_state_of_charge</code>. The prefix is auto-detected from this entity to find voltage, current, temperature, and cell data.</div>
        ${this._entityRow('Battery Voltage', 'battery_voltage', e)}
        ${this._entityRow('Battery Current', 'battery_current', e)}
        ${Array.from({length: Math.min(cfg.features?.battery_packs || 2, 8)}, (_, i) => this._entityRow('Pack ' + (i+1) + ' SoC', 'battery_pack' + (i+1) + '_soc', e)).join('\n        ')}
        <div style="font-size:10px;color:#666;margin:8px 0 4px;padding:6px 8px;background:rgba(255,165,0,0.07);border-radius:6px;border-left:2px solid rgba(255,165,0,0.4);">🛠️ <b>Detail entity overrides</b> are optional — the pack detail rows (voltage, current, power, SoH, temperature) are <b>auto-detected</b> from the Pack SoC entity. Only fill these in if your BMS names those sensors differently and a row shows “—”.</div>
        ${Array.from({length: Math.min(cfg.features?.battery_packs || 2, 8)}, (_, i) => `
        <details style="margin:2px 0 4px;">
          <summary style="cursor:pointer;font-size:11px;color:#8892a4;padding:4px 2px;list-style:none;">⚙️ Pack ${i+1} detail entity overrides (optional)</summary>
          <div style="padding-left:8px;border-left:2px solid rgba(0,212,184,0.2);margin:2px 0 6px;">
            ${this._entityRow('Pack ' + (i+1) + ' Voltage', 'battery_pack' + (i+1) + '_voltage', e)}
            ${this._entityRow('Pack ' + (i+1) + ' Current', 'battery_pack' + (i+1) + '_current', e)}
            ${this._entityRow('Pack ' + (i+1) + ' Power', 'battery_pack' + (i+1) + '_power', e)}
            ${this._entityRow('Pack ' + (i+1) + ' SoH', 'battery_pack' + (i+1) + '_soh', e)}
            ${this._entityRow('Pack ' + (i+1) + ' Temperature', 'battery_pack' + (i+1) + '_temp', e)}
          </div>
        </details>`).join('\n        ')}
      </div>
    `;

    // Entity keys that should be synced to the house card dashboard config
    const SYNCED_ENTITIES = new Set([
      'solar_power', 'load_power', 'battery_power', 'battery_soc',
      'grid_power', 'grid_power_ct', 'grid_active_power',
      'grid_import', 'grid_export', 'grid_active',
      'sun', 'weather',
      'ev_charger_power', 'ev_charger_state', 'ev_soc', 'ev_range',
      'heat_pump_power', 'battery_capacity',
    ]);

    // ── Entity autocomplete dropdown wiring ──────────────────────
    if (this._hass && this._hass.states) {
      const allEntityIds = Object.keys(this._hass.states);
      let activeDropdown = null;
      const closeAllDropdowns = () => {
        el.querySelectorAll('.entity-dropdown.open').forEach(d => d.classList.remove('open'));
        activeDropdown = null;
      };
      el.querySelectorAll('.entity-ac-input').forEach(input => {
        const wrap = input.closest('.entity-input-wrap');
        const dropdown = wrap ? wrap.querySelector('.entity-dropdown') : null;
        if (!dropdown) return;
        const showDropdown = (filter) => {
          const q = (filter || '').toLowerCase();
          const matches = allEntityIds.filter(k => {
            if (!q) return true;
            const st = this._hass.states[k];
            const fn = (st?.attributes?.friendly_name || '').toLowerCase();
            return k.toLowerCase().includes(q) || fn.includes(q);
          }).slice(0, 50);
          if (matches.length === 0) { dropdown.classList.remove('open'); activeDropdown = null; return; }
          dropdown.innerHTML = matches.map(k => {
            const st = this._hass.states[k];
            const fn = st?.attributes?.friendly_name || '';
            const val = st?.state || '';
            const uom = st?.attributes?.unit_of_measurement || '';
            return '<div class="entity-dropdown-item" data-eid="' + this._esc(k) + '"><span class="entity-name">' + this._esc(k) + '</span>' + (fn ? ' <span class="entity-state">' + this._esc(fn) + '</span>' : '') + ' <span class="entity-state">= ' + this._esc(val) + (uom ? ' ' + this._esc(uom) : '') + '</span></div>';
          }).join('');
          dropdown.classList.add('open');
          activeDropdown = dropdown;
          dropdown.querySelectorAll('.entity-dropdown-item').forEach(item => {
            item.addEventListener('mousedown', (ev) => {
              ev.preventDefault();
              input.value = item.dataset.eid;
              input.dispatchEvent(new Event('change', { bubbles: true }));
              closeAllDropdowns();
            });
          });
        };
        input.addEventListener('focus', () => showDropdown(input.value));
        input.addEventListener('input', () => showDropdown(input.value));
        input.addEventListener('blur', () => { setTimeout(closeAllDropdowns, 200); });
      });
    }

    // ── Candidate picker click handlers ──────────────────────
    el.querySelectorAll('.candidate-item').forEach(item => {
      item.addEventListener('click', () => {
        const candKey = item.closest('.candidate-picker')?.dataset?.candKey;
        const candId = item.dataset.candId;
        if (!candKey || !candId) return;
        if (item.classList.contains('cand-disabled')) {
          // Show hint for disabled entities
          item.style.outline = '2px solid #e67e22';
          item.setAttribute('title', 'This entity is disabled in HA. Enable it first in Settings → Devices & Services.');
          return;
        }
        const cfg2 = this._storeGet();
        cfg2.entities[candKey] = candId;
        this._storeSave(cfg2);
        // Update input field
        const inp = el.querySelector(`.entity-ac-input[data-key="${candKey}"]`);
        if (inp) { inp.value = candId; inp.dispatchEvent(new Event('change', { bubbles: true })); }
        // Clear candidates for this key
        if (this._candidates) delete this._candidates[candKey];
        this._render();
      });
    });

    this._bindDailyHelperButtons(el);

    // EMS provider selector handler (None / EMHASS / HAEO)
    el.querySelectorAll('.ems-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const provider = btn.dataset.ems;
        const cfg2 = this._storeGet();
        cfg2.features.ems_provider = provider;
        // Keep backward-compat emhass boolean in sync
        cfg2.features.emhass = (provider === 'emhass');
        this._storeSave(cfg2);
        this._syncFeatureToDashboard('ems_provider', provider);
        this._syncFeatureToDashboard('emhass', cfg2.features.emhass);
        this._render();
      });
    });

    // Solar forecast toggle handler
    const solarToggle = el.querySelector('[data-key="solar_forecast_toggle"]');
    if (solarToggle) {
      solarToggle.addEventListener('click', () => {
        const cfg2 = this._storeGet();
        cfg2.features.solar_forecast = !cfg2.features.solar_forecast;
        this._storeSave(cfg2);
        this._render();
      });
    }

    // Dual tariff toggle handler
    const dualTariffToggle = el.querySelector('[data-key="dual_tariff_toggle"]');
    if (dualTariffToggle) {
      dualTariffToggle.addEventListener('click', () => {
        const cfg2 = this._storeGet();
        cfg2.features.dual_tariff = !cfg2.features.dual_tariff;
        this._storeSave(cfg2);
        this._render();
      });
    }

    // 3-phase toggle handler
    const threePhaseToggle = el.querySelector('[data-key="three_phase_toggle"]');
    if (threePhaseToggle) {
      threePhaseToggle.addEventListener('click', () => {
        const cfg2 = this._storeGet();
        cfg2.features.three_phase = !cfg2.features.three_phase;
        this._storeSave(cfg2);
        this._syncFeatureToDashboard('three_phase', cfg2.features.three_phase);
        this._render();
      });
    }

    // EV in Sankey toggle handler
    const evSankeyToggle = el.querySelector('[data-key="show_ev_in_sankey_toggle"]');
    if (evSankeyToggle) {
      evSankeyToggle.addEventListener('click', () => {
        const cfg2 = this._storeGet();
        cfg2.features.show_ev_in_sankey = !cfg2.features.show_ev_in_sankey;
        this._storeSave(cfg2);
        if (this._hass) {
          this._buildDashboard().then(ok => {
            if (ok) console.log('Dashboard rebuilt after toggling EV Sankey');
            this._render();
          }).catch(() => this._render());
        } else { this._render(); }
      });
    }

    // EV 2 in Sankey toggle handler
    const ev2SankeyToggle = el.querySelector('[data-key="show_ev2_in_sankey_toggle"]');
    if (ev2SankeyToggle) {
      ev2SankeyToggle.addEventListener('click', () => {
        const cfg2 = this._storeGet();
        cfg2.features.show_ev2_in_sankey = !cfg2.features.show_ev2_in_sankey;
        this._storeSave(cfg2);
        if (this._hass) {
          this._buildDashboard().then(ok => {
            if (ok) console.log('Dashboard rebuilt after toggling EV 2 Sankey');
            this._render();
          }).catch(() => this._render());
        } else { this._render(); }
      });
    }

    // 3rd-party PV as separate Sankey node toggle handler
    const tpSankeyToggle = el.querySelector('[data-key="third_party_pv_separate_toggle"]');
    if (tpSankeyToggle) {
      tpSankeyToggle.addEventListener('click', () => {
        const cfg2 = this._storeGet();
        cfg2.features.third_party_pv_separate = !cfg2.features.third_party_pv_separate;
        this._storeSave(cfg2);
        if (this._hass) this._buildDashboard().then(() => this._render()).catch(() => this._render());
        else this._render();
      });
    }

    // Heat Pump in Sankey toggle handler
    const hpSankeyToggle = el.querySelector('[data-key="show_hp_in_sankey_toggle"]');
    if (hpSankeyToggle) {
      hpSankeyToggle.addEventListener('click', () => {
        const cfg2 = this._storeGet();
        cfg2.features.show_hp_in_sankey = !cfg2.features.show_hp_in_sankey;
        this._storeSave(cfg2);
        if (this._hass) {
          this._buildDashboard().then(ok => {
            if (ok) console.log('Dashboard rebuilt after toggling HP Sankey');
            this._render();
          }).catch(() => this._render());
        } else { this._render(); }
      });
    }

    // Per-device "Included in Load Energy Today" switches
    el.querySelectorAll('[data-inload]').forEach(sw => sw.addEventListener('click', () => {
      const cfg2 = this._storeGet(), dev = sw.dataset.inload;
      cfg2.features[dev + '_in_load'] = !_genergyDeviceInLoad(cfg2.features, dev);
      this._storeSave(cfg2);
      if (this._hass) {
        this._buildDashboard().then(() => this._render()).catch(() => this._render());
      } else { this._render(); }
    }));
    this._checkInLoad(el);
    this._checkLifetimeSlots(el);

    // Losses in Sankey toggle handler
    const lossesSankeyToggle = el.querySelector('[data-key="show_losses_in_sankey_toggle"]');
    if (lossesSankeyToggle) {
      lossesSankeyToggle.addEventListener('click', () => {
        const cfg2 = this._storeGet();
        cfg2.features.show_losses_in_sankey = !cfg2.features.show_losses_in_sankey;
        this._storeSave(cfg2);
        if (this._hass) {
          this._buildDashboard().then(ok => {
            if (ok) console.log('Dashboard rebuilt after toggling Losses Sankey');
            this._render();
          }).catch(() => this._render());
        } else { this._render(); }
      });
    }

    // EV Energy auto-detect button
    const evDetectButtons = el.querySelectorAll('[data-key="auto_detect_ev"]');
    evDetectButtons.forEach(evDetectBtn => {
      evDetectBtn.addEventListener('click', async () => {
        const statusEl = el.querySelector('.ev-detect-status');
        if (statusEl) { statusEl.style.display = 'block'; statusEl.textContent = '⏳ Scanning HA Energy Dashboard and state registry for EV/charger entities...'; }
        try {
          const prefs = await this._hass.callWS({ type: 'energy/get_prefs' });
          const cfg2 = this._storeGet();
          const found = [];
          const count = await this._autoDetectEvEntities(cfg2, found, prefs);
          if (count > 0) {
            if (statusEl) statusEl.innerHTML = '✅ Found EV/charger entities:<br>• ' + found.join('<br>• ');
            if (this._hass) await this._buildDashboard();
            setTimeout(() => this._render(), 500);
          } else {
            if (statusEl) statusEl.textContent = '⚠️ No EV/charger entities found in HA Energy Dashboard or state registry. Configure manually.';
          }
        } catch (err) {
          if (statusEl) statusEl.textContent = '❌ Detection failed: ' + (err.message || 'unknown error');
        }
      });
    });

    // HP Energy auto-detect button
    const hpDetectBtn = el.querySelector('[data-key="auto_detect_hp"]');
    if (hpDetectBtn) {
      hpDetectBtn.addEventListener('click', async () => {
        const statusEl = el.querySelector('.hp-detect-status');
        if (statusEl) { statusEl.style.display = 'block'; statusEl.textContent = '⏳ Scanning HA Energy Dashboard for Heat Pump/HVAC devices...'; }
        try {
          const prefs = await this._hass.callWS({ type: 'energy/get_prefs' });
          const devs = prefs?.device_consumption || [];
          const hpPatterns = ['heat pump', 'heat_pump', 'heatpump', 'warmtepomp', 'wärmepumpe', 'pompe a chaleur', 'bomba de calor', 'hvac', 'wp ', 'wp_', 'airco', 'air con', 'klimaat', 'climate', 'daikin', 'mitsubishi', 'toshiba', 'panasonic_aquarea', 'vaillant', 'viessmann', 'nibe', 'bosch', 'stiebel', 'atlantic', 'carrier', 'trane', 'lennox', 'fujitsu', 'lg_therma', 'samsung_ehs', 'alpha_innotec', 'lambda', 'thermia', 'cop_', 'compressor'];
          let foundEntity = null;
          const hpDevices = devs.filter(d => {
            const name = (d.name || '').toLowerCase();
            const entity = (d.stat_consumption || '').toLowerCase();
            return hpPatterns.some(p => name.includes(p) || entity.includes(p)) || entity.includes('wp_kot') || entity.includes('heat_pump');
          });
          if (hpDevices.length > 0) {
            foundEntity = hpDevices[0].stat_consumption;
            const list = hpDevices.map(d => '• ' + d.name + ' → ' + d.stat_consumption).join('<br>');
            if (statusEl) statusEl.innerHTML = '✅ Found ' + hpDevices.length + ' Heat Pump device(s):<br>' + list;
          } else {
            // Fallback: scan all HA states for HP-related energy sensors
            const hpStates = Object.keys(this._hass.states).filter(k =>
              k.includes('sensor.') && (k.includes('heat_pump') || k.includes('heatpump') || k.includes('warmtepomp') || k.includes('wp_kot') || k.includes('hvac_energy') || k.includes('daikin') || k.includes('nibe') || k.includes('aquarea') || k.includes('vaillant') || k.includes('viessmann'))
              && (['kWh','MWh','Wh'].includes(this._hass.states[k].attributes?.unit_of_measurement) || this._hass.states[k].attributes?.device_class === 'energy')
            );
            if (hpStates.length > 0) {
              foundEntity = hpStates[0];
              if (statusEl) statusEl.innerHTML = '✅ Found HP energy sensor: ' + hpStates[0];
            }
          }
          if (foundEntity) {
            // Check if cumulative and create utility meter if needed
            if (statusEl) statusEl.innerHTML += '<br>⏳ Checking if sensor is cumulative...';
            const result = await this._ensureDailyMeter(foundEntity, 'hp_energy');
            const cfg2 = this._storeGet();
            cfg2.entities.heat_pump_energy_today = foundEntity;
            cfg2.features.hp_energy_is_cumulative = result.isCumulative;
            if (result.isCumulative && result.dailyEntity !== foundEntity) {
              cfg2.entities.hp_energy_daily_meter = result.dailyEntity;
              if (statusEl) statusEl.innerHTML += '<br>📊 Entity is cumulative (total: ' + this._hass.states[foundEntity]?.state + ' kWh). Created daily utility meter: <b>' + result.dailyEntity + '</b>';
            } else if (result.isCumulative) {
              if (statusEl) statusEl.innerHTML += '<br>⚠️ Entity is cumulative but utility meter creation failed. You can create one manually in HA Settings → Helpers.';
            } else {
              if (statusEl) statusEl.innerHTML += '<br>✅ Entity reports daily values — using directly.';
            }
            this._storeSave(cfg2);
            setTimeout(() => this._render(), 500);
          } else {
            if (statusEl) statusEl.textContent = '⚠️ No Heat Pump/HVAC device found in HA Energy Dashboard or state registry. Configure manually.';
          }
        } catch (err) {
          if (statusEl) statusEl.textContent = '❌ Detection failed: ' + (err.message || 'unknown error');
        }
      });
    }

    // Auto-detect from HA Energy Dashboard
    const autoDetectBtn = el.querySelector('[data-key="auto_detect_energy"]');
    if (autoDetectBtn) {
      autoDetectBtn.addEventListener('click', async () => {
        const statusEl = el.querySelector('.auto-detect-status');
        if (statusEl) { statusEl.style.display = 'block'; statusEl.textContent = '⏳ Fetching HA Energy Dashboard config...'; }
        try {
          const prefs = await this._hass.callWS({ type: 'energy/get_prefs' });
          if (!prefs || !prefs.energy_sources) {
            if (statusEl) statusEl.textContent = '❌ No energy sources configured in HA Energy Dashboard';
            return;
          }
          const cfg2 = this._storeGet();
          const found = [];
          const _flatGridEntries = [];

          for (const src of prefs.energy_sources) {
            if (src.type === 'solar' && src.stat_energy_from) {
              cfg2.entities.solar_energy_today = src.stat_energy_from;
              found.push('Solar: ' + src.stat_energy_from);
            }
            if (src.type === 'battery') {
              if (src.stat_energy_from) {
                cfg2.entities.battery_discharge_today = src.stat_energy_from;
                found.push('Battery discharge: ' + src.stat_energy_from);
              }
              if (src.stat_energy_to) {
                cfg2.entities.battery_charge_today = src.stat_energy_to;
                found.push('Battery charge: ' + src.stat_energy_to);
              }
            }
            if (src.type === 'grid') {
              const flowFrom = src.flow_from || [];
              const flowTo = src.flow_to || [];
              if (flowFrom.length === 1 && flowFrom[0].stat_energy_from) {
                cfg2.entities.grid_import_today = flowFrom[0].stat_energy_from;
                cfg2.features.dual_tariff = false;
                found.push('Grid import: ' + flowFrom[0].stat_energy_from);
              } else if (flowFrom.length >= 2) {
                // Multiple tariffs detected (flow_from array format)
                cfg2.features.dual_tariff = true;
                cfg2.entities.grid_import_high_tariff = flowFrom[0].stat_energy_from || '';
                cfg2.entities.grid_import_low_tariff = flowFrom[1].stat_energy_from || '';
                found.push('Grid import (dual tariff): ' + flowFrom.map(f => f.stat_energy_from).join(' + '));
              }
              if (flowTo.length === 1 && flowTo[0].stat_energy_to) {
                cfg2.entities.grid_export_today = flowTo[0].stat_energy_to;
                found.push('Grid export: ' + flowTo[0].stat_energy_to);
              } else if (flowTo.length >= 2) {
                cfg2.features.dual_tariff = true;
                cfg2.entities.grid_export_high_tariff = flowTo[0].stat_energy_to || '';
                cfg2.entities.grid_export_low_tariff = flowTo[1].stat_energy_to || '';
                found.push('Grid export (dual tariff): ' + flowTo.map(f => f.stat_energy_to).join(' + '));
              }
              // Also handle flat format: HA Energy Dashboard may use separate grid entries
              // with stat_energy_from/stat_energy_to directly on each entry (no flow_from/flow_to)
              if (flowFrom.length === 0 && flowTo.length === 0 && src.stat_energy_from) {
                _flatGridEntries.push(src);
              }
            }
          }
          // Handle flat grid format: multiple grid entries = dual tariff
          if (_flatGridEntries.length === 1) {
            if (_flatGridEntries[0].stat_energy_from && !cfg2.entities.grid_import_today) {
              cfg2.entities.grid_import_today = _flatGridEntries[0].stat_energy_from;
              found.push('Grid import: ' + _flatGridEntries[0].stat_energy_from);
            }
            if (_flatGridEntries[0].stat_energy_to && !cfg2.entities.grid_export_today) {
              cfg2.entities.grid_export_today = _flatGridEntries[0].stat_energy_to;
              found.push('Grid export: ' + _flatGridEntries[0].stat_energy_to);
            }
          } else if (_flatGridEntries.length >= 2) {
            cfg2.features.dual_tariff = true;
            if (!cfg2.entities.grid_import_high_tariff) {
              cfg2.entities.grid_import_high_tariff = _flatGridEntries[0].stat_energy_from || '';
              cfg2.entities.grid_import_low_tariff = _flatGridEntries[1].stat_energy_from || '';
              found.push('Grid import (dual tariff): ' + _flatGridEntries.map(f => f.stat_energy_from).join(' + '));
            }
            if (!cfg2.entities.grid_export_high_tariff) {
              cfg2.entities.grid_export_high_tariff = _flatGridEntries[0].stat_energy_to || '';
              cfg2.entities.grid_export_low_tariff = _flatGridEntries[1].stat_energy_to || '';
              found.push('Grid export (dual tariff): ' + _flatGridEntries.map(f => f.stat_energy_to).join(' + '));
            }
          }

          // Auto-detect Solcast entities from HA state
          if (this._hass && this._hass.states) {
            const solcastToday = this._hass.states['sensor.solcast_pv_forecast_forecast_today'];
            const solcastTomorrow = this._hass.states['sensor.solcast_pv_forecast_forecast_tomorrow'];
            const solcastRemaining = this._hass.states['sensor.solcast_pv_forecast_forecast_remaining_today'];
            if (solcastToday) {
              cfg2.entities.solcast_today = 'sensor.solcast_pv_forecast_forecast_today';
              found.push('Solcast today: sensor.solcast_pv_forecast_forecast_today');
            }
            if (solcastTomorrow) {
              cfg2.entities.solcast_tomorrow = 'sensor.solcast_pv_forecast_forecast_tomorrow';
              found.push('Solcast tomorrow: sensor.solcast_pv_forecast_forecast_tomorrow');
            }
            if (solcastRemaining) {
              cfg2.entities.solcast_remaining = 'sensor.solcast_pv_forecast_forecast_remaining_today';
              found.push('Solcast remaining: sensor.solcast_pv_forecast_forecast_remaining_today');
            }
            // Enable solar_forecast feature if Solcast found
            if (solcastToday || solcastTomorrow || solcastRemaining) {
              cfg2.features.solar_forecast = true;
              found.push('✓ Solar Forecast feature auto-enabled (Solcast detected)');
            }
            // Auto-detect Solcast power now sensor
            const solcastPower = this._hass.states['sensor.solcast_pv_forecast_power_now'];
            if (solcastPower) {
              cfg2.entities.solcast_forecast_power = 'sensor.solcast_pv_forecast_power_now';
              found.push('Solcast power: sensor.solcast_pv_forecast_power_now');
            }

            // Auto-detect battery capacity entity (kWh, Wh, or Ah — house card handles unit conversion)
            const capKeys = Object.keys(this._hass.states).filter(k => {
              const lower = k.toLowerCase();
              return lower.includes('battery') && (lower.includes('rated_capacity') || lower.includes('rated_energy') || lower.includes('battery_capacity_kwh') || lower.includes('capacity_ah') || lower.includes('capacity_kwh'));
            });
            if (capKeys.length > 0) {
              // Prefer kWh entities, then Wh, then Ah
              const capKey = capKeys.find(k => k.includes('kwh')) || capKeys.find(k => k.includes('capacity') && !k.includes('_ah')) || capKeys[0];
              cfg2.entities.battery_capacity = capKey;
              found.push('Battery capacity: ' + capKey);
            }

            // Auto-detect battery max SoC (charge cutoff) entity
            const maxSocKeys = Object.keys(this._hass.states).filter(k => {
              const lower = k.toLowerCase();
              const st = this._hass.states[k];
              const uom = st?.attributes?.unit_of_measurement || '';
              // Must be a % entity related to charging limits
              return uom === '%' && (
                (lower.includes('charge') && lower.includes('cut_off') && lower.includes('soc')) ||
                (lower.includes('charge_cutoff') && lower.includes('soc')) ||
                (lower.includes('max_soc') && !lower.includes('emhass')) ||
                (lower.includes('charge') && lower.includes('limit') && lower.includes('soc'))
              );
            });
            if (maxSocKeys.length > 0) {
              cfg2.entities.battery_max_soc = maxSocKeys[0];
              found.push('Battery max SoC: ' + maxSocKeys[0]);
            }

            // Auto-detect battery min SoC (discharge cutoff / reserve) entity
            const minSocKeys = Object.keys(this._hass.states).filter(k => {
              const lower = k.toLowerCase();
              const st = this._hass.states[k];
              const uom = st?.attributes?.unit_of_measurement || '';
              // Must be a % entity related to discharge limits
              return uom === '%' && (
                (lower.includes('discharge') && lower.includes('cut_off') && lower.includes('soc')) ||
                (lower.includes('discharge_cutoff') && lower.includes('soc')) ||
                (lower.includes('min_soc') && !lower.includes('emhass')) ||
                (lower.includes('battery_shutdown') && !lower.includes('voltage'))
              );
            });
            if (minSocKeys.length > 0) {
              cfg2.entities.battery_min_soc = minSocKeys[0];
              found.push('Battery min SoC: ' + minSocKeys[0]);
            }

            // Auto-detect battery reserved/backup SoC entity (grid outage reserve)
            const reservedSocKeys = Object.keys(this._hass.states).filter(k => {
              const lower = k.toLowerCase();
              const st = this._hass.states[k];
              const uom = st?.attributes?.unit_of_measurement || '';
              return uom === '%' && (
                (lower.includes('backup') && lower.includes('soc')) ||
                (lower.includes('reserve') && lower.includes('soc')) ||
                (lower.includes('backup') && lower.includes('state_of_charge')) ||
                (lower.includes('reserved') && lower.includes('soc'))
              );
            });
            if (reservedSocKeys.length > 0 && !cfg2.entities.battery_reserved_soc) {
              cfg2.entities.battery_reserved_soc = reservedSocKeys[0];
              found.push('Battery reserved SoC: ' + reservedSocKeys[0]);
            }

            // Auto-detect forecast.solar entities
            const fcsKeys = Object.keys(this._hass.states).filter(k => k.startsWith('sensor.energy_production_') || k.startsWith('sensor.forecast_solar'));
            if (fcsKeys.length > 0) {
              const todayKey = fcsKeys.find(k => k.includes('today') || k.endsWith('_energy_production'));
              if (todayKey) {
                cfg2.entities.forecast_solar_today = todayKey;
                cfg2.features.solar_forecast = true;
                found.push('Forecast.Solar: ' + todayKey);
              }
            }
          }

          // Auto-detect common electricity price entities (Amber, Tibber, Nordpool, EnergiDataService, etc.)
          if (this._hass && this._hass.states && !cfg2.entities.buy_price) {
            const allKeys = Object.keys(this._hass.states);
            // Buy price patterns (ordered by specificity)
            const buyPatterns = [
              'sensor.amber_general_price',             // Amber Electric (AU)
              'sensor.electricity_price',                // Tibber
              /nordpool.*kwh/i,                          // Nordpool (various regions)
              /energi_data_service/i,                    // EnergiDataService (DK/NO/SE)
              /octopus.*current.*rate/i,                 // Octopus Energy (UK)
              /energy.*price.*import/i,                  // Generic import price
              /electricity.*price/i,                     // Generic
              /general.*price/i,                         // Generic general price
              /buy.*price/i,                             // Generic buy price
              /spot.*price/i,                            // Spot price
            ];
            for (const pattern of buyPatterns) {
              const match = typeof pattern === 'string'
                ? allKeys.find(k => k === pattern)
                : allKeys.find(k => pattern.test(k) && !k.includes('feed_in') && !k.includes('export') && !k.includes('sell'));
              if (match) {
                cfg2.entities.buy_price = match;
                found.push('Buy price: ' + match);
                break;
              }
            }
            // Sell/feed-in price patterns
            const sellPatterns = [
              'sensor.amber_feed_in_price',              // Amber Electric (AU)
              /feed.in.*price/i,                         // Generic feed-in
              /export.*price/i,                          // Generic export
              /sell.*price/i,                            // Generic sell
              /octopus.*export.*rate/i,                  // Octopus Energy (UK)
            ];
            if (!cfg2.entities.sell_price) {
              for (const pattern of sellPatterns) {
                const match = typeof pattern === 'string'
                  ? allKeys.find(k => k === pattern)
                  : allKeys.find(k => pattern.test(k));
                if (match) {
                  cfg2.entities.sell_price = match;
                  found.push('Sell price: ' + match);
                  break;
                }
              }
            }
            // Auto-detect Energy Price Forecast EU (retail price first)
            if (!cfg2.entities.price_forecast) {
              const epf = this._epfCandidates()[0];
              if (epf) {
                cfg2.entities.price_forecast = epf;
                found.push('Price forecast (EPF): ' + epf);
              }
            }
            // Auto-detect Nordpool entity
            if (!cfg2.entities.nordpool) {
              const npKey = allKeys.find(k => k.startsWith('sensor.nordpool'));
              if (npKey) {
                cfg2.entities.nordpool = npKey;
                found.push('Nordpool: ' + npKey);
              }
            }
            // Auto-set currency for known providers
            if (cfg2.entities.buy_price && cfg2.entities.buy_price.includes('amber')) {
              if (!cfg2.pricing) cfg2.pricing = {};
              if (cfg2.pricing.currency === '€' || !cfg2.pricing.currency) {
                cfg2.pricing.currency = '$';
                cfg2.pricing.source = 'amber';
                found.push('✓ Currency set to $ (Amber Electric)');
              }
            }
          }

          await this._autoDetectEvEntities(cfg2, found, prefs);

          // Auto-detect device consumption entities for Heat Pump
          if (prefs.device_consumption && prefs.device_consumption.length > 0) {
            const hpKw = ['heat pump', 'heat_pump', 'heatpump', 'warmtepomp', 'wärmepumpe', 'hvac', 'wp ', 'wp_', 'airco', 'klimaat', 'climate', 'daikin', 'mitsubishi', 'nibe', 'vaillant', 'viessmann', 'panasonic_aquarea', 'stiebel', 'bosch', 'toshiba', 'fujitsu', 'lg_therma', 'samsung_ehs', 'compressor'];
            for (const dev of prefs.device_consumption) {
              const name = (dev.name || '').toLowerCase();
              const entity = (dev.stat_consumption || '').toLowerCase();
              // Heat pump / HVAC detection
              if (hpKw.some(p => name.includes(p) || entity.includes(p)) || entity.includes('wp_kot')) {
                if (!cfg2.entities.heat_pump_energy_today) {
                  cfg2.entities.heat_pump_energy_today = dev.stat_consumption;
                  cfg2.features.show_hp_in_sankey = true;
                  found.push('Heat Pump energy (from devices): ' + dev.stat_consumption + ' (' + dev.name + ')');
                }
                // Also try to find the HP power entity (W/kW) for the HVAC section
                if (!cfg2.entities.heat_pump_power && this._hass?.states) {
                  // Derive device prefix from the energy entity (e.g. sensor.hp_energy → sensor.hp_)
                  const energyId = dev.stat_consumption || '';
                  const prefix = energyId.replace(/energy.*$|consumption.*$|verbrauch.*$/i, '');
                  const hpPowerKeys = Object.keys(this._hass.states).filter(k => {
                    if (!k.startsWith('sensor.')) return false;
                    const st = this._hass.states[k];
                    const unit = st?.attributes?.unit_of_measurement || '';
                    if (unit !== 'W' && unit !== 'kW') return false;
                    const lower = k.toLowerCase();
                    // Match by prefix or by HP keywords in the entity name
                    return (prefix && lower.startsWith(prefix)) ||
                           hpKw.some(kw => lower.includes(kw.replace(/\s+/g, '_')));
                  });
                  // Pick the most likely power entity (prefer ones with 'power' or 'leistung' in name)
                  const bestHpPower = hpPowerKeys.find(k => k.includes('power') || k.includes('leistung')) || hpPowerKeys[0];
                  if (bestHpPower) {
                    cfg2.entities.heat_pump_power = bestHpPower;
                    found.push('Heat Pump power: ' + bestHpPower);
                  }
                }
              }
            }
          }

          // ── Sigenergy Modbus auto-detect ──────────────────────────────
          if (this._hass && this._hass.states) {
            const allKeys = Object.keys(this._hass.states);
            const sigenKeys = allKeys.filter(k => k.startsWith('sensor.sigen_'));
            if (sigenKeys.length > 0) {
              const has = (suffix) => sigenKeys.find(k => k.endsWith(suffix));

              // Plant-level power/energy entities
              // Note: inverter-level entities use endsWith() because the entity_id
              // may contain device name/number between the prefix and register key,
              // e.g. sensor.sigen_inverter_1_active_power (not sensor.sigen_inverter_active_power)
              // Patterns support both TypQxQ (sensor.sigen_{plant}_{device}_{key})
              // and sigenergy2mqtt (sensor.sigen_0_plant_{key} or sensor.sigen_0_{key})
              const map = {
                solar_power:             has('_pv_power') && has('_pv_power').includes('plant') ? has('_pv_power') : sigenKeys.find(k => k.includes('plant') && k.includes('pv_power')) || sigenKeys.find(k => k.endsWith('_plant_pv_power')),
                load_power:              sigenKeys.find(k => k.includes('plant_total_load_power') || k.includes('plant_consumed_power')) || sigenKeys.find(k => k.endsWith('_consumed_power')),
                battery_power:           sigenKeys.find(k => k.includes('plant_battery_power') || k.includes('plant_ess_power')),
                battery_soc:             sigenKeys.find(k => k.includes('plant_battery_state_of_charge') || k.includes('plant_ess_soc') || k.includes('plant_battery_soc')),
                grid_power:              sigenKeys.find(k => k.includes('plant_grid_active_power') || k.includes('plant_grid_sensor_active_power')),
                grid_active_power:       sigenKeys.find(k => k.includes('plant_grid_active_power') || k.includes('plant_grid_sensor_active_power')),
                // Daily energy (TypQxQ uses plant_daily_*, sigenergy2mqtt uses _daily_* without plant_ prefix)
                solar_energy_today:           sigenKeys.find(k => k.includes('plant_daily_pv_energy')) || sigenKeys.find(k => k.endsWith('_daily_pv_energy')),
                third_party_pv_energy_today: sigenKeys.find(k => k.includes('daily_third_party_inverter_energy') || k.includes('third_party_pv_energy')),
                load_energy_today:       sigenKeys.find(k => k.includes('plant_daily_load_consumption') || k.includes('plant_daily_consumed_energy')) || sigenKeys.find(k => k.endsWith('_daily_consumed_energy')),
                battery_charge_today:    sigenKeys.find(k => k.includes('plant_daily_battery_charge_energy')) || sigenKeys.find(k => k.endsWith('_daily_charge_energy')),
                battery_discharge_today: sigenKeys.find(k => k.includes('plant_daily_battery_discharge_energy')) || sigenKeys.find(k => k.endsWith('_daily_discharge_energy')),
                grid_import_today:       sigenKeys.find(k => k.includes('plant_daily_grid_import_energy')) || sigenKeys.find(k => k.endsWith('_daily_imported_energy')),
                grid_export_today:       sigenKeys.find(k => k.includes('plant_daily_grid_export_energy')) || sigenKeys.find(k => k.endsWith('_daily_exported_energy')),
                // Inverter-level — use endsWith() to handle numbered inverters (e.g. "Inverter 1")
                inverter_temp:           sigenKeys.find(k => k.endsWith('_pcs_internal_temperature') && !k.includes('plant')) || sigenKeys.find(k => k.endsWith('_temperature') && k.includes('inverter') && !k.includes('average') && !k.includes('max') && !k.includes('min') && !k.includes('cell') && !k.includes('battery')),
                inverter_output_power:   sigenKeys.find(k => k.endsWith('_active_power') && !k.includes('plant') && !k.includes('max') && !k.includes('min') && !k.includes('adjustment') && !k.includes('feedback') && !k.includes('reactive') && !k.includes('apparent')),
                inverter_rated_power:    sigenKeys.find(k => k.endsWith('_rated_active_power') && !k.includes('plant')),
                battery_temp:            sigenKeys.find(k => k.endsWith('_ess_average_cell_temperature') || k.endsWith('_battery_average_cell_temperature') || k.endsWith('_average_cell_temperature')),
                grid_frequency:          sigenKeys.find(k => k.endsWith('_grid_frequency') && !k.includes('rated') && !k.includes('plant')),
                grid_voltage:            sigenKeys.find(k => k.includes('plant_grid_phase_a_voltage')) || sigenKeys.find(k => k.includes('grid_phase_a_voltage')) || sigenKeys.find(k => k.endsWith('_phase_a_voltage') && !k.includes('inverter')),
                // PV strings (up to 6) — use endsWith() for numbered inverters
                pv1_power:               sigenKeys.find(k => k.endsWith('_pv1_power')),
                pv2_power:               sigenKeys.find(k => k.endsWith('_pv2_power')),
                pv3_power:               sigenKeys.find(k => k.endsWith('_pv3_power')),
                pv4_power:               sigenKeys.find(k => k.endsWith('_pv4_power')),
                pv5_power:               sigenKeys.find(k => k.endsWith('_pv5_power')),
                pv6_power:               sigenKeys.find(k => k.endsWith('_pv6_power')),
                // Battery capacity — Sigenergy reports rated capacity at plant level
                battery_capacity:        sigenKeys.find(k => k.includes('plant_rated_energy_capacity') || k.includes('plant_rated_capacity')),
              };

              // Also detect Sigenergy SoC limit entities (number domain, not sensor)
              const allSigenKeys = Object.keys(this._hass.states).filter(k => k.includes('sigen_'));
              const sigenMaxSoc = allSigenKeys.find(k => k.includes('ess_charge_cut_off_state_of_charge') || k.includes('charge_cut_off_soc'));
              const sigenMinSoc = allSigenKeys.find(k => k.includes('ess_discharge_cut_off_state_of_charge') || k.includes('discharge_cut_off_soc'));
              const sigenBackupSoc = allSigenKeys.find(k => k.includes('ess_backup_state_of_charge') || k.includes('backup_soc'));
              if (sigenMaxSoc && !cfg2.entities.battery_max_soc) {
                cfg2.entities.battery_max_soc = sigenMaxSoc;
                found.push('Sigenergy max SoC: ' + sigenMaxSoc);
              }
              if (sigenMinSoc && !cfg2.entities.battery_min_soc) {
                cfg2.entities.battery_min_soc = sigenMinSoc;
                found.push('Sigenergy min SoC (discharge cutoff): ' + sigenMinSoc);
              }
              if (sigenBackupSoc && !cfg2.entities.battery_reserved_soc) {
                cfg2.entities.battery_reserved_soc = sigenBackupSoc;
                found.push('Sigenergy reserved SoC (backup): ' + sigenBackupSoc);
              }

              let sigenCount = 0;
              for (const [key, eid] of Object.entries(map)) {
                if (eid && !cfg2.entities[key]) {
                  cfg2.entities[key] = eid;
                  found.push('Sigenergy auto-detect ' + key + ': ' + eid);
                  sigenCount++;
                }
              }

              // Auto-detect PV string count from available pv*_power entities
              if (sigenCount > 0) {
                let pvCount = 0;
                for (let i = 1; i <= 6; i++) {
                  if (sigenKeys.find(k => k.endsWith('_pv' + i + '_power'))) pvCount = i;
                }
                if (pvCount > 0) {
                  cfg2.features.pv_strings = pvCount;
                  found.push('Sigenergy PV strings detected: ' + pvCount);
                }
                // Sigenergy uses positive = charging convention
                cfg2.features.battery_positive_charging = true;
                found.push('✓ Battery sign convention set to Sigenergy (positive = charging)');
                // Set battery label to SigenStor for Sigenergy users
                if (!cfg2.display) cfg2.display = {};
                cfg2.display.battery_label = 'SigenStor';
                found.push('✓ Battery label set to SigenStor');

                // Hint about commonly disabled entities
                const tips = [];
                if (!map.grid_frequency)    tips.push('Grid Frequency');
                if (!map.grid_voltage)      tips.push('Phase Voltage');
                if (!map.battery_temp)      tips.push('Battery Cell Temperature');
                if (!map.inverter_rated_power) tips.push('Inverter Rated Active Power');
                if (tips.length > 0) {
                  found.push('ℹ️ Not found: ' + tips.join(', ') + '. These may be disabled in HA → Settings → Devices → Sigenergy inverter → enable them, then re-run Detect.');
                }
              }
            }
          }

          // ── Marstek auto-detect (Venus Modbus & Local API) ────────────
          // Detects Marstek Venus batteries — both marstek_modbus (Modbus TCP) and
          // marstek_local_api (Local UDP) integrations create sensor.marstek_* entities
          if (this._hass && this._hass.states) {
            const allKeys = Object.keys(this._hass.states);
            const marstekKeys = allKeys.filter(k => k.startsWith('sensor.marstek'));
            if (marstekKeys.length > 0) {
              const has = (suffix) => marstekKeys.find(k => k.endsWith(suffix));

              // Prefer system-level aggregate entities (marstek_local_api multi-device) over single-device
              const sysAvgSoc = has('_system_average_soc');
              const sysTotalPower = has('_system_total_power');
              const sysTotalGrid = has('_system_total_grid_power');
              const sysTotalSolar = has('_system_total_solar_power');

              const map = {
                battery_soc:             sysAvgSoc || has('_battery_soc'),
                battery_power:           sysTotalPower || has('_battery_power'),
                grid_power:              sysTotalGrid || has('_grid_power') || has('_ct_total_power') || has('_ac_power'),
                solar_power:             sysTotalSolar || has('_pv_power_es') || has('_pv_power'),
                load_power:              has('_offgrid_power'),
                // Daily energy (marstek_modbus)
                battery_charge_today:    has('_total_daily_charging_energy'),
                battery_discharge_today: has('_total_daily_discharging_energy'),
                // Lifetime energy (marstek_local_api — converted to daily by energy meter section below)
                solar_energy:            has('_total_pv_energy'),
                grid_import_energy:      has('_total_grid_import') || has('_total_grid_import_energy'),
                grid_export_energy:      has('_total_grid_export') || has('_total_grid_export_energy'),
                load_energy:             has('_total_load_energy'),
                // MPPT strings (marstek_modbus, up to 4)
                pv1_power:               has('_mppt1_power'),
                pv2_power:               has('_mppt2_power'),
                pv3_power:               has('_mppt3_power'),
                pv4_power:               has('_mppt4_power'),
              };

              let marstekCount = 0;
              for (const [key, eid] of Object.entries(map)) {
                if (eid && !cfg2.entities[key]) {
                  cfg2.entities[key] = eid;
                  found.push('Marstek auto-detect ' + key + ': ' + eid);
                  marstekCount++;
                }
              }

              if (marstekCount > 0) {
                // Marstek battery_power: positive = charging (charge is positive, discharge is negative)
                cfg2.features.battery_positive_charging = true;
                found.push('✓ Marstek detected (' + marstekCount + ' entities) — battery sign: positive = charging');
                // PV string count for Modbus
                let pvCount = 0;
                for (let i = 1; i <= 4; i++) {
                  if (has('_mppt' + i + '_power')) pvCount = i;
                }
                if (pvCount > 0 && !cfg2.features.pv_strings) {
                  cfg2.features.pv_strings = pvCount;
                  found.push('Marstek MPPT strings detected: ' + pvCount);
                }
                if (!cfg2.display) cfg2.display = {};
                if (!cfg2.display.battery_label) {
                  cfg2.display.battery_label = 'Marstek Venus';
                  found.push('✓ Battery label set to Marstek Venus');
                }
              }
            }
          }

          // ── Zendure auto-detect (SolarFlow, Hyper, Hub, Ace, SuperBase) ──
          // Zendure HA creates entities like sensor.hyper_2000_electric_level,
          // sensor.hub_1200_solar_input_power, etc.
          // Key suffixes: electric_level (SoC), solar_input_power, grid_input_power,
          // output_home_power, bat_in_out (net battery power, positive = charging)
          if (this._hass && this._hass.states) {
            const allKeys = Object.keys(this._hass.states);
            // Detect Zendure by finding entities ending in _electric_level that also
            // have sibling _solar_input_power entities (unique Zendure naming pattern)
            const zenElectricLevel = allKeys.filter(k => k.startsWith('sensor.') && k.endsWith('_electric_level'));
            const zenSolarInput = allKeys.filter(k => k.startsWith('sensor.') && k.endsWith('_solar_input_power'));

            if (zenElectricLevel.length > 0 && zenSolarInput.length > 0) {
              // Extract device prefix from the first electric_level entity
              // e.g. sensor.hyper_2000_electric_level → "sensor.hyper_2000_"
              const zenBase = zenElectricLevel[0].replace('electric_level', '');
              const zenKeys = allKeys.filter(k => k.startsWith(zenBase));
              const has = (suffix) => zenKeys.find(k => k.endsWith(suffix));

              const map = {
                battery_soc:             has('_electric_level'),
                solar_power:             has('_solar_input_power'),
                grid_power:              has('_grid_input_power'),
                load_power:              has('_output_home_power'),
                battery_power:           has('_bat_in_out'),
                battery_capacity:        has('_total_kwh'),
                // Aggregate energy (kWh, state_class total_increasing)
                battery_charge_today:    has('_aggr_charge'),
                battery_discharge_today: has('_aggr_discharge'),
                solar_energy_today:      has('_aggr_solar'),
                grid_import_today:       has('_aggr_grid_input_power'),
                load_energy_today:       has('_aggr_output_home'),
              };

              let zenCount = 0;
              for (const [key, eid] of Object.entries(map)) {
                if (eid && !cfg2.entities[key]) {
                  cfg2.entities[key] = eid;
                  found.push('Zendure auto-detect ' + key + ': ' + eid);
                  zenCount++;
                }
              }

              if (zenCount > 0) {
                // Zendure bat_in_out: positive = charging
                cfg2.features.battery_positive_charging = true;
                found.push('✓ Zendure detected (' + zenCount + ' entities) — battery sign: positive = charging');
                // Derive device label from entity prefix
                const zenDevice = zenElectricLevel[0].replace('sensor.', '').replace('_electric_level', '').replace(/_/g, ' ');
                if (!cfg2.display) cfg2.display = {};
                if (!cfg2.display.battery_label) {
                  cfg2.display.battery_label = zenDevice.replace(/\b\w/g, c => c.toUpperCase());
                  found.push('✓ Battery label set to ' + cfg2.display.battery_label);
                }
              }
            }
          }

          // ── HomeWizard auto-detect (P1 Meter, Plug-In Battery, kWh Meter) ──
          // HomeWizard entities use distinctive suffixes: _active_power_w,
          // _state_of_charge_pct, _total_power_import_kwh, _total_power_export_kwh
          if (this._hass && this._hass.states) {
            const allKeys = Object.keys(this._hass.states);
            const hwBatterySoc = allKeys.find(k => k.startsWith('sensor.') && k.endsWith('_state_of_charge_pct'));
            const hwActivePower = allKeys.filter(k => k.startsWith('sensor.') && k.endsWith('_active_power_w'));
            const hwImport = allKeys.filter(k => k.startsWith('sensor.') && k.endsWith('_total_power_import_kwh'));
            const hwExport = allKeys.filter(k => k.startsWith('sensor.') && k.endsWith('_total_power_export_kwh'));

            // HomeWizard confirmed if we find _state_of_charge_pct OR (_active_power_w AND _total_power_import_kwh together)
            const isHomeWizard = hwBatterySoc || (hwActivePower.length > 0 && hwImport.length > 0);

            if (isHomeWizard) {
              let hwCount = 0;

              // Battery entities (Plug-In Battery / HWE-BAT)
              if (hwBatterySoc && !cfg2.entities.battery_soc) {
                cfg2.entities.battery_soc = hwBatterySoc;
                found.push('HomeWizard auto-detect battery_soc: ' + hwBatterySoc);
                hwCount++;
                // Find sibling entities from same device (same prefix before "state_of_charge_pct")
                const batBase = hwBatterySoc.replace('state_of_charge_pct', '');
                const batPower = allKeys.find(k => k === batBase + 'active_power_w');
                const batImport = allKeys.find(k => k === batBase + 'total_power_import_kwh');
                const batExport = allKeys.find(k => k === batBase + 'total_power_export_kwh');
                if (batPower && !cfg2.entities.battery_power) {
                  cfg2.entities.battery_power = batPower;
                  found.push('HomeWizard auto-detect battery_power: ' + batPower);
                  hwCount++;
                }
                if (batImport && !cfg2.entities.battery_charge_today) {
                  cfg2.entities.battery_charge_today = batImport;
                  found.push('HomeWizard auto-detect battery_charge_today: ' + batImport);
                  hwCount++;
                }
                if (batExport && !cfg2.entities.battery_discharge_today) {
                  cfg2.entities.battery_discharge_today = batExport;
                  found.push('HomeWizard auto-detect battery_discharge_today: ' + batExport);
                  hwCount++;
                }
              }

              // Grid entities (P1 Meter / HWE-P1 or kWh Meter / HWE-KWH)
              // Find an _active_power_w entity that also has _total_power_import_kwh sibling,
              // but is NOT the battery device (which also has _active_power_w)
              const batBase2 = hwBatterySoc ? hwBatterySoc.replace('state_of_charge_pct', '') : '';
              for (const apw of hwActivePower) {
                if (batBase2 && apw.startsWith(batBase2)) continue; // skip battery device
                const devBase = apw.replace('active_power_w', '');
                const devImport = allKeys.find(k => k === devBase + 'total_power_import_kwh');
                const devExport = allKeys.find(k => k === devBase + 'total_power_export_kwh');
                if (devImport || devExport) {
                  if (!cfg2.entities.grid_power) {
                    cfg2.entities.grid_power = apw;
                    found.push('HomeWizard auto-detect grid_power: ' + apw);
                    hwCount++;
                  }
                  if (devImport && !cfg2.entities.grid_import_today) {
                    cfg2.entities.grid_import_today = devImport;
                    found.push('HomeWizard auto-detect grid_import_today: ' + devImport);
                    hwCount++;
                  }
                  if (devExport && !cfg2.entities.grid_export_today) {
                    cfg2.entities.grid_export_today = devExport;
                    found.push('HomeWizard auto-detect grid_export_today: ' + devExport);
                    hwCount++;
                  }
                  break; // Use first P1/kWh meter found
                }
              }

              if (hwCount > 0) {
                found.push('✓ HomeWizard detected (' + hwCount + ' entities)');
                if (!cfg2.display) cfg2.display = {};
                if (hwBatterySoc && !cfg2.display.battery_label) {
                  cfg2.display.battery_label = 'HomeWizard Battery';
                  found.push('✓ Battery label set to HomeWizard Battery');
                }
              }
            }
          }

          // ── Auto-detect battery sign convention ─────────────────────
          // If battery_power entity contains "output" or "discharge", positive = discharging
          if (this._hass && this._hass.states) {
            const bpEntity = (cfg2.entities.battery_power || '').toLowerCase();
            if (bpEntity) {
              if (bpEntity.includes('marstek')) {
                cfg2.features.battery_positive_charging = true;
                found.push('⚡ Battery sign: positive = charging (Marstek convention)');
              } else if (bpEntity.includes('bat_in_out')) {
                cfg2.features.battery_positive_charging = true;
                found.push('⚡ Battery sign: positive = charging (Zendure bat_in_out convention)');
              } else if (bpEntity.includes('output') || bpEntity.includes('discharge')) {
                cfg2.features.battery_positive_charging = false;
                found.push('⚡ Battery sign: positive = discharging (entity name contains "output/discharge")');
              } else if (bpEntity.includes('sigen_') || bpEntity.includes('sigenergy')) {
                cfg2.features.battery_positive_charging = true;
                found.push('⚡ Battery sign: positive = charging (Sigenergy convention)');
              }
              // For other brands: if entity name is generic (just "battery_power"), keep the user's current setting
            }
          }

          // ── Auto-detect 3-phase voltage sensors ──────────────────────
          if (this._hass && this._hass.states && !cfg2.features.three_phase) {
            const allKeys = Object.keys(this._hass.states);
            // Common patterns for phase 2/3 voltage entities across brands
            const phase2Patterns = [/_l2_voltage/, /_voltage_l2/, /_phase_2.*voltage/, /voltage.*_l2$/, /voltage.*phase_2/, /_phase_b_voltage/, /spanning.*l2/, /spannung.*l2/];
            // Prefer plant-level grid voltage sensors (e.g. sigen_plant_grid_phase_b_voltage)
            // over inverter-level sensors (e.g. sigen_inverter_phase_b_voltage)
            const phase2Candidates = allKeys.filter(k => {
              if (!k.startsWith('sensor.')) return false;
              const st = this._hass.states[k];
              const unit = st?.attributes?.unit_of_measurement || '';
              if (unit !== 'V') return false;
              const lower = k.toLowerCase();
              return phase2Patterns.some(p => p.test(lower));
            });
            // Prioritize plant grid sensors, then any non-inverter sensor, then any match
            const phase2Key = phase2Candidates.find(k => k.includes('plant_grid')) || phase2Candidates.find(k => !k.includes('inverter')) || phase2Candidates[0];
            if (phase2Key) {
              cfg2.features.three_phase = true;
              found.push('✓ 3-phase grid detected: ' + phase2Key);
              // Try to auto-populate L1/L2/L3 voltage entities
              const baseL2 = phase2Key;
              const l1Guess = baseL2.replace(/_l2/g, '_l1').replace(/phase_2/g, 'phase_1').replace(/phase_b/g, 'phase_a');
              const l3Guess = baseL2.replace(/_l2/g, '_l3').replace(/phase_2/g, 'phase_3').replace(/phase_b/g, 'phase_c');
              if (this._hass.states[l1Guess]) {
                cfg2.entities.grid_voltage = l1Guess;
                found.push('Grid Voltage L1: ' + l1Guess);
              }
              cfg2.entities.grid_voltage_l2 = baseL2;
              found.push('Grid Voltage L2: ' + baseL2);
              if (this._hass.states[l3Guess]) {
                cfg2.entities.grid_voltage_l3 = l3Guess;
                found.push('Grid Voltage L3: ' + l3Guess);
              }
            }
          }

          // ── Auto-detect BMS integrations ──
          // Supported: JK BMS, Daly BMS, JBD/Xiaoxiang BMS, ANT BMS, PACE BMS,
          // Seplos BMS, BMS BLE (patman15), BMS Connector (flip555),
          // batmon-ha (fl4p), Gobel Power addon (fancyui), JKBMS RS485 addon
          if (this._hass && this._hass.states) {
            const allKeys = Object.keys(this._hass.states);

            // ── Phase 1: Prefix-based detection (ESPHome & HACS integrations) ──
            const bmsPatterns = [
              // ESPHome-based BMS integrations (syssi repos)
              { name: 'JK BMS', prefix: /^sensor\.jk_bms_/ },
              { name: 'Daly BMS', prefix: /^sensor\.daly_bms_/ },
              { name: 'JBD BMS', prefix: /^sensor\.jbd_bms_/ },
              { name: 'ANT BMS', prefix: /^sensor\.ant_bms_/ },
              { name: 'PACE BMS', prefix: /^sensor\.pace_bms_/ },
              { name: 'Seplos BMS', prefix: /^sensor\.seplos[_.]/ },
              // Generic BLE BMS (JBD BLE, etc.)
              { name: 'BMS BLE', prefix: /^sensor\.[a-z0-9_]*bms_ble_/ },
              // HACS custom integration (flip555)
              { name: 'BMS Connector', prefix: /^sensor\.bms_connector_/ },
              // JKBMS RS485 addon (jean-luc1203) via MQTT
              { name: 'JKBMS RS485', prefix: /^sensor\.jkbms_/ },
            ];
            let bmsDetected = false;
            for (const bms of bmsPatterns) {
              const bmsKeys = allKeys.filter(k => bms.prefix.test(k));
              if (bmsKeys.length === 0) continue;
              // Find SoC entities (multiple naming conventions)
              const socKeys = bmsKeys.filter(k =>
                k.endsWith('_soc') || k.endsWith('_state_of_charge') ||
                k.endsWith('_battery_level') || k.endsWith('_soc_percent'));
              if (socKeys.length > 0) {
                bmsDetected = true;
                found.push('🔋 ' + bms.name + ' detected (' + socKeys.length + ' pack' + (socKeys.length > 1 ? 's' : '') + ')');
                const sortedSocs = socKeys.sort();
                const packCount = Math.min(sortedSocs.length, 8);
                cfg2.features.battery_packs = Math.max(cfg2.features.battery_packs || 0, packCount);
                for (let pi = 0; pi < packCount; pi++) {
                  const packKey = 'battery_pack' + (pi + 1) + '_soc';
                  if (!cfg2.entities[packKey]) {
                    cfg2.entities[packKey] = sortedSocs[pi];
                    found.push('  Pack ' + (pi + 1) + ' SoC: ' + sortedSocs[pi]);
                  }
                }
                // Look for battery voltage/current from this BMS
                const voltKey = bmsKeys.find(k => k.endsWith('_total_voltage') || k.endsWith('_pack_voltage') || k.endsWith('_voltage'));
                const currKey = bmsKeys.find(k => k.endsWith('_current') || k.endsWith('_pack_current'));
                if (voltKey && !cfg2.entities.battery_voltage) {
                  cfg2.entities.battery_voltage = voltKey;
                  found.push('  Battery Voltage: ' + voltKey);
                }
                if (currKey && !cfg2.entities.battery_current) {
                  cfg2.entities.battery_current = currKey;
                  found.push('  Battery Current: ' + currKey);
                }
                break; // Use first detected BMS brand
              }
            }

            // ── Phase 2: batmon-ha (fl4p) — MQTT addon, suffix-based detection ──
            // batmon-ha entities: sensor.{alias}_soc_percent, sensor.{alias}_total_voltage, sensor.{alias}_current
            if (!bmsDetected) {
              const batmonSocKeys = allKeys.filter(k => /^sensor\..+_soc_percent$/.test(k) || /^sensor\..+_soc_soc_percent$/.test(k));
              if (batmonSocKeys.length > 0) {
                bmsDetected = true;
                found.push('🔋 batmon-ha detected (' + batmonSocKeys.length + ' battery' + (batmonSocKeys.length > 1 ? 's' : '') + ')');
                const sortedSocs = batmonSocKeys.sort();
                const packCount = Math.min(sortedSocs.length, 8);
                cfg2.features.battery_packs = Math.max(cfg2.features.battery_packs || 0, packCount);
                for (let pi = 0; pi < packCount; pi++) {
                  const packKey = 'battery_pack' + (pi + 1) + '_soc';
                  if (!cfg2.entities[packKey]) {
                    cfg2.entities[packKey] = sortedSocs[pi];
                    found.push('  Pack ' + (pi + 1) + ' SoC: ' + sortedSocs[pi]);
                  }
                }
                // Infer device prefix from SoC entity for voltage/current
                const devPrefix = sortedSocs[0].replace(/_soc_percent$/, '').replace(/_soc_soc_percent$/, '');
                const batmonVolt = allKeys.find(k => k === devPrefix + '_soc_total_voltage' || k === devPrefix + '_total_voltage');
                const batmonCurr = allKeys.find(k => k === devPrefix + '_soc_current' || k === devPrefix + '_current');
                if (batmonVolt && !cfg2.entities.battery_voltage) {
                  cfg2.entities.battery_voltage = batmonVolt;
                  found.push('  Battery Voltage: ' + batmonVolt);
                }
                if (batmonCurr && !cfg2.entities.battery_current) {
                  cfg2.entities.battery_current = batmonCurr;
                  found.push('  Battery Current: ' + batmonCurr);
                }
              }
            }

            // ── Phase 3: Gobel Power addon — MQTT, suffix-based detection ──
            // Gobel entities: sensor.{device}_total_soc, sensor.{device}_pack_01_view_soc, sensor.{device}_total_voltage
            if (!bmsDetected) {
              const gobelPackSocKeys = allKeys.filter(k => /^sensor\..+_pack_\d+_view_soc$/.test(k));
              const gobelTotalSocKeys = allKeys.filter(k => /^sensor\..+_total_soc$/.test(k));
              if (gobelPackSocKeys.length > 0) {
                bmsDetected = true;
                found.push('🔋 Gobel Power BMS detected (' + gobelPackSocKeys.length + ' pack' + (gobelPackSocKeys.length > 1 ? 's' : '') + ')');
                const sortedSocs = gobelPackSocKeys.sort();
                const packCount = Math.min(sortedSocs.length, 8);
                cfg2.features.battery_packs = Math.max(cfg2.features.battery_packs || 0, packCount);
                for (let pi = 0; pi < packCount; pi++) {
                  const packKey = 'battery_pack' + (pi + 1) + '_soc';
                  if (!cfg2.entities[packKey]) {
                    cfg2.entities[packKey] = sortedSocs[pi];
                    found.push('  Pack ' + (pi + 1) + ' SoC: ' + sortedSocs[pi]);
                  }
                }
                // Infer device prefix for voltage/current from pack entity
                const devPrefix = sortedSocs[0].replace(/_pack_\d+_view_soc$/, '');
                const gobelVolt = allKeys.find(k => k === devPrefix + '_total_voltage');
                const gobelCurr = allKeys.find(k => k === devPrefix + '_total_current');
                if (gobelVolt && !cfg2.entities.battery_voltage) {
                  cfg2.entities.battery_voltage = gobelVolt;
                  found.push('  Battery Voltage: ' + gobelVolt);
                }
                if (gobelCurr && !cfg2.entities.battery_current) {
                  cfg2.entities.battery_current = gobelCurr;
                  found.push('  Battery Current: ' + gobelCurr);
                }
              } else if (gobelTotalSocKeys.length > 0) {
                bmsDetected = true;
                found.push('🔋 Gobel Power BMS detected (total SoC)');
                // Use total_soc as single pack
                cfg2.features.battery_packs = Math.max(cfg2.features.battery_packs || 0, 1);
                if (!cfg2.entities.battery_pack1_soc) {
                  cfg2.entities.battery_pack1_soc = gobelTotalSocKeys[0];
                  found.push('  Pack 1 SoC: ' + gobelTotalSocKeys[0]);
                }
                const devPrefix = gobelTotalSocKeys[0].replace(/_total_soc$/, '');
                const gobelVolt = allKeys.find(k => k === devPrefix + '_total_voltage');
                const gobelCurr = allKeys.find(k => k === devPrefix + '_total_current');
                if (gobelVolt && !cfg2.entities.battery_voltage) {
                  cfg2.entities.battery_voltage = gobelVolt;
                  found.push('  Battery Voltage: ' + gobelVolt);
                }
                if (gobelCurr && !cfg2.entities.battery_current) {
                  cfg2.entities.battery_current = gobelCurr;
                  found.push('  Battery Current: ' + gobelCurr);
                }
              }
            }

            // ── Phase 4: BMS_BLE-HA (patman15) — smart detection via _battery_level ──
            // BMS_BLE entities use device BLE name as prefix: sensor.{ble_name}_battery_level,
            // sensor.{ble_name}_voltage, sensor.{ble_name}_current, sensor.{ble_name}_power
            // Supported devices: JK, JBD, Daly, Seplos, SOK, ANT, Renogy, Redodo, LiTime, etc.
            if (!bmsDetected) {
              const bleSocKeys = allKeys.filter(k => k.startsWith('sensor.') && k.endsWith('_battery_level'));
              const blePacks = [];
              for (const socKey of bleSocKeys) {
                const prefix = socKey.replace(/_battery_level$/, '');
                // Verify it looks like a BMS by checking for sibling voltage/current/power entities
                const hasVolt = allKeys.includes(prefix + '_voltage');
                const hasCurr = allKeys.includes(prefix + '_current');
                const hasPower = allKeys.includes(prefix + '_power');
                if (hasVolt || hasCurr || hasPower) {
                  blePacks.push({ soc: socKey, prefix, hasVolt, hasCurr });
                }
              }
              if (blePacks.length > 0) {
                bmsDetected = true;
                found.push('🔋 BMS BLE detected (' + blePacks.length + ' battery' + (blePacks.length > 1 ? 's' : '') + ')');
                const packCount = Math.min(blePacks.length, 8);
                cfg2.features.battery_packs = Math.max(cfg2.features.battery_packs || 0, packCount);
                for (let pi = 0; pi < packCount; pi++) {
                  const packKey = 'battery_pack' + (pi + 1) + '_soc';
                  if (!cfg2.entities[packKey]) {
                    cfg2.entities[packKey] = blePacks[pi].soc;
                    found.push('  Pack ' + (pi + 1) + ' SoC: ' + blePacks[pi].soc);
                  }
                }
                // Use first pack's voltage/current/power/temp as battery-level entities
                if (blePacks[0].hasVolt && !cfg2.entities.battery_voltage) {
                  cfg2.entities.battery_voltage = blePacks[0].prefix + '_voltage';
                  found.push('  Battery Voltage: ' + blePacks[0].prefix + '_voltage');
                }
                if (blePacks[0].hasCurr && !cfg2.entities.battery_current) {
                  cfg2.entities.battery_current = blePacks[0].prefix + '_current';
                  found.push('  Battery Current: ' + blePacks[0].prefix + '_current');
                }
                // Power
                if (blePacks[0].prefix && !cfg2.entities.battery_power) {
                  const pwr = allKeys.find(k => k === blePacks[0].prefix + '_power');
                  if (pwr) { cfg2.entities.battery_power = pwr; found.push('  Battery Power: ' + pwr); }
                }
                // Temperature
                if (blePacks[0].prefix && !cfg2.entities.battery_temp) {
                  const temp = allKeys.find(k => k === blePacks[0].prefix + '_temperature') || allKeys.find(k => k === blePacks[0].prefix + '_temp');
                  if (temp) { cfg2.entities.battery_temp = temp; found.push('  Battery Temp: ' + temp); }
                }
                // Cycle count
                if (blePacks[0].prefix && !cfg2.entities.battery_cycles) {
                  const cycles = allKeys.find(k => k === blePacks[0].prefix + '_cycle_count') || allKeys.find(k => k === blePacks[0].prefix + '_cycles') || allKeys.find(k => k === blePacks[0].prefix + '_cycle_charge');
                  if (cycles) { cfg2.entities.battery_cycles = cycles; found.push('  Battery Cycles: ' + cycles); }
                }
                // Capacity
                if (blePacks[0].prefix && !cfg2.entities.battery_capacity) {
                  const cap = allKeys.find(k => k === blePacks[0].prefix + '_capacity') || allKeys.find(k => k === blePacks[0].prefix + '_battery_capacity');
                  if (cap) { cfg2.entities.battery_capacity = cap; found.push('  Battery Capacity: ' + cap); }
                }
              }
            }
          }

          // ── Check all energy entities for lifetime/cumulative values ──
          // If an entity has state_class='total_increasing' and value > 100 kWh,
          // auto-create a daily utility_meter helper and use that instead.
          const energyKeys = [
            ['solar_energy_today', 'solar_energy'],
            ['load_energy_today', 'load_energy'],
            ['battery_charge_today', 'battery_charge'],
            ['battery_discharge_today', 'battery_discharge'],
            ['grid_import_today', 'grid_import'],
            ['grid_export_today', 'grid_export'],
          ];
          for (const [cfgKey, meterName] of energyKeys) {
            if (cfg2.entities[cfgKey] && cfg2.entities[cfgKey] !== 'sensor.entity_id') {
              const result = await this._ensureDailyMeter(cfg2.entities[cfgKey], meterName);
              if (result.isCumulative) {
                const origEntity = cfg2.entities[cfgKey];
                cfg2.entities[cfgKey] = result.dailyEntity;
                found.push('⚡ ' + meterName + ': converted lifetime entity → daily meter (' + origEntity + ' → ' + result.dailyEntity + ')');
              }
            }
          }
          // Also check dual tariff entities
          if (cfg2.features.dual_tariff) {
            const dualKeys = [
              ['grid_import_high_tariff', 'grid_import_high'],
              ['grid_import_low_tariff', 'grid_import_low'],
              ['grid_export_high_tariff', 'grid_export_high'],
              ['grid_export_low_tariff', 'grid_export_low'],
            ];
            for (const [cfgKey, meterName] of dualKeys) {
              if (cfg2.entities[cfgKey] && cfg2.entities[cfgKey] !== 'sensor.entity_id') {
                const result = await this._ensureDailyMeter(cfg2.entities[cfgKey], meterName);
                if (result.isCumulative) {
                  const origEntity = cfg2.entities[cfgKey];
                  cfg2.entities[cfgKey] = result.dailyEntity;
                  found.push('⚡ ' + meterName + ': converted lifetime → daily (' + origEntity + ' → ' + result.dailyEntity + ')');
                }
              }
            }
          }

          // ── HAEO auto-detect ─────────────────────────────────────────
          if (this._hass && this._hass.states) {
            const allKeys = Object.keys(this._hass.states);
            // Look for HAEO sensor patterns — both full network_optimization_ and short optimizer_ naming
            const haeoStatusKeys = allKeys.filter(k => k.startsWith('sensor.') && (k.endsWith('_network_optimization_status') || k.endsWith('_optimizer_status')));
            if (haeoStatusKeys.length > 0) {
              const statusKey = haeoStatusKeys[0];
              cfg2.entities.haeo_optim_status = statusKey;
              found.push('HAEO optimization status: ' + statusKey);
              // Derive cost/duration — handle both naming patterns
              let costKey, durKey;
              if (statusKey.endsWith('_network_optimization_status')) {
                costKey = statusKey.replace('_network_optimization_status', '_network_optimization_cost');
                durKey = statusKey.replace('_network_optimization_status', '_network_optimization_duration');
              } else {
                costKey = statusKey.replace(/_status$/, '_cost');
                durKey = statusKey.replace(/_status$/, '_duration');
              }
              if (costKey !== statusKey && allKeys.includes(costKey)) {
                cfg2.entities.haeo_optim_cost = costKey;
                found.push('HAEO optimization cost: ' + costKey);
              }
              if (durKey !== statusKey && allKeys.includes(durKey)) {
                cfg2.entities.haeo_optim_duration = durKey;
                found.push('HAEO optimization duration: ' + durKey);
              }
              // Find HAEO battery sensors by entity naming patterns (no forecast attribute check needed)
              const haeoBattCharge = allKeys.filter(k => k.startsWith('sensor.') && (k.endsWith('_battery_power_charge') || k.endsWith('_power_consumed')) && !k.includes('grid') && !k.includes('load'));
              const haeoBattDischarge = allKeys.filter(k => k.startsWith('sensor.') && (k.endsWith('_battery_power_discharge') || k.endsWith('_power_produced')) && !k.includes('grid') && !k.includes('solar') && !k.includes('pv'));
              const haeoBattSoc = allKeys.filter(k => k.startsWith('sensor.') && (k.endsWith('_battery_state_of_charge') || k.endsWith('_soc')) && k !== (cfg2.entities.battery_soc || ''));
              // Use first match by entity name pattern
              const haeoCharge = haeoBattCharge[0];
              const haeoDischarge = haeoBattDischarge[0];
              const haeoSoc = haeoBattSoc[0];
              if (haeoCharge) { cfg2.entities.haeo_battery_charge = haeoCharge; found.push('HAEO battery charge: ' + haeoCharge); }
              if (haeoDischarge) { cfg2.entities.haeo_battery_discharge = haeoDischarge; found.push('HAEO battery discharge: ' + haeoDischarge); }
              if (haeoSoc) { cfg2.entities.haeo_battery_soc = haeoSoc; found.push('HAEO battery SoC: ' + haeoSoc); }
              // Find HAEO grid, solar, load sensors by naming patterns
              const haeoGridKeys = allKeys.filter(k => k.startsWith('sensor.') && k.includes('_grid_') && (k.endsWith('_power') || k.endsWith('_power_import') || k.endsWith('_power_export')));
              const haeoSolarKeys = allKeys.filter(k => k.startsWith('sensor.') && k.includes('_solar_') && (k.endsWith('_power') || k.endsWith('_power_produced') || k.endsWith('_power_available')));
              const haeoLoadKeys = allKeys.filter(k => k.startsWith('sensor.') && k.includes('_load_') && (k.endsWith('_power') || k.endsWith('_power_consumed')));
              if (haeoGridKeys.length > 0 && !cfg2.entities.haeo_grid_power) { cfg2.entities.haeo_grid_power = haeoGridKeys[0]; found.push('HAEO grid: ' + haeoGridKeys[0]); }
              if (haeoSolarKeys.length > 0 && !cfg2.entities.haeo_solar_power) { cfg2.entities.haeo_solar_power = haeoSolarKeys[0]; found.push('HAEO solar: ' + haeoSolarKeys[0]); }
              if (haeoLoadKeys.length > 0 && !cfg2.entities.haeo_load_power) { cfg2.entities.haeo_load_power = haeoLoadKeys[0]; found.push('HAEO load: ' + haeoLoadKeys[0]); }
              // Find HAEO price entities (number domain)
              const haeoImpPrice = allKeys.filter(k => k.startsWith('number.') && (k.includes('grid_import_price') || k.includes('import_price')));
              const haeoExpPrice = allKeys.filter(k => k.startsWith('number.') && (k.includes('grid_export_price') || k.includes('export_price')));
              if (haeoImpPrice.length > 0 && !cfg2.entities.haeo_import_price) { cfg2.entities.haeo_import_price = haeoImpPrice[0]; found.push('HAEO import price: ' + haeoImpPrice[0]); }
              if (haeoExpPrice.length > 0 && !cfg2.entities.haeo_export_price) { cfg2.entities.haeo_export_price = haeoExpPrice[0]; found.push('HAEO export price: ' + haeoExpPrice[0]); }
              // Auto-enable HAEO as EMS provider
              cfg2.features.ems_provider = 'haeo';
              cfg2.features.emhass = false;
              cfg2.features.haeo_forecasts = true;
              found.push('✓ HAEO detected — EMS provider set to HAEO');
            }
          }

          if (found.length > 0) {
            this._storeSave(cfg2);

            // Run candidate detection for ambiguous entities so picker UI shows
            if (!this._candidates) this._candidates = {};
            try { await this._autoDetectSocLimits(); } catch (e) { /* non-critical */ }
            // Run generic candidate detection for entities that may have multiple matches
            try {
              const allK = Object.keys(this._hass.states);
              const regEntities = this._registryEntities || [];
              // Price candidates
              const buyCandidates = this._findEntityCandidates(allK, [
                (k) => k === 'sensor.amber_general_price', /amber.*general.*price/i, /amber.*price/i,
                (k) => k === 'sensor.electricity_price',
                /nordpool.*kwh/i, /energi_data_service/i, /octopus.*current.*rate/i,
                /energy.*price.*import/i, /electricity.*price/i, /buy.*price/i, /spot.*price/i,
                /general.*price/i, /import.*price/i,
              ], { domainFilter: 'sensor', excludes: ['feed_in', 'export', 'sell', 'forecast', 'descriptor', 'controlled'] });
              if (buyCandidates.length > 1) this._candidates.buy_price = buyCandidates;
              const sellCandidates = this._findEntityCandidates(allK, [
                (k) => k === 'sensor.amber_feed_in_price', /amber.*feed.*in.*price/i,
                /feed.in.*price/i, /export.*price/i, /sell.*price/i, /octopus.*export.*rate/i,
              ], { domainFilter: 'sensor', excludes: ['forecast', 'descriptor'] });
              if (sellCandidates.length > 1) this._candidates.sell_price = sellCandidates;
              // Auto-set currency for Amber
              if (cfg2.entities.buy_price && cfg2.entities.buy_price.includes('amber')) {
                if (cfg2.pricing.currency === '€' || !cfg2.pricing.currency) {
                  cfg2.pricing.currency = '$';
                  cfg2.pricing.source = 'amber';
                  found.push('✓ Amber Electric detected — currency set to $');
                }
              }
              // Weather candidates
              const weatherC = this._findEntityCandidates(allK, [(k) => k.startsWith('weather.') && !k.includes('forecast')], {});
              if (weatherC.length > 1) this._candidates.weather = weatherC;
            } catch (e) { /* non-critical */ }

            if (statusEl) statusEl.innerHTML = '✅ Detected ' + found.length + ' entities:<br>' + found.map(f => '• ' + f).join('<br>');
            // Auto-apply detected entities to dashboard so house card and overview immediately work
            try {
              await this._buildDashboard();
              if (statusEl) statusEl.innerHTML += '<br><br>✅ Dashboard auto-rebuilt with detected entities. <b>Refresh the page</b> to see changes.';
            } catch (buildErr) {
              if (statusEl) statusEl.innerHTML += '<br><br>⚠️ Auto-rebuild failed — click "Apply Settings to Dashboard" manually.';
              console.warn('Auto-build after detect failed:', buildErr);
            }
            // Re-render to show detected entities
            setTimeout(() => this._render(), 500);
          } else {
            if (statusEl) statusEl.textContent = '⚠️ No matching entities found in your HA Energy Dashboard';
          }
        } catch (err) {
          console.error('Auto-detect failed:', err);
          if (statusEl) statusEl.textContent = '❌ Failed to fetch Energy Dashboard config: ' + (err.message || 'unknown error');
        }
      });
    }

    // PV strings selector handler
    const pvStringsSelect = el.querySelector('.pv-strings-select');
    if (pvStringsSelect) {
      pvStringsSelect.addEventListener('change', () => {
        const cfg2 = this._storeGet();
        cfg2.features.pv_strings = parseInt(pvStringsSelect.value) || 2;
        this._storeSave(cfg2);
        this._render();
      });
    }

    // Bind entity input changes — update state badge inline, no full re-render
    el.querySelectorAll('.row-input').forEach(input => {
      input.addEventListener('change', () => {
        const key = input.dataset.key;
        const value = input.value.trim();
        const cfg2 = this._storeGet();
        const previousValue = cfg2.entities[key] || '';
        cfg2.entities[key] = value;
        this._storeSave(cfg2);
        // Update state badge inline without destroying the DOM
        const stateEl = input.closest('.row')?.querySelector('.row-state');
        if (stateEl) {
          const state = this._getState(value);
          stateEl.textContent = state;
          stateEl.className = 'row-state' + (state.startsWith('❌') ? ' err' : '');
        }
        // Sync entity to house card dashboard config
        if (SYNCED_ENTITIES.has(key)) {
          this._syncEntityToDashboard(key, value, previousValue);
        }
      });
    });

    // ── Per-section auto-detect button wiring ──────────────────
    el.querySelectorAll('.section-detect-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const section = btn.dataset.section;
        btn.textContent = '⏳';
        btn.disabled = true;
        let found = [];
        try {
          switch (section) {
            case 'core_power': found = await this._autoDetectCorePower(); break;
            case 'daily_energy': found = await this._autoDetectDailyEnergy(); break;
            case 'prices': found = await this._autoDetectPrices(); break;
            case 'ems': found = await this._autoDetectEMS(); break;
            case 'system': found = await this._autoDetectSystem(); break;
          }
        } catch (e) { console.error('Section detect error:', e); }
        if (found.length > 0) {
          btn.textContent = '✅ ' + found.length;
          setTimeout(() => { this._render(); }, 1000);
        } else {
          btn.textContent = '⚠️ 0';
          setTimeout(() => { btn.textContent = '🔍'; btn.disabled = false; }, 2000);
        }
      });
    });
  }

  // ── Per-section auto-detect methods ────────────────────────────

  async _autoDetectCorePower() {
    const found = [];
    if (!this._hass?.states) return found;
    const cfg2 = this._storeGet();
    const allKeys = Object.keys(this._hass.states);
    if (!this._candidates) this._candidates = {};
    const sigenKeys = allKeys.filter(k => k.startsWith('sensor.sigen_'));
    if (sigenKeys.length > 0) {
      // Sigenergy: specific naming → first-match is reliable
      const map = {
        solar_power: sigenKeys.find(k => k.includes('plant_pv_power') || k.endsWith('_pv_power')),
        load_power: sigenKeys.find(k => k.includes('plant_load_power') || k.endsWith('_load_power')),
        battery_power: sigenKeys.find(k => k.includes('plant_battery_power') || k.endsWith('_battery_power')),
        battery_soc: sigenKeys.find(k => k.includes('plant_battery_soc') || k.endsWith('_battery_soc')),
        grid_power: sigenKeys.find(k => k.includes('plant_active_power') || k.endsWith('_active_power')),
        battery_capacity: sigenKeys.find(k => k.includes('plant_rated_energy_capacity') || k.includes('plant_rated_capacity')),
      };
      for (const [key, eid] of Object.entries(map)) {
        if (eid) { cfg2.entities[key] = eid; found.push(key + ': ' + eid); }
      }
    } else {
      // Generic inverter: find candidates with multi-select support
      const powerOpts = { unitFilter: ['W', 'kW'], domainFilter: 'sensor' };
      const socOpts = { unitFilter: '%', domainFilter: 'sensor' };
      const capOpts = { unitFilter: ['kWh', 'Wh', 'Ah'], domainFilter: 'sensor' };
      const genericCandidates = {
        solar_power: this._findEntityCandidates(allKeys, [
          /solar.*power/, /pv.*power/, /photovoltaic.*power/,
        ], { ...powerOpts, excludes: ['forecast', 'solcast', 'energy', 'today', 'daily', 'monthly', 'yield', 'haeo'] }),
        load_power: this._findEntityCandidates(allKeys, [
          /load.*power/, /consumption.*power/, /home.*power/, /house.*power/,
          (k) => k.includes('consumed_power') && !k.includes('daily'),
        ], { ...powerOpts, excludes: ['energy', 'today', 'daily', 'monthly', 'haeo'] }),
        battery_power: this._findEntityCandidates(allKeys, [
          /battery.*power/, /batt.*power/, /ess.*power/,
        ], { ...powerOpts, excludes: ['energy', 'today', 'daily', 'monthly', 'charge_today', 'discharge_today', 'haeo'] }),
        battery_soc: this._findEntityCandidates(allKeys, [
          /battery.*soc/, /battery.*state_of_charge/, /batt.*soc/,
        ], { ...socOpts, excludes: ['haeo', 'emhass', 'mpc_', 'max', 'min', 'reserved', 'backup', 'cutoff', 'cut_off', 'limit', 'shutdown'] }),
        grid_power: this._findEntityCandidates(allKeys, [
          /grid.*power/, /grid.*active/, /meter.*power/,
        ], { ...powerOpts, excludes: ['energy', 'today', 'daily', 'monthly', 'import', 'export', 'haeo', 'reactive', 'apparent'] }),
        battery_capacity: this._findEntityCandidates(allKeys, [
          /battery.*capacity/, /rated.*capacity/, /battery.*rated/,
        ], { ...capOpts, excludes: ['remaining', 'available'] }),
      };
      for (const [key, candidates] of Object.entries(genericCandidates)) {
        this._assignCandidate(key, candidates, cfg2, found);
      }
    }
    // Battery capacity fallback (both Sigenergy and generic)
    if (!cfg2.entities.battery_capacity) {
      const capCandidates = this._findEntityCandidates(allKeys, [
        (k) => k.includes('battery') && (k.includes('rated_capacity') || k.includes('capacity_kwh')),
      ], { unitFilter: ['kWh', 'Wh', 'Ah'] });
      this._assignCandidate('battery_capacity', capCandidates, cfg2, found);
    }
    if (found.length > 0) this._storeSave(cfg2);
    // Also run SoC limit detection (with candidate picker support)
    const socFound = await this._autoDetectSocLimits();
    found.push(...socFound);
    return found;
  }

  // Universal candidate finder: searches enabled entities + optionally disabled entities from registry.
  // patterns: array of string/regex/function matchers applied to entity_id (lowercase)
  // options: { excludes, unitFilter, domainFilter, registryEntities, requireState }
  _findEntityCandidates(allKeys, patterns, options = {}) {
    const { excludes = [], unitFilter, domainFilter, registryEntities, requireState } = options;
    const candidates = [];
    const seen = new Set();
    // Enabled entities from hass.states
    for (const k of allKeys) {
      const lower = k.toLowerCase();
      if (domainFilter && !lower.startsWith(domainFilter + '.')) continue;
      if (excludes.some(p => typeof p === 'function' ? p(lower) : lower.includes(p))) continue;
      const st = this._hass.states[k];
      if (unitFilter) {
        const uom = st?.attributes?.unit_of_measurement || '';
        if (Array.isArray(unitFilter) ? !unitFilter.includes(uom) : uom !== unitFilter) continue;
      }
      if (requireState && (st?.state === 'unavailable' || st?.state === 'unknown')) continue;
      if (patterns.some(p => {
        if (typeof p === 'function') return p(lower);
        if (typeof p === 'string') return lower.includes(p);
        if (p instanceof RegExp) return p.test(lower);
        return false;
      })) {
        const fn = st?.attributes?.friendly_name || '';
        const uom = st?.attributes?.unit_of_measurement || '';
        candidates.push({ id: k, value: st?.state || '?', disabled: false, friendly_name: fn, unit: uom });
        seen.add(k);
      }
    }
    // Disabled entities from entity registry
    if (registryEntities && registryEntities.length > 0) {
      for (const re of registryEntities) {
        if (!re.disabled_by) continue;
        if (seen.has(re.entity_id)) continue;
        const lower = (re.entity_id || '').toLowerCase();
        if (domainFilter && !lower.startsWith(domainFilter + '.')) continue;
        if (excludes.some(p => typeof p === 'function' ? p(lower) : lower.includes(p))) continue;
        if (patterns.some(p => {
          if (typeof p === 'function') return p(lower);
          if (typeof p === 'string') return lower.includes(p);
          if (p instanceof RegExp) return p.test(lower);
          return false;
        })) {
          candidates.push({ id: re.entity_id, value: 'disabled', disabled: true, friendly_name: re.name || '' });
        }
      }
    }
    return candidates;
  }

  // Assign a candidate to a config key. If 1 enabled → auto-assign. If >1 → store for picker.
  // Energy Price Forecast EU (HACS): a price sensor with a raw_forecast list. The CO2 series has one too,
  // so the unit must be money per kWh. The retail price (all-in) is preferred over the bare market price.
  _epfCandidates() {
    const st = this._hass?.states || {};
    const out = Object.keys(st).filter((k) => {
      if (!k.startsWith('sensor.')) return false;
      const a = st[k].attributes || {};
      const u = String(a.unit_of_measurement || '');
      return Array.isArray(a.raw_forecast) && /\/kwh$/i.test(u) && !/co2|^g/i.test(u);
    });
    const retail = (k) => (st[k].attributes || {}).retail_source !== undefined;
    return out.sort((x, y) => (retail(y) ? 1 : 0) - (retail(x) ? 1 : 0));
  }

  _assignCandidate(key, candidates, cfg2, found) {
    if (!this._candidates) this._candidates = {};
    const enabled = candidates.filter(c => !c.disabled);
    if (enabled.length === 1 && !cfg2.entities[key]) {
      cfg2.entities[key] = enabled[0].id;
      found.push(key + ': ' + enabled[0].id);
    } else if (enabled.length > 1 && !cfg2.entities[key]) {
      this._candidates[key] = candidates;
      found.push(key + ': ' + enabled.length + ' candidates — choose below');
    } else if (candidates.length > 0 && enabled.length === 0 && !cfg2.entities[key]) {
      this._candidates[key] = candidates;
      found.push(key + ': found disabled entities — enable in HA or set manually');
    }
    // If already set, still store candidates for manual override
    if (cfg2.entities[key] && candidates.length > 1) {
      this._candidates[key] = candidates;
    }
  }

  async _autoDetectSocLimits() {
    const found = [];
    if (!this._hass?.states) return found;
    const cfg2 = this._storeGet();
    const allKeys = Object.keys(this._hass.states);

    // Try to also load disabled entities from entity registry
    let registryEntities = [];
    try {
      registryEntities = await this._hass.callWS({ type: 'config/entity_registry/list' });
    } catch (e) { /* not critical */ }
    this._registryEntities = registryEntities; // cache for other detect methods

    const opts = { unitFilter: '%', excludes: ['emhass', 'mpc_'], registryEntities };

    const maxSocCandidates = this._findEntityCandidates(allKeys, [
      (k) => k.includes('charge') && k.includes('cut_off') && (k.includes('soc') || k.includes('state_of_charge')),
      (k) => k.includes('charge_cutoff') && (k.includes('soc') || k.includes('state_of_charge')),
      'max_soc', 'charge_limit_soc',
      (k) => k.includes('battery_soc_max'),
    ], opts);
    const minSocCandidates = this._findEntityCandidates(allKeys, [
      (k) => k.includes('discharge') && k.includes('cut_off') && (k.includes('soc') || k.includes('state_of_charge')),
      (k) => k.includes('discharge_cutoff') && (k.includes('soc') || k.includes('state_of_charge')),
      'min_soc', 'battery_shutdown',
      (k) => k.includes('battery_soc_min'),
    ], { ...opts, excludes: ['emhass', 'mpc_', 'voltage'] });
    const reservedSocCandidates = this._findEntityCandidates(allKeys, [
      (k) => k.includes('backup') && (k.includes('soc') || k.includes('state_of_charge')),
      (k) => k.includes('reserve') && (k.includes('soc') || k.includes('state_of_charge')),
      'reserved_soc',
    ], { ...opts, excludes: ['emhass'] });

    this._assignCandidate('battery_max_soc', maxSocCandidates, cfg2, found);
    this._assignCandidate('battery_min_soc', minSocCandidates, cfg2, found);
    this._assignCandidate('battery_reserved_soc', reservedSocCandidates, cfg2, found);

    if (found.length > 0) this._storeSave(cfg2);
    return found;
  }

  async _autoDetectDailyEnergy() {
    const found = [];
    const cfg2 = this._storeGet();
    if (!this._hass?.states) return found;
    const allKeys = Object.keys(this._hass.states);
    if (!this._candidates) this._candidates = {};

    // Step 1: Try HA Energy Dashboard config first
    try {
      const prefs = await this._hass.callWS({ type: 'energy/get_prefs' });
      if (prefs?.energy_sources) {
        for (const src of prefs.energy_sources) {
          if (src.type === 'solar' && src.stat_energy_from && !cfg2.entities.solar_energy_today) {
            cfg2.entities.solar_energy_today = src.stat_energy_from; found.push('Solar: ' + src.stat_energy_from);
          }
          if (src.type === 'battery') {
            if (src.stat_energy_from && !cfg2.entities.battery_discharge_today) { cfg2.entities.battery_discharge_today = src.stat_energy_from; found.push('Battery discharge: ' + src.stat_energy_from); }
            if (src.stat_energy_to && !cfg2.entities.battery_charge_today) { cfg2.entities.battery_charge_today = src.stat_energy_to; found.push('Battery charge: ' + src.stat_energy_to); }
          }
          if (src.type === 'grid' && !cfg2.features.dual_tariff) {
            const flowFrom = src.flow_from || [];
            const flowTo = src.flow_to || [];
            if (flowFrom.length >= 1 && !cfg2.entities.grid_import_today) { cfg2.entities.grid_import_today = flowFrom[0].stat_energy_from; found.push('Grid import: ' + flowFrom[0].stat_energy_from); }
            if (flowTo.length >= 1 && !cfg2.entities.grid_export_today) { cfg2.entities.grid_export_today = flowTo[0].stat_energy_to; found.push('Grid export: ' + flowTo[0].stat_energy_to); }
          }
        }
      }
    } catch (e) { console.warn('energy/get_prefs not available, using fallback detection'); }

    // Step 2: Generic fallback detection for missing daily energy entities
    const energyDefs = [
      { key: 'solar_energy_today', patterns: [/solar.*energy.*daily/i, /solar.*energy.*today/i, /solar.*production.*daily/i, /pv.*energy.*today/i, /solar.*yield.*today/i, /summary_day_pv/i, /daily_yield_energy/i, /day_pv_energy/i, /today.*generation/i, /daily_generation/i, /solar.*today.*kwh/i], meter: 'solar_energy' },
      { key: 'third_party_pv_energy_today', patterns: [/third.*party.*pv/i, /third.*party.*inverter.*energy/i, /third.*party.*solar/i, /3rd.*party.*pv/i, /external.*inverter.*energy/i], meter: null },
      { key: 'load_energy_today', patterns: [/load.*energy.*daily/i, /load.*energy.*today/i, /consumption.*energy.*daily/i, /consumption.*today/i, /home.*consumption.*daily/i, /summary_day_load/i, /daily_consumption/i, /day_load_energy/i, /today.*consumption/i], meter: 'load_energy' },
      { key: 'battery_charge_today', patterns: [/battery.*charge.*energy.*daily/i, /battery.*charge.*today/i, /battery.*input.*energy.*daily/i, /summary_day_battery_charge/i, /daily_charge_energy/i, /day_battery_charge/i, /today.*battery.*charge/i], meter: 'battery_charge' },
      { key: 'battery_discharge_today', patterns: [/battery.*discharge.*energy.*daily/i, /battery.*discharge.*today/i, /battery.*output.*energy.*daily/i, /summary_day_battery_discharge/i, /daily_discharge_energy/i, /day_battery_discharge/i, /today.*battery.*discharge/i], meter: 'battery_discharge' },
      { key: 'grid_import_today', patterns: [/grid.*import.*energy.*daily/i, /grid.*import.*today/i, /grid.*buy.*energy.*daily/i, /electricity.*import.*daily/i, /summary_day_grid_import/i, /daily.*grid.*buy/i, /day_grid_import/i, /today.*grid.*import/i, /today.*buy/i], meter: 'grid_import' },
      { key: 'grid_export_today', patterns: [/grid.*export.*energy.*daily/i, /grid.*export.*today/i, /grid.*sell.*energy.*daily/i, /grid.*feed.*daily/i, /summary_day_grid_export/i, /daily.*grid.*sell/i, /day_grid_export/i, /today.*grid.*export/i, /today.*sell/i, /today.*feed/i], meter: 'grid_export' },
    ];
    // Filter out grid import/export from generic detection when dual_tariff is enabled
    // (they are handled via tariff entities instead)
    const energyDefsFiltered = cfg2.features.dual_tariff
      ? energyDefs.filter(d => d.key !== 'grid_import_today' && d.key !== 'grid_export_today')
      : energyDefs;
    for (const def of energyDefsFiltered) {
      if (!cfg2.entities[def.key]) {
        // Try to find a matching daily entity
        const candidates = this._findEntityCandidates(allKeys, def.patterns, { domainFilter: 'sensor' });
        if (candidates.length > 0) {
          this._assignCandidate(def.key, candidates, cfg2, found);
        } else {
          // Try to find a cumulative/lifetime entity that could be converted
          const cumulativePatterns = def.patterns.map(p => new RegExp(p.source.replace(/daily|today/gi, '').replace(/\.\*\.\*/g, '.*'), 'i'));
          const cumCandidates = this._findEntityCandidates(allKeys, cumulativePatterns, { domainFilter: 'sensor' });
          // Filter to only cumulative entities (total_increasing state class)
          const actualCumulative = cumCandidates.filter(eid => {
            const s = this._hass.states[eid];
            return s?.attributes?.state_class === 'total_increasing' || s?.attributes?.state_class === 'total';
          });
          if (actualCumulative.length > 0) {
            this._assignCandidate(def.key, actualCumulative, cfg2, found);
          }
        }
      }
    }

    // Step 3: For all detected energy entities, check if cumulative and auto-create daily helpers
    const energyKeys = [
      ['solar_energy_today', 'solar_energy'],
      ['load_energy_today', 'load_energy'],
      ['battery_charge_today', 'battery_charge'],
      ['battery_discharge_today', 'battery_discharge'],
      ...(!cfg2.features.dual_tariff ? [['grid_import_today', 'grid_import'], ['grid_export_today', 'grid_export']] : []),
    ];
    for (const [cfgKey, meterName] of energyKeys) {
      if (cfg2.entities[cfgKey]) {
        const result = await this._ensureDailyMeter(cfg2.entities[cfgKey], meterName);
        if (result.isCumulative) {
          const origEntity = cfg2.entities[cfgKey];
          cfg2.entities[cfgKey] = result.dailyEntity;
          found.push('⚡ ' + meterName + ': created daily helper (' + origEntity + ' → ' + result.dailyEntity + ')');
        }
      }
    }
    // Also handle dual tariff entities — ensure they point to daily helpers, not cumulative lifetime sensors
    if (cfg2.features.dual_tariff) {
      const dualKeys = [
        ['grid_import_high_tariff', 'grid_import_high'],
        ['grid_import_low_tariff', 'grid_import_low'],
        ['grid_export_high_tariff', 'grid_export_high'],
        ['grid_export_low_tariff', 'grid_export_low'],
      ];
      for (const [cfgKey, meterName] of dualKeys) {
        if (cfg2.entities[cfgKey] && cfg2.entities[cfgKey] !== 'sensor.entity_id') {
          const result = await this._ensureDailyMeter(cfg2.entities[cfgKey], meterName);
          if (result.isCumulative) {
            const origEntity = cfg2.entities[cfgKey];
            cfg2.entities[cfgKey] = result.dailyEntity;
            found.push('⚡ ' + meterName + ': converted lifetime → daily (' + origEntity + ' → ' + result.dailyEntity + ')');
          }
        }
      }
    }

    if (found.length > 0) this._storeSave(cfg2);
    return found;
  }

  async _autoDetectPrices() {
    const found = [];
    if (!this._hass?.states) return found;
    const cfg2 = this._storeGet();
    const allKeys = Object.keys(this._hass.states);
    if (!this._candidates) this._candidates = {};

    // Buy price candidates
    const buyCandidates = this._findEntityCandidates(allKeys, [
      (k) => k === 'sensor.amber_general_price',
      /amber.*general.*price/i, /amber.*price/i,
      (k) => k === 'sensor.electricity_price',
      /nordpool.*kwh/i, /energi_data_service/i, /octopus.*current.*rate/i,
      /energy.*price.*import/i, /electricity.*price/i, /buy.*price/i, /spot.*price/i,
      /general.*price/i, /import.*price/i,
    ], { domainFilter: 'sensor', excludes: ['feed_in', 'export', 'sell', 'forecast', 'descriptor', 'controlled'] });
    this._assignCandidate('buy_price', buyCandidates, cfg2, found);

    // Auto-set currency to AUD if Amber detected
    if (cfg2.entities.buy_price && cfg2.entities.buy_price.includes('amber')) {
      if (!cfg2.pricing) cfg2.pricing = {};
      if (cfg2.pricing.currency === '€' || !cfg2.pricing.currency) {
        cfg2.pricing.currency = '$';
        cfg2.pricing.source = 'amber';
        found.push('✓ Amber Electric detected — currency set to $');
      }
    }

    // Sell price candidates
    const sellCandidates = this._findEntityCandidates(allKeys, [
      (k) => k === 'sensor.amber_feed_in_price',
      /amber.*feed.*in.*price/i,
      /feed.in.*price/i, /export.*price/i, /sell.*price/i, /octopus.*export.*rate/i,
    ], { domainFilter: 'sensor', excludes: ['forecast', 'descriptor'] });
    this._assignCandidate('sell_price', sellCandidates, cfg2, found);

    // Nordpool candidates
    const npCandidates = this._findEntityCandidates(allKeys, [
      (k) => k.startsWith('sensor.nordpool'),
    ], { domainFilter: 'sensor' });
    this._assignCandidate('nordpool', npCandidates, cfg2, found);

    // Energy Price Forecast EU: the retail price sensor is preferred, so take the first one
    if (!cfg2.entities.price_forecast) {
      const epf = this._epfCandidates()[0];
      if (epf) {
        cfg2.entities.price_forecast = epf;
        found.push('price_forecast: ' + epf);
      }
    }

    if (found.length > 0) this._storeSave(cfg2);
    return found;
  }

  async _autoDetectEMS() {
    const found = [];
    if (!this._hass?.states) return found;
    const cfg2 = this._storeGet();
    const allKeys = Object.keys(this._hass.states);
    if (!this._candidates) this._candidates = {};

    // HAEO detection — with candidate support for multi-instance
    const haeoStatusCandidates = this._findEntityCandidates(allKeys, [
      (k) => k.endsWith('_network_optimization_status') || k.endsWith('_optimizer_status'),
    ], { domainFilter: 'sensor' });
    this._assignCandidate('haeo_optim_status', haeoStatusCandidates, cfg2, found);

    // If HAEO status found (single or picked), derive related entities
    const statusKey = cfg2.entities.haeo_optim_status;
    if (statusKey) {
      // Derive cost/duration from status key — handle both naming patterns
      let costKey, durKey;
      if (statusKey.endsWith('_network_optimization_status')) {
        costKey = statusKey.replace('_network_optimization_status', '_network_optimization_cost');
        durKey = statusKey.replace('_network_optimization_status', '_network_optimization_duration');
      } else {
        costKey = statusKey.replace(/_status$/, '_cost');
        durKey = statusKey.replace(/_status$/, '_duration');
      }
      if (costKey !== statusKey && allKeys.includes(costKey)) { cfg2.entities.haeo_optim_cost = costKey; found.push('HAEO cost: ' + costKey); }
      if (durKey !== statusKey && allKeys.includes(durKey)) { cfg2.entities.haeo_optim_duration = durKey; found.push('HAEO duration: ' + durKey); }

      // Battery charge/discharge/SoC with candidate support
      const bChargeC = this._findEntityCandidates(allKeys, [
        (k) => k.endsWith('_battery_power_charge') || (k.endsWith('_power_consumed') && k.includes('batt')),
      ], { domainFilter: 'sensor', excludes: ['grid', 'load'] });
      this._assignCandidate('haeo_battery_charge', bChargeC, cfg2, found);

      const bDischargeC = this._findEntityCandidates(allKeys, [
        (k) => k.endsWith('_battery_power_discharge') || (k.endsWith('_power_produced') && k.includes('batt')),
      ], { domainFilter: 'sensor', excludes: ['grid', 'solar', 'pv'] });
      this._assignCandidate('haeo_battery_discharge', bDischargeC, cfg2, found);

      const bSocC = this._findEntityCandidates(allKeys, [
        (k) => k.endsWith('_battery_state_of_charge'),
      ], { domainFilter: 'sensor', excludes: [cfg2.entities.battery_soc || '___'] });
      this._assignCandidate('haeo_battery_soc', bSocC, cfg2, found);

      // Grid/Solar/Load
      const gridC = this._findEntityCandidates(allKeys, [
        (k) => k.includes('_grid_') && (k.endsWith('_power') || k.endsWith('_power_import') || k.endsWith('_power_export')),
      ], { domainFilter: 'sensor' });
      this._assignCandidate('haeo_grid_power', gridC, cfg2, found);

      const solarC = this._findEntityCandidates(allKeys, [
        (k) => k.includes('_solar_') && (k.endsWith('_power') || k.endsWith('_power_produced') || k.endsWith('_power_available')),
      ], { domainFilter: 'sensor' });
      this._assignCandidate('haeo_solar_power', solarC, cfg2, found);

      const loadC = this._findEntityCandidates(allKeys, [
        (k) => k.includes('_load_') && (k.endsWith('_power') || k.endsWith('_power_consumed')),
      ], { domainFilter: 'sensor' });
      this._assignCandidate('haeo_load_power', loadC, cfg2, found);

      // HAEO price entities — number.grid_import_price / number.grid_export_price
      const impPriceC = this._findEntityCandidates(allKeys, [
        (k) => k.includes('grid_import_price') || k.includes('import_price'),
      ], { domainFilter: 'number' });
      this._assignCandidate('haeo_import_price', impPriceC, cfg2, found);

      const expPriceC = this._findEntityCandidates(allKeys, [
        (k) => k.includes('grid_export_price') || k.includes('export_price'),
      ], { domainFilter: 'number' });
      this._assignCandidate('haeo_export_price', expPriceC, cfg2, found);

      cfg2.features.ems_provider = 'haeo'; cfg2.features.emhass = false; cfg2.features.haeo_forecasts = true;
      found.push('✓ HAEO detected');
    }
    // EMHASS detection fallback — require sensor.emhass_ prefix AND confirmatory evidence
    if (!statusKey) {
      const emhassC = this._findEntityCandidates(allKeys, [
        // Must have sensor.emhass_ prefix and end with _mode (e.g. sensor.emhass_current_mode)
        (k) => k.startsWith('sensor.emhass_') && k.endsWith('_mode') && !k.includes('_mode_'),
      ], { domainFilter: 'sensor' });
      // Confirm EMHASS by checking for standard EMHASS published entities:
      //   - sensor.p_batt_forecast / sensor.p_grid_forecast / sensor.p_pv_forecast (stock EMHASS publish-data)
      //   - sensor.emhass_ entities for costs/savings/decisions (custom EMHASS integrations)
      //   - sensor.*mpc_* with battery/grid/pv (MPC optimization outputs)
      const hasEmhassPublished = allKeys.some(k =>
        k.startsWith('sensor.p_batt') || k.startsWith('sensor.p_grid') || k.startsWith('sensor.p_pv')
      );
      const hasEmhassCustom = allKeys.filter(k =>
        k.startsWith('sensor.emhass_') && (k.includes('_cost') || k.includes('_savings') || k.includes('_decision') || k.includes('_forecast'))
      ).length >= 2;
      const hasEmhassMpc = allKeys.some(k =>
        k.startsWith('sensor.') && k.includes('emhass') && k.includes('mpc')
      );
      if (emhassC.length > 0 && (hasEmhassPublished || hasEmhassCustom || hasEmhassMpc)) {
        this._assignCandidate('emhass_mode', emhassC, cfg2, found);
        if (cfg2.entities.emhass_mode) {
          cfg2.features.ems_provider = 'emhass';
          cfg2.features.emhass = true;
        }
      }

      // Forecast sensors published by EMHASS publish-data. Stock names (sensor.p_batt_forecast,
      // sensor.soc_batt_forecast, sensor.optim_status, ...) optionally with a prefix/suffix
      // (multi-battery/inverter: sensor.p_batt_forecast_battery), plus the custom_*_id style
      // names (sensor.mpc_batt_power, ...). EMHASS is detected from these alone: a stock add-on
      // has no sensor.emhass_*_mode, which used to make this button find nothing.
      const role = (stock, custom) => [
        new RegExp('^sensor\\.([a-z0-9_]+_)?' + stock + '(_[a-z0-9_]+)?$'),
        new RegExp('^sensor\\.([a-z0-9_]+_)?' + custom + '$'),
      ];
      const emhassRoles = [
        ['mpc_battery', role('p_batt_forecast', 'mpc_batt_power')],
        ['mpc_grid', role('p_grid_forecast', 'mpc_grid_power')],
        ['mpc_pv', role('p_pv_forecast', 'mpc_pv_power')],
        ['mpc_soc', role('soc_batt_forecast', 'mpc_batt_soc')],
        ['mpc_load', role('p_load_forecast', 'mpc_load_power')],
        ['mpc_optim_status', role('optim_status', 'mpc_optim_status')],
        ['mpc_cost_fun', role('total_cost_fun_value', 'mpc_cost_fun')],
        ['mpc_deferrable0', [/^sensor\.([a-z0-9_]+_)?p_deferrable0$/, /^sensor\.([a-z0-9_]+_)?mpc_deferrable0$/]],
        ['mpc_deferrable1', [/^sensor\.([a-z0-9_]+_)?p_deferrable1$/, /^sensor\.([a-z0-9_]+_)?mpc_deferrable1$/]],
      ];
      // Only sensors that carry an EMHASS forecast list (or the status/cost scalars), so
      // unrelated sensors that happen to share a name (e.g. *_pv_forecast from Solcast) are skipped.
      const isEmhassForecast = (k) => {
        const a = this._hass.states[k]?.attributes || {};
        return ['forecasts', 'battery_scheduled_power', 'battery_scheduled_soc', 'deferrables_schedule'].some(x => Array.isArray(a[x]));
      };
      // Two naming families: stock (pattern 0) and custom_*_id (pattern 1). Some installs have
      // both (e.g. stale stock sensors from an occasional dayahead publish), so pick ONE family:
      // the one whose forecast sensors were updated most recently, instead of a picker per row.
      const forecastKeys = ['mpc_battery', 'mpc_grid', 'mpc_pv', 'mpc_soc', 'mpc_load'];
      const byFamily = [0, 1].map(fam => {
        const res = {};
        for (const [key, patterns] of emhassRoles) {
          const scalar = key === 'mpc_optim_status' || key === 'mpc_cost_fun';
          res[key] = this._findEntityCandidates(allKeys, [patterns[fam]], {
            domainFilter: 'sensor',
            excludes: [(k) => k.includes('haeo') || (!scalar && !isEmhassForecast(k)), 'p_pv_curtailment', 'custom_model'],
          });
        }
        const roles = forecastKeys.filter(k => res[k].length > 0);
        const fresh = Math.max(0, ...roles.flatMap(k => res[k].map(c => Date.parse(this._hass.states[c.id]?.last_updated || '') || 0)));
        return { res, roles, fresh };
      });
      const usable = byFamily.filter(f => f.roles.length >= 2 || (f.roles.length >= 1 && f.res.mpc_optim_status.length > 0));
      const best = usable.sort((x, y) => y.fresh - x.fresh)[0];
      if (best) {
        const emhassFound = best.res;
        for (const [key] of emhassRoles) this._assignCandidate(key, emhassFound[key], cfg2, found);
        if (cfg2.features.ems_provider === 'none' || !cfg2.features.ems_provider) {
          cfg2.features.ems_provider = 'emhass';
          cfg2.features.emhass = true;
          cfg2.features.emhass_forecasts = true;
        }
        found.push('✓ EMHASS detected (' + (best === byFamily[0] ? 'standard' : 'custom') + ' sensor names)');
      }
    }
    // Energy Manager detection — requires sensor.energy_manager_decision
    if (!statusKey && cfg2.features.ems_provider === 'none') {
      const hasEmDecision = allKeys.includes('sensor.energy_manager_decision');
      const hasEmPlan = allKeys.includes('sensor.energy_manager_plan');
      if (hasEmDecision || hasEmPlan) {
        if (hasEmDecision) { cfg2.entities.em_decision = 'sensor.energy_manager_decision'; found.push('EM decision: sensor.energy_manager_decision'); }
        // Detect Node-RED price sensors
        if (allKeys.includes('sensor.nodered_buyprice')) { cfg2.entities.em_buy_price = 'sensor.nodered_buyprice'; found.push('EM buy price: sensor.nodered_buyprice'); }
        if (allKeys.includes('sensor.nodered_sellprice')) { cfg2.entities.em_sell_price = 'sensor.nodered_sellprice'; found.push('EM sell price: sensor.nodered_sellprice'); }
        cfg2.features.ems_provider = 'energy_manager';
        cfg2.features.emhass = false;
        found.push('✓ Energy Manager detected');
      }
    }
    if (found.length > 0) this._storeSave(cfg2);
    return found;
  }

  async _autoDetectSystem() {
    const found = [];
    if (!this._hass?.states) return found;
    const cfg2 = this._storeGet();
    const allKeys = Object.keys(this._hass.states);
    if (!this._candidates) this._candidates = {};
    const sigenKeys = allKeys.filter(k => k.startsWith('sensor.sigen_'));
    if (sigenKeys.length > 0) {
      // Sigenergy: specific naming
      const map = {
        inverter_temp: sigenKeys.find(k => k.includes('_radiator_temperature') || k.includes('inverter_temp')),
        battery_temp: sigenKeys.find(k => k.includes('_battery_temperature') || k.includes('cell_temperature')),
        grid_voltage: sigenKeys.find(k => k.includes('plant_grid_phase_a_voltage')) || sigenKeys.find(k => k.includes('grid_phase_a_voltage')) || sigenKeys.find(k => (k.includes('_a_phase_voltage') || k.endsWith('_grid_voltage')) && !k.includes('inverter')),
        grid_frequency: sigenKeys.find(k => k.includes('_frequency') || (k.includes('grid') && k.includes('frequency'))),
        inverter_output_power: sigenKeys.find(k => k.includes('_inverter_active_power') || k.endsWith('_active_power')),
      };
      for (const [key, eid] of Object.entries(map)) {
        if (eid) { cfg2.entities[key] = eid; found.push(key + ': ' + eid); }
      }
    } else {
      // Generic: candidate-based detection for system entities
      const tempOpts = { unitFilter: '°C', domainFilter: 'sensor' };
      const invTempC = this._findEntityCandidates(allKeys, [
        /inverter.*temp/, /pcs.*temp/,
      ], tempOpts);
      this._assignCandidate('inverter_temp', invTempC, cfg2, found);

      const battTempC = this._findEntityCandidates(allKeys, [
        /battery.*temp/, /batt.*cell.*temp/, /ess.*temp/,
      ], { ...tempOpts, excludes: ['ambient'] });
      this._assignCandidate('battery_temp', battTempC, cfg2, found);

      const vOpts = { unitFilter: 'V', domainFilter: 'sensor' };
      const gridVC = this._findEntityCandidates(allKeys, [
        /grid.*voltage/, /phase.*voltage/, /mains.*voltage/,
      ], { ...vOpts, excludes: ['battery', 'pv', 'solar', 'string'] });
      this._assignCandidate('grid_voltage', gridVC, cfg2, found);

      const freqC = this._findEntityCandidates(allKeys, [
        /grid.*frequency/, /mains.*frequency/,
      ], { unitFilter: 'Hz', domainFilter: 'sensor' });
      this._assignCandidate('grid_frequency', freqC, cfg2, found);
    }
    // Weather with candidate support
    const weatherCandidates = this._findEntityCandidates(allKeys, [
      (k) => k.startsWith('weather.') && !k.includes('forecast'),
    ], {});
    this._assignCandidate('weather', weatherCandidates, cfg2, found);

    if (found.length > 0) this._storeSave(cfg2);
    return found;
  }

  _toggleHtml(label, desc, key, value) {
    return `
      <div class="toggle-row" data-key="${key}">
        <div class="toggle-text">
          <div class="toggle-name">${label}</div>
          <div class="toggle-desc">${desc}</div>
        </div>
        <div class="switch ${value ? 'on' : 'off'}" data-key="${key}"></div>
      </div>`;
  }

  _renderFeatures(el, cfg) {
    const f = cfg.features || {};
    const emsProvider = f.ems_provider || (f.emhass === true ? 'emhass' : 'none');
    el.innerHTML = `
      <div style="margin-bottom:12px;padding:10px;background:rgba(63,81,181,0.08);border:1px solid rgba(63,81,181,0.2);border-radius:8px;">
        <div style="font-size:11px;color:#8892a4;line-height:1.5;">
          <b>💡 Tip:</b> Enable features here, then configure their entities on the <b>⚡ Entities</b> tab. Click <b>🔄 Apply Settings to Dashboard</b> at the bottom of any tab to rebuild.
        </div>
      </div>
      <div class="section">
        <div class="section-title">🏠 System Components</div>
        ${this._toggleHtml('Grid Connection', 'Disable for off-grid / island setups', 'grid_connection', f.grid_connection)}
        ${this._toggleHtml('Weather Widget', 'Show weather overlay on the Overview page', 'weather_widget', f.weather_widget)}
        ${this._toggleHtml('Hide Cable Lines', 'Show only animated flow dots, hide the static cable backbone on the house card', 'hide_cables', f.hide_cables)}
      </div>
      <div class="section">
        <div class="section-title">🤖 Energy Management (EMS)</div>
        <div style="font-size:10px;color:#666;margin-bottom:8px;">Choose your energy optimizer. <a href="https://emhass.readthedocs.io/" target="_blank" style="color:#00d4b8;">EMHASS</a> (add-on), <a href="https://github.com/hass-energy/haeo" target="_blank" style="color:#7c4dff;">HAEO</a> (HACS integration), or <a href="https://github.com/Roving-Ronin/myHomeAssistant" target="_blank" style="color:#ff9800;">Energy Manager</a> (Node-RED).  Configure entities on the Entities tab → EMS section.</div>
        <div style="display:flex;gap:8px;margin-bottom:12px;">
          <button class="ems-feature-btn ${emsProvider === 'none' ? 'active' : ''}" data-ems="none" style="flex:1;padding:10px 8px;border:1px solid ${emsProvider === 'none' ? '#8892a4' : '#2d3451'};background:${emsProvider === 'none' ? 'rgba(136,146,164,0.15)' : 'transparent'};color:${emsProvider === 'none' ? '#fff' : '#8892a4'};border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;">None</button>
          <button class="ems-feature-btn ${emsProvider === 'emhass' ? 'active' : ''}" data-ems="emhass" style="flex:1;padding:10px 8px;border:1px solid ${emsProvider === 'emhass' ? '#00d4b8' : '#2d3451'};background:${emsProvider === 'emhass' ? 'rgba(0,212,184,0.15)' : 'transparent'};color:${emsProvider === 'emhass' ? '#00d4b8' : '#8892a4'};border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;">EMHASS</button>
          <button class="ems-feature-btn ${emsProvider === 'haeo' ? 'active' : ''}" data-ems="haeo" style="flex:1;padding:10px 8px;border:1px solid ${emsProvider === 'haeo' ? '#7c4dff' : '#2d3451'};background:${emsProvider === 'haeo' ? 'rgba(124,77,255,0.15)' : 'transparent'};color:${emsProvider === 'haeo' ? '#7c4dff' : '#8892a4'};border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;">HAEO</button>
          <button class="ems-feature-btn ${emsProvider === 'energy_manager' ? 'active' : ''}" data-ems="energy_manager" style="flex:1;padding:10px 8px;border:1px solid ${emsProvider === 'energy_manager' ? '#ff9800' : '#2d3451'};background:${emsProvider === 'energy_manager' ? 'rgba(255,152,0,0.15)' : 'transparent'};color:${emsProvider === 'energy_manager' ? '#ff9800' : '#8892a4'};border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;">Energy Mgr</button>
        </div>
        ${emsProvider === 'emhass' ? `
          ${this._toggleHtml('EMHASS Forecasts', 'Overlay MPC forecast series (PV/Battery/Grid/Load) on energy charts', 'emhass_forecasts', f.emhass_forecasts)}
          ${this._toggleHtml('Deferrable Loads', 'Show heat pump/boiler schedule forecasts from EMHASS', 'deferrable_loads', f.deferrable_loads)}
          ${this._toggleHtml('Forecast Table', 'Show a tabular timeline of upcoming forecast data (PV/Battery/Grid/Load/SoC/Prices)', 'forecast_table', f.forecast_table)}
          ${this._toggleHtml('Financial Tracking', 'Show cost/savings cards and chart annotations', 'financial_tracking', f.financial_tracking)}
        ` : ''}
        ${emsProvider === 'haeo' ? `
          ${this._toggleHtml('HAEO Forecasts', 'Overlay HAEO optimization schedule on energy charts (via forecast attributes)', 'haeo_forecasts', f.haeo_forecasts)}
          ${this._toggleHtml('Forecast Table', 'Show a tabular timeline of upcoming forecast data (PV/Battery/Grid/Load/SoC/Prices)', 'forecast_table', f.forecast_table)}
          ${this._toggleHtml('Financial Tracking', 'Show optimization cost in chart annotations', 'financial_tracking', f.financial_tracking)}
        ` : ''}
        ${emsProvider === 'energy_manager' ? `
          ${this._toggleHtml('Forecast Table', 'Show the Energy Manager decision timeline with cost/profit tracking', 'forecast_table', f.forecast_table)}
          ${this._toggleHtml('Financial Tracking', 'Show cost/profit tracking in chart annotations', 'financial_tracking', f.financial_tracking)}
        ` : ''}
      </div>
      <div class="section">
        <div class="section-title">☀️ Solar Forecast</div>
        <div style="font-size:10px;color:#666;margin-bottom:6px;">Requires <a href="https://github.com/oziee/ha-solcast-solar" target="_blank" style="color:#FFA500;">Solcast</a> or <a href="https://www.home-assistant.io/integrations/forecast_solar/" target="_blank" style="color:#FFA500;">Forecast.Solar</a>. Configure entities on the Entities tab → Solar Forecasting section.</div>
        ${this._toggleHtml('Solar Forecast', 'Overlay solar production forecast on the energy chart', 'solar_forecast', f.solar_forecast)}
        ${this._toggleHtml('Sunrise/Sunset Lines', 'Show day/night shading bands on charts', 'sunrise_sunset', f.sunrise_sunset)}
      </div>
      <div class="section">
        <div class="section-title">🔌 Optional Equipment</div>
        <div style="font-size:10px;color:#666;margin-bottom:6px;">Enable to show equipment on the house card. Configure power/energy entities on the Entities tab.</div>
        <div class="row">
          <span class="row-label">Number of EV Chargers</span>
          <select class="num-ev-chargers-select" data-key="num_ev_chargers" style="background:var(--card-background-color,#1a1f2e);color:var(--primary-text-color,#e0e6f0);border:1px solid var(--divider-color,#2d3451);border-radius:6px;padding:3px 8px;font-size:11px;">
            ${[1,2].map(n => `<option value="${n}" ${(f.num_ev_chargers || 1) == n ? 'selected' : ''}>${n} charger${n > 1 ? 's' : ''}</option>`).join('')}
          </select>
        </div>
        <div style="font-size:10px;color:#666;padding:0 0 6px 4px;">Set to <b>2</b> to add a second AC EV charger. EV 2 gets its own entity config on the Entities tab and appears in the <b>EV Chargers</b> panel (Power / SoC / Range / State). By default only EV 1 has a garage car node on the house card — enable the two-garage scene below to add a second.</div>
        ${(f.num_ev_chargers || 1) >= 2 ? this._toggleHtml('Two-Garage House Scene (EV 2)', 'Switch the house to the two-car garage scene: a second bay, car and AC charger for EV 2 that appear when it is connected/charging. Fine-tune the 2nd charger (Asset editor), its cable (Cable editor) and the EV labels (Label editor).', 'two_ev_garage', f.two_ev_garage) : ''}
        ${(f.num_ev_chargers || 1) >= 2 ? this._toggleHtml('Show EV Chargers Panel', 'Show the per-EV stat cards (Power / SoC / Range / State) below the house card. Turn off to rely on the house-card EV labels only.', 'ev_show_panel', f.ev_show_panel !== false) : ''}
        ${this._toggleHtml('Show EV Labels on House', 'Show the EV 1 / EV 2 text labels on the house scene. Turn off for a cleaner house — the stats stay in the EV Chargers panel.', 'ev_show_labels', f.ev_show_labels !== false)}
        <div style="margin-bottom:8px;padding:8px;background:rgba(232,112,90,0.08);border:1px solid rgba(232,112,90,0.2);border-radius:8px;">
          <div style="font-size:11px;font-weight:600;color:#E8705A;margin-bottom:4px;">EV display modes</div>
          <div style="font-size:10px;color:#8892a4;line-height:1.45;">Use <b>Auto EV</b> when you have a charger state/power entity. It dynamically shows/hides the car, EV charger image, EV cable line, charging dots, and EV labels. Use the manual toggles only when you want the EV visuals to stay visible without auto detection.</div>
        </div>
        ${this._toggleHtml('Auto EV Gate / Vehicle + Charger', 'Recommended: dynamically show the car, charger, cable line and labels only when the EV is plugged in, connected, or charging', 'ev_vehicle_auto', f.ev_vehicle_auto)}
        ${this._toggleHtml('Always Show EV Vehicle', 'Manual fallback: always show the car in the garage. Turning this on disables Auto EV.', 'ev_vehicle', f.ev_vehicle)}
        ${this._toggleHtml('Always Show EV Charger / Cable', 'Manual fallback: always show the charger image and EV cable line when Auto EV is off', 'ev_charger', f.ev_charger)}
        <div class="row">
          <span class="row-label">Charging Threshold (W)</span>
          <input class="row-input" type="number" min="0" max="20000" step="10" value="${f.ev_vehicle_power_threshold ?? 100}" data-key="ev_vehicle_power_threshold" style="width:90px;" />
        </div>
        <div style="font-size:10px;color:#666;padding:0 0 6px 4px;">Auto EV uses the Charger State entity first (binary on, connected, plugged, preparing, charging, paused, complete, etc.) and falls back to charger power above this threshold. If you enable <b>Always Show EV Vehicle</b>, Auto EV is turned off to avoid conflicting modes.</div>
        ${this._toggleHtml('Heat Pump / HVAC', 'Show heat pump unit with power flow animation', 'heat_pump', f.heat_pump)}
        ${this._toggleHtml('Sigenergy Gateway', 'Show the Sigenergy Gateway on the house wall next to the energy meter. Move it, the battery stack or the meter with the Asset Position Editor (Developer section below).', 'gateway', f.gateway)}
      </div>
      ${this._renderCustomLinesSection(cfg)}
      <div class="section">
        <div class="section-title">🔋 Battery</div>
        <div style="font-size:10px;color:#666;margin-bottom:6px;">Configure battery behavior and runtime estimation. Set the Battery Capacity entity on the Entities tab, or enter a manual value below.</div>
        <div class="row">
          <span class="row-label">Battery Packs</span>
          <input class="row-input" type="number" min="1" max="8" value="${f.battery_packs || 2}" data-key="battery_packs" />
        </div>
        <div style="font-size:10px;color:#666;padding:0 0 6px 4px;">Number of physical battery modules. Individual pack SoC entities are on the Entities tab.</div>
        ${this._toggleHtml('Positive = Charging', 'Enable if your inverter reports positive battery power when charging. Disable for inverters where positive means discharging (e.g. Deye, Goodwe).', 'battery_positive_charging', f.battery_positive_charging !== false)}
        ${this._toggleHtml('Battery Runtime', 'Show estimated time to full/empty on the house card battery label', 'battery_runtime', f.battery_runtime !== false)}
        <div style="margin-top:6px;padding:10px;background:rgba(33,150,243,0.08);border:1px solid rgba(33,150,243,0.2);border-radius:8px;">
          <div style="font-size:11px;font-weight:600;color:#64B5F6;margin-bottom:6px;">Runtime Settings</div>
          <div class="row">
            <span class="row-label" style="font-size:12px;color:#8892a4;">Manual Capacity (kWh)</span>
            <input class="row-input" type="number" min="0" max="500" step="0.1" value="${cfg.entities?.battery_capacity_kwh || ''}" data-key="battery_capacity_kwh" placeholder="auto" style="width:80px;" />
          </div>
          <div style="font-size:10px;color:#666;padding:2px 0 6px 4px;">Leave blank to auto-read from Battery Capacity entity. Set manually if your inverter doesn't expose a capacity sensor.</div>
          <div class="row">
            <span class="row-label" style="font-size:12px;color:#8892a4;">Max SoC Target (%)</span>
            <input class="row-input" type="number" min="50" max="100" step="1" value="${cfg.entities?.battery_max_soc_pct || ''}" data-key="battery_max_soc_pct" placeholder="100" style="width:80px;" />
          </div>
          <div class="row" style="margin-top:4px;">
            <span class="row-label" style="font-size:12px;color:#8892a4;">Min SoC Target (%)</span>
            <input class="row-input" type="number" min="0" max="50" step="1" value="${cfg.entities?.battery_min_soc_pct || ''}" data-key="battery_min_soc_pct" placeholder="0" style="width:80px;" />
          </div>
          <div class="row" style="margin-top:4px;">
            <span class="row-label" style="font-size:12px;color:#8892a4;">Reserved SoC (%)</span>
            <input class="row-input" type="number" min="0" max="50" step="1" value="${cfg.entities?.battery_reserved_soc_pct || ''}" data-key="battery_reserved_soc_pct" placeholder="" style="width:80px;" />
          </div>
          <div style="font-size:10px;color:#666;padding:2px 0 0 4px;">Charge/discharge cutoff targets for runtime estimation. E.g. 95% max, 10% min. Leave blank for 100%/0%.<br><b>Reserved SoC</b> = backup reserve for grid outages (e.g. 15–20%). When discharging, runtime shows time to this level. Leave blank to disable.</div>
        </div>
      </div>
      <div class="section">
        <div class="section-title">⚡ Smart Load Monitoring</div>
        <div style="font-size:10px;color:#666;margin-bottom:6px;">Track individual appliance power consumption. Enable the feature, then add loads below or use Auto-Detect to find power sensors.</div>
        ${this._toggleHtml('Smart Loads', 'Show a grid of individual appliance tiles with real-time power and daily energy', 'smart_loads', f.smart_loads)}
        ${f.smart_loads ? `
          ${this._toggleHtml('Include EMS Loads', 'Also detect entities already assigned as Heat Pump, Boiler, or Deferrable Loads in the EMS/Entities config', 'smart_load_include_ems', f.smart_load_include_ems)}
          ${this._toggleHtml('Hide Inactive Loads', 'Only show devices that are currently consuming energy (above standby threshold)', 'smart_load_hide_inactive', f.smart_load_hide_inactive)}
          <div style="margin-top:8px;">
            <div class="row">
              <span class="row-label" style="font-size:12px;color:#8892a4;">Grid Columns</span>
              <input class="row-input smart-load-setting" type="number" min="2" max="6" value="${f.smart_load_columns || 4}" data-sl-key="smart_load_columns" style="width:60px;" />
            </div>
            <div class="row" style="margin-top:4px;">
              <span class="row-label" style="font-size:12px;color:#8892a4;">Sort By</span>
              <select class="row-input smart-load-setting" data-sl-key="smart_load_sort" style="width:100px;background:var(--card-background-color,#1a1f2e);color:var(--primary-text-color,#fff);border:1px solid var(--divider-color,#2d3451);border-radius:6px;padding:4px;">
                <option value="power" ${(f.smart_load_sort||'power')==='power'?'selected':''}>Power ↓</option>
                <option value="energy" ${f.smart_load_sort==='energy'?'selected':''}>Energy ↓</option>
                <option value="name" ${f.smart_load_sort==='name'?'selected':''}>Name A-Z</option>
              </select>
            </div>
            <div class="row" style="margin-top:4px;">
              <span class="row-label" style="font-size:12px;color:#8892a4;">Standby Threshold (W)</span>
              <input class="row-input smart-load-setting" type="number" min="1" max="50" value="${f.smart_load_standby_threshold || 5}" data-sl-key="smart_load_standby_threshold" style="width:60px;" />
            </div>
          </div>
          <div style="margin-top:10px;display:flex;gap:6px;">
            <button class="action-btn" id="sl-auto-detect" style="flex:1;padding:8px;background:rgba(0,212,184,0.12);border:1px solid rgba(0,212,184,0.3);border-radius:8px;color:#00d4b8;font-size:11px;font-weight:600;cursor:pointer;">🔍 Auto-Detect Loads</button>
            <button class="action-btn" id="sl-add-manual" style="flex:1;padding:8px;background:rgba(63,81,181,0.12);border:1px solid rgba(63,81,181,0.3);border-radius:8px;color:#7c8cf8;font-size:11px;font-weight:600;cursor:pointer;">➕ Add Manual</button>
          </div>
          <div id="sl-load-list" style="margin-top:10px;">
            ${this._renderSmartLoadList(cfg)}
          </div>
          ${this._renderSectionsManager(cfg)}
        ` : ''}
      </div>
      <div class="section">
        <div class="section-title">🖱️ Interactive Modals</div>
        <div style="font-size:10px;color:#666;margin-bottom:6px;">Make dashboard elements clickable to open rich detail modals with charts and controls.</div>
        ${this._toggleHtml('Interactive House Card', 'Click on solar, battery, grid, home, EV, or heat pump labels to open detail modals', 'interactive_house', f.interactive_house)}
        ${this._toggleHtml('Smart Load Modals', 'Click appliance tiles to open rich detail modals instead of HA more-info dialog', 'smart_load_modals', f.smart_load_modals)}
        ${this._toggleHtml('Expandable Forecast', 'Click the forecast chart to open a fullscreen modal with tabbed views', 'expandable_forecast', f.expandable_forecast)}
      </div>
      <div class="section">
        <div class="section-title">🛠️ Developer</div>
        ${this._toggleHtml('Cable Path Editor', 'Drag the flow-cable routing on the house card — Solar, Home, Battery, Grid, EV, Heat Pump, extra power lines, plus the EV 2 cable in two-garage mode. While editing, house clicks route to the editor (no detail modals).', 'path_editor', this._pathEditorOn)}
        ${this._toggleHtml('Clickable Zone Editor', 'Drag and resize the transparent regions used by house-card modal clicks', 'zone_editor', this._zoneEditorOn)}
        ${this._toggleHtml('Label Position Editor', 'Drag the house-card labels and live values (Solar, Home, Battery, Grid, EV 1, EV 2, Heat Pump, extra power lines)', 'label_editor', this._labelEditorOn)}
        ${this._toggleHtml('Asset Position Editor', 'Drag to reposition house-card images: the battery stack (🔋), energy meter (📟), gateway (🛡️, when enabled), the heat pump (with size/perspective controls) and, in two-garage mode, each AC charger (🔌). Save Position to persist.', 'asset_editor', this._assetEditorOn)}
      </div>
    `;

    // Bind toggles
    el.querySelectorAll('.switch').forEach(sw => {
      sw.addEventListener('click', () => {
        const key = sw.dataset.key;
        if (key === 'path_editor') {
          this._togglePathEditor(!this._pathEditorOn);
          return;
        }
        if (key === 'zone_editor') {
          this._toggleZoneEditor(!this._zoneEditorOn);
          return;
        }
        if (key === 'label_editor') {
          this._toggleLabelEditor(!this._labelEditorOn);
          return;
        }
        if (key === 'asset_editor') {
          this._toggleAssetEditor(!this._assetEditorOn);
          return;
        }
        const cfg2 = this._storeGet();
        cfg2.features[key] = !cfg2.features[key];
        const changedFeatures = [key];
        if ((key === 'ev_vehicle' || key === 'ev_charger') && cfg2.features[key]) {
          cfg2.features.ev_vehicle_auto = false;
          changedFeatures.push('ev_vehicle_auto');
        }
        if (key === 'ev_vehicle_auto' && cfg2.features.ev_vehicle_auto) {
          cfg2.features.ev_vehicle = false;
          cfg2.features.ev_charger = false;
          changedFeatures.push('ev_vehicle', 'ev_charger');
        }
        this._storeSave(cfg2);
        // Sync feature to house card's dashboard config
        changedFeatures.forEach(featureKey => {
          if (SigenergySettingsCard.SYNCED_FEATURES[featureKey]) {
            this._syncFeatureToDashboard(featureKey, cfg2.features[featureKey]);
          }
        });
        // Always rebuild dashboard to apply feature changes (charts, cards, etc.)
        if (this._hass) {
          this._buildDashboard().then(ok => {
            if (ok) console.log('Dashboard rebuilt after toggling', key);
            this._render();
          }).catch(e => {
            console.error('Dashboard rebuild failed:', e);
            this._render();
          });
        } else {
          this._render();
        }
      });
    });

    this._bindCustomLines(el);

    // Bind battery packs input
    const bpInput = el.querySelector('input[data-key="battery_packs"]');

    // EMS provider button handler (Features tab)
    el.querySelectorAll('.ems-feature-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const provider = btn.dataset.ems;
        const cfg2 = this._storeGet();
        cfg2.features.ems_provider = provider;
        cfg2.features.emhass = (provider === 'emhass');
        this._storeSave(cfg2);
        this._syncFeatureToDashboard('ems_provider', provider);
        this._syncFeatureToDashboard('emhass', cfg2.features.emhass);
        if (this._hass) {
          this._buildDashboard().then(ok => {
            if (ok) console.log('Dashboard rebuilt after EMS provider change to', provider);
            this._render();
          }).catch(e => {
            console.error('Dashboard rebuild failed:', e);
            this._render();
          });
        } else {
          this._render();
        }
      });
    });

    if (bpInput) {
      bpInput.addEventListener('change', () => {
        const cfg2 = this._storeGet();
        cfg2.features.battery_packs = parseInt(bpInput.value) || 2;
        this._storeSave(cfg2);
        this._render();
      });
    }

    const evAutoThresholdInput = el.querySelector('input[data-key="ev_vehicle_power_threshold"]');
    if (evAutoThresholdInput) {
      evAutoThresholdInput.addEventListener('change', async () => {
        const cfg2 = this._storeGet();
        const threshold = parseFloat(evAutoThresholdInput.value);
        cfg2.features.ev_vehicle_power_threshold = Number.isFinite(threshold) && threshold >= 0 ? threshold : 100;
        this._storeSave(cfg2);
        if (this._hass) await this._buildDashboard();
        this._render();
      });
    }

    // Number of EV chargers selector (this select lives in the Features tab, so
    // its handler must be bound here in _renderFeatures — not in _renderEntities,
    // where the element doesn't exist and the listener would never attach).
    const numEvChargersSelect = el.querySelector('.num-ev-chargers-select');
    if (numEvChargersSelect) {
      numEvChargersSelect.addEventListener('change', async () => {
        const cfg2 = this._storeGet();
        cfg2.features.num_ev_chargers = parseInt(numEvChargersSelect.value) || 1;
        this._storeSave(cfg2);
        if (this._hass) await this._buildDashboard();
        this._render();
      });
    }

    // Bind manual battery capacity kWh input
    const capInput = el.querySelector('input[data-key="battery_capacity_kwh"]');
    if (capInput) {
      capInput.addEventListener('change', () => {
        const cfg2 = this._storeGet();
        const val = parseFloat(capInput.value);
        cfg2.entities.battery_capacity_kwh = (val > 0) ? val.toString() : '';
        this._storeSave(cfg2);
        // Sync to house card directly (battery_capacity_kwh is a top-level config, not an entity)
        this._syncBatteryCapacityKwhToDashboard(cfg2.entities.battery_capacity_kwh);
      });
    }

    // Bind manual SoC target inputs
    const maxSocInput = el.querySelector('input[data-key="battery_max_soc_pct"]');
    if (maxSocInput) {
      maxSocInput.addEventListener('change', () => {
        const cfg2 = this._storeGet();
        const val = parseInt(maxSocInput.value);
        cfg2.entities.battery_max_soc_pct = (val >= 50 && val <= 100) ? val.toString() : '';
        this._storeSave(cfg2);
        this._syncSocTargetsToDashboard(cfg2);
      });
    }
    const minSocInput = el.querySelector('input[data-key="battery_min_soc_pct"]');
    if (minSocInput) {
      minSocInput.addEventListener('change', () => {
        const cfg2 = this._storeGet();
        const val = parseInt(minSocInput.value);
        cfg2.entities.battery_min_soc_pct = (val >= 0 && val <= 50) ? val.toString() : '';
        this._storeSave(cfg2);
        this._syncSocTargetsToDashboard(cfg2);
      });
    }
    const reservedSocInput = el.querySelector('input[data-key="battery_reserved_soc_pct"]');
    if (reservedSocInput) {
      reservedSocInput.addEventListener('change', () => {
        const cfg2 = this._storeGet();
        const val = parseInt(reservedSocInput.value);
        cfg2.entities.battery_reserved_soc_pct = (val >= 0 && val <= 50) ? val.toString() : '';
        this._storeSave(cfg2);
        this._syncSocTargetsToDashboard(cfg2);
      });
    }

    // Smart Load settings bindings
    el.querySelectorAll('.smart-load-setting').forEach(input => {
      const handler = () => {
        const cfg2 = this._storeGet();
        const key = input.dataset.slKey;
        if (input.type === 'number') {
          cfg2.features[key] = parseInt(input.value) || parseInt(input.min) || 4;
        } else {
          cfg2.features[key] = input.value;
        }
        this._storeSave(cfg2);
      };
      input.addEventListener('change', handler);
    });

    // Smart Load auto-detect button
    const slAutoBtn = el.querySelector('#sl-auto-detect');
    if (slAutoBtn) {
      slAutoBtn.addEventListener('click', async () => {
        slAutoBtn.textContent = '⏳ Detecting...';
        slAutoBtn.disabled = true;
        try {
          const detected = await this._autoDetectSmartLoads();
          if (detected.length === 0) {
            slAutoBtn.textContent = '✅ No new loads found';
            setTimeout(() => { slAutoBtn.textContent = '🔍 Auto-Detect Loads'; slAutoBtn.disabled = false; }, 2000);
            return;
          }
          const cfg2 = this._storeGet();
          if (!cfg2.smart_loads) cfg2.smart_loads = [];
          const existingPower = new Set(cfg2.smart_loads.map(l => l.entity_power));
          let added = 0;
          for (const load of detected) {
            if (!existingPower.has(load.entity_power)) {
              cfg2.smart_loads.push(load);
              existingPower.add(load.entity_power);
              added++;
            }
          }
          this._storeSave(cfg2);
          slAutoBtn.textContent = `✅ Added ${added} load${added !== 1 ? 's' : ''}`;
          setTimeout(() => { slAutoBtn.textContent = '🔍 Auto-Detect Loads'; slAutoBtn.disabled = false; }, 2000);
          // Rebuild the load list
          const listEl = el.querySelector('#sl-load-list');
          if (listEl) { listEl.innerHTML = this._renderSmartLoadList(cfg2); this._bindSmartLoadListEvents(el); this._bindSmartLoadEntityAutocomplete(el); }
          // Rebuild dashboard to add smart load card
          if (this._hass) this._buildDashboard();
        } catch (e) {
          console.error('Smart load auto-detect failed:', e);
          slAutoBtn.textContent = '❌ Error';
          setTimeout(() => { slAutoBtn.textContent = '🔍 Auto-Detect Loads'; slAutoBtn.disabled = false; }, 2000);
        }
      });
    }

    // Smart Load manual add button
    const slAddBtn = el.querySelector('#sl-add-manual');
    if (slAddBtn) {
      slAddBtn.addEventListener('click', () => {
        const cfg2 = this._storeGet();
        if (!cfg2.smart_loads) cfg2.smart_loads = [];
        cfg2.smart_loads.push({
          id: 'load_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          entity_power: '',
          entity_energy: '',
          type: 'plug_socket',
          label: 'New Load',
          show_in_sankey: false,
        });
        this._storeSave(cfg2);
        const listEl = el.querySelector('#sl-load-list');
        if (listEl) {
          listEl.innerHTML = this._renderSmartLoadList(cfg2);
          this._bindSmartLoadListEvents(el);
          this._bindSmartLoadEntityAutocomplete(el);
          // Scroll to and focus the newly added item
          const newItem = listEl.querySelector(`.sl-item[data-idx="${cfg2.smart_loads.length - 1}"]`);
          if (newItem) {
            newItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            const labelInput = newItem.querySelector('.sl-label');
            if (labelInput) { labelInput.focus(); labelInput.select(); }
          }
        }
        // Rebuild dashboard to include new load
        if (this._hass) this._buildDashboard();
      });
    }

    // Bind existing smart load list events
    this._bindSmartLoadListEvents(el);
    this._bindSmartLoadEntityAutocomplete(el);

    // Bind sections manager
    this._bindSectionsManagerEvents(el);
  }

  _bindSectionsManagerEvents(el) {
    const addSectionBtn = el.querySelector('#sl-add-section');
    if (addSectionBtn) {
      addSectionBtn.addEventListener('click', () => {
        const cfg2 = this._storeGet();
        cfg2.smart_load_sections = cfg2.smart_load_sections || [];
        cfg2.smart_load_sections.push({ id: 'sec_' + Date.now(), name: '', device_ids: [] });
        this._storeSave(cfg2);
        this._render();
      });
    }

    // Section name input save
    el.querySelectorAll('.sl-section-name').forEach(input => {
      input.addEventListener('change', () => {
        const idx = parseInt(input.dataset.sectionIdx);
        const cfg2 = this._storeGet();
        if (cfg2.smart_load_sections?.[idx]) {
          cfg2.smart_load_sections[idx].name = input.value.trim();
          this._storeSave(cfg2);
        }
      });
    });

    // Section delete button
    el.querySelectorAll('.sl-section-delete').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.sectionIdx);
        const cfg2 = this._storeGet();
        cfg2.smart_load_sections = (cfg2.smart_load_sections || []).filter((_, i) => i !== idx);
        this._storeSave(cfg2);
        this._render();
      });
    });

    // Section assign button — show inline device checkboxes
    el.querySelectorAll('.sl-section-assign').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.sectionIdx);
        const cfg2 = this._storeGet();
        const section = cfg2.smart_load_sections?.[idx];
        if (!section) return;
        const loads = cfg2.smart_loads || [];
        const existing = document.querySelector('#sl-assign-panel');
        if (existing) { existing.remove(); return; }
        const panel = document.createElement('div');
        panel.id = 'sl-assign-panel';
        panel.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#1a2035;border:1px solid rgba(0,212,184,0.4);border-radius:12px;padding:16px;z-index:9999;min-width:260px;max-height:70vh;overflow:auto;box-shadow:0 8px 32px rgba(0,0,0,0.6);';
        panel.innerHTML = `
          <div style="font-size:13px;font-weight:700;color:#00d4b8;margin-bottom:10px;">Assign to "${section.name || 'Section'}"</div>
          ${loads.map(l => `
            <label style="display:flex;align-items:center;gap:8px;padding:4px 0;cursor:pointer;font-size:12px;color:#e0e4ec;">
              <input type="checkbox" value="${l.entity_power}" ${(section.device_ids||[]).includes(l.entity_power) ? 'checked' : ''} style="accent-color:#00d4b8;" />
              ${l.label || l.entity_power}
            </label>`).join('')}
          <div style="margin-top:12px;display:flex;gap:8px;">
            <button id="sl-assign-save" style="flex:1;padding:6px;background:#00d4b8;color:#071512;border:none;border-radius:6px;font-weight:700;cursor:pointer;">Save</button>
            <button id="sl-assign-cancel" style="flex:1;padding:6px;background:rgba(255,255,255,0.08);color:#fff;border:1px solid rgba(255,255,255,0.15);border-radius:6px;cursor:pointer;">Cancel</button>
          </div>`;
        document.body.appendChild(panel);
        panel.querySelector('#sl-assign-cancel').addEventListener('click', () => panel.remove());
        panel.querySelector('#sl-assign-save').addEventListener('click', () => {
          const checked = [...panel.querySelectorAll('input[type=checkbox]:checked')].map(c => c.value);
          const cfg3 = this._storeGet();
          if (cfg3.smart_load_sections?.[idx]) {
            cfg3.smart_load_sections[idx].device_ids = checked;
            this._storeSave(cfg3);
          }
          panel.remove();
          this._render();
        });
      });
    });
  }

  _renderSectionsManager(cfg) {
    const loads = cfg.smart_loads || [];
    if (!loads.length) return '';
    const sections = cfg.smart_load_sections || [];
    const sectionRows = sections.map((s, i) => {
      const assignedCount = (s.device_ids || []).filter(id => loads.find(l => l.entity_power === id)).length;
      return `
        <div class="sl-section-row" data-section-idx="${i}" style="display:flex;align-items:center;gap:6px;padding:6px 8px;background:rgba(0,212,184,0.06);border:1px solid rgba(0,212,184,0.15);border-radius:8px;margin-bottom:4px;">
          <span style="font-size:14px;">☰</span>
          <input class="sl-section-name" data-section-idx="${i}" value="${(s.name||'').replace(/"/g,'&quot;')}" placeholder="Section name" style="flex:1;border:none;background:transparent;color:var(--primary-text-color,#e0e4ec);font-size:12px;font-weight:600;outline:none;" />
          <span style="font-size:10px;color:#8892a4;">${assignedCount}/${loads.length} loads</span>
          <button class="sl-section-assign" data-section-idx="${i}" style="padding:3px 8px;background:rgba(0,212,184,0.12);border:1px solid rgba(0,212,184,0.3);border-radius:6px;color:#00d4b8;font-size:10px;cursor:pointer;">Assign</button>
          <button class="sl-section-delete" data-section-idx="${i}" style="padding:3px 6px;background:rgba(231,76,60,0.1);border:1px solid rgba(231,76,60,0.25);border-radius:6px;color:#e74c3c;font-size:10px;cursor:pointer;">✕</button>
        </div>`;
    }).join('');

    return `
      <div style="margin-top:14px;border-top:1px solid rgba(0,212,184,0.1);padding-top:10px;">
        <div style="font-size:12px;font-weight:700;color:#00d4b8;margin-bottom:6px;">📂 Load Sections</div>
        <div style="font-size:10px;color:#666;margin-bottom:8px;">Group devices into rooms or categories (e.g. Living Room, Kitchen). Sections appear as collapsible groups in the dashboard.</div>
        <div id="sl-sections-list">${sectionRows}</div>
        <button id="sl-add-section" style="width:100%;margin-top:4px;padding:7px;background:rgba(0,212,184,0.08);border:1px dashed rgba(0,212,184,0.3);border-radius:8px;color:#00d4b8;font-size:11px;font-weight:600;cursor:pointer;">+ Add Section</button>
      </div>`;
  }

  _renderSmartLoadList(cfg) {
    const loads = cfg.smart_loads || [];
    if (!loads.length) {
      return `<div style="margin:6px 0 2px;padding:14px 16px;background:linear-gradient(135deg,rgba(0,212,184,0.10),rgba(63,81,181,0.10));border:1px solid rgba(0,212,184,0.45);border-radius:10px;text-align:center;">
        <div style="font-size:22px;line-height:1;margin-bottom:6px;">🔌</div>
        <div style="font-size:13px;font-weight:700;color:var(--primary-text-color,#e0e4ec);margin-bottom:4px;">No smart loads configured yet</div>
        <div style="font-size:11px;color:var(--secondary-text-color,#8892a4);line-height:1.5;">Click <b style="color:#00d4b8;">🔍 Auto-Detect</b> to find appliances from your HA Energy Dashboard, or <b style="color:#7c8cf8;">➕ Add Manual</b> to add one yourself.</div>
      </div>`;
    }
    const types = window.__sigApplianceTypes || [];
    const imgBase = _SIGENERGY_SCRIPT_DIR + 'images/smart_load/';
    return loads.map((load, idx) => `
      <div class="sl-item" data-idx="${idx}" style="display:flex;align-items:center;gap:8px;padding:8px;margin-bottom:6px;background:rgba(255,255,255,0.03);border:1px solid rgba(92,156,230,0.12);border-radius:8px;">
        <img src="${imgBase}${load.type || 'plug_socket'}_mid.png" style="width:28px;height:28px;object-fit:contain;" onerror="this.src='${imgBase}plug_socket_mid.png'" />
        <div style="flex:1;min-width:0;">
          <input class="sl-label" data-idx="${idx}" value="${(load.label || '').replace(/"/g, '&quot;')}" placeholder="Label" style="width:100%;border:none;background:transparent;color:var(--primary-text-color,#fff);font-size:12px;font-weight:600;outline:none;" />
          <div class="entity-input-wrap" style="position:relative;">
            <input class="sl-entity" data-idx="${idx}" value="${load.entity_power || ''}" placeholder="sensor.xxx_power — type to search" autocomplete="off" style="width:100%;border:none;background:transparent;color:#8892a4;font-size:10px;outline:none;margin-top:2px;" />
            <div class="entity-dropdown sl-entity-dropdown" data-dropdown-idx="${idx}"></div>
          </div>
          <div class="entity-input-wrap" style="position:relative;">
            <input class="sl-switch" data-idx="${idx}" value="${load.entity_switch || load.switch_entity || ''}" placeholder="optional switch/light/input_boolean for modal toggle" autocomplete="off" style="width:100%;border:none;background:transparent;color:#6f7d92;font-size:10px;outline:none;margin-top:2px;" />
            <div class="entity-dropdown sl-switch-dropdown" data-switch-dropdown-idx="${idx}"></div>
          </div>
        </div>
        <select class="sl-type" data-idx="${idx}" style="width:80px;background:var(--card-background-color,#1a1f2e);color:var(--secondary-text-color,#8892a4);border:1px solid var(--divider-color,#2d3451);border-radius:4px;font-size:10px;padding:2px;">
          ${types.map(t => `<option value="${t.id}" ${load.type === t.id ? 'selected' : ''}>${t.label}</option>`).join('')}
        </select>
        <button class="sl-delete" data-idx="${idx}" style="background:none;border:none;color:#e74c3c;cursor:pointer;font-size:16px;padding:4px;">✕</button>
      </div>
    `).join('');
  }

  _bindSmartLoadListEvents(el) {
    // Label changes
    el.querySelectorAll('.sl-label').forEach(input => {
      input.addEventListener('change', () => {
        const cfg2 = this._storeGet();
        const idx = parseInt(input.dataset.idx);
        if (cfg2.smart_loads?.[idx]) {
          cfg2.smart_loads[idx].label = input.value;
          this._storeSave(cfg2);
        }
      });
    });
    // Entity changes
    el.querySelectorAll('.sl-entity').forEach(input => {
      input.addEventListener('change', () => {
        const cfg2 = this._storeGet();
        const idx = parseInt(input.dataset.idx);
        if (cfg2.smart_loads?.[idx]) {
          cfg2.smart_loads[idx].entity_power = input.value;
          this._storeSave(cfg2);
          if (this._hass) this._buildDashboard();
        }
      });
    });
    // Optional control entity for smart-load modal toggle
    el.querySelectorAll('.sl-switch').forEach(input => {
      input.addEventListener('change', () => {
        const cfg2 = this._storeGet();
        const idx = parseInt(input.dataset.idx);
        if (cfg2.smart_loads?.[idx]) {
          cfg2.smart_loads[idx].entity_switch = input.value;
          this._storeSave(cfg2);
          if (this._hass) this._buildDashboard();
        }
      });
    });
    // Type selector changes
    el.querySelectorAll('.sl-type').forEach(select => {
      select.addEventListener('change', () => {
        const cfg2 = this._storeGet();
        const idx = parseInt(select.dataset.idx);
        if (cfg2.smart_loads?.[idx]) {
          cfg2.smart_loads[idx].type = select.value;
          this._storeSave(cfg2);
          // Update the icon
          const itemEl = select.closest('.sl-item');
          if (itemEl) {
            const img = itemEl.querySelector('img');
            if (img) img.src = _SIGENERGY_SCRIPT_DIR + 'images/smart_load/' + select.value + '_mid.png';
          }
        }
      });
    });
    // Delete buttons
    el.querySelectorAll('.sl-delete').forEach(btn => {
      btn.addEventListener('click', () => {
        const cfg2 = this._storeGet();
        const idx = parseInt(btn.dataset.idx);
        if (cfg2.smart_loads?.[idx]) {
          cfg2.smart_loads.splice(idx, 1);
          this._storeSave(cfg2);
          const listEl = el.querySelector('#sl-load-list');
          if (listEl) { listEl.innerHTML = this._renderSmartLoadList(cfg2); this._bindSmartLoadListEvents(el); this._bindSmartLoadEntityAutocomplete(el); }
          if (this._hass) this._buildDashboard();
        }
      });
    });
  }

  _bindSmartLoadEntityAutocomplete(el) {
    if (!this._hass || !this._hass.states) return;
    const allEntityIds = Object.keys(this._hass.states);
    const closeAllSLDropdowns = () => {
      el.querySelectorAll('.sl-entity-dropdown.open').forEach(d => d.classList.remove('open'));
      el.querySelectorAll('.sl-switch-dropdown.open').forEach(d => d.classList.remove('open'));
    };
    el.querySelectorAll('.sl-entity').forEach(input => {
      const wrap = input.closest('.entity-input-wrap');
      const dropdown = wrap ? wrap.querySelector('.sl-entity-dropdown') : null;
      if (!dropdown) return;
      const showDropdown = (filter) => {
        const q = (filter || '').toLowerCase();
        if (!q || q.length < 2) { dropdown.classList.remove('open'); return; }
        const matches = allEntityIds.filter(k => {
          const st = this._hass.states[k];
          const fn = (st?.attributes?.friendly_name || '').toLowerCase();
          return k.toLowerCase().includes(q) || fn.includes(q);
        }).slice(0, 40);
        if (matches.length === 0) { dropdown.classList.remove('open'); return; }
        dropdown.innerHTML = matches.map(k => {
          const st = this._hass.states[k];
          const fn = st?.attributes?.friendly_name || '';
          const val = st?.state || '';
          const uom = st?.attributes?.unit_of_measurement || '';
          return '<div class="entity-dropdown-item" data-eid="' + this._esc(k) + '"><span class="entity-name">' + this._esc(k) + '</span>' + (fn ? ' <span class="entity-state">' + this._esc(fn) + '</span>' : '') + ' <span class="entity-state">= ' + this._esc(val) + (uom ? ' ' + this._esc(uom) : '') + '</span></div>';
        }).join('');
        dropdown.classList.add('open');
        dropdown.querySelectorAll('.entity-dropdown-item').forEach(item => {
          item.addEventListener('mousedown', (ev) => {
            ev.preventDefault();
            input.value = item.dataset.eid;
            input.dispatchEvent(new Event('change', { bubbles: true }));
            closeAllSLDropdowns();
          });
        });
      };
      input.addEventListener('focus', () => showDropdown(input.value));
      input.addEventListener('input', () => showDropdown(input.value));
      input.addEventListener('blur', () => { setTimeout(closeAllSLDropdowns, 200); });
    });
    el.querySelectorAll('.sl-switch').forEach(input => {
      const wrap = input.closest('.entity-input-wrap');
      const dropdown = wrap ? wrap.querySelector('.sl-switch-dropdown') : null;
      if (!dropdown) return;
      const showDropdown = (filter) => {
        const q = (filter || '').toLowerCase();
        if (!q || q.length < 2) { dropdown.classList.remove('open'); return; }
        const matches = allEntityIds.filter(k => {
          if (!/^(switch|input_boolean|light|fan)\./.test(k)) return false;
          const st = this._hass.states[k];
          const fn = (st?.attributes?.friendly_name || '').toLowerCase();
          return k.toLowerCase().includes(q) || fn.includes(q);
        }).slice(0, 40);
        if (matches.length === 0) { dropdown.classList.remove('open'); return; }
        dropdown.innerHTML = matches.map(k => {
          const st = this._hass.states[k];
          const fn = st?.attributes?.friendly_name || '';
          return '<div class="entity-dropdown-item" data-eid="' + this._esc(k) + '"><span class="entity-name">' + this._esc(k) + '</span>' + (fn ? ' <span class="entity-state">' + this._esc(fn) + '</span>' : '') + '</div>';
        }).join('');
        dropdown.classList.add('open');
        dropdown.querySelectorAll('.entity-dropdown-item').forEach(item => {
          item.addEventListener('mousedown', (ev) => {
            ev.preventDefault();
            input.value = item.dataset.eid;
            input.dispatchEvent(new Event('change', { bubbles: true }));
            closeAllSLDropdowns();
          });
        });
      };
      input.addEventListener('focus', () => showDropdown(input.value));
      input.addEventListener('input', () => showDropdown(input.value));
      input.addEventListener('blur', () => { setTimeout(closeAllSLDropdowns, 200); });
    });
  }

  async _autoDetectSmartLoads() {
    if (!this._hass) return [];
    const allStates = this._hass.states;
    const cfg = this._storeGet();
    const includeEms = cfg.features?.smart_load_include_ems;

    // Entity keys that represent actual end-device power (not system-level)
    const emsLoadKeys = new Set(['heat_pump_power', 'deferrable0_power', 'deferrable1_power', 'deferrable2_power', 'deferrable3_power', 'deferrable4_power', 'ev_charger_power']);

    // Gather all entities already assigned to core/system roles
    const assignedEntities = new Set();
    const entities = cfg.entities || {};
    for (const [key, val] of Object.entries(entities)) {
      if (val && typeof val === 'string' && val.startsWith('sensor.')) {
        // When includeEms is on, don't exclude EMS load entities from detection
        if (includeEms && emsLoadKeys.has(key)) continue;
        assignedEntities.add(val);
      }
    }
    // Also exclude already-configured smart loads
    for (const load of (cfg.smart_loads || [])) {
      if (load.entity_power) assignedEntities.add(load.entity_power);
      if (load.entity_energy) assignedEntities.add(load.entity_energy);
    }

    const classify = window.__sigClassifyByName || ((name) => 'plug_socket');

    // System-level entity ID patterns to exclude
    const systemIdRegex = /(inverter|battery|grid|solar|pv[\d_]|mpc_|emhass|solcast|capaciteit|peak_|yambms|plant|sigen_|photovoltaic|deferr|slimmeleze|_no_var_|home_power|house.load|total.power|net.power|remain|forecast|cost_|price_|tarif|production|all_standby|home_consumption|home_total|total_consumption|essential_load|non_essential_load|grid_load|load_power$|daily_load)/;
    // System-level friendly name patterns to exclude
    const systemFnRegex = /(slimmeleze|p1.meter|energy.meter|smart.meter|home.?power|net.?power|home.?consumption|total.?(power|consumption|load)|essential.?load|grid.?load)/i;

    // Find candidate power sensors
    const candidates = [];
    for (const [entityId, state] of Object.entries(allStates)) {
      if (!entityId.startsWith('sensor.')) continue;
      if (assignedEntities.has(entityId)) continue;
      const uom = state.attributes?.unit_of_measurement;
      const dc = state.attributes?.device_class;
      if (!((dc === 'power') || uom === 'W' || uom === 'kW')) continue;
      // Exclude system-level sensors (inverters, battery, grid, solar, EMHASS, meters, photovoltaics, etc.)
      if (systemIdRegex.test(entityId.toLowerCase())) continue;
      // Skip generic meter entity IDs (P1 meter: power_consumed, power_produced, and their phases)
      if (/^sensor\.(power_consumed|power_produced)/.test(entityId)) continue;
      // Skip entities with hex addresses (Zigbee devices without friendly names)
      if (/0x[0-9a-f]{10,}/.test(entityId.toLowerCase())) continue;
      // Skip entities whose friendly name looks like a raw address or is a known system name
      const fn = state.attributes?.friendly_name || '';
      if (/^0x[0-9a-f]{10,}/i.test(fn)) continue;
      if (systemFnRegex.test(fn)) continue;
      candidates.push([entityId, state]);
    }

    return candidates.map(([entityId, state]) => {
      const friendlyName = state.attributes?.friendly_name || entityId;
      const type = classify(friendlyName);

      // Try to find a matching energy sensor
      const baseName = entityId.replace(/_power$/, '');
      const energyCandidates = [baseName + '_energy', baseName + '_consumption', baseName + '_kwh',
                                 baseName + '_energy_today', baseName + '_daily_energy'];
      const energyEntity = energyCandidates.find(e => e in allStates) || '';
      const stem = entityId.replace(/^sensor\./, '').replace(/_(power|vermogen|watt|energy|consumption|kwh|daily_energy|energy_today)$/i, '');
      const switchCandidates = [
        'switch.' + stem,
        'input_boolean.' + stem,
        'light.' + stem,
        'fan.' + stem,
      ];
      const controlEntity = switchCandidates.find(eid => eid in allStates) || Object.keys(allStates).find(eid => {
        if (!/^(switch|input_boolean|light|fan)\./.test(eid)) return false;
        const id = eid.toLowerCase();
        const name = (allStates[eid].attributes?.friendly_name || '').toLowerCase();
        const normalizedStem = stem.toLowerCase().replace(/_/g, ' ');
        return id.includes(stem.toLowerCase()) || (normalizedStem.length > 3 && name.includes(normalizedStem));
      }) || '';

      return {
        id: 'load_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        entity_power: entityId,
        entity_energy: energyEntity,
        entity_switch: controlEntity,
        type,
        label: friendlyName
          .replace(/\s*(Vermogen|Power|Puissance|Leistung|Watt|Consumed|Produced|Phase\s*\d*)\s*/gi, '')
          .replace(/_/g, ' ')
          .trim() || entityId.split('.')[1].replace(/_power$/, '').replace(/_/g, ' '),
        show_in_sankey: false,
      };
    });
  }

  async _syncBatteryCapacityKwhToDashboard(value) {
    if (!this._hass) return;
    try {
      const config = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
      const patchHouse = (obj) => {
        if (!obj || typeof obj !== 'object') return false;
        if (obj.type === 'custom:sigenergy-house-card') {
          obj.battery_capacity_kwh = value ? parseFloat(value) : undefined;
          if (!obj.battery_capacity_kwh) delete obj.battery_capacity_kwh;
          return true;
        }
        for (const v of Object.values(obj)) {
          if (Array.isArray(v)) { for (const item of v) { if (patchHouse(item)) return true; } }
          else if (typeof v === 'object' && v !== null) { if (patchHouse(v)) return true; }
        }
        return false;
      };
      if (patchHouse(config)) {
        await this._hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });
      }
    } catch (e) { console.error('Sync battery_capacity_kwh to dashboard failed:', e); }
  }

  async _syncBatteryLabelToDashboard(value) {
    if (!this._hass) return;
    try {
      const config = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
      const patchHouse = (obj) => {
        if (!obj || typeof obj !== 'object') return false;
        if (obj.type === 'custom:sigenergy-house-card') {
          if (value) obj.battery_label = value;
          else delete obj.battery_label;
          return true;
        }
        for (const v of Object.values(obj)) {
          if (Array.isArray(v)) { for (const item of v) { if (patchHouse(item)) return true; } }
          else if (typeof v === 'object' && v !== null) { if (patchHouse(v)) return true; }
        }
        return false;
      };
      if (patchHouse(config)) {
        await this._hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });
      }
    } catch (e) { console.error('Sync battery_label to dashboard failed:', e); }
  }

  async _syncHeatPumpLabelToDashboard(value) {
    if (!this._hass) return;
    try {
      const config = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
      const patchHouse = (obj) => {
        if (!obj || typeof obj !== 'object') return false;
        if (obj.type === 'custom:sigenergy-house-card') {
          if (value) obj.heat_pump_label = value;
          else delete obj.heat_pump_label;
          return true;
        }
        for (const v of Object.values(obj)) {
          if (Array.isArray(v)) { for (const item of v) { if (patchHouse(item)) return true; } }
          else if (typeof v === 'object' && v !== null) { if (patchHouse(v)) return true; }
        }
        return false;
      };
      if (patchHouse(config)) {
        await this._hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });
      }
    } catch (e) { console.error('Sync heat_pump_label to dashboard failed:', e); }
  }

  async _syncEvChargerLabelToDashboard(value) {
    if (!this._hass) return;
    try {
      const config = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
      const patchHouse = (obj) => {
        if (!obj || typeof obj !== 'object') return false;
        if (obj.type === 'custom:sigenergy-house-card') {
          if (value) obj.ev_charger_label = value;
          else delete obj.ev_charger_label;
          return true;
        }
        for (const v of Object.values(obj)) {
          if (Array.isArray(v)) { for (const item of v) { if (patchHouse(item)) return true; } }
          else if (typeof v === 'object' && v !== null) { if (patchHouse(v)) return true; }
        }
        return false;
      };
      if (patchHouse(config)) {
        await this._hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });
      }
    } catch (e) { console.error('Sync ev_charger_label to dashboard failed:', e); }
  }

  async _syncSimpleLabelToDashboard(prop, value) {
    if (!this._hass) return;
    try {
      const config = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
      const patchHouse = (obj) => {
        if (!obj || typeof obj !== 'object') return false;
        if (obj.type === 'custom:sigenergy-house-card') {
          if (value) obj[prop] = value;
          else delete obj[prop];
          return true;
        }
        for (const v of Object.values(obj)) {
          if (Array.isArray(v)) { for (const item of v) { if (patchHouse(item)) return true; } }
          else if (typeof v === 'object' && v !== null) { if (patchHouse(v)) return true; }
        }
        return false;
      };
      if (patchHouse(config)) {
        await this._hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });
      }
    } catch (e) { console.error(`Sync ${prop} to dashboard failed:`, e); }
  }

  async _syncHouseColorsToDashboard(colors) {
    if (!this._hass) return;
    try {
      const config = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
      const patchHouse = (obj) => {
        if (!obj || typeof obj !== 'object') return false;
        if (obj.type === 'custom:sigenergy-house-card') {
          if (Object.keys(colors).length) obj.colors = colors; else delete obj.colors;
          return true;
        }
        for (const v of Object.values(obj)) {
          if (Array.isArray(v)) { for (const item of v) { if (patchHouse(item)) return true; } }
          else if (typeof v === 'object' && v !== null) { if (patchHouse(v)) return true; }
        }
        return false;
      };
      if (patchHouse(config)) {
        await this._hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });
      }
    } catch (e) { console.error('Sync house colors to dashboard failed:', e); }
  }

  async _syncSwapBatteryColorsToDashboard(value) {
    if (!this._hass) return;
    try {
      const config = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
      const patchHouse = (obj) => {
        if (!obj || typeof obj !== 'object') return false;
        if (obj.type === 'custom:sigenergy-house-card') {
          obj.swap_battery_colors = !!value;
          return true;
        }
        for (const v of Object.values(obj)) {
          if (Array.isArray(v)) { for (const item of v) { if (patchHouse(item)) return true; } }
          else if (typeof v === 'object' && v !== null) { if (patchHouse(v)) return true; }
        }
        return false;
      };
      if (patchHouse(config)) {
        await this._hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });
      }
    } catch (e) { console.error('Sync swap_battery_colors to dashboard failed:', e); }
  }

  async _syncHpImageStyleToDashboard(value) {
    if (!this._hass) return;
    try {
      const config = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
      const patch = (obj) => {
        if (!obj || typeof obj !== 'object') return false;
        if (obj.type === 'custom:sigenergy-house-card') { obj.hp_image_style = value || 'outdoor'; return true; }
        for (const v of Object.values(obj)) {
          if (Array.isArray(v)) { for (const item of v) { if (patch(item)) return true; } }
          else if (typeof v === 'object' && v !== null) { if (patch(v)) return true; }
        }
        return false;
      };
      if (patch(config)) await this._hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });
    } catch (e) { console.error('Sync hp_image_style to dashboard failed:', e); }
  }

  async _syncBatteryDeadbandToDashboard(value) {
    if (!this._hass) return;
    try {
      const config = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
      const patch = (obj) => {
        if (!obj || typeof obj !== 'object') return false;
        if (obj.type === 'custom:sigenergy-house-card') { obj.battery_deadband_w = parseFloat(value) || 0; return true; }
        for (const v of Object.values(obj)) {
          if (Array.isArray(v)) { for (const item of v) { if (patch(item)) return true; } }
          else if (typeof v === 'object' && v !== null) { if (patch(v)) return true; }
        }
        return false;
      };
      if (patch(config)) await this._hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });
    } catch (e) { console.error('Sync battery_deadband_w to dashboard failed:', e); }
  }

  async _syncSocTargetsToDashboard(cfg) {
    if (!this._hass) return;
    try {
      const config = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
      const maxPct = (cfg.entities?.battery_max_soc_pct != null && cfg.entities.battery_max_soc_pct !== '') ? parseInt(cfg.entities.battery_max_soc_pct) : undefined;
      const minPct = (cfg.entities?.battery_min_soc_pct != null && cfg.entities.battery_min_soc_pct !== '') ? parseInt(cfg.entities.battery_min_soc_pct) : undefined;
      const reservedPct = (cfg.entities?.battery_reserved_soc_pct != null && cfg.entities.battery_reserved_soc_pct !== '') ? parseInt(cfg.entities.battery_reserved_soc_pct) : undefined;
      const patchHouse = (obj) => {
        if (!obj || typeof obj !== 'object') return false;
        if (obj.type === 'custom:sigenergy-house-card') {
          if (maxPct >= 50 && maxPct <= 100) obj.battery_max_soc_pct = maxPct;
          else delete obj.battery_max_soc_pct;
          if (minPct >= 0 && minPct <= 50) obj.battery_min_soc_pct = minPct;
          else delete obj.battery_min_soc_pct;
          if (reservedPct >= 0 && reservedPct <= 50) obj.battery_reserved_soc_pct = reservedPct;
          else delete obj.battery_reserved_soc_pct;
          return true;
        }
        for (const v of Object.values(obj)) {
          if (Array.isArray(v)) { for (const item of v) { if (patchHouse(item)) return true; } }
          else if (typeof v === 'object' && v !== null) { if (patchHouse(v)) return true; }
        }
        return false;
      };
      if (patchHouse(config)) {
        await this._hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });
      }
    } catch (e) { console.error('Sync SoC targets to dashboard failed:', e); }
  }

  _batteryValueToggleHtml(on) {
    return `
      <div class="toggle-row">
        <div class="toggle-text">
          <div class="toggle-name">🔋 Battery Value</div>
          <div class="toggle-desc">Show what the energy in the battery is worth, next to Self-Sufficiency and Solar Coverage (set it up in Settings → Pricing)</div>
        </div>
        <div class="switch bv-show-switch ${on ? 'on' : 'off'}"></div>
      </div>`;
  }

  _bindBatteryValueToggle(el) {
    el.querySelectorAll('.bv-show-switch').forEach(sw => {
      sw.addEventListener('click', async () => {
        const cfg2 = this._storeGet();
        cfg2.display.show_battery_value = !cfg2.display.show_battery_value;
        this._storeSave(cfg2);
        if (this._hass) await this._buildDashboard();
        if (window._sigenergyReinjectResponsive) window._sigenergyReinjectResponsive();
        this._render();
      });
    });
  }

  _renderBatteryValueSettings(cfg) {
    const p = cfg.pricing || {}, e = cfg.entities || {};
    const hass = this._hass;
    const cur = this._esc(p.currency || '€');
    const mode = p.battery_value_mode || 'auto';
    const ids = _genergyBvEntities(cfg, hass);
    const cap = hass ? _genergyBatteryKwh(hass, e) : null;
    const name = (eid) => eid ? `<code>${this._esc(eid)}</code>` : '<span style="color:#e57373;">not set</span>';
    const sel = (v) => mode === v ? 'selected' : '';
    const selStyle = 'background:var(--card-background-color,#1a1f2e);color:var(--primary-text-color,#fff);border:1px solid var(--divider-color,#2d3451);border-radius:6px;padding:4px;max-width:240px;';
    const preview = hass ? _genergyBatteryValue(hass, cfg, () => { if (this._activeTab === 2) this._render(); }) : null;
    const prevTxt = !preview ? '' : preview.error ? `<span style="color:#e57373;">${this._esc(preview.error)}</span>`
      : preview.value == null ? 'calculating…'
      : `<b>${cur}${preview.value.toFixed(2)}</b> = ${preview.kwh.toFixed(1)} kWh × ${cur}${preview.price.toFixed(3)}/kWh${preview.shares ? ` (${Math.round(preview.shares.solar * 100)}% solar, ${Math.round(preview.shares.grid * 100)}% grid)` : ''}`;
    const priceSensors = hass ? Object.keys(hass.states).filter(k => /\/\s*(k|m)wh$/i.test(String(hass.states[k].attributes?.unit_of_measurement || ''))).sort() : [];
    const reservePh = (() => { const v = hass ? _genergyBvNum(hass, e.battery_min_soc) : null; return v != null ? `0 (min SoC is ${v}%)` : '0'; })();
    return `
      <div class="section">
        <div class="section-title">🔋 Battery Value Card</div>
        ${this._batteryValueToggleHtml(!!cfg.display?.show_battery_value)}
        <div class="row">
          <span class="row-label">Price per kWh</span>
          <select class="row-input" data-key="battery_value_mode" style="${selStyle}">
            <option value="auto" ${sel('auto')}>Automatic: average charge cost</option>
            <option value="import" ${sel('import')}>Current import price</option>
            <option value="export" ${sel('export')}>Current export price</option>
            <option value="manual" ${sel('manual')}>Fixed price</option>
            <option value="entity" ${sel('entity')}>Price entity</option>
          </select>
        </div>
        ${mode === 'auto' ? `
        <div class="row">
          <span class="row-label">Solar energy counts as</span>
          <select class="row-input" data-key="battery_value_solar" style="${selStyle}">
            <option value="export" ${(p.battery_value_solar || 'export') === 'export' ? 'selected' : ''}>Lost export income</option>
            <option value="free" ${p.battery_value_solar === 'free' ? 'selected' : ''}>Free</option>
          </select>
        </div>
        <div style="font-size:10px;color:#666;margin:-2px 0 8px;line-height:1.5;">Works out what the energy now in the battery cost, from the last ${_GENERGY_BV_DAYS} days of hourly history: charge from the grid at that hour's import price, charge from solar at that hour's export price (or free), discharge at the running average. Uses the entities from Settings → Entities; only the battery charge counter and an import price are required, the rest make the solar/grid split more accurate. Updates every 10 minutes.</div>
        ${this._renderBatteryValueInputs(preview)}` : ''}
        ${mode === 'manual' ? `
        <div class="row">
          <span class="row-label">Fixed price (${cur}/kWh)</span>
          <input class="row-input" type="number" step="0.001" min="0" value="${p.battery_value_fixed ?? ''}" data-key="battery_value_fixed" style="width:90px;" />
        </div>` : ''}
        ${mode === 'entity' ? `
        <div class="row">
          <span class="row-label">Price entity (${cur}/kWh)</span>
          <input class="row-input" type="text" list="bv-price-list" value="${this._esc(p.battery_value_entity || '')}" data-key="battery_value_entity" placeholder="sensor.…" style="width:190px;" />
          <datalist id="bv-price-list">${priceSensors.map(k => `<option value="${this._esc(k)}"></option>`).join('')}</datalist>
        </div>` : ''}
        ${mode === 'import' || mode === 'export' ? `<div style="font-size:10px;color:#666;margin:-2px 0 8px;overflow-wrap:anywhere;">Uses ${name(mode === 'import' ? ids.importPrice : ids.exportPrice)}${(mode === 'import' ? ids.importKey : ids.exportKey) ? ` (Entities → ${this._esc(mode === 'import' ? ids.importKey : ids.exportKey)})` : ` (set ${mode === 'import' ? 'Import Price' : 'Export Price'} in Settings → Entities)`}.</div>` : ''}
        <div class="row">
          <span class="row-label">Reserve SoC not counted (%)</span>
          <input class="row-input" type="number" step="1" min="0" max="100" value="${p.battery_value_reserve ?? ''}" data-key="battery_value_reserve" placeholder="${this._esc(reservePh)}" style="width:70px;" />
        </div>
        <div style="font-size:10px;color:#666;margin:-2px 0 8px;overflow-wrap:anywhere;">Stored energy = SoC ${name(e.battery_soc)} × capacity ${cap != null ? `<b>${cap.toFixed(2)} kWh</b> (${parseFloat(e.battery_capacity_kwh) > 0 ? 'Features → Battery → Manual Capacity' : this._esc(e.battery_capacity)})` : '<span style="color:#e57373;">unknown: set Battery Capacity in Entities, or Manual Capacity (kWh) in Features → Battery</span>'}.</div>
        <div style="font-size:12px;padding:8px 10px;border-radius:8px;background:rgba(127,179,255,0.08);border:1px solid rgba(127,179,255,0.2);overflow-wrap:anywhere;">Now: ${prevTxt}${preview && !preview.error && preview.note ? `<div style="font-size:10px;color:#8892a4;margin-top:2px;">${this._esc(preview.note)}</div>` : ''}</div>
      </div>`;
  }

  // Automatic mode inputs: which entity each one uses, whether it has history, and what a
  // missing one means. Same data the card uses (_genergyBvInputs), so they always agree.
  _renderBatteryValueInputs(preview) {
    const inputs = preview?.inputs;
    if (!inputs) return '';
    const badge = (i) => i.status === 'ok' ? `<span style="color:#00d4b8;">✓${i.verified ? '' : ' (checking history…)'}</span>`
      : i.status === 'missing' ? `<span style="color:${i.required ? '#e57373' : '#8892a4'};">not set</span>`
      : i.status === 'unavailable' ? '<span style="color:#e57373;">entity not found</span>'
      : '<span style="color:#ffb74d;">no history</span>';
    return `<div style="margin:0 0 8px;border:1px solid var(--divider-color,#2d3451);border-radius:8px;">${inputs.map((i, n) => `
      <div style="padding:6px 10px;font-size:11px;line-height:1.4;overflow-wrap:anywhere;${n ? 'border-top:1px solid var(--divider-color,#2d3451);' : ''}">
        <div style="display:flex;justify-content:space-between;gap:8px;"><span style="color:var(--primary-text-color,#e0e4ec);">${i.label}${i.required ? ' <span style="color:#8892a4;">(required)</span>' : ''}</span>${badge(i)}</div>
        ${i.entities.length ? `<div style="color:#8892a4;font-family:monospace;font-size:10px;">${i.entities.map(x => this._esc(x)).join(' + ')}</div>` : ''}
        ${i.effect ? `<div style="color:#8892a4;font-size:10px;">${this._esc(i.effect)}</div>` : ''}
        ${i.warn ? `<div style="color:#ffb74d;font-size:10px;">⚠ ${this._esc(i.warn)}. Fix it in Settings → Entities → Price Entities.</div>` : ''}
      </div>`).join('')}</div>`;
  }

  _renderPricing(el, cfg) {
    const p = cfg.pricing || {};
    el.innerHTML = `
      <div class="section">
        <div class="section-title">Price Source</div>
        <div class="price-grid">
          <div class="price-btn ${p.source==='tibber'?'active':''}" data-src="tibber">Tibber</div>
          <div class="price-btn ${p.source==='amber'?'active':''}" data-src="amber">Amber Electric</div>
          <div class="price-btn ${p.source==='nordpool'?'active':''}" data-src="nordpool">Nordpool</div>
          <div class="price-btn ${p.source==='custom'?'active':''}" data-src="custom">Custom / Manual</div>
        </div>
      </div>
      <div class="section">
        <div class="section-title">Thresholds</div>
        <div class="row">
          <span class="row-label">Cheap (${this._esc(p.currency||'€')}/kWh)</span>
          <input class="row-input" type="number" step="0.01" value="${p.cheap_threshold||0.10}" data-key="cheap_threshold" />
        </div>
        <div class="row">
          <span class="row-label">Expensive (${this._esc(p.currency||'€')}/kWh)</span>
          <input class="row-input" type="number" step="0.01" value="${p.expensive_threshold||0.25}" data-key="expensive_threshold" />
        </div>
        <div class="row">
          <span class="row-label">Currency Symbol</span>
          <input class="row-input" type="text" maxlength="3" value="${this._esc(p.currency||'€')}" data-key="currency" />
        </div>
      </div>
      <div class="section">
        <div class="section-title">Overlays</div>
        ${this._toggleHtml('Price on Charts', 'Secondary Y-axis showing price', 'show_price_overlay', p.show_price_overlay)}
        ${this._toggleHtml('Price Badge', 'Current price on house card', 'show_price_badge', p.show_price_badge)}
        ${this._toggleHtml('Color Coding', 'Green/yellow/red bands', 'show_color_coding', p.show_color_coding)}
      </div>
      ${this._renderBatteryValueSettings(cfg)}
    `;

    // Source buttons
    el.querySelectorAll('.price-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const cfg2 = this._storeGet();
        cfg2.pricing.source = btn.dataset.src;
        // Auto-set currency and entities for known providers
        if (btn.dataset.src === 'amber') {
          cfg2.pricing.currency = '$';
          if (this._hass?.states) {
            const allK = Object.keys(this._hass.states);
            const amberBuy = allK.find(k => k.includes('amber') && k.includes('general') && k.includes('price'));
            const amberSell = allK.find(k => k.includes('amber') && k.includes('feed_in') && k.includes('price'));
            if (amberBuy) cfg2.entities.buy_price = amberBuy;
            if (amberSell) cfg2.entities.sell_price = amberSell;
          }
        } else if (btn.dataset.src === 'nordpool') {
          if (this._hass?.states) {
            const npKey = Object.keys(this._hass.states).find(k => k.startsWith('sensor.nordpool'));
            if (npKey) cfg2.entities.nordpool = npKey;
          }
        }
        this._storeSave(cfg2);
        this._render();
      });
    });

    // Threshold inputs
    el.querySelectorAll('.row-input').forEach(input => {
      input.addEventListener('change', () => {
        const cfg2 = this._storeGet();
        const key = input.dataset.key;
        const val = input.type === 'number'
          ? (input.value === '' && key.startsWith('battery_value_') ? '' : parseFloat(input.value))
          : (key.startsWith('battery_value_') ? input.value.trim() : input.value);
        cfg2.pricing[key] = val;
        this._storeSave(cfg2);
        if (key === 'currency' || key.startsWith('battery_value_')) this._render();
      });
    });

    // Battery Value card on/off (a dashboard section: needs a rebuild)
    this._bindBatteryValueToggle(el);

    // Pricing toggles
    el.querySelectorAll('.switch:not(.bv-show-switch)').forEach(sw => {
      sw.addEventListener('click', () => {
        const key = sw.dataset.key;
        const cfg2 = this._storeGet();
        cfg2.pricing[key] = !cfg2.pricing[key];
        this._storeSave(cfg2);
        this._render();
      });
    });
  }

  // ═══════════════════════════════════════════════════════════
  // Dashboard Builder — generates conditional card config
  // ═══════════════════════════════════════════════════════════

  // Future price line (apexcharts data_generator) read from the price entity's own attributes:
  //  1. EMHASS: unit_load_cost_forecasts / unit_prod_price_forecasts. The value key is named after
  //     the sensor (sensor.unit_load_cost → unit_load_cost, sensor.mpc_general_price → mpc_general_price).
  //  2. Nordpool (HACS): raw_today + raw_tomorrow [{start, end, value}], from the current slot on, so the
  //     dashed line doesn't repeat the past drawn by the actual price line; the last slot is closed at its end.
  //  3. Amber-style forecasts / forecast lists.
  // Values that aren't numbers are skipped, never drawn as 0.
  static _priceForecastDG(emhassAttr) {
    return `var a = entity.attributes || {};
var num = function (v) { var x = parseFloat(v); return isNaN(x) ? null : x; };
var out = [];
var d = a['${emhassAttr}'];
if (Array.isArray(d) && d.length) {
  var oid = String(entity.entity_id || '').split('.')[1];
  d.forEach(function (p) {
    var k = (oid && p[oid] !== undefined) ? oid : Object.keys(p).filter(function (x) { return x !== 'date'; })[0];
    var t = new Date(p.date).getTime(), v = num(p[k]);
    if (!isNaN(t) && v !== null) out.push([t, v]);
  });
  return out;
}
var raw = [].concat(a.raw_today || [], a.raw_tomorrow || []);
if (raw.length) {
  var now = Date.now(), last = null;
  raw.forEach(function (p) {
    var st = new Date(p.start).getTime(), en = new Date(p.end).getTime(), v = num(p.value);
    if (isNaN(st) || v === null) return;
    if (isNaN(en)) en = st + 900000;
    if (en <= now) return;
    out.push([Math.max(st, now), v]);
    last = [en, v];
  });
  if (last) out.push(last);
  return out;
}
var fc = a.forecasts || a.forecast;
if (Array.isArray(fc) && fc.length) {
  fc.forEach(function (p) {
    var t = new Date(p.start_time || p.time || p.date).getTime();
    var v = num(p.per_kwh !== undefined ? p.per_kwh : p.price !== undefined ? p.price : p.value);
    if (!isNaN(t) && v !== null) out.push([t, v]);
  });
}
return out;`;
  }

  // Energy Price Forecast EU: raw_forecast holds only the hours not published yet, so the dashed line
  // continues where the published prices end. With no other import price set, the published hours
  // (raw_today / raw_tomorrow) are drawn too, from the current slot on.
  static _priceEpfDG(withPublished) {
    return `var a = entity.attributes || {};
var num = function (v) { var x = parseFloat(v); return isNaN(x) ? null : x; };
var raw = [].concat(${withPublished ? 'a.raw_today || [], a.raw_tomorrow || [], ' : ''}a.raw_forecast || []);
var out = [], now = Date.now(), last = null;
raw.forEach(function (p) {
  var st = new Date(p.start).getTime(), en = new Date(p.end).getTime(), v = num(p.value);
  if (isNaN(st) || v === null) return;
  if (isNaN(en)) en = st + 900000;
  if (en <= now) return;
  out.push([Math.max(st, now), v]);
  last = [en, v];
});
if (last) out.push(last);
return out;`;
  }

  _buildApexSeries(e, features, cfg) {
    // A cost total in a live-price slot would be drawn on the price axis: fall back to Buy / Sell Price
    if (this._hass) {
      const bad = (k) => e[k] && ['cost', 'other'].includes(_genergyPriceKind(this._hass, e[k]));
      if (bad('current_import_price') || bad('current_export_price')) {
        e = { ...e };
        if (bad('current_import_price')) e.current_import_price = '';
        if (bad('current_export_price')) e.current_export_price = '';
      }
    }
    const series = [];
    const chartMode = cfg.display?.chart_mode || 'detailed';
    const emsProvider = features.ems_provider || (features.emhass === true ? 'emhass' : 'none');
    const showPrice = cfg.pricing?.show_price_overlay !== false;
    // Unit-aware power transform: only divide by 1000 if sensor reports in W (not kW)
    // Also rejects energy units (Wh/kWh/MWh) to prevent cumulative counters from breaking the axis
    const powerTransform = "const u = (entity?.attributes?.unit_of_measurement || '').trim(); if (/wh$/i.test(u)) return null; return u === 'MW' ? x * 1000 : u === 'kW' ? x : x / 1000;";
    const fp = this._storeGet()?.display?.decimal_places ?? 1;
    const entityOk = (entityId) => {
      if (!entityId) return false;
      const st = this._hass?.states?.[entityId];
      return !!st && st.state !== 'unavailable' && st.state !== 'unknown';
    };
    // Actual solar
    if (entityOk(e.solar_power)) series.push({
      entity: e.solar_power,
      name: 'Solar', color: '#F0A830', type: 'area',
      opacity: chartMode === 'simplified' ? 0.45 : 0.25,
      stroke_width: 2.5, extend_to: false, unit: ' kW',
      transform: powerTransform,
      group_by: { func: 'last', duration: '1min' },
      show: { in_header: true, legend_value: true },
      yaxis_id: 'power', float_precision: fp
    });
    // Actual battery (area fill in simplified mode for Sigenergy-style chart)
    if (entityOk(e.battery_power)) {
      const battSeries = {
        entity: e.battery_power,
        name: 'Battery', color: '#00d4b8',
        type: chartMode === 'simplified' ? 'area' : 'line',
        stroke_width: chartMode === 'simplified' ? 2 : 2.5,
        extend_to: false, unit: ' kW',
        transform: powerTransform,
        group_by: { func: 'last', duration: '1min' },
        show: { in_header: true, legend_value: true },
        yaxis_id: 'power', float_precision: fp
      };
      if (chartMode === 'simplified') {
        battSeries.opacity = 0.40;
        // Sigenergy convention (positive=charging) needs invert so charge→below, discharge→above
        if (features.battery_positive_charging !== false) battSeries.invert = true;
      }
      series.push(battSeries);
    }
    // Actual grid (area fill in simplified mode for Sigenergy-style chart)
    const gridPowerEntity = entityOk(e.grid_active_power) ? e.grid_active_power : (entityOk(e.grid_power) ? e.grid_power : '');
    if (gridPowerEntity) {
      const gridSeries = {
        entity: gridPowerEntity,
        name: 'Grid', color: '#E53935',
        type: chartMode === 'simplified' ? 'area' : 'line',
        stroke_width: chartMode === 'simplified' ? 2 : 2.5,
        extend_to: false, unit: ' kW',
        transform: powerTransform,
        group_by: { func: 'last', duration: '1min' },
        show: { in_header: true, legend_value: true },
        yaxis_id: 'power', float_precision: fp
      };
      if (chartMode === 'simplified') gridSeries.opacity = 0.30;
      series.push(gridSeries);
    }
    // Actual consumption (inverted)
    if (entityOk(e.load_power)) series.push({
      entity: e.load_power,
      name: 'Consumption', color: '#AB47BC', type: 'area',
      opacity: chartMode === 'simplified' ? 0.35 : 0.10,
      stroke_width: chartMode === 'simplified' ? 2 : 1.5,
      extend_to: false, unit: ' kW',
      transform: powerTransform,
      group_by: { func: 'last', duration: '1min' },
      show: { in_header: true, legend_value: true },
      yaxis_id: 'power', invert: true, float_precision: fp
    });

    // EMHASS Forecast overlays (conditional) — power forecasts shown in both modes, SOC only in detailed
    if (emsProvider === 'emhass' && features.emhass_forecasts && entityOk(e.mpc_pv)) {
      // PV forecast
      series.push({
        entity: e.mpc_pv, name: 'Solar (plan)', color: '#FFF59D',
        type: 'area', opacity: 0.06, curve: 'smooth', extend_to: false,
        unit: ' kW', float_precision: fp, stroke_width: 1, stroke_dash: 5,
        show: { in_header: false, legend_value: false, in_legend: false },
        data_generator: "const data = entity.attributes.forecasts;\nif (!data) return [];\nreturn data.map(d => [new Date(d.date).getTime(), parseFloat(d[entity.entity_id.split('.')[1]] ?? d.mpc_pv_power) / 1000]);",
        yaxis_id: 'power'
      });
      // Battery forecast
      if (entityOk(e.mpc_battery)) {
        series.push({
          entity: e.mpc_battery, name: 'Battery (plan)', color: '#A5D6A7',
          type: 'area', opacity: 0.06, curve: 'stepline', extend_to: false,
          unit: ' kW', stroke_width: 1, stroke_dash: 5,
          show: { in_header: false, legend_value: false, in_legend: false },
          data_generator: "const data = entity.attributes.battery_scheduled_power;\nif (!data) return [];\nreturn data.map(d => [new Date(d.date).getTime(), parseFloat(d[entity.entity_id.split('.')[1]] ?? d.mpc_batt_power) / 1000]);",
          yaxis_id: 'power', float_precision: 0
        });
      }
      // Grid forecast
      if (entityOk(e.mpc_grid)) {
        series.push({
          entity: e.mpc_grid, name: 'Grid (plan)', color: '#EF5350',
          type: 'line', curve: 'stepline', stroke_width: 1, stroke_dash: 5,
          extend_to: false, unit: ' kW',
          show: { in_header: false, legend_value: false, in_legend: false },
          data_generator: "const data = entity.attributes.forecasts;\nif (!data) return [];\nreturn data.map(d => [new Date(d.date).getTime(), parseFloat(d[entity.entity_id.split('.')[1]] ?? d.mpc_grid_power) / 1000]);",
          yaxis_id: 'power', float_precision: 0
        });
      }
      // Load forecast (inverted)
      if (entityOk(e.mpc_load)) {
        series.push({
          entity: e.mpc_load, name: 'Load (plan)', color: '#CE93D8',
          type: 'line', curve: 'smooth', extend_to: false, unit: ' kW',
          float_precision: fp, stroke_width: 1, stroke_dash: 4,
          show: { in_header: false, legend_value: false, in_chart: true, in_legend: false },
          data_generator: "const data = entity.attributes.forecasts;\nif (!data) return [];\nreturn data.map(d => [new Date(d.date).getTime(), parseFloat(d[entity.entity_id.split('.')[1]] ?? d.mpc_load_power) / 1000]);",
          yaxis_id: 'power', invert: true, opacity: 0.6
        });
      }
      // SOC forecast (secondary axis) — detailed only
      if (chartMode === 'detailed' && entityOk(e.mpc_soc)) {
        series.push({
          entity: e.mpc_soc, name: 'SOC (plan)', color: '#81C784',
          type: 'line', curve: 'stepline', stroke_width: 1, stroke_dash: 5,
          extend_to: false, unit: ' %',
          show: { in_header: false, legend_value: false, in_legend: false },
          data_generator: "const data = entity.attributes.battery_scheduled_soc;\nif (!data) return [];\nreturn data.map(d => [new Date(d.date).getTime(), parseFloat(d[entity.entity_id.split('.')[1]] ?? d.mpc_batt_soc)]);",
          yaxis_id: 'soc', float_precision: 1
        });
      }
    }

    // HAEO Forecast overlays (conditional) — power forecasts in both modes, SOC only in detailed
    if (emsProvider === 'haeo' && features.haeo_forecasts) {
      // HAEO Battery charge forecast
      if (e.haeo_battery_charge) {
        series.push({
          entity: e.haeo_battery_charge, name: 'Charge (plan)', color: '#A5D6A7',
          type: 'area', opacity: 0.06, curve: 'stepline', extend_to: false,
          unit: ' kW', stroke_width: 1, stroke_dash: 5,
          show: { in_header: false, legend_value: false, in_legend: false },
          data_generator: `var fc = entity.attributes.forecast; if (!fc) return []; if (Array.isArray(fc)) return fc.map(function(p){ return [new Date(p.time).getTime(), p.value || 0]; }).sort(function(a,b){ return a[0]-b[0]; }); return Object.entries(fc).map(function(e){ return [new Date(e[0]).getTime(), parseFloat(e[1]) || 0]; }).sort(function(a,b){ return a[0]-b[0]; });`,
          yaxis_id: 'power', float_precision: 2
        });
      }
      // HAEO Battery discharge forecast (inverted to match EMHASS convention)
      if (e.haeo_battery_discharge) {
        series.push({
          entity: e.haeo_battery_discharge, name: 'Discharge (plan)', color: '#FFCC80',
          type: 'area', opacity: 0.06, curve: 'stepline', extend_to: false,
          unit: ' kW', stroke_width: 1, stroke_dash: 5,
          show: { in_header: false, legend_value: false, in_legend: false },
          data_generator: `var fc = entity.attributes.forecast; if (!fc) return []; if (Array.isArray(fc)) return fc.map(function(p){ return [new Date(p.time).getTime(), -(p.value || 0)]; }).sort(function(a,b){ return a[0]-b[0]; }); return Object.entries(fc).map(function(e){ return [new Date(e[0]).getTime(), -(parseFloat(e[1]) || 0)]; }).sort(function(a,b){ return a[0]-b[0]; });`,
          yaxis_id: 'power', float_precision: 2
        });
      }
      // HAEO Solar forecast
      if (e.haeo_solar_power) {
        series.push({
          entity: e.haeo_solar_power, name: 'Solar (plan)', color: '#FFF59D',
          type: 'area', opacity: 0.06, curve: 'smooth', extend_to: false,
          unit: ' kW', float_precision: fp, stroke_width: 1, stroke_dash: 5,
          show: { in_header: false, legend_value: false, in_legend: false },
          data_generator: `var fc = entity.attributes.forecast; if (!fc) return []; if (Array.isArray(fc)) return fc.map(function(p){ return [new Date(p.time).getTime(), p.value || 0]; }).sort(function(a,b){ return a[0]-b[0]; }); return Object.entries(fc).map(function(e){ return [new Date(e[0]).getTime(), parseFloat(e[1]) || 0]; }).sort(function(a,b){ return a[0]-b[0]; });`,
          yaxis_id: 'power'
        });
      }
      // HAEO Grid forecast
      if (e.haeo_grid_power) {
        series.push({
          entity: e.haeo_grid_power, name: 'Grid (plan)', color: '#EF5350',
          type: 'line', curve: 'stepline', stroke_width: 1, stroke_dash: 5,
          extend_to: false, unit: ' kW',
          show: { in_header: false, legend_value: false, in_legend: false },
          data_generator: `var fc = entity.attributes.forecast; if (!fc) return []; if (Array.isArray(fc)) return fc.map(function(p){ return [new Date(p.time).getTime(), p.value || 0]; }).sort(function(a,b){ return a[0]-b[0]; }); return Object.entries(fc).map(function(e){ return [new Date(e[0]).getTime(), parseFloat(e[1]) || 0]; }).sort(function(a,b){ return a[0]-b[0]; });`,
          yaxis_id: 'power', float_precision: 2
        });
      }
      // HAEO Load forecast (inverted)
      if (e.haeo_load_power) {
        series.push({
          entity: e.haeo_load_power, name: 'Load (plan)', color: '#CE93D8',
          type: 'line', curve: 'smooth', extend_to: false, unit: ' kW',
          float_precision: fp, stroke_width: 1, stroke_dash: 4,
          show: { in_header: false, legend_value: false, in_chart: true, in_legend: false },
          data_generator: `var fc = entity.attributes.forecast; if (!fc) return []; if (Array.isArray(fc)) return fc.map(function(p){ return [new Date(p.time).getTime(), p.value || 0]; }).sort(function(a,b){ return a[0]-b[0]; }); return Object.entries(fc).map(function(e){ return [new Date(e[0]).getTime(), parseFloat(e[1]) || 0]; }).sort(function(a,b){ return a[0]-b[0]; });`,
          yaxis_id: 'power', invert: true, opacity: 0.6
        });
      }
      // HAEO SOC forecast (secondary axis) — detailed only
      if (chartMode === 'detailed' && e.haeo_battery_soc) {
        series.push({
          entity: e.haeo_battery_soc, name: 'SOC (plan)', color: '#81C784',
          type: 'line', curve: 'stepline', stroke_width: 1, stroke_dash: 5,
          extend_to: false, unit: ' %',
          show: { in_header: false, legend_value: false, in_legend: false },
          data_generator: `var fc = entity.attributes.forecast; if (!fc) return []; if (Array.isArray(fc)) return fc.map(function(p){ return [new Date(p.time).getTime(), p.value || 0]; }).sort(function(a,b){ return a[0]-b[0]; }); return Object.entries(fc).map(function(e){ return [new Date(e[0]).getTime(), parseFloat(e[1]) || 0]; }).sort(function(a,b){ return a[0]-b[0]; });`,
          yaxis_id: 'soc', float_precision: 1
        });
      }
      // HAEO optimization cost in header
      if (features.financial_tracking && e.haeo_optim_cost) {
        series.push({
          entity: e.haeo_optim_cost, name: 'Optim Cost', unit: ' ' + (cfg.pricing?.currency || '$'),
          show: { legend_value: true, in_chart: false, in_header: 'raw' },
          float_precision: 2, yaxis_id: 'power'
        });
      }
    }

    // Actual SOC — independent of EMS provider (works with EMHASS, HAEO, or none), detailed only
    if (chartMode === 'detailed' && entityOk(e.battery_soc)) {
      series.push({
        entity: e.battery_soc, name: 'SOC', color: '#2196F3',
        type: 'area', opacity: 0.2, stroke_width: 2.5,
        extend_to: false, unit: ' %',
        group_by: { func: 'last', duration: '1min' },
        show: { in_header: true, legend_value: true },
        yaxis_id: 'soc', float_precision: 1
      });
    }

    // Price overlays — independent of EMS provider (works with EMHASS, HAEO, or standalone)
    if (chartMode === 'detailed' && showPrice) {
      const priceUnit = ' ' + (cfg.pricing?.currency || '€') + '/kWh';
      // No Buy Price set: the Nordpool entity (Settings → Entities) is the import price
      const buyEnt = e.buy_price || e.nordpool;
      if (buyEnt) {
        const buyDG = SigenergySettingsCard._priceForecastDG('unit_load_cost_forecasts');
        series.push({
          entity: buyEnt, name: 'Import Price (plan)', color: '#FFD54F',
          type: 'line', extend_to: false, unit: priceUnit,
          float_precision: 2, stroke_width: 1, opacity: 0.7,
          show: { in_header: false, legend_value: false, in_legend: false },
          data_generator: buyDG,
          yaxis_id: 'price', curve: 'stepline', stroke_dash: 5
        });
        // State-tracked line (actual price history) — only if no separate current_import_price
        if (!e.current_import_price || e.current_import_price === buyEnt) {
          series.push({
            entity: buyEnt, name: 'Import Price', color: '#FFB300',
            type: 'area', opacity: 0.08, stroke_width: 2, extend_to: false,
            unit: priceUnit, float_precision: 2,
            show: { in_header: false, legend_value: true },
            yaxis_id: 'price', curve: 'stepline', stroke_dash: 3
          });
        }
      }
      if (e.sell_price) {
        const sellDG = SigenergySettingsCard._priceForecastDG('unit_prod_price_forecasts');
        series.push({
          entity: e.sell_price, name: 'Export Price (plan)', color: '#A5D6A7',
          type: 'line', extend_to: false, unit: priceUnit,
          float_precision: 2, stroke_width: 1, opacity: 0.7,
          show: { in_header: false, legend_value: false, in_legend: false },
          data_generator: sellDG,
          yaxis_id: 'price', curve: 'stepline', stroke_dash: 5
        });
        // State-tracked line — only if no separate current_export_price
        if (!e.current_export_price || e.current_export_price === e.sell_price) {
          series.push({
            entity: e.sell_price, name: 'Export Price', color: '#43A047',
            type: 'area', opacity: 0.08, stroke_width: 2, extend_to: false,
            unit: priceUnit, float_precision: 2,
            show: { in_header: false, legend_value: true },
            yaxis_id: 'price', curve: 'stepline', stroke_dash: 3
          });
        }
      }
      // Price forecast from Energy Price Forecast EU (HACS) for the hours not published yet
      if (e.price_forecast && this._hass?.states?.[e.price_forecast]) {
        const withPublished = !buyEnt && !e.current_import_price;
        series.push({
          entity: e.price_forecast, name: withPublished ? 'Import Price (EPF)' : 'Import Price (forecast)',
          color: '#FF8A65', type: 'line', extend_to: false, unit: priceUnit,
          float_precision: 2, stroke_width: 1.5, opacity: 0.9,
          show: { in_header: false, legend_value: false },
          data_generator: SigenergySettingsCard._priceEpfDG(withPublished),
          yaxis_id: 'price', curve: 'stepline', stroke_dash: 2
        });
      }
      // Actual prices (separate entities — used when buy/sell are EMHASS-specific and these are the actual Amber/Nordpool sensors)
      if (e.current_import_price && e.current_import_price !== buyEnt) {
        series.push({
          entity: e.current_import_price, name: 'Import Price', color: '#FFB300',
          type: 'area', opacity: 0.08, stroke_width: 2, extend_to: false,
          unit: priceUnit, float_precision: 2,
          show: { in_header: false, legend_value: true },
          yaxis_id: 'price', curve: 'stepline', stroke_dash: 3
        });
      }
      if (e.current_export_price && e.current_export_price !== e.sell_price) {
        series.push({
          entity: e.current_export_price, name: 'Export Price', color: '#43A047',
          type: 'area', opacity: 0.08, stroke_width: 2, extend_to: false,
          unit: priceUnit, float_precision: 2,
          show: { in_header: false, legend_value: true },
          yaxis_id: 'price', curve: 'stepline', stroke_dash: 3
        });
      }
    }

    // Solar forecast overlay (Solcast / forecast.solar) — shown in both chart modes
    if (features.solar_forecast) {
      // Solcast detailed forecast from detailedForecast attribute
      const solcastEntity = e.solcast_today || e.solcast_remaining;
      if (solcastEntity) {
        series.push({
          entity: solcastEntity,
          name: 'Solar Forecast',
          color: '#FFD54F',
          type: 'area', opacity: 0.12, curve: 'smooth',
          extend_to: false, unit: ' kW', float_precision: 1,
          stroke_width: 1.5, stroke_dash: 5,
          // apexcharts-card legend_value shows the series' LAST point (end of day = 0 kW), not the current value
          show: { in_header: false, legend_value: false },
          data_generator: `var forecast = entity.attributes.detailedForecast || entity.attributes.detailed_forecast || [];
if (!forecast || !forecast.length) return [];
return forecast.map(function(d) {
  var ts = d.period_start;
  var t = typeof ts === 'string' ? new Date(ts).getTime() : new Date(ts).getTime();
  var kw = (d.pv_estimate != null) ? parseFloat(d.pv_estimate) : (parseFloat(d.power_w || 0) / 1000);
  return [t, kw];
}).filter(function(p) { return !isNaN(p[0]) && !isNaN(p[1]); });`,
          yaxis_id: 'power'
        });
      }
      // If user has a separate Solcast tomorrow entity with its own detailedForecast
      if (e.solcast_tomorrow && e.solcast_tomorrow !== solcastEntity) {
        series.push({
          entity: e.solcast_tomorrow,
          name: 'Solar Forecast (tomorrow)',
          color: '#FFD54F',
          type: 'area', opacity: 0.08, curve: 'smooth',
          extend_to: false, unit: ' kW', float_precision: 1,
          stroke_width: 1, stroke_dash: 6,
          show: { in_header: false, legend_value: false, in_chart: true, in_legend: false },
          data_generator: `var forecast = entity.attributes.detailedForecast || entity.attributes.detailed_forecast || [];
if (!forecast || !forecast.length) return [];
return forecast.map(function(d) {
  var ts = d.period_start;
  var t = typeof ts === 'string' ? new Date(ts).getTime() : new Date(ts).getTime();
  var kw = (d.pv_estimate != null) ? parseFloat(d.pv_estimate) : (parseFloat(d.power_w || 0) / 1000);
  return [t, kw];
}).filter(function(p) { return !isNaN(p[0]) && !isNaN(p[1]); });`,
          yaxis_id: 'power'
        });
      }
    }

    // Deferrable loads (conditional)
    if (emsProvider === 'emhass' && features.deferrable_loads) {
      if (e.mpc_deferrable0) {
        series.push({
          entity: e.mpc_deferrable0, name: (e.deferrable0_label || 'Deferrable 0') + ' (plan)',
          color: '#FF6D00', type: 'area', opacity: 0.05, curve: 'stepline',
          extend_to: false, unit: ' kW', stroke_width: 0.8, stroke_dash: 4,
          show: { in_header: false, legend_value: false, in_legend: false },
          data_generator: "const data = entity.attributes.deferrables_schedule;\nif (!data) return [];\nreturn data.map(d => [new Date(d.date).getTime(), parseFloat(d[entity.entity_id.split('.')[1]] ?? d.mpc_deferrable0) / 1000]);",
          yaxis_id: 'power', invert: true, float_precision: 0
        });
      }
      if (e.mpc_deferrable1) {
        series.push({
          entity: e.mpc_deferrable1, name: (e.deferrable1_label || 'Deferrable 1') + ' (plan)',
          color: '#26A69A', type: 'area', opacity: 0.05, curve: 'stepline',
          extend_to: false, unit: ' kW', stroke_width: 0.8, stroke_dash: 4,
          show: { in_header: false, legend_value: false, in_legend: false },
          data_generator: "const data = entity.attributes.deferrables_schedule;\nif (!data) return [];\nreturn data.map(d => [new Date(d.date).getTime(), parseFloat(d[entity.entity_id.split('.')[1]] ?? d.mpc_deferrable1) / 1000]);",
          yaxis_id: 'power', invert: true, float_precision: 0
        });
      }
      // Optional extra loads. Not auto-detected: they may already be part of another configured plan.
      [[2, '#5C6BC0'], [3, '#8D6E63'], [4, '#D05CE3']].forEach(([n, color]) => {
        const id = e['mpc_deferrable' + n];
        if (!id) return;
        series.push({
          entity: id, name: (e['deferrable' + n + '_label'] || 'Deferrable ' + n) + ' (plan)',
          color, type: 'area', opacity: 0.45, curve: 'stepline',
          extend_to: false, unit: ' kW', stroke_width: 2, stroke_dash: 0,
          show: { in_header: false, legend_value: false, in_legend: false },
          data_generator: "const data = entity.attributes.deferrables_schedule;\nif (!data) return [];\nreturn data.map(d => [new Date(d.date).getTime(), parseFloat(d[entity.entity_id.split('.')[1]] ?? d.mpc_deferrable" + n + ") / 1000]);",
          yaxis_id: 'power', invert: true, float_precision: 0
        });
      });
      // Actual deferrable power
      if (e.deferrable0_power) {
        series.push({
          entity: e.deferrable0_power, name: e.deferrable0_label || 'Deferrable 0',
          color: '#E65100', type: 'line', stroke_width: 1.5, extend_to: false,
          transform: powerTransform, unit: ' kW',
          group_by: { func: 'avg', duration: '5min' },
          show: { in_header: false, legend_value: false, in_legend: false },
          yaxis_id: 'power', invert: true, opacity: 1, float_precision: fp
        });
      }
    }

    // EMHASS financial header (in chart header)
    if (emsProvider === 'emhass' && features.financial_tracking) {
      if (e.emhass_net_cost_today) {
        series.push({
          entity: e.emhass_net_cost_today, name: 'Cost Today', unit: ' ' + (cfg.pricing?.currency || '€'),
          show: { legend_value: true, in_chart: false, in_header: 'raw' },
          float_precision: 2, yaxis_id: 'power'
        });
      }
      if (e.emhass_savings_today) {
        series.push({
          entity: e.emhass_savings_today, name: 'Savings Today', unit: ' ' + (cfg.pricing?.currency || '€'),
          color: '#4CAF50',
          show: { legend_value: true, in_chart: false, in_header: 'raw' },
          float_precision: 2, yaxis_id: 'power'
        });
      }
    }

    // Close the gap between "now" and the first forecast slot. EMS plans round their first
    // timestamp to the nearest slot, so a dashed plan could start up to one slot after the
    // actual lines ended (visible when zoomed in). Plans get a bridging point at "now" with
    // their first value; history series are extended to "now" (bucketed prices otherwise
    // stop at the start of the current bucket).
    series.forEach(s => {
      if (s.show && s.show.in_chart === false) return;
      if (s.data_generator) {
        if (!/\(plan\)$/.test(s.name || '')) return;
        s.data_generator = `var __pts = await (async function () {\n${s.data_generator}\n})();
if (!Array.isArray(__pts) || !__pts.length) return __pts || [];
var __now = Date.now(), __first = null;
__pts.forEach(function (p) { if (p && (__first === null || p[0] < __first[0])) __first = p; });
if (__first && __first[0] > __now && __first[0] - __now <= 3600000) __pts.unshift([__now, __first[1]]);
return __pts;`;
      } else if (s.group_by && s.extend_to === false) {
        s.extend_to = 'now';
      }
    });

    return series.filter(s => !s.entity || entityOk(s.entity));
  }

  // Lanes layout: the series of the classic chart as input for sigenergy-forecast-card
  _buildLaneChart(chart, e, cfg, theme) {
    const c = window.GENERGY_LANE_COLORS[theme === 'light' ? 'light' : 'dark'];
    const series = chart.series, find = (name) => series.find(s => s.name === name), out = [];
    // base = what it is, sign = +1 when a positive value is a source of power
    const add = (s, base, color, sign, extra) => {
      if (s) out.push({ name: s.name, base, entity: s.entity, lane: s.yaxis_id, color, sign, ...(s.data_generator ? { js: s.data_generator } : {}), ...extra });
    };
    add(find('Solar'), 'Solar', c.solar, 1);
    if (find('Solar (plan)')) add(find('Solar (plan)'), 'Solar', c.solar, 1);
    else ['Solar Forecast', 'Solar Forecast (tomorrow)'].forEach(n => add(find(n), 'Solar', c.solar, 1));
    add(find('Consumption'), 'Home', c.load, -1);
    add(find('Load (plan)'), 'Home', c.load, -1);
    // Appliances: EMHASS loads, EV chargers and the heat pump. Same name = same row; an entity
    // that is set in two places counts once.
    const f = cfg.features || {}, seen = new Set(), colors = new Map();
    const device = (id) => id && ((f.heat_pump && id === e.heat_pump_power) ? 'hp' : id === e.ev_charger_power ? 'ev' : id === e.ev2_charger_power ? 'ev2' : '');
    const appliance = (label, entity, plan, color) => {
      const base = 'load:' + label.trim().toLowerCase(), st = this._hass?.states?.[entity];
      if (!st && !plan) return;
      if (!colors.has(base)) colors.set(base, color || c.loads.find(k => ![...colors.values()].includes(k)) || c.loads[colors.size % c.loads.length]);
      const extra = { load: true, label: label.trim() };
      if (st && !seen.has(entity)) {
        seen.add(entity);
        const dev = device(entity);
        if (dev && !_genergyDeviceInLoad(f, dev)) extra.outside = true;      // not part of the home meter
        add({ name: extra.label, entity, yaxis_id: 'power' }, base, colors.get(base), -1, extra);
      }
      if (plan) add(plan, base, colors.get(base), -1, { load: true, label: extra.label });
    };
    [0, 1, 2, 3, 4].forEach(n => {
      const plan = e['mpc_deferrable' + n] && series.find(s => s.entity === e['mpc_deferrable' + n] && s.data_generator);
      const real = f.deferrable_loads && (f.ems_provider || (f.emhass ? 'emhass' : 'none')) === 'emhass' && e['deferrable' + n + '_power'];
      if (plan || real) appliance(e['deferrable' + n + '_label'] || 'Deferrable ' + n, real, plan, c.loads[n]);
    });
    if (f.heat_pump) appliance(!cfg.display?.heat_pump_label || cfg.display.heat_pump_label === 'HEAT PUMP' ? 'Heat Pump' : cfg.display.heat_pump_label, e.heat_pump_power);
    if (f.ev_charger) {
      const two = Number(f.num_ev_chargers) === 2;
      appliance(cfg.display?.ev_charger_label || (two ? 'EV 1' : 'EV'), e.ev_charger_power);
      if (two) appliance(cfg.display?.ev2_charger_label || 'EV 2', e.ev2_charger_power);
    }
    add(find('Battery'), 'Battery', c.battery, cfg.features?.battery_positive_charging !== false ? -1 : 1);
    add(find('Battery (plan)'), 'Battery', c.battery, 1);
    ['Charge (plan)', 'Discharge (plan)'].forEach(n => add(find(n), 'Battery', c.battery, -1));
    add(find('Grid'), 'Grid', c.grid, 1);
    add(find('Grid (plan)'), 'Grid', c.grid, 1);
    series.filter(s => s.show?.in_chart !== false && (s.yaxis_id === 'soc' || s.yaxis_id === 'price')).forEach(s => {
      add(s, s.yaxis_id === 'soc' ? 'Level' : /^Export/.test(s.name) ? 'Sell' : 'Buy', c.soc, 1);
    });
    return {
      type: 'custom:sigenergy-forecast-card', title: chart.header?.title, theme: theme === 'light' ? 'light' : 'dark',
      currency: cfg.pricing?.currency || '€', sun: !!cfg.features?.sunrise_sunset, series: out,
      decimals: cfg.display?.decimal_places ?? 1, deadband: parseFloat(cfg.display?.battery_deadband_w) || 0,
      price_colors: cfg.pricing?.show_color_coding !== false,
      names: { Solar: cfg.display?.solar_label || 'Solar', Home: cfg.display?.home_label || 'Home', Grid: cfg.display?.grid_label || 'Grid' },
      stats: series.filter(s => s.show?.in_chart === false).map(s => ({ name: s.name, entity: s.entity })),
    };
  }

  _buildYAxes(features, cfg) {
    const currency = cfg?.pricing?.currency || '€';
    const chartMode = cfg?.display?.chart_mode || 'detailed';
    const yaxis = [
      {
        id: 'power', min: 'auto', max: 'auto', decimals: 1,
        apex_config: {
          title: { text: 'Power (kW)', style: { fontSize: '11px', color: 'rgba(255,255,255,0.6)', fontWeight: 500 } },
          labels: { style: { fontSize: '10px', colors: ['rgba(255,255,255,0.5)'] } },
          forceNiceScale: true, tickAmount: 6
        }
      }
    ];
    if (chartMode === 'simplified') return yaxis;
    const showPrice = cfg?.pricing?.show_price_overlay !== false;
    const emsP = features.ems_provider || (features.emhass === true ? 'emhass' : 'none');
    if (emsP === 'emhass' && features.emhass_forecasts) {
      yaxis.push({
        id: 'soc', min: 0, max: 100, decimals: 0, show: false,
        apex_config: {
          title: { text: 'SOC (%)' }, opposite: true
        }
      });
      if (showPrice) yaxis.push({
        id: 'price', min: 'auto', max: 'auto', decimals: 2,
        opposite: true,
        apex_config: {
          title: { text: 'Price (' + currency + '/kWh)', style: { fontSize: '11px', color: '#888' } },
          labels: { style: { fontSize: '10px', colors: ['#888'] } },
          forceNiceScale: true, tickAmount: 4
        }
      });
    }
    if (emsP === 'haeo' && features.haeo_forecasts) {
      // Add SOC and price axes for HAEO (only if not already added by EMHASS block above)
      if (!yaxis.find(y => y.id === 'soc')) {
        yaxis.push({
          id: 'soc', min: 0, max: 100, decimals: 0, show: false,
          apex_config: { title: { text: 'SOC (%)' }, opposite: true }
        });
      }
      if (showPrice && !yaxis.find(y => y.id === 'price')) {
        yaxis.push({
          id: 'price', min: 'auto', max: 'auto', decimals: 2,
          opposite: true,
          apex_config: {
            title: { text: 'Price (' + currency + '/kWh)', style: { fontSize: '11px', color: '#888' } },
            labels: { style: { fontSize: '10px', colors: ['#888'] } },
            forceNiceScale: true, tickAmount: 4
          }
        });
      }
    }
    // Always add price axis if price entities are configured (standalone price without forecasts)
    const ent = cfg?.entities || {};
    // Always add SOC axis if a battery SoC entity is configured (actual SOC is shown without an EMS)
    if (!yaxis.find(y => y.id === 'soc') && ent.battery_soc) {
      yaxis.push({
        id: 'soc', min: 0, max: 100, decimals: 0, show: false,
        apex_config: { title: { text: 'SOC (%)' }, opposite: true }
      });
    }
    if (showPrice && !yaxis.find(y => y.id === 'price') && (ent.buy_price || ent.sell_price || ent.current_import_price || ent.current_export_price || ent.nordpool || ent.price_forecast)) {
      yaxis.push({
        id: 'price', min: 'auto', max: 'auto', decimals: 2,
        opposite: true,
        apex_config: {
          title: { text: 'Price (' + currency + '/kWh)', style: { fontSize: '11px', color: '#888' } },
          labels: { style: { fontSize: '10px', colors: ['#888'] } },
          forceNiceScale: true, tickAmount: 4
        }
      });
    }
    return yaxis;
  }

  async _buildDashboard() {
    if (!this._hass) return;
    const store = window.SigenergyConfig;
    // Wait for any pending store save to complete before reading the dashboard config
    // This prevents a race condition where _buildDashboard reads stale data
    if (store._saveToHAPromise) {
      try { await store._saveToHAPromise; } catch(e) { /* ignore */ }
    }
    const cfg = store.get();
    const e = cfg.entities || {};
    const f = cfg.features || {};

    // Runtime check: if dual tariff entities are still cumulative (not daily helpers),
    // try to find existing daily helpers or run _ensureDailyMeter to create them
    if (f.dual_tariff) {
      const dualKeys = [
        ['grid_import_high_tariff', 'grid_import_high'],
        ['grid_import_low_tariff', 'grid_import_low'],
        ['grid_export_high_tariff', 'grid_export_high'],
        ['grid_export_low_tariff', 'grid_export_low'],
      ];
      let changed = false;
      for (const [cfgKey, meterName] of dualKeys) {
        if (e[cfgKey] && e[cfgKey] !== 'sensor.entity_id') {
          const result = await this._ensureDailyMeter(e[cfgKey], meterName);
          if (result.isCumulative && result.dailyEntity !== e[cfgKey]) {
            e[cfgKey] = result.dailyEntity;
            cfg.entities[cfgKey] = result.dailyEntity;
            changed = true;
          }
        }
      }
      if (changed) {
        store.save(cfg);
      }
    }

    try {
      const config = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });

      // Build the apex chart with conditional series
      const series = this._buildApexSeries(e, f, cfg);
      const yaxis = this._buildYAxes(f, cfg);
      const emsP = f.ems_provider || (f.emhass === true ? 'emhass' : 'none');
      const hasEmhassForecasts = emsP === 'emhass' && f.emhass_forecasts;
      const hasHaeoForecasts = emsP === 'haeo' && f.haeo_forecasts;
      const hasForecasts = hasEmhassForecasts || hasHaeoForecasts;
      const hasSolarForecast = f.solar_forecast && (e.solcast_today || e.solcast_remaining);
      const hasPriceOverlay = (e.buy_price || e.sell_price) && cfg.pricing?.show_price_overlay;
      const _chartMode = cfg.display?.chart_mode || 'detailed';
      const hasForecastData = hasForecasts || hasSolarForecast;
      const showExtendedChart = _chartMode === 'detailed' && (hasForecastData || hasPriceOverlay);
      const showSimplifiedForecasts = _chartMode === 'simplified' && hasForecastData;

      // Theme-aware card style — resolves 'auto' / 'dark' / 'light'
      const _resolvedTheme = this._resolveTheme();

      // Sunrise/sunset xaxis annotations from sun.sun. Built via the shared helper so
      // the self-refresh updater (bottom of file) emits a byte-identical annotation set.
      // NOTE: these get baked into the SAVED lovelace config; the updater keeps them
      // from going a day stale on a fresh load (see _sigSunAnnotationRefresh).
      const _sunXAnnotations = window.genergyBuildSunAnnotations(this._hass?.states?.['sun.sun'], f.sunrise_sunset);

      const _apexCardModStyle = _resolvedTheme === 'light'
        ? 'ha-card { background: var(--ha-card-background, rgba(255,255,255,0.95)) !important; border: 1px solid var(--divider-color, rgba(0,0,0,0.08)) !important; border-radius: var(--ha-card-border-radius, 16px) !important; color: var(--primary-text-color, #1a1f2e); box-shadow: 0 2px 12px rgba(0,0,0,0.06) !important; } .apexcharts-tooltip { background: rgba(255,255,255,0.96) !important; border: 1px solid rgba(0,212,184,0.25) !important; border-radius: 8px !important; color: #333 !important; font-size: 12px !important; backdrop-filter: blur(8px) !important; box-shadow: 0 4px 16px rgba(0,0,0,0.1) !important; } .apexcharts-tooltip-title { background: rgba(0,212,184,0.08) !important; border-bottom: 1px solid rgba(0,212,184,0.15) !important; color: #1a1f2e !important; font-weight: 600 !important; } .apexcharts-toolbar { top: 4px !important; right: 4px !important; } .apexcharts-toolbar svg { fill: rgba(0,0,0,0.4) !important; } .apexcharts-toolbar svg:hover { fill: #00b89c !important; } .apexcharts-legend-series { display: inline-flex !important; align-items: center !important; gap: 4px !important; } .apexcharts-legend-text:empty { display: none !important; } .apexcharts-legend-text:empty + .apexcharts-legend-marker, .apexcharts-legend-series:has(.apexcharts-legend-text:empty) { display: none !important; } @media (max-width: 600px) { .apexcharts-legend-text { font-size: 13px !important; } .apexcharts-legend-marker { width: 10px !important; height: 10px !important; } }'
        : 'ha-card { background: var(--ha-card-background, linear-gradient(135deg, rgba(30,33,40,0.95) 0%, rgba(40,44,52,0.98) 100%)) !important; border: 1px solid var(--divider-color, rgba(92,156,230,0.12)) !important; border-radius: var(--ha-card-border-radius, 16px) !important; color: var(--primary-text-color, #fff); } .apexcharts-tooltip { background: rgba(26,31,46,0.95) !important; border: 1px solid rgba(0,212,184,0.3) !important; border-radius: 8px !important; color: #e0e0e0 !important; font-size: 12px !important; backdrop-filter: blur(8px) !important; box-shadow: 0 4px 16px rgba(0,0,0,0.4) !important; } .apexcharts-tooltip-title { background: rgba(0,212,184,0.12) !important; border-bottom: 1px solid rgba(0,212,184,0.2) !important; color: #fff !important; font-weight: 600 !important; } .apexcharts-toolbar { top: 4px !important; right: 4px !important; } .apexcharts-toolbar .apexcharts-zoom-icon svg, .apexcharts-toolbar .apexcharts-pan-icon svg, .apexcharts-toolbar .apexcharts-reset-icon svg, .apexcharts-toolbar .apexcharts-zoomin-icon svg, .apexcharts-toolbar .apexcharts-zoomout-icon svg, .apexcharts-toolbar .apexcharts-selection-icon svg { fill: rgba(255,255,255,0.5) !important; } .apexcharts-toolbar svg:hover { fill: #00d4b8 !important; } .apexcharts-legend-series { display: inline-flex !important; align-items: center !important; gap: 4px !important; } .apexcharts-legend-text:empty { display: none !important; } .apexcharts-legend-text:empty + .apexcharts-legend-marker, .apexcharts-legend-series:has(.apexcharts-legend-text:empty) { display: none !important; } @media (max-width: 600px) { .apexcharts-legend-text { font-size: 13px !important; } .apexcharts-legend-marker { width: 10px !important; height: 10px !important; } }';

      // Apply chart_range setting (today=midnight anchor, 24h=rolling window, 7d=rolling week)
      // Extended/simplified-with-forecasts chart overrides to 48h centred on now
      const _chartRange = cfg.display?.chart_range || 'today';
      let _graphSpan, _spanConfig;
      if (showExtendedChart || showSimplifiedForecasts) {
        _graphSpan = '48h';
        _spanConfig = { start: 'hour', offset: '-12h' };
      } else if (_chartRange === '7d') {
        _graphSpan = '7d';
        _spanConfig = undefined;
      } else if (_chartRange === '24h') {
        _graphSpan = '24h';
        _spanConfig = undefined;
      } else {
        // 'today': anchor at midnight so tomorrow's data never leaks in
        _graphSpan = '24h';
        _spanConfig = { start: 'day' };
      }

      const apexChart = {
        type: 'custom:apexcharts-card',
        card_mod: {
          style: _apexCardModStyle
        },
        header: {
          show: true, show_states: true, colorize_states: true,
          title: _chartMode === 'simplified'
            ? (hasForecastData ? 'Energy + Forecast' : 'Energy Overview')
            : (hasEmhassForecasts ? 'Energy + EMHASS Forecast' : hasHaeoForecasts ? 'Energy + HAEO Forecast' : hasSolarForecast ? 'Energy + Solar Forecast' : 'Energy Overview')
        },
        graph_span: _graphSpan,
        update_interval: cfg.display?.chart_refresh_interval || '5min',
        apex_config: {
          chart: {
            height: showExtendedChart ? '500px' : showSimplifiedForecasts ? '400px' : '350px',
            animations: { enabled: true, easing: 'easeinout', speed: 400, dynamicAnimation: { enabled: true, speed: 200 } },
            stacked: false,
            zoom: { enabled: true, type: 'x', autoScaleYaxis: true },
            toolbar: {
              show: true,
              tools: { download: false, selection: true, zoom: true, zoomin: true, zoomout: true, pan: true, reset: true },
              autoSelected: 'zoom'
            },
            pinch: { enabled: true },
            dropShadow: { enabled: false }
          },
          xaxis: {
            type: 'datetime',
            labels: {
              datetimeFormatter: { minute: 'HH:mm', hour: 'HH:00', day: 'dd MMM' },
              style: { fontSize: '10px', colors: _resolvedTheme === 'light' ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.5)' },
              rotateAlways: false, hideOverlappingLabels: true
            },
            tickAmount: (showExtendedChart || showSimplifiedForecasts) ? 24 : 12,
            axisBorder: { show: false },
            axisTicks: { show: true, color: _resolvedTheme === 'light' ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.1)' },
            crosshairs: { show: true, stroke: { color: '#00d4b8', width: 1, dashArray: 3 } }
          },
          tooltip: {
            x: { format: 'dd MMM HH:mm' }, shared: true, intersect: false,
            followCursor: true,
            theme: _resolvedTheme === 'light' ? 'light' : 'dark'
          },
          legend: {
            show: true, position: 'bottom', horizontalAlign: 'center',
            fontSize: '11px',
            fontFamily: 'inherit',
            labels: { colors: _resolvedTheme === 'light' ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.7)' },
            markers: { size: 4, strokeWidth: 0, offsetX: -2 },
            itemMargin: { horizontal: 8, vertical: 2 }
          },
          stroke: { curve: 'smooth' },
          grid: {
            borderColor: _resolvedTheme === 'light' ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)',
            strokeDashArray: 4,
            xaxis: { lines: { show: false } },
            yaxis: { lines: { show: true } },
            padding: { left: 8, right: 8 }
          },
          annotations: {
            yaxis: (showExtendedChart || showSimplifiedForecasts) ? [{ y: 0, yAxisIndex: 0, borderColor: _resolvedTheme === 'light' ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.2)', strokeDashArray: 3 }] : [],
            xaxis: _sunXAnnotations.length > 0 ? _sunXAnnotations : undefined
          }
        },
        now: { show: true, label: 'Now', color: '#00d4b8' },
        span: _spanConfig,
        all_series_config: { stroke_width: 2 },
        yaxis: yaxis,
        series: series
      };

      // Build EMS status card (EMHASS or HAEO — conditional)
      let emsStatusCard = null;
      if (emsP === 'emhass' && e.emhass_mode) {
        emsStatusCard = {
          type: 'conditional',
          conditions: [{ entity: e.emhass_mode, state_not: 'unavailable' }],
          card: {
            type: 'custom:mushroom-template-card',
            entity: e.emhass_mode,
            primary: "{{ states('" + e.emhass_mode + "') }}",
            secondary: e.emhass_reason ? "{{ states('" + e.emhass_reason + "')[:60] }}" : '',
            icon: "{% if states('" + e.emhass_mode + "') == 'CHARGE' %}mdi:battery-charging{% elif states('" + e.emhass_mode + "') == 'DISCHARGE' %}mdi:battery-arrow-down{% else %}mdi:battery-clock{% endif %}",
            icon_color: "{% if states('" + e.emhass_mode + "') == 'CHARGE' %}green{% elif states('" + e.emhass_mode + "') == 'DISCHARGE' %}orange{% else %}grey{% endif %}",
            fill_container: true, multiline_secondary: true,
            card_mod: { style: 'ha-card { background: linear-gradient(135deg, rgba(0,180,120,0.15), rgba(0,120,80,0.08)) !important; border: 1px solid rgba(0,180,120,0.25) !important; border-radius: 12px !important; color: var(--primary-text-color, #fff); } mushroom-state-info { --card-primary-font-size: 16px; --card-secondary-font-size: 12px; overflow: visible !important; white-space: normal !important; }' }
          }
        };
      } else if (emsP === 'haeo' && e.haeo_optim_status) {
        emsStatusCard = {
          type: 'conditional',
          conditions: [{ entity: e.haeo_optim_status, state_not: 'unavailable' }],
          card: {
            type: 'custom:mushroom-template-card',
            entity: e.haeo_optim_status,
            primary: "HAEO: {{ states('" + e.haeo_optim_status + "') }}",
            secondary: e.haeo_optim_cost ? "Cost: {{ states('" + e.haeo_optim_cost + "') | round(2) }}" + (e.haeo_optim_duration ? " | {{ states('" + e.haeo_optim_duration + "') | round(1) }}s" : '') : '',
            icon: "{% if states('" + e.haeo_optim_status + "') == 'success' %}mdi:check-circle{% elif states('" + e.haeo_optim_status + "') == 'failed' %}mdi:alert-circle{% else %}mdi:timer-sand{% endif %}",
            icon_color: "{% if states('" + e.haeo_optim_status + "') == 'success' %}green{% elif states('" + e.haeo_optim_status + "') == 'failed' %}red{% else %}amber{% endif %}",
            fill_container: true, multiline_secondary: true,
            card_mod: { style: 'ha-card { background: linear-gradient(135deg, rgba(124,77,255,0.15), rgba(80,50,180,0.08)) !important; border: 1px solid rgba(124,77,255,0.25) !important; border-radius: 12px !important; color: var(--primary-text-color, #fff); } mushroom-state-info { --card-primary-font-size: 16px; --card-secondary-font-size: 12px; overflow: visible !important; white-space: normal !important; }' }
          }
        };
      }

      // Build status mushroom cards
      // Helper: build Jinja template that shows value + unit from the sensor itself
      const pwrThresh = cfg.display?.power_threshold || 1000;
      const _powerTpl = (eid) => {
        // Normalise to watts then auto-scale so the chip always shows a sensible value.
        // state_attr might return None (HA bug / entity loading), so coerce via default(…, true).
        return "{% set u = (state_attr('" + eid + "', 'unit_of_measurement') or 'W') | string %}" +
               "{% set raw = states('" + eid + "') | float(0) %}" +
               "{% set w = raw * 1000000 if u == 'MW' else raw * 1000 if u == 'kW' else raw %}" +
               "{% if w >= " + pwrThresh + " %}{{ (w / 1000) | round(2) }} kW{% else %}{{ w | round(0) }} W{% endif %}";
      };

      // Card styles
      const _cardStyle = _resolvedTheme === 'light'
        ? 'ha-card { background: linear-gradient(135deg, rgba(0,212,184,0.06) 0%, rgba(255,255,255,0.92) 60%, rgba(240,252,250,0.95) 100%) !important; backdrop-filter: blur(14px) !important; -webkit-backdrop-filter: blur(14px) !important; border: 1px solid rgba(0,212,184,0.18) !important; border-radius: 16px !important; color: var(--primary-text-color, #1a1f2e) !important; box-shadow: 0 2px 12px rgba(0,212,184,0.08), inset 0 1px 0 rgba(255,255,255,0.8) !important; transition: transform 0.15s ease, box-shadow 0.15s ease !important; } ha-card:active { transform: scale(0.97) !important; } mushroom-state-info { --card-primary-font-size: 14px !important; --card-secondary-font-size: 14px !important; }'
        : 'ha-card { background: linear-gradient(135deg, rgba(18,24,40,0.95) 0%, rgba(26,31,46,0.98) 50%, rgba(20,28,42,0.95) 100%) !important; backdrop-filter: blur(14px) !important; -webkit-backdrop-filter: blur(14px) !important; border: 1px solid rgba(0,212,184,0.18) !important; border-radius: 16px !important; box-shadow: 0 4px 16px rgba(0,0,0,0.3), inset 0 1px 0 rgba(0,212,184,0.06) !important; transition: transform 0.15s ease, box-shadow 0.15s ease !important; } ha-card:active { transform: scale(0.97) !important; } mushroom-state-info { --card-primary-font-size: 14px !important; --card-secondary-font-size: 14px !important; }';
      const statusCards = [];
      if (e.solar_power) statusCards.push({
        type: 'custom:mushroom-template-card',
        entity: e.solar_power, primary: 'Solar', icon: 'mdi:solar-power', icon_color: 'orange',
        secondary: _powerTpl(e.solar_power), card_mod: { style: _cardStyle }
      });
      if (e.load_power) statusCards.push({
        type: 'custom:mushroom-template-card',
        entity: e.load_power, primary: 'Home', icon: 'mdi:home-lightning-bolt', icon_color: 'deep-purple',
        secondary: _powerTpl(e.load_power), card_mod: { style: _cardStyle }
      });
      if (e.battery_soc) statusCards.push({
        type: 'custom:mushroom-template-card',
        entity: e.battery_soc, primary: 'Battery', icon: 'mdi:battery', icon_color: 'green',
        secondary: "{{ states('" + e.battery_soc + "') | round(0) }}%",
        card_mod: { style: _cardStyle }
      });
      if (e.grid_active_power || e.grid_power) statusCards.push({
        type: 'custom:mushroom-template-card',
        entity: e.grid_active_power || e.grid_power, primary: 'Grid', icon: 'mdi:transmission-tower', icon_color: 'red',
        secondary: _powerTpl(e.grid_active_power || e.grid_power), card_mod: { style: _cardStyle }
      });

      // Build stat cards
      // Helper: build unit-aware energy template that normalises MWh/Wh → kWh
      const _energyTpl = (eid) => {
        return "{% set u = (state_attr('" + eid + "', 'unit_of_measurement') or 'kWh') | string %}" +
               "{% set raw = states('" + eid + "') | float(0) %}" +
               "{% set kwh = raw * 1000 if u == 'MWh' else raw / 1000 if u == 'Wh' else raw %}" +
               "{{ kwh | round(1) }} kWh";
      };
      const statCards = [];
      const addStat = (entity, name, icon, color) => {
        if (!entity) return;
        statCards.push({
          type: 'custom:mushroom-template-card',
          entity: entity,
          primary: name, icon: icon, icon_color: color,
          secondary: _energyTpl(entity),
          card_mod: { style: _cardStyle }
        });
      };
      addStat(e.solar_energy_today, 'Solar', 'mdi:solar-power', 'orange');
      addStat(e.load_energy_today, 'Load', 'mdi:power-plug', 'purple');
      addStat(e.battery_charge_today, 'Charged', 'mdi:battery-arrow-up', 'green');
      addStat(e.battery_discharge_today, 'Discharged', 'mdi:battery-arrow-down', 'teal');

      // Grid import/export mushroom cards — dual tariff sums high+low via Jinja (unit-aware)
      if (f.dual_tariff && (e.grid_import_high_tariff || e.grid_import_low_tariff)) {
        const hiI = e.grid_import_high_tariff, loI = e.grid_import_low_tariff;
        const impEntity = hiI || loI;
        const impSecondary = (hiI && loI)
          ? "{% set u = (state_attr('" + hiI + "', 'unit_of_measurement') or 'kWh') | string %}" +
            "{% set hi = states('" + hiI + "') | float(0) %}" +
            "{% set lo = states('" + loI + "') | float(0) %}" +
            "{% set total = hi + lo %}" +
            "{% set kwh = total * 1000 if u == 'MWh' else total / 1000 if u == 'Wh' else total %}" +
            "{{ kwh | round(1) }} kWh"
          : _energyTpl(impEntity);
        statCards.push({
          type: 'custom:mushroom-template-card',
          entity: impEntity,
          primary: 'Imported', icon: 'mdi:transmission-tower-import', icon_color: 'red',
          secondary: impSecondary,
          card_mod: { style: _cardStyle }
        });
      } else {
        addStat(e.grid_import_today, 'Imported', 'mdi:transmission-tower-import', 'red');
      }
      if (f.dual_tariff && (e.grid_export_high_tariff || e.grid_export_low_tariff)) {
        const hiE = e.grid_export_high_tariff, loE = e.grid_export_low_tariff;
        const expEntity = hiE || loE;
        const expSecondary = (hiE && loE)
          ? "{% set u = (state_attr('" + hiE + "', 'unit_of_measurement') or 'kWh') | string %}" +
            "{% set hi = states('" + hiE + "') | float(0) %}" +
            "{% set lo = states('" + loE + "') | float(0) %}" +
            "{% set total = hi + lo %}" +
            "{% set kwh = total * 1000 if u == 'MWh' else total / 1000 if u == 'Wh' else total %}" +
            "{{ kwh | round(1) }} kWh"
          : _energyTpl(expEntity);
        statCards.push({
          type: 'custom:mushroom-template-card',
          entity: expEntity,
          primary: 'Exported', icon: 'mdi:transmission-tower-export', icon_color: 'blue',
          secondary: expSecondary,
          card_mod: { style: _cardStyle }
        });
      } else {
        addStat(e.grid_export_today, 'Exported', 'mdi:transmission-tower-export', 'blue');
      }

      // Build self-sufficiency card: (1 - grid_import/load) * 100
      // Falls back to min(solar/load, 100) when grid_import_today is not available
      const _gridImportEntity = e.grid_import_today || (f.dual_tariff ? (e.grid_import_high_tariff || e.grid_import_low_tariff) : '');
      const selfSuffCard = (e.load_energy_today && (_gridImportEntity || e.solar_energy_today)) ? {
        type: 'custom:mushroom-template-card',
        entity: e.load_energy_today,
        primary: 'Self-Sufficiency',
        secondary: _gridImportEntity
          ? "{% set lu = (state_attr('" + e.load_energy_today + "', 'unit_of_measurement') or 'kWh') | string %}" +
            "{% set lr = states('" + e.load_energy_today + "') | float(0) %}" +
            "{% set load = lr * 1000 if lu == 'MWh' else lr / 1000 if lu == 'Wh' else lr %}" +
            "{% set gu = (state_attr('" + _gridImportEntity + "', 'unit_of_measurement') or 'kWh') | string %}" +
            "{% set gr = states('" + _gridImportEntity + "') | float(0) %}" +
            "{% set grid = gr * 1000 if gu == 'MWh' else gr / 1000 if gu == 'Wh' else gr %}" +
            (f.dual_tariff && e.grid_import_high_tariff && e.grid_import_low_tariff && _gridImportEntity !== e.grid_import_today
              ? "{% set g2u = (state_attr('" + (e.grid_import_high_tariff === _gridImportEntity ? e.grid_import_low_tariff : e.grid_import_high_tariff) + "', 'unit_of_measurement') or 'kWh') | string %}" +
                "{% set g2r = states('" + (e.grid_import_high_tariff === _gridImportEntity ? e.grid_import_low_tariff : e.grid_import_high_tariff) + "') | float(0) %}" +
                "{% set grid = grid + (g2r * 1000 if g2u == 'MWh' else g2r / 1000 if g2u == 'Wh' else g2r) %}"
              : '') +
            "{{ [((1 - grid / load) * 100) | round(1), 0] | max if load > 0 else 0 }}%"
          : "{% set su = (state_attr('" + e.solar_energy_today + "', 'unit_of_measurement') or 'kWh') | string %}" +
            "{% set sr = states('" + e.solar_energy_today + "') | float(0) %}" +
            "{% set solar = sr * 1000 if su == 'MWh' else sr / 1000 if su == 'Wh' else sr %}" +
            "{% set lu = (state_attr('" + e.load_energy_today + "', 'unit_of_measurement') or 'kWh') | string %}" +
            "{% set lr = states('" + e.load_energy_today + "') | float(0) %}" +
            "{% set load = lr * 1000 if lu == 'MWh' else lr / 1000 if lu == 'Wh' else lr %}" +
            "{{ ([((solar / load) * 100) | round(1), 100.0] | min) if load > 0 else 0 }}%",
        icon: 'mdi:check-decagram', icon_color: 'green',
        card_mod: { style: _resolvedTheme === 'light'
          ? 'ha-card { background: linear-gradient(135deg, rgba(0,212,184,0.08), rgba(255,255,255,0.9)) !important; backdrop-filter: blur(14px) !important; -webkit-backdrop-filter: blur(14px) !important; border: 1px solid rgba(0,212,184,0.2) !important; border-radius: 16px !important; color: var(--primary-text-color, #1a1f2e) !important; box-shadow: 0 2px 12px rgba(0,212,184,0.1) !important; } mushroom-state-info { --card-primary-font-size: 14px !important; --card-secondary-font-size: 18px !important; --card-secondary-color: #00b89c !important; }'
          : 'ha-card { background: linear-gradient(135deg, rgba(0,212,184,0.12), rgba(45,52,81,0.5)) !important; backdrop-filter: blur(14px) !important; -webkit-backdrop-filter: blur(14px) !important; border: 1px solid rgba(0,212,184,0.2) !important; border-radius: 16px !important; box-shadow: 0 4px 16px rgba(0,212,184,0.1), inset 0 1px 0 rgba(0,212,184,0.1) !important; } mushroom-state-info { --card-primary-font-size: 14px !important; --card-secondary-font-size: 18px !important; --card-secondary-color: #00d4b8 !important; }' }
      } : null;

      // Build Solar Coverage card (solar production vs consumption ratio)
      const solarCoverageCard = (e.solar_energy_today && e.load_energy_today) ? {
        type: 'custom:mushroom-template-card',
        entity: e.solar_energy_today,
        primary: 'Solar Coverage',
        secondary: "{% set su = (state_attr('" + e.solar_energy_today + "', 'unit_of_measurement') or 'kWh') | string %}" +
          "{% set sr = states('" + e.solar_energy_today + "') | float(0) %}" +
          "{% set solar = sr * 1000 if su == 'MWh' else sr / 1000 if su == 'Wh' else sr %}" +
          "{% set lu = (state_attr('" + e.load_energy_today + "', 'unit_of_measurement') or 'kWh') | string %}" +
          "{% set lr = states('" + e.load_energy_today + "') | float(0) %}" +
          "{% set load = lr * 1000 if lu == 'MWh' else lr / 1000 if lu == 'Wh' else lr %}" +
          "{{ ((solar / load) * 100) | round(1) if load > 0 else 0 }}%",
        icon: 'mdi:solar-power', icon_color: 'amber',
        card_mod: { style: _resolvedTheme === 'light'
          ? 'ha-card { background: linear-gradient(135deg, rgba(240,168,48,0.08), rgba(255,255,255,0.9)) !important; backdrop-filter: blur(14px) !important; -webkit-backdrop-filter: blur(14px) !important; border: 1px solid rgba(240,168,48,0.2) !important; border-radius: 16px !important; color: var(--primary-text-color, #1a1f2e) !important; box-shadow: 0 2px 12px rgba(240,168,48,0.1) !important; } mushroom-state-info { --card-primary-font-size: 14px !important; --card-secondary-font-size: 18px !important; --card-secondary-color: #d49530 !important; }'
          : 'ha-card { background: linear-gradient(135deg, rgba(240,168,48,0.12), rgba(45,52,81,0.5)) !important; backdrop-filter: blur(14px) !important; -webkit-backdrop-filter: blur(14px) !important; border: 1px solid rgba(240,168,48,0.2) !important; border-radius: 16px !important; box-shadow: 0 4px 16px rgba(240,168,48,0.1), inset 0 1px 0 rgba(240,168,48,0.1) !important; } mushroom-state-info { --card-primary-font-size: 14px !important; --card-secondary-font-size: 18px !important; --card-secondary-color: #F0A830 !important; }' }
      } : null;

      // Build Solcast forecast card (conditional)
      const solcastCard = (f.solar_forecast && (e.solcast_today || e.forecast_solar_today)) ? {
        type: 'custom:mushroom-chips-card',
        alignment: 'center',
        chips: [
          ...(e.solcast_today ? [{ type: 'entity', entity: e.solcast_today, icon: 'mdi:weather-sunny', name: 'Today' }] : []),
          ...(e.solcast_tomorrow ? [{ type: 'entity', entity: e.solcast_tomorrow, icon: 'mdi:weather-sunny-alert', name: 'Tomorrow' }] : []),
          ...(e.solcast_remaining ? [{ type: 'entity', entity: e.solcast_remaining, icon: 'mdi:timelapse', name: 'Remaining' }] : []),
          ...(e.forecast_solar_today ? [{ type: 'entity', entity: e.forecast_solar_today, icon: 'mdi:solar-power-variant', name: 'FS Today' }] : [])
        ].map(chip => ({
          // Hide a chip while its forecast sensor is down instead of showing a bare "Unavailable"
          type: 'conditional',
          conditions: [{ entity: chip.entity, state_not: 'unavailable' }, { entity: chip.entity, state_not: 'unknown' }],
          chip,
        })),
        card_mod: { style: 'ha-card { --ha-card-background: transparent !important; --card-background-color: transparent !important; box-shadow: none !important; }' }
      } : null;

      // Now find the overview view and replace its cards
      const overviewView = config.views.find(v => v.path === 'overview');
      if (!overviewView) throw new Error('Overview view not found');

      // Set view theme based on resolved theme setting
      overviewView.theme = _resolvedTheme === 'light' ? 'sigenergy_light' : 'sigenergy_dark';

      // Get the layout card
      const mainLayout = overviewView.cards[0];
      if (!mainLayout || mainLayout.type !== 'custom:layout-card') throw new Error('Layout card not found');

      // Dynamic grid: column count adapts to which top-row sections are visible
      const _showHouse = cfg.display?.show_house_card !== false;
      const _showSankey = cfg.display?.show_sankey !== false;
      const _showBatStack = !!(cfg.display?.show_battery_stack);
      const _topRowCount = (_showHouse ? 1 : 0) + (_showSankey ? 1 : 0) + (_showBatStack ? 1 : 0);

      if (mainLayout.layout) {
        mainLayout.layout['grid-template-columns'] = 'minmax(0, 1fr)';
        mainLayout.layout['grid-gap'] = '16px';
        mainLayout.layout['align-items'] = 'start';
        if (mainLayout.layout.mediaquery) {
          // Two-column tablet queries from older templates: one column up to 1024px
          delete mainLayout.layout.mediaquery['(min-width: 769px)'];
          delete mainLayout.layout.mediaquery['(min-width: 801px) and (max-width: 1200px)'];
          if (_topRowCount >= 2) {
            mainLayout.layout.mediaquery['(min-width: 1025px)'] = {
              'grid-template-columns': 'minmax(420px, 1.15fr) minmax(360px, 0.85fr)',
              'grid-gap': '16px',
              'align-items': 'start'
            };
            mainLayout.layout.mediaquery['(min-width: 1201px)'] = {
              'grid-template-columns': 'minmax(460px, 1.15fr) minmax(400px, 0.85fr)',
              'grid-template-rows': 'auto',
              'grid-gap': '16px',
              'align-items': 'start'
            };
            mainLayout.layout.mediaquery['(min-width: 1800px)'] = {
              'grid-template-columns': 'minmax(560px, 1.15fr) minmax(480px, 0.85fr)',
              'grid-template-rows': 'auto',
              'max-width': '2200px',
              'margin': '0 auto',
              'grid-gap': '18px',
              'align-items': 'start'
            };
          } else {
            mainLayout.layout.mediaquery['(min-width: 1025px)'] = {
              'grid-template-columns': '1fr',
              'grid-gap': '16px',
              'align-items': 'start'
            };
            delete mainLayout.layout.mediaquery['(min-width: 1201px)'];
            delete mainLayout.layout.mediaquery['(min-width: 1800px)'];
          }
        }
      }

      // Build new cards array
      const newCards = [];

      // Card 0: House + optional EMS status
      // Build from fresh default for idempotent hide→re-enable, but preserve
      // cable path and SOC ring customizations from the existing Lovelace card
      // (these are saved by the Cable Path Editor directly to the card config,
      // not the config store).
      const _findHouseCard = (cards) => {
        if (!cards) return null;
        for (const c of cards) {
          if (c.type === 'custom:sigenergy-house-card') return c;
          if (c.cards) { const h = _findHouseCard(c.cards); if (h) return h; }
        }
        return null;
      };
      const _oldHouseCard = _findHouseCard(mainLayout.cards);
      const houseCardOrig = { type: 'custom:sigenergy-house-card' };
      // Carry forward Cable Path Editor customizations from Lovelace card or config store fallback
      const _oldPaths = _oldHouseCard?.paths || cfg.house_card_paths;
      const _oldRing = _oldHouseCard?.soc_ring_cx != null ? _oldHouseCard : cfg.house_card_ring;
      if (_oldPaths) houseCardOrig.paths = _oldPaths;
      if (_oldRing?.soc_ring_cx != null) {
        houseCardOrig.soc_ring_cx = _oldRing.soc_ring_cx;
        houseCardOrig.soc_ring_cy = _oldRing.soc_ring_cy;
        houseCardOrig.soc_ring_r = _oldRing.soc_ring_r;
        if (_oldRing.soc_ring_skew_x != null) houseCardOrig.soc_ring_skew_x = _oldRing.soc_ring_skew_x;
        if (_oldRing.soc_ring_skew_y != null) houseCardOrig.soc_ring_skew_y = _oldRing.soc_ring_skew_y;
      }
      // Back up path/ring data to config store so it survives when house card is hidden
      if (_oldHouseCard?.paths && !cfg.house_card_paths) {
        cfg.house_card_paths = _oldHouseCard.paths;
        if (_oldHouseCard.soc_ring_cx != null) {
          cfg.house_card_ring = {
            soc_ring_cx: _oldHouseCard.soc_ring_cx, soc_ring_cy: _oldHouseCard.soc_ring_cy,
            soc_ring_r: _oldHouseCard.soc_ring_r,
            soc_ring_skew_x: _oldHouseCard.soc_ring_skew_x, soc_ring_skew_y: _oldHouseCard.soc_ring_skew_y,
          };
        }
        store.save(cfg);
      }
      // Auto-fill battery_capacity if empty and a capacity entity exists (for runtime estimation)
      if (!e.battery_capacity && !e.battery_capacity_kwh && this._hass) {
        const capKeys = Object.keys(this._hass.states).filter(k => {
          const lower = k.toLowerCase();
          return lower.includes('battery') && (lower.includes('rated_capacity') || lower.includes('rated_energy') || lower.includes('capacity_kwh') || lower.includes('capacity_ah'));
        });
        if (capKeys.length > 0) {
          const autoCapKey = capKeys.find(k => k.includes('kwh')) || capKeys.find(k => k.includes('capacity') && !k.includes('_ah')) || capKeys[0];
          e.battery_capacity = autoCapKey;
          // Also save to config store so it persists
          const cfg2 = store.get();
          cfg2.entities.battery_capacity = autoCapKey;
          store.save(cfg2);
          console.log('Auto-detected battery capacity entity:', autoCapKey);
        }
      }
      houseCardOrig.entities = {
        solar_power: e.solar_power || '',
        load_power: e.load_power || '',
        battery_power: e.battery_power || '',
        battery_soc: e.battery_soc || '',
        grid_import: e.grid_power || '',
        grid_export: e.grid_power || '',
        grid_active: e.grid_power || '',
        grid_power: e.grid_power || '',
        sun: 'sun.sun',
        ev_charger_power: e.ev_charger_power || '',
        ev_charger_state: e.ev_charger_state || '',
        ev2_charger_power: e.ev2_charger_power || '',
        ev2_charger_state: e.ev2_charger_state || '',
        ev_plugged: e.ev_plugged || '',
        ev2_plugged: e.ev2_plugged || '',
        ev_soc: e.ev_soc || '',
        ev_range: e.ev_range || '',
        ev2_soc: e.ev2_soc || '',
        ev2_range: e.ev2_range || '',
        weather: e.weather || '',
        heat_pump_power: e.heat_pump_power || e.deferrable0_power || '',
        battery_capacity: e.battery_capacity || '',
        battery_max_soc: e.battery_max_soc || '',
        battery_min_soc: e.battery_min_soc || '',
        battery_reserved_soc: e.battery_reserved_soc || ''
      };
      // Sync manual battery capacity override — always set or clear explicitly
      if (e.battery_capacity_kwh) {
        houseCardOrig.battery_capacity_kwh = parseFloat(e.battery_capacity_kwh) || 0;
      } else {
        delete houseCardOrig.battery_capacity_kwh;
      }
      // Sync manual SoC target overrides — always set or clear explicitly
      if (e.battery_max_soc_pct != null && e.battery_max_soc_pct !== '') {
        houseCardOrig.battery_max_soc_pct = parseInt(e.battery_max_soc_pct);
      } else {
        delete houseCardOrig.battery_max_soc_pct;
      }
      if (e.battery_min_soc_pct != null && e.battery_min_soc_pct !== '') {
        houseCardOrig.battery_min_soc_pct = parseInt(e.battery_min_soc_pct);
      } else {
        delete houseCardOrig.battery_min_soc_pct;
      }
      if (e.battery_reserved_soc_pct != null && e.battery_reserved_soc_pct !== '') {
        houseCardOrig.battery_reserved_soc_pct = parseInt(e.battery_reserved_soc_pct);
      } else {
        delete houseCardOrig.battery_reserved_soc_pct;
      }
      // Sync ALL features from config store to house card
      if (!houseCardOrig.features) houseCardOrig.features = {};
      // Remove stale image_path from old configs — house card auto-detects the correct path
      delete houseCardOrig.image_path;
      houseCardOrig.features.ev_charger = f.ev_charger || false;
      houseCardOrig.features.ev_vehicle = f.ev_vehicle || false;
      houseCardOrig.features.ev_vehicle_auto = f.ev_vehicle_auto || false;
      houseCardOrig.features.ev_vehicle_power_threshold = f.ev_vehicle_power_threshold ?? 100;
      // Two-garage house scene — only active with a 2nd EV enabled AND the two-EV
      // asset pack installed (user opts in via the toggle). Inert otherwise.
      houseCardOrig.features.two_ev_garage = !!(f.two_ev_garage && (f.num_ev_chargers || 1) >= 2);
      houseCardOrig.features.ev_show_labels = f.ev_show_labels !== false;
      houseCardOrig.features.heat_pump = f.heat_pump || false;
      houseCardOrig.features.gateway = !!f.gateway;
      houseCardOrig.features.grid = f.grid_connection !== false;
      houseCardOrig.features.hide_cables = f.hide_cables || false;
      houseCardOrig.features.battery_runtime = f.battery_runtime !== false;
      houseCardOrig.features.interactive_house = f.interactive_house !== false;
      if (cfg.click_zones) houseCardOrig.click_zones = cfg.click_zones;
      if (cfg.label_positions) houseCardOrig.label_positions = cfg.label_positions;
      if (cfg.heat_pump_position) houseCardOrig.heat_pump_position = cfg.heat_pump_position;
      if (cfg.ev_charger_position) houseCardOrig.ev_charger_position = cfg.ev_charger_position;
      if (cfg.ev2_charger_position) houseCardOrig.ev2_charger_position = cfg.ev2_charger_position;
      for (const k of _GENERGY_WALL_POS_KEYS) if (cfg[k]) houseCardOrig[k] = cfg[k];
      // User-defined power lines (their geometry is in paths.custom_<id>, carried above)
      houseCardOrig.custom_lines = (Array.isArray(cfg.custom_lines) ? cfg.custom_lines : [])
        .filter(l => l && l.id)
        .map(l => ({ id: l.id, name: l.name || '', entity: l.entity || '', color: l.color || '' }));
      // Sigenergy convention: positive battery_power = charging
      houseCardOrig.battery_positive_charging = (f.battery_positive_charging !== false);
      // Battery label override (e.g. "SigenStor", "Huawei LUNA", "PowerWall")
      const battLabel = cfg.display?.battery_label;
      if (battLabel) {
        houseCardOrig.battery_label = battLabel;
      } else {
        delete houseCardOrig.battery_label;
      }
      const hpLabel = cfg.display?.heat_pump_label;
      if (hpLabel) {
        houseCardOrig.heat_pump_label = hpLabel;
      } else {
        delete houseCardOrig.heat_pump_label;
      }
      const evChargerLabel = cfg.display?.ev_charger_label;
      if (evChargerLabel) {
        houseCardOrig.ev_charger_label = evChargerLabel;
      } else {
        delete houseCardOrig.ev_charger_label;
      }
      const ev2ChargerLabel = cfg.display?.ev2_charger_label;
      if (ev2ChargerLabel) {
        houseCardOrig.ev2_charger_label = ev2ChargerLabel;
      } else {
        delete houseCardOrig.ev2_charger_label;
      }
      ['solar_label', 'home_label', 'grid_label'].forEach(k => {
        const v = cfg.display?.[k];
        if (v) houseCardOrig[k] = v; else delete houseCardOrig[k];
      });
      houseCardOrig.swap_battery_colors = !!cfg.display?.swap_battery_colors;
      const _hcCols = _genergyHouseColors(cfg);
      if (Object.keys(_hcCols).length) houseCardOrig.colors = _hcCols;
      houseCardOrig.battery_deadband_w = parseFloat(cfg.display?.battery_deadband_w) || 0;
      houseCardOrig.hp_image_style = cfg.display?.hp_image_style || 'outdoor';
      houseCardOrig.ev_range_unit = cfg.display?.ev_range_unit || '';
      if (!houseCardOrig.card_mod) houseCardOrig.card_mod = {};
      houseCardOrig.card_mod.style = 'ha-card { overflow: hidden !important; }\n.house-container { width: 100% !important; overflow: hidden !important; }\n.house-container img:not(.heat-pump-img) { width: 100% !important; height: auto !important; }\n.house-container svg { width: 100% !important; height: auto !important; }';
      const houseStack = [houseCardOrig];
      if (emsStatusCard) houseStack.push(emsStatusCard);

      // EV Chargers panel — one stat card per configured EV (Power · SoC · Range · State).
      // Shown when a 2nd AC charger is enabled (features.num_ev_chargers >= 2). EV 1 also
      // keeps its garage node on the house card; this panel surfaces precise per-EV stats
      // and is the only place EV 2 is shown. A card is only rendered for an EV that has at
      // least one entity CONFIGURED (no "Not configured" placeholders), and each card is
      // dynamically hidden (HA visibility conditions) when its charger is DISCONNECTED /
      // unavailable, so an absent/idle EV doesn't occupy the panel.
      if ((f.num_ev_chargers || 1) >= 2 && f.ev_show_panel !== false) {
        // Green when charging above the same threshold that shows the car on the house card
        // (was a hardcoded 50 W — kept in sync so the panel icon and the house scene agree).
        const _evThreshold = f.ev_vehicle_power_threshold ?? 100;
        const _evColorTpl = (powerId) => powerId
          ? "{% set u = (state_attr('" + powerId + "','unit_of_measurement') or 'W') | string %}" +
            "{% set r = states('" + powerId + "') | float(0) %}" +
            "{% set w = r*1000 if u in ['kW','KW'] else r*1000000 if u=='MW' else r %}" +
            "{{ 'green' if w > " + _evThreshold + " else 'blue-grey' }}"
          : 'blue-grey';
        const _evSecondaryTpl = (d) => {
          const parts = [];
          if (d.power) parts.push(_powerTpl(d.power));
          // is_number guard: an unavailable SoC (car away) must not break the whole line
          if (d.soc) parts.push("{{ (states('" + d.soc + "') | float | round(0) | int) ~ '%' if is_number(states('" + d.soc + "')) else '—' }}");
          if (d.range) {
            // Sensor's own unit, or converted to the Display "EV Range Unit" override
            const _ru = cfg.display?.ev_range_unit || '';
            parts.push("{% set v = states('" + d.range + "') | float(0) %}" +
              "{% set u = (state_attr('" + d.range + "','unit_of_measurement') or 'km') | string | lower %}" +
              "{% set src = 'mi' if u in ['mi','mile','miles'] else 'km' %}" +
              (_ru ? "{% set t = '" + _ru + "' %}" : "{% set t = src %}") +
              "{% set v = v * 0.621371 if src == 'km' and t == 'mi' else v * 1.609344 if src == 'mi' and t == 'km' else v %}" +
              "{{ v | round(0) | int }} {{ t }}");
          }
          // Status: derive from power so it never says "Charging" at ~0 W. Above the threshold
          // → "Charging"; otherwise "Connected" (the card only renders while connected). Falls
          // back to the raw charger-state entity only when no power entity is configured.
          if (d.power) {
            parts.push("{% set u = (state_attr('" + d.power + "','unit_of_measurement') or 'W') | string %}" +
              "{% set r = states('" + d.power + "') | float(0) %}" +
              "{% set w = r*1000 if u in ['kW','KW'] else r*1000000 if u=='MW' else r %}" +
              "{{ 'Charging' if w > " + _evThreshold + " else 'Connected' }}");
          } else if (d.state) {
            parts.push("{{ states('" + d.state + "') }}");
          }
          return parts.join('  ·  ');
        };
        const _evDefs = [
          { power: e.ev_charger_power, state: e.ev_charger_state, plugged: e.ev_plugged, soc: e.ev_soc, range: e.ev_range, label: (cfg.display?.ev_charger_label || 'EV 1') },
          { power: e.ev2_charger_power, state: e.ev2_charger_state, plugged: e.ev2_plugged, soc: e.ev2_soc, range: e.ev2_range, label: (cfg.display?.ev2_charger_label || 'EV 2') },
        ];
        // States that mean "no vehicle / not plugged in / entity dead" — the card hides
        // for these. Kept conservative (does NOT include idle/standby) so a plugged-in
        // EV that isn't actively charging still shows.
        const _evOffStates = ['unavailable', 'unknown', 'disconnected', 'not_connected', 'not connected', 'no_vehicle', 'no vehicle', 'unplugged', 'off', 'none', ''];
        const _evCards = _evDefs
          .map(d => ({ d, anchor: d.power || d.soc || d.state || d.range }))
          .filter(x => x.anchor)   // configured EVs only
          .map(({ d, anchor }) => {
            const card = {
              type: 'custom:mushroom-template-card',
              primary: d.label,
              secondary: _evSecondaryTpl(d),
              icon: 'mdi:ev-station',
              icon_color: _evColorTpl(d.power),
              tap_action: { action: 'more-info' },
              entity: anchor,
              card_mod: { style: _cardStyle },
            };
            // "connected" gate: prefer the charger state entity; else fall back to the
            // anchor simply being available. HA removes a card from the stack when its
            // visibility conditions fail (2024.1+); older HA ignores the key (card shows).
            // A dedicated plug sensor (if configured) is the most reliable connected signal.
            const _gate = d.plugged || d.state;
            card.visibility = _gate
              ? [{ condition: 'state', entity: _gate, state_not: _evOffStates }]
              : [{ condition: 'state', entity: anchor, state_not: ['unavailable', 'unknown'] }];
            return card;
          });
        if (_evCards.length) houseStack.push({ type: 'horizontal-stack', cards: _evCards });
      }

      // Build Forecast Modal — compact trigger bar that opens fullscreen overlay on tap
      let forecastModalCard = null;
      if (f.forecast_table && emsP !== 'none') {
        const _ft = _resolvedTheme;
        const _ftBg = _ft === 'light' ? '#f8f9fa' : 'rgba(30,35,54,0.94)';
        const _ftBorder = _ft === 'light' ? '#e0e0e0' : '#2d3451';

        let innerCard = null;
        let modalTitle = '';
        let modalIconColor = 'teal';
        if (emsP === 'haeo') {
          modalTitle = '📊 HAEO Forecasts';
          const haeoConfig = { type: 'custom:haeo-events-card' };
          // HAEO Events Card v3+ resolves entities via `entity_haeo_<key>` (was `entity_<key>`
          // pre-v3 — see the card's _eid()/_HAEO_DEFAULTS). Keep the un-prefixed keys too so an
          // older bundled card still works; the new card ignores the extras.
          if (e.haeo_battery_charge || e.haeo_battery_discharge) { const v = e.haeo_battery_charge || e.haeo_battery_discharge; haeoConfig.entity_haeo_battery = v; haeoConfig.entity_battery = v; }
          if (e.haeo_grid_power) { haeoConfig.entity_haeo_grid = e.haeo_grid_power; haeoConfig.entity_grid = e.haeo_grid_power; }
          if (e.haeo_load_power) { haeoConfig.entity_haeo_load = e.haeo_load_power; haeoConfig.entity_load = e.haeo_load_power; }
          if (e.haeo_solar_power) { haeoConfig.entity_haeo_solar = e.haeo_solar_power; haeoConfig.entity_solar = e.haeo_solar_power; }
          if (e.haeo_battery_soc) { haeoConfig.entity_haeo_soc = e.haeo_battery_soc; haeoConfig.entity_soc = e.haeo_battery_soc; }
          if (e.haeo_import_price) { haeoConfig.entity_haeo_buy_price = e.haeo_import_price; haeoConfig.entity_buy_price = e.haeo_import_price; }
          if (e.haeo_export_price) { haeoConfig.entity_haeo_sell_price = e.haeo_export_price; haeoConfig.entity_sell_price = e.haeo_export_price; }
          // PAST tab — the card reads these from the recorder (history/history_during_period),
          // so the user's live inverter sensors (Genergy entity settings) work directly. Only
          // set when configured; unset keys fall back to the card's Sigenergy Modbus defaults.
          // Sign conventions the card expects: battery +ve=charge, grid +ve=import — matches
          // Sigenergy/`battery_positive_charging:true`; for inverters that report the opposite
          // (Deye/Goodwe, battery_positive_charging:false) the card negates the Past battery.
          if (e.battery_power) haeoConfig.entity_past_battery_power = e.battery_power;
          if (f.battery_positive_charging === false) haeoConfig.past_battery_invert = true;
          if (e.load_power) haeoConfig.entity_past_load_power = e.load_power;
          if (e.solar_power) haeoConfig.entity_past_solar_power = e.solar_power;
          if (e.grid_power || e.grid_active_power) haeoConfig.entity_past_grid_power = e.grid_power || e.grid_active_power;
          // Battery energy: card wants DAILY-reset sensors — the dashboard's *_today match.
          if (e.battery_charge_today) haeoConfig.entity_past_battery_charge_energy = e.battery_charge_today;
          if (e.battery_discharge_today) haeoConfig.entity_past_battery_discharge_energy = e.battery_discharge_today;
          // NOT mapped (intentional): load/solar/grid PAST energy — the card expects LIFETIME
          // (total_increasing) totals but the dashboard only exposes daily; leave to the card's
          // defaults (correct for Sigenergy) rather than feed a daily sensor into a lifetime slot.
          // Also not mapped: EV rows (card slot is a forecast; dashboard only has live EV) and
          // grid/battery limits (no dashboard setting) — follow-ups if HAEO users need them.
          haeoConfig.currency_symbol = cfg.pricing?.currency || '$';
          innerCard = haeoConfig;
        } else if (emsP === 'emhass') {
          modalTitle = '📊 EMHASS Forecasts';
          const emhassConfig = { type: 'custom:emhass-events-card' };
          if (e.mpc_battery) emhassConfig.p_batt_forecast = e.mpc_battery;
          if (e.mpc_grid) emhassConfig.p_grid_forecast = e.mpc_grid;
          if (e.mpc_pv) emhassConfig.p_pv_forecast = e.mpc_pv;
          if (e.mpc_load) emhassConfig.p_load_forecast = e.mpc_load;
          if (e.mpc_soc) emhassConfig.soc_forecast = e.mpc_soc;
          { const b = _genergyBvFirst(e, ['buy_price', 'current_import_price'], this._hass)?.eid, s2 = _genergyBvFirst(e, ['sell_price', 'current_export_price'], this._hass)?.eid;
            if (b) emhassConfig.buy_price = b;
            if (s2) emhassConfig.sell_price = s2; }
          if (e.mpc_cost_fun) emhassConfig.net_cost = e.mpc_cost_fun;
          if (e.mpc_optim_status) emhassConfig.optim_status = e.mpc_optim_status;
          // PAST EVENTS (BESS) tab — the card reads these from the recorder
          // (history/history_during_period), so the user's live inverter sensors work directly.
          // Source them from the Genergy Core-Power settings so the Past tab is universal instead
          // of falling back to the card's Sigenergy-only defaults (sensor.sigen_plant_*), which
          // are absent on Deye/SolaX/Goodwe/etc. → an empty "No BESS sensor data" Past tab.
          // Only set when configured (blank → card default, so Sigenergy users are unaffected).
          // Sign note: the card expects battery +ve=charge / grid +ve=import; for inverters that
          // report the opposite (Deye/Goodwe, battery_positive_charging:false) the card negates
          // the Past battery via bess_batt_invert.
          if (e.battery_power) emhassConfig.bess_batt_power = e.battery_power;
          if (f.battery_positive_charging === false) emhassConfig.bess_batt_invert = true;
          if (e.load_power) emhassConfig.bess_load_power = e.load_power;
          if (e.solar_power) emhassConfig.bess_pv_power = e.solar_power;
          if (e.grid_power || e.grid_active_power) emhassConfig.bess_grid_power = e.grid_power || e.grid_active_power;
          if (e.battery_soc) emhassConfig.bess_soc = e.battery_soc;
          // PAST prices (Past Events tab) — these are separate from the Future/forecast prices
          // (buy_price/sell_price above). The card defaults them to Amber-Electric sensors
          // (sensor.amber_express_home_*), so non-Amber users get €0.0000 in the Past tab. Source
          // them from the live import/export price sensors — the card reads their recorder history,
          // which IS the actual past price. Guarded so blank → card default.
          { const pb = _genergyLivePrice(this._hass, e, 'import'), ps = _genergyLivePrice(this._hass, e, 'export');
            if (pb) emhassConfig.past_buy_price = pb;
            if (ps) emhassConfig.past_sell_price = ps; }
          emhassConfig.currency_symbol = cfg.pricing?.currency || '$';
          innerCard = emhassConfig;
        } else if (emsP === 'energy_manager') {
          modalTitle = '📊 Energy Manager';
          modalIconColor = '#ff9800';
          innerCard = { type: 'custom:em-events-card', currency_symbol: cfg.pricing?.currency || '$' };
        }
        if (innerCard) {
          forecastModalCard = {
            type: 'custom:sigenergy-forecast-modal',
            title: modalTitle,
            icon: 'mdi:table-clock',
            icon_color: modalIconColor,
            bg: _ftBg,
            border: _ftBorder,
            card: innerCard
          };
        }
      }
      if (forecastModalCard) houseStack.push(forecastModalCard);

      if (solcastCard) houseStack.push(solcastCard);
      // Top-row cards get no grid-column: auto-placement puts them side by side when there are
      // columns and stacks them when there is one. A fixed column 2 would create a second
      // column on phones.
      if (_showHouse) {
        newCards.push({ type: 'vertical-stack', cards: houseStack });
      }

      // Card 1: Sankey (rebuild from store entities)
      // Date navigation — HA's built-in energy-date-selection card for historical date picking
      const sankeyDateNav = {
        type: 'energy-date-selection',
        card_mod: { style: 'ha-card { --ha-card-background: transparent !important; --card-background-color: transparent !important; border: none !important; margin-top: 0 !important; margin-bottom: -8px !important; }' }
      };
      // Date picker right-aligned (no title — date nav IS the header per Sigenergy app)
      const sankeyHeader = {
        type: 'custom:layout-card',
        layout_type: 'custom:grid-layout',
        layout: { 'grid-template-columns': '1fr auto', 'grid-gap': '0' },
        cards: [sankeyDateNav]
      };
      const _vsCards = mainLayout.cards[1]?.cards || [];
      const sankeyOld = _vsCards.find(c => c.type === 'custom:sankey-chart') || {};
      // Resolve EV/HP entity IDs — use utility meter if cumulative, otherwise direct entity
      const evSankeyEntity = (f.ev_energy_is_cumulative && e.ev_energy_daily_meter) ? e.ev_energy_daily_meter : e.ev_energy_today;
      const ev2SankeyEntity = (f.ev2_energy_is_cumulative && e.ev2_energy_daily_meter) ? e.ev2_energy_daily_meter : e.ev2_energy_today;
      const hpSankeyEntity = (f.hp_energy_is_cumulative && e.hp_energy_daily_meter) ? e.hp_energy_daily_meter : e.heat_pump_energy_today;

      // Build Sankey destinations list (Load is always present, EV/HP are optional)
      // IMPORTANT: EV/HP go AFTER Battery and Grid Export so that if ha-sankey-chart
      // hides them (below min_state), the click target mismatch doesn't affect
      // the main destination items (Home, Battery, Grid).
      const sankeyDest = [];
      if (e.load_energy_today) sankeyDest.push({ entity_id: e.load_energy_today, name: 'Home', color: '#9B7AB8' });
      if (e.battery_charge_today) sankeyDest.push({ entity_id: e.battery_charge_today, name: 'Battery', color: '#4ECDC4' });

      // Grid export destination — prefer the non-tariff total entity for accurate Sankey sizing.
      // Only fall back to tariff add_entities summation when grid_export_today is missing.
      let _gridExportId, _gridExportAdd;
      if (e.grid_export_today) {
        _gridExportId = e.grid_export_today;
        _gridExportAdd = undefined;
      } else if (f.dual_tariff && (e.grid_export_high_tariff || e.grid_export_low_tariff)) {
        _gridExportId = e.grid_export_high_tariff || e.grid_export_low_tariff;
        _gridExportAdd = (e.grid_export_high_tariff && e.grid_export_low_tariff)
          ? [e.grid_export_high_tariff === _gridExportId ? e.grid_export_low_tariff : e.grid_export_high_tariff]
          : undefined;
      }
      if (_gridExportId) {
        const exportNode = { entity_id: _gridExportId, name: 'Grid', color: '#7B8FD4' };
        if (_gridExportAdd) exportNode.add_entities = _gridExportAdd;
        sankeyDest.push(exportNode);
      }

      // EV/HP added last — if ha-sankey-chart hides them (below min_state),
      // the click target mismatch only affects the bottom items, not main destinations.
      const _ev1Label = (f.show_ev2_in_sankey && ev2SankeyEntity) ? (cfg.display?.ev_charger_label || 'EV 1') : 'EV';
      if (f.show_ev_in_sankey && evSankeyEntity) sankeyDest.push({ entity_id: evSankeyEntity, name: _ev1Label, color: '#E8705A' });
      if (f.show_ev2_in_sankey && ev2SankeyEntity) sankeyDest.push({ entity_id: ev2SankeyEntity, name: cfg.display?.ev2_charger_label || 'EV 2', color: '#D4605A' });
      if (f.show_hp_in_sankey && hpSankeyEntity) sankeyDest.push({ entity_id: hpSankeyEntity, name: 'HP', color: '#E8A799' });

      // Build source children arrays — sources can flow to all destinations
      // ha-sankey-chart uses greedy allocation: first child claims energy first.
      // For small consumers (HP/EV), use connection_entity_id to force proportional
      // multi-source flows (like the Sigenergy app shows). Each source→HP/EV connection
      // gets a fake entity whose state is calculated proportionally by the runtime IIFE.
      const _gridExportChild = _gridExportId || e.grid_export_today;
      // Small consumers as simple entity_ids (for destination section)
      const _smallConsumerIds = [];
      if (f.show_ev_in_sankey && evSankeyEntity) _smallConsumerIds.push(evSankeyEntity);
      if (f.show_ev2_in_sankey && ev2SankeyEntity) _smallConsumerIds.push(ev2SankeyEntity);
      if (f.show_hp_in_sankey && hpSankeyEntity) _smallConsumerIds.push(hpSankeyEntity);

      // Small consumers with connection_entity_id for proportional source allocation
      // _conn_<src>_<dest> entities are injected by the runtime IIFE at render time
      const _smallConsForSolar = [];
      const _smallConsForBat = [];
      const _smallConsForGrid = [];
      if (f.show_hp_in_sankey && hpSankeyEntity) {
        _smallConsForSolar.push({ entity_id: hpSankeyEntity, connection_entity_id: '_conn_solar_to_hp' });
        _smallConsForBat.push({ entity_id: hpSankeyEntity, connection_entity_id: '_conn_bat_to_hp' });
        _smallConsForGrid.push({ entity_id: hpSankeyEntity, connection_entity_id: '_conn_grid_to_hp' });
      }
      if (f.show_ev_in_sankey && evSankeyEntity) {
        _smallConsForSolar.push({ entity_id: evSankeyEntity, connection_entity_id: '_conn_solar_to_ev' });
        _smallConsForBat.push({ entity_id: evSankeyEntity, connection_entity_id: '_conn_bat_to_ev' });
        _smallConsForGrid.push({ entity_id: evSankeyEntity, connection_entity_id: '_conn_grid_to_ev' });
      }
      if (f.show_ev2_in_sankey && ev2SankeyEntity) {
        _smallConsForSolar.push({ entity_id: ev2SankeyEntity, connection_entity_id: '_conn_solar_to_ev2' });
        _smallConsForBat.push({ entity_id: ev2SankeyEntity, connection_entity_id: '_conn_bat_to_ev2' });
        _smallConsForGrid.push({ entity_id: ev2SankeyEntity, connection_entity_id: '_conn_grid_to_ev2' });
      }

      // remaining_parent_state virtual child — only used when losses toggle is ON.
      // When ON, absorbs unaccounted state so flow paths fill the entire source box.
      // When OFF, completely omitted — no losses entity, no flow, no solid bar inflating.
      const _remLosses = f.show_losses_in_sankey ? '_sankey_losses' : null;

      // Children order matters: ha-sankey-chart uses greedy sequential allocation
      // (first child claims energy first). Order by descending energy share from each
      // source so the visual flows better approximate proportional allocation.
      // Small consumers use connection_entity_id for accurate multi-source distribution.
      // _remLosses (when present) always last — absorbs whatever is left over.
      const battDischargeChildren = [e.load_energy_today, _gridExportChild, ..._smallConsForBat, _remLosses].filter(Boolean);
      const solarChildren = [e.battery_charge_today, e.load_energy_today, _gridExportChild, ..._smallConsForSolar, _remLosses].filter(Boolean);
      const gridImportChildren = [e.load_energy_today, e.battery_charge_today, ..._smallConsForGrid, _remLosses].filter(Boolean);

      // Grid import source — prefer the non-tariff total entity for accurate Sankey sizing.
      // Only fall back to tariff add_entities summation when grid_import_today is missing.
      let _gridImportId, _gridImportAdd;
      if (e.grid_import_today) {
        _gridImportId = e.grid_import_today;
        _gridImportAdd = undefined;
      } else if (f.dual_tariff && (e.grid_import_high_tariff || e.grid_import_low_tariff)) {
        _gridImportId = e.grid_import_high_tariff || e.grid_import_low_tariff;
        _gridImportAdd = (e.grid_import_high_tariff && e.grid_import_low_tariff)
          ? [e.grid_import_high_tariff === _gridImportId ? e.grid_import_low_tariff : e.grid_import_high_tariff]
          : undefined;
      }
      const gridImportNode = { entity_id: _gridImportId, name: 'Grid', color: '#6B8FD4', children: gridImportChildren };
      if (_gridImportAdd) gridImportNode.add_entities = _gridImportAdd;

      // Resolve Sankey color theme
      const _sTheme = SANKEY_THEMES[cfg.display?.sankey_color_theme] || SANKEY_THEMES.modern;

      // Build node metadata for the custom energy flow card AND the interactive info panel
      const _sankeyNodes = [];
      const _tpSeparate = !!(f.third_party_pv_separate && e.third_party_pv_energy_today && e.solar_energy_today);
      // Source nodes
      if (e.solar_energy_today) {
        const _solarNode = {
          id: 'solar', name: 'Solar', color: _sTheme.solar, entity_id: e.solar_energy_today, type: 'source',
          children: solarChildren.map(x => typeof x === 'string' ? x : x?.entity_id).filter(Boolean), parents: []
        };
        if (e.third_party_pv_energy_today && !_tpSeparate) _solarNode.add_entities = [e.third_party_pv_energy_today];
        _sankeyNodes.push(_solarNode);
      }
      // 3rd-party PV (e.g. Sigenergy "3rd inv") as its own source, like the mySigen app
      if (_tpSeparate) _sankeyNodes.push({
        id: 'solar3p', name: '3rd Inv', color: _sTheme.solar3p, entity_id: e.third_party_pv_energy_today, type: 'source',
        children: solarChildren.map(x => typeof x === 'string' ? x : x?.entity_id).filter(Boolean), parents: []
      });
      if (e.battery_discharge_today) _sankeyNodes.push({
        id: 'bat_d', name: 'Battery', color: _sTheme.battery, entity_id: e.battery_discharge_today, type: 'source',
        children: battDischargeChildren.map(x => typeof x === 'string' ? x : x?.entity_id).filter(Boolean), parents: []
      });
      if (_gridImportId) {
        const _giNode = {
          id: 'grid_i', name: 'Grid', color: _sTheme.grid_import, entity_id: _gridImportId, type: 'source',
          children: gridImportChildren.map(x => typeof x === 'string' ? x : x?.entity_id).filter(Boolean), parents: []
        };
        if (_gridImportAdd) _giNode.add_entities = _gridImportAdd;
        _sankeyNodes.push(_giNode);
      }
      // Destination nodes
      if (e.load_energy_today) _sankeyNodes.push({
        id: 'load', name: 'Home', color: _sTheme.home, entity_id: e.load_energy_today, type: 'dest',
        children: [], parents: [e.solar_energy_today, e.battery_discharge_today, _gridImportId].filter(Boolean)
      });
      if (e.battery_charge_today) _sankeyNodes.push({
        id: 'bat_c', name: 'Battery', color: _sTheme.battery, entity_id: e.battery_charge_today, type: 'dest',
        children: [], parents: [e.solar_energy_today, _gridImportId].filter(Boolean)
      });
      if (_gridExportId) {
        const _geNode = {
          id: 'grid_e', name: 'Grid', color: _sTheme.grid_export, entity_id: _gridExportId, type: 'dest',
          children: [], parents: [e.solar_energy_today, e.battery_discharge_today].filter(Boolean)
        };
        if (_gridExportAdd) _geNode.add_entities = _gridExportAdd;
        _sankeyNodes.push(_geNode);
      }
      const _ev1Name = (f.show_ev2_in_sankey && ev2SankeyEntity) ? (cfg.display?.ev_charger_label || 'EV 1') : 'EV';
      if (f.show_ev_in_sankey && evSankeyEntity) _sankeyNodes.push({
        id: 'ev', name: _ev1Name, color: _sTheme.ev, entity_id: evSankeyEntity, type: 'dest',
        children: [], parents: [e.solar_energy_today, e.battery_discharge_today, _gridImportId].filter(Boolean)
      });
      if (f.show_ev2_in_sankey && ev2SankeyEntity) _sankeyNodes.push({
        id: 'ev2', name: cfg.display?.ev2_charger_label || 'EV 2', color: _sTheme.ev2, entity_id: ev2SankeyEntity, type: 'dest',
        children: [], parents: [e.solar_energy_today, e.battery_discharge_today, _gridImportId].filter(Boolean)
      });
      if (f.show_hp_in_sankey && hpSankeyEntity) _sankeyNodes.push({
        id: 'hp', name: 'HP', color: _sTheme.hp, entity_id: hpSankeyEntity, type: 'dest',
        children: [], parents: [e.solar_energy_today, e.battery_discharge_today, _gridImportId].filter(Boolean)
      });
      const _lossParents = [e.solar_energy_today, _tpSeparate ? e.third_party_pv_energy_today : null, e.battery_discharge_today, _gridImportId].filter(Boolean);
      if (f.show_losses_in_sankey) _sankeyNodes.push({
        id: 'losses', name: 'Losses', color: _sTheme.losses, entity_id: '_sankey_losses', type: 'dest',
        children: [], parents: _lossParents
      });

      // Custom energy flow card — replaces ha-sankey-chart
      const sankeyChart = {
        type: 'custom:sigenergy-energy-flow-card',
        nodes: _sankeyNodes,
        height: 520,
        show_losses: f.show_losses_in_sankey || false,
        min_flow: 0.1,
        conservation_entities: {
          solar: e.solar_energy_today || null,
          battery_charge: e.battery_charge_today || null,
          battery_discharge: e.battery_discharge_today || null,
          grid_import: e.grid_import_today || null,
          grid_export: e.grid_export_today || null,
        }
      };

      // Build node metadata for the interactive info panel
      const _panelNodes = [];
      // Source nodes
      if (e.solar_energy_today) _panelNodes.push({
        id: 'solar', name: 'Solar', color: _sTheme.solar, entity_id: e.solar_energy_today, type: 'source',
        children: solarChildren.map(eid => eid), parents: [],
        ...(e.third_party_pv_energy_today && !_tpSeparate ? { add_entities: [e.third_party_pv_energy_today] } : {})
      });
      if (_tpSeparate) _panelNodes.push({
        id: 'solar3p', name: '3rd-Party PV', color: _sTheme.solar3p, entity_id: e.third_party_pv_energy_today, type: 'source',
        children: solarChildren.map(eid => eid), parents: []
      });
      if (e.battery_discharge_today) _panelNodes.push({
        id: 'bat_d', name: 'Battery Discharged', color: _sTheme.battery, entity_id: e.battery_discharge_today, type: 'source',
        children: battDischargeChildren.map(eid => eid), parents: []
      });
      if (_gridImportId) {
        const _giPanelNode = {
          id: 'grid_i', name: 'Grid Imported', color: _sTheme.grid_import, entity_id: _gridImportId, type: 'source',
          children: gridImportChildren.map(eid => eid), parents: []
        };
        if (_gridImportAdd) _giPanelNode.add_entities = _gridImportAdd;
        _panelNodes.push(_giPanelNode);
      }
      // Destination nodes
      if (e.load_energy_today) _panelNodes.push({
        id: 'load', name: 'Home Consumed', color: _sTheme.home, entity_id: e.load_energy_today, type: 'dest',
        children: [], parents: [e.solar_energy_today, e.battery_discharge_today, _gridImportId].filter(Boolean)
      });
      if (e.battery_charge_today) _panelNodes.push({
        id: 'bat_c', name: 'Battery Charged', color: _sTheme.battery, entity_id: e.battery_charge_today, type: 'dest',
        children: [], parents: [e.solar_energy_today, _gridImportId].filter(Boolean)
      });
      if (_gridExportId) {
        const _gePanelNode = {
          id: 'grid_e', name: 'Grid Exported', color: _sTheme.grid_export, entity_id: _gridExportId, type: 'dest',
          children: [], parents: [e.solar_energy_today, e.battery_discharge_today].filter(Boolean)
        };
        if (_gridExportAdd) _gePanelNode.add_entities = _gridExportAdd;
        _panelNodes.push(_gePanelNode);
      }
      const _ev1PanelName = (f.show_ev2_in_sankey && ev2SankeyEntity) ? (cfg.display?.ev_charger_label || 'EV 1 Charger') : 'EV Charger';
      if (f.show_ev_in_sankey && evSankeyEntity) _panelNodes.push({
        id: 'ev', name: _ev1PanelName, color: _sTheme.ev, entity_id: evSankeyEntity, type: 'dest',
        children: [], parents: [e.solar_energy_today, e.battery_discharge_today, _gridImportId].filter(Boolean)
      });
      if (f.show_ev2_in_sankey && ev2SankeyEntity) _panelNodes.push({
        id: 'ev2', name: (cfg.display?.ev2_charger_label || 'EV 2') + ' Charger', color: _sTheme.ev2, entity_id: ev2SankeyEntity, type: 'dest',
        children: [], parents: [e.solar_energy_today, e.battery_discharge_today, _gridImportId].filter(Boolean)
      });
      if (f.show_hp_in_sankey && hpSankeyEntity) _panelNodes.push({
        id: 'hp', name: 'Heat Pump', color: _sTheme.hp, entity_id: hpSankeyEntity, type: 'dest',
        children: [], parents: [e.solar_energy_today, e.battery_discharge_today, _gridImportId].filter(Boolean)
      });
      if (f.show_losses_in_sankey) _panelNodes.push({
        id: 'losses', name: 'Losses (unaccounted)', color: _sTheme.losses, entity_id: '_sankey_losses', type: 'dest',
        children: [], parents: _lossParents
      });

      // The house load usually already contains the EV chargers and heat pump (it is the
      // inverter's balance of everything behind the meter). Shown as separate nodes they
      // would be counted twice, so Home becomes the remainder, like HA's Energy dashboard.
      // Each device has its own switch: one may sit on a circuit the load sensor does not see.
      const _devIds = [..._sankeyNodes].filter(n => ['ev', 'ev2', 'hp'].includes(n.id) && _genergyDeviceInLoad(f, n.id))
        .map(n => n.entity_id).filter(id => id && id !== e.load_energy_today);
      if (_devIds.length) [..._sankeyNodes, ..._panelNodes].forEach(n => { if (n.id === 'load') n.subtract_entities = _devIds; });

      // A separate 3rd-party PV source feeds every destination solar can feed
      if (_tpSeparate) [..._sankeyNodes, ..._panelNodes].forEach(n => {
        if (n.type === 'dest' && (n.parents || []).includes(e.solar_energy_today)) n.parents = [...n.parents, e.third_party_pv_energy_today];
      });

      // Sankey info panel card
      const sankeyInfoPanel = {
        type: 'custom:sigenergy-sankey-panel',
        nodes: _panelNodes,
        conservation_entities: sankeyChart.conservation_entities,
        min_flow: sankeyChart.min_flow,
      };

      if (_showSankey) {
        newCards.push({ type: 'vertical-stack', cards: [sankeyHeader, sankeyChart, sankeyInfoPanel] });
      }

      // Optional battery-stack column (Settings → Display toggle). Pushed as a DIRECT
      // #root child (3rd card) — NOT a nested grid — so it inherits the same responsive
      // constraints as house/sankey (min-width:0 + overflow:hidden) and never overflows
      // on mobile/Safari. Column placement (3-across ≥1500px, stacked below) is driven
      // by the config-aware injected RESPONSIVE_CSS (battery variant). A transparent
      // spacer aligns its top with the sankey chart on desktop and collapses <1500px.
      if (_showBatStack) {
        const _batterySpacer = {
          type: 'markdown',
          content: '&nbsp;',
          card_mod: { style: 'ha-card { background: transparent !important; border: none !important; box-shadow: none !important; height: 92px !important; min-height: 92px !important; margin: 0 !important; padding: 0 !important; } ha-markdown { padding: 0 !important; } @media (max-width: 1499px) { ha-card { display: none !important; height: 0 !important; min-height: 0 !important; } }' }
        };
        newCards.push({
          type: 'vertical-stack',
          cards: [ _batterySpacer, { type: 'custom:sigenergy-device-card', battery_packs: (f.battery_packs || 2) } ]
        });
      }

      // Section divider helper — creates a styled label between major card groups
      const _sectionDivider = (label, icon) => ({
        type: 'markdown',
        content: `${icon || ''} ${label}`,
        card_mod: { style: _resolvedTheme === 'light'
          ? 'ha-card { background: transparent !important; border: none !important; box-shadow: none !important; padding: 6px 4px 4px 4px !important; margin-top: 0px !important; font-size: 11px !important; font-weight: 700 !important; letter-spacing: 2.5px !important; text-transform: uppercase !important; color: rgba(0,130,115,0.6) !important; border-bottom: 2px solid rgba(0,180,155,0.25) !important; } ha-markdown { padding: 0 !important; }'
          : 'ha-card { background: transparent !important; border: none !important; box-shadow: none !important; padding: 6px 4px 4px 4px !important; margin-top: 0px !important; font-size: 11px !important; font-weight: 700 !important; letter-spacing: 2.5px !important; text-transform: uppercase !important; color: rgba(0,212,184,0.7) !important; border-bottom: 2px solid rgba(0,212,184,0.3) !important; } ha-markdown { padding: 0 !important; }' }
      });

      // Battery Value card (optional): sits beside Self-Sufficiency / Solar Coverage. Wide
      // screens: one row of up to 3; phones: the two ratio cards side by side and Battery
      // Value full width below, so three cards never squeeze into one phone row.
      const _batteryValueCard = cfg.display?.show_battery_value ? { type: 'custom:sigenergy-battery-value-card' } : null;
      const _statRowWithBatteryValue = (others) => {
        if (!others.length) return _batteryValueCard;
        const names = others.map((_, i) => 'r' + i);
        const cards = others.map((c, i) => ({ ...c, view_layout: { 'grid-area': names[i] } }));
        cards.push({ ..._batteryValueCard, view_layout: { 'grid-area': 'bv' } });
        const wide = [...names, 'bv'];
        return {
          type: 'custom:layout-card',
          layout_type: 'custom:grid-layout',
          layout: {
            'grid-template-columns': `repeat(${wide.length}, minmax(0, 1fr))`,
            'grid-template-areas': `"${wide.join(' ')}"`,
            'grid-gap': '8px',
            'padding': '0',
            mediaquery: {
              '(max-width: 600px)': {
                'grid-template-columns': `repeat(${names.length}, minmax(0, 1fr))`,
                'grid-template-areas': `"${names.join(' ')}" "${names.map(() => 'bv').join(' ')}"`,
              },
            },
          },
          cards,
        };
      };

      // Card 2: Apex chart + self-sufficiency (full width)
      if (cfg.display?.show_chart !== false) {
        newCards.push({ ..._sectionDivider('FORECAST', '📈'), view_layout: { 'grid-column': '1 / -1' } });
        const chartStack = [];
        if (f.expandable_forecast) chartStack.push({ type: 'custom:sigenergy-forecast-modal-button' });
        if (cfg.display?.chart_layout === 'lanes' && _chartMode === 'detailed') {
          chartStack.push(this._buildLaneChart(apexChart, e, cfg, _resolvedTheme));
        } else {
          chartStack.push(apexChart);
        }
        if (_batteryValueCard) {
          chartStack.push(_statRowWithBatteryValue([selfSuffCard, solarCoverageCard].filter(Boolean)));
        } else if (selfSuffCard && solarCoverageCard) {
          chartStack.push({ type: 'horizontal-stack', cards: [selfSuffCard, solarCoverageCard] });
        } else if (selfSuffCard) {
          chartStack.push(selfSuffCard);
        } else if (solarCoverageCard) {
          chartStack.push(solarCoverageCard);
        }
        newCards.push({ type: 'vertical-stack', cards: chartStack, view_layout: { 'grid-column': '1 / -1' } });
      } else if (_batteryValueCard) {
        newCards.push({ ..._batteryValueCard, view_layout: { 'grid-column': '1 / -1' } });
      }

      // Card 6+7: Smart Loads + System Insights side by side in a full-width container
      const _showSmartLoads = cfg.display?.show_smart_loads !== false && f.smart_loads && cfg.smart_loads?.length > 0;
      const _showInsights = cfg.display?.show_insights !== false;
      if (_showSmartLoads && _showInsights) {
        const smartLoadsCard = { type: 'custom:sigenergy-smart-load-card' };
        const insightsCard = { type: 'custom:sigenergy-insights-card' };
        newCards.push({
          type: 'custom:layout-card',
          layout_type: 'custom:grid-layout',
          layout: {
            // minmax(0, …): a card's min-content (e.g. a long smart load name) must not widen
            // the column past the screen (issue #55)
            'grid-template-columns': 'minmax(0, 1fr) minmax(0, 1fr)',
            'grid-gap': '8px',
            'padding': '0',
            mediaquery: {
              '(max-width: 1024px)': { 'grid-template-columns': 'minmax(0, 1fr)' }
            }
          },
          cards: [smartLoadsCard, insightsCard],
          view_layout: { 'grid-column': '1 / -1' }
        });
      } else if (_showSmartLoads) {
        newCards.push({ type: 'custom:sigenergy-smart-load-card', view_layout: { 'grid-column': '1 / -1' } });
      } else if (_showInsights) {
        newCards.push({ type: 'custom:sigenergy-insights-card', view_layout: { 'grid-column': '1 / -1' } });
      }

      // Preserve persistent config on the layout card — use current store state
      // (not the version from disk, which may be stale due to async save race)
      mainLayout.cards = newCards;

      // Settings view quick-reference tiles: regenerate from the Settings-card entity mapping
      // (the integration only fills them from the config-flow options at creation, so
      // UI-mapped installs got states('') / hardcoded labels — issues #48 / #49).
      const _settingsView = config.views?.find(v => v.path === 'settings');
      const _settingsStack = _settingsView?.cards?.find(c => c?.type === 'vertical-stack'
        && c.cards?.[0]?.type === 'custom:sigenergy-settings-card');
      if (_settingsStack) {
        // Replace only the generated tiles (their dark #22273a card_mod style, or grids of them);
        // keep any card a user added to this stack themselves.
        const _isGenTile = (c) => {
          if (!c || typeof c !== 'object') return false;
          if (c.type === 'grid') return (c.cards || []).length > 0 && c.cards.every(_isGenTile);
          return /^custom:mushroom-(template|entity)-card$/.test(c.type || '') && JSON.stringify(c.card_mod || '').includes('#22273a');
        };
        const _userCards = _settingsStack.cards.slice(1).filter(c => !_isGenTile(c));
        _settingsStack.cards = [_settingsStack.cards[0], ..._genergyQuickRefTiles(cfg, this._hass), ..._userCards];
      }

      // A store.save() made during this build (path backup, auto-detected entities, daily
      // meters) runs _saveToHA, which fetched the dashboard config BEFORE this save and
      // writes it back AFTER — silently reverting the freshly built cards. Let it land first.
      if (store._saveToHAPromise) {
        try { await store._saveToHAPromise; } catch (e) { /* ignore */ }
      }
      mainLayout._sigenergy_config = store.get();

      await this._hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config });

      return true;
    } catch (err) {
      console.error('Dashboard build failed:', err);
      return false;
    }
  }

  // Detect HA's current theme preference (dark or light)
  _detectHaTheme() {
    // Method 1: Check HA's selected_theme from hass object
    if (this._hass?.themes?.darkMode !== undefined) {
      return this._hass.themes.darkMode ? 'dark' : 'light';
    }
    // Method 2: Check if prefers-color-scheme media query matches dark
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    // Method 3: Check computed CSS variable on document
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--primary-background-color').trim();
    if (bg) {
      // Parse RGB — dark backgrounds have low luminance
      const m = bg.match(/(\d+)/g);
      if (m && m.length >= 3) {
        const lum = (0.299 * parseInt(m[0]) + 0.587 * parseInt(m[1]) + 0.114 * parseInt(m[2]));
        return lum < 128 ? 'dark' : 'light';
      }
    }
    return 'dark'; // default fallback
  }

  // Resolve the effective theme — delegates to shared global resolver
  _resolveTheme() {
    return window._sigenergyResolveTheme ? window._sigenergyResolveTheme(this._hass) : 'dark';
  }

  _renderDisplay(el, cfg) {
    const d = cfg.display || {};
    el.innerHTML = `
      <div class="section">
        <div class="section-title">Theme</div>
        <div class="price-grid" style="grid-template-columns:1fr 1fr 1fr;">
          <div class="price-btn ${d.theme==='dark'?'active':''}" data-theme="dark">🌙 Dark</div>
          <div class="price-btn ${d.theme==='light'?'active':''}" data-theme="light">☀️ Light</div>
          <div class="price-btn ${d.theme==='auto'?'active':''}" data-theme="auto">🔄 Auto</div>
        </div>
        <div style="font-size:10px;color:#666;margin-top:4px;">Auto: follows your HA theme (${this._detectHaTheme() === 'dark' ? 'currently dark' : 'currently light'})</div>
      </div>
      <div class="section" style="border:1px solid ${d.kiosk_mode ? '#00d4b8' : '#2d3451'};border-radius:12px;padding:12px;transition:all 0.3s;">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <div>
            <div style="font-size:12px;font-weight:600;color:${d.kiosk_mode ? '#00d4b8' : '#8892a4'};">🖥️ Kiosk Mode</div>
            <div style="font-size:10px;color:#666;margin-top:2px;">Hides sidebar & header for wall-mounted displays</div>
          </div>
          <div class="switch ${d.kiosk_mode ? 'on' : 'off'}" data-key="kiosk_mode_toggle" style="flex-shrink:0;margin-left:12px;"></div>
        </div>
        <div style="margin-top:8px;padding:8px 10px;background:rgba(255,165,0,0.1);border:1px solid rgba(255,165,0,0.25);border-radius:6px;font-size:10px;color:#ffa726;line-height:1.5;">⚠️ Enabling kiosk mode will redirect you to the overview (main) dashboard page. To exit kiosk mode, click the <b>✕</b> button in the top-right corner.</div>
      </div>
      <div class="section" style="border:1px solid ${d.show_battery_stack ? '#00d4b8' : '#2d3451'};border-radius:12px;padding:12px;transition:all 0.3s;">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <div>
            <div style="font-size:12px;font-weight:600;color:${d.show_battery_stack ? '#00d4b8' : '#8892a4'};">🔋 Show Battery Stack on Dashboard</div>
            <div style="font-size:10px;color:#666;margin-top:2px;">Adds the battery pack stack as a third column beside the energy flow (on wide screens ≥1500px; it stacks below on smaller screens). When off, it stays in the battery detail modal only.</div>
          </div>
          <div class="switch ${d.show_battery_stack ? 'on' : 'off'}" data-key="show_battery_stack_toggle" style="flex-shrink:0;margin-left:12px;"></div>
        </div>
      </div>
      <div class="section">
        <div class="section-title">📋 Dashboard Sections</div>
        <div style="font-size:10px;color:#666;margin-bottom:8px;">Show or hide major sections on the overview dashboard.</div>
        ${this._toggleHtml('House Card', 'Show the animated house energy flow card', 'show_house_card', d.show_house_card !== false, 'display')}
        ${this._toggleHtml('Energy Flow (Sankey)', 'Show the Sankey energy flow diagram', 'show_sankey', d.show_sankey !== false, 'display')}
        ${this._toggleHtml('Energy Chart', 'Show the ApexCharts time-series power chart', 'show_chart', d.show_chart !== false, 'display')}
        ${this._toggleHtml('Smart Loads', 'Show the smart loads grid (requires Smart Loads enabled in Features)', 'show_smart_loads', d.show_smart_loads !== false, 'display')}
        ${this._toggleHtml('System Insights', 'Show the system insights cards (Battery Health, Capacity, etc.)', 'show_insights', d.show_insights !== false, 'display')}
        ${this._batteryValueToggleHtml(!!d.show_battery_value)}
      </div>
      <div class="section">
        <div class="section-title">Formatting</div>
        <div class="row">
          <span class="row-label">Decimal Places</span>
          <select class="row-input" data-key="decimal_places">
            <option value="0" ${d.decimal_places===0?'selected':''}>0</option>
            <option value="1" ${d.decimal_places===1?'selected':''}>1</option>
            <option value="2" ${d.decimal_places===2?'selected':''}>2</option>
          </select>
        </div>
        <div class="row">
          <span class="row-label">Auto-scale Threshold</span>
          <input class="row-input" type="number" step="100" value="${d.power_threshold||1000}" data-key="power_threshold" />
          <span class="row-state">Below: W · Above: kW</span>
        </div>
        <div class="row">
          <span class="row-label">Solar Label</span>
          <input class="row-input" type="text" value="${d.solar_label||''}" data-key="solar_label" placeholder="SOLAR" />
          <span class="row-state">Name shown on house card</span>
        </div>
        <div class="row">
          <span class="row-label">Home Label</span>
          <input class="row-input" type="text" value="${d.home_label||''}" data-key="home_label" placeholder="HOME" />
          <span class="row-state">Name shown on house card</span>
        </div>
        <div class="row">
          <span class="row-label">Grid Label</span>
          <input class="row-input" type="text" value="${d.grid_label||''}" data-key="grid_label" placeholder="GRID" />
          <span class="row-state">Name shown on house card</span>
        </div>
        <div class="row">
          <span class="row-label">Inverter Name</span>
          <input class="row-input" type="text" value="${d.inverter_label||''}" data-key="inverter_label" placeholder="Auto (device registry)" />
          <span class="row-state">Title of the inverter tile on the Settings view</span>
        </div>
        <div class="row">
          <span class="row-label">Battery Label</span>
          <input class="row-input" type="text" value="${d.battery_label||''}" data-key="battery_label" placeholder="BATTERY" />
          <span class="row-state">Name shown on house card</span>
        </div>
        <div class="row">
          <span class="row-label">Heat Pump Label</span>
          <input class="row-input" type="text" value="${d.heat_pump_label||''}" data-key="heat_pump_label" placeholder="HEAT PUMP" />
          <span class="row-state">e.g. HVAC, AirCon</span>
        </div>
        <div class="row">
          <span class="row-label">EV Range Unit</span>
          <select class="row-input" data-key="ev_range_unit">
            <option value="" ${!d.ev_range_unit?'selected':''}>Auto (sensor's unit)</option>
            <option value="km" ${d.ev_range_unit==='km'?'selected':''}>Kilometres (km)</option>
            <option value="mi" ${d.ev_range_unit==='mi'?'selected':''}>Miles (mi)</option>
          </select>
          <span class="row-state">Unit for EV range on the house card and EV panel</span>
        </div>
        <div class="row">
          <span class="row-label">HP/AC Image Style</span>
          <select class="row-input" data-key="hp_image_style">
            <option value="outdoor" ${(d.hp_image_style||'outdoor')==='outdoor'?'selected':''}>Outdoor Heat Pump</option>
            <option value="split_ac" ${d.hp_image_style==='split_ac'?'selected':''}>Indoor Split AC</option>
            <option value="original" ${d.hp_image_style==='original'?'selected':''}>Original (small)</option>
            <option value="hidden" ${d.hp_image_style==='hidden'?'selected':''}>Hidden (flow line only)</option>
          </select>
          <span class="row-state">Image shown for the heat pump / HVAC unit</span>
        </div>
        <div class="row">
          <span class="row-label">${(cfg.features?.num_ev_chargers || 1) >= 2 ? 'EV 1 Charger Label' : 'EV Charger Label'}</span>
          <input class="row-input" type="text" value="${d.ev_charger_label||''}" data-key="ev_charger_label" placeholder="AC CHARGER" />
          <span class="row-state">e.g. DC CHARGER</span>
        </div>
        ${(cfg.features?.num_ev_chargers || 1) >= 2 ? `
        <div class="row">
          <span class="row-label">EV 2 Charger Label</span>
          <input class="row-input" type="text" value="${d.ev2_charger_label||''}" data-key="ev2_charger_label" placeholder="EV 2" />
          <span class="row-state">Shown on the EV Chargers panel</span>
        </div>
        ` : ''}
        <div class="row">
          <span class="row-label">Battery Flow Colors</span>
          <select class="row-input" data-key="swap_battery_colors">
            <option value="0" ${!d.swap_battery_colors?'selected':''}>Default (charge green, discharge red)</option>
            <option value="1" ${d.swap_battery_colors?'selected':''}>Swapped (charge red, discharge green)</option>
          </select>
          <span class="row-state">Swap if your battery charging/discharging colors appear reversed</span>
        </div>
        <div class="row" style="flex-wrap:wrap;align-items:flex-start;">
          <span class="row-label">House Card Colors</span>
          <div style="display:flex;flex-wrap:wrap;gap:8px 12px;flex:1;min-width:220px;">
            ${_GENERGY_HOUSE_COLOR_KEYS.map(([k, label, def]) => `
              <label style="display:flex;align-items:center;gap:4px;font-size:11px;color:#8892a4;">
                <input class="hc-color" type="color" data-ckey="${k}" value="${(d.house_colors && /^#[0-9a-f]{6}$/i.test(d.house_colors[k] || '')) ? d.house_colors[k] : def}" style="width:28px;height:22px;padding:0;border:none;background:none;cursor:pointer;" />${label}
              </label>`).join('')}
            <button class="hc-color-reset" style="padding:3px 8px;font-size:10px;background:transparent;border:1px solid var(--divider-color,#2d3451);border-radius:6px;color:#8892a4;cursor:pointer;">Reset</button>
          </div>
          <span class="row-state">Flow and label colors on the house card. The battery swap above still applies.</span>
        </div>
        <div class="row">
          <span class="row-label">Battery Dead-band (W)</span>
          <input class="row-input" type="number" min="0" max="500" value="${d.battery_deadband_w||0}" data-key="battery_deadband_w" />
          <span class="row-state">Suppress animation/state flicker within ±N watts of zero (e.g. 50 for SolaX)</span>
        </div>
        <div class="row">
          <span class="row-label">SoC Ring Low</span>
          <input class="row-input" type="number" min="0" max="100" value="${d.soc_ring_low!==undefined?d.soc_ring_low:40}" data-key="soc_ring_low" />
          <span class="row-state">Below: red pulse</span>
        </div>
        <div class="row">
          <span class="row-label">SoC Ring High</span>
          <input class="row-input" type="number" min="0" max="100" value="${d.soc_ring_high!==undefined?d.soc_ring_high:60}" data-key="soc_ring_high" />
          <span class="row-state">Above: green · Between: orange</span>
        </div>
      </div>
      <div class="section">
        <div class="section-title">Energy Flow (Sankey)</div>
        <div class="row">
          <span class="row-label">Color Theme</span>
          <select class="row-input" data-key="sankey_color_theme">
            <option value="modern" ${d.sankey_color_theme==='modern'||!d.sankey_color_theme?'selected':''}>Modern (muted)</option>
            <option value="vibrant" ${d.sankey_color_theme==='vibrant'?'selected':''}>Vibrant (classic)</option>
          </select>
          <span class="row-state">${d.sankey_color_theme==='vibrant'?'Bright pastel':'Soft tones'}</span>
        </div>
      </div>
      <div class="section">
        <div class="section-title">Charts</div>
        <div class="row">
          <span class="row-label">Chart Mode</span>
          <select class="row-input" data-key="chart_mode">
            <option value="detailed" ${(d.chart_mode||'detailed')==='detailed'?'selected':''}>Detailed (all series + SOC + prices)</option>
            <option value="simplified" ${d.chart_mode==='simplified'?'selected':''}>Simplified (power + forecasts, no SOC/prices)</option>
          </select>
          <span class="row-state">Simplified hides forecast overlays, prices, and SoC for a cleaner view</span>
        </div>
        <div class="row">
          <span class="row-label">Chart Layout</span>
          <select class="row-input" data-key="chart_layout">
            <option value="classic" ${d.chart_layout!=='lanes'?'selected':''}>Classic (everything in one plot)</option>
            <option value="lanes" ${d.chart_layout==='lanes'?'selected':''}>Lanes (price, power and battery above each other)</option>
          </select>
          <span class="row-state">Used in detailed mode. Lanes has its own time window buttons and always shows live values</span>
        </div>
        <div class="row">
          <span class="row-label">Default Range</span>
          <select class="row-input" data-key="chart_range">
            <option value="today" ${d.chart_range==='today'?'selected':''}>Today (midnight anchor)</option>
            <option value="24h" ${d.chart_range==='24h'?'selected':''}>Last 24h (rolling)</option>
            <option value="7d" ${d.chart_range==='7d'?'selected':''}>Last 7 Days (rolling)</option>
          </select>
          <span class="row-state">Classic layout only. Overridden to 48h when forecasts/prices are enabled (detailed mode)</span>
        </div>
        <div class="row">
          <span class="row-label">Refresh Interval</span>
          <select class="row-input" data-key="chart_refresh_interval">
            <option value="10s" ${(d.chart_refresh_interval||'5min')==='10s'?'selected':''}>10 seconds (live data)</option>
            <option value="30s" ${(d.chart_refresh_interval||'5min')==='30s'?'selected':''}>30 seconds</option>
            <option value="60s" ${(d.chart_refresh_interval||'5min')==='60s'?'selected':''}>60 seconds</option>
            <option value="5min" ${(d.chart_refresh_interval||'5min')==='5min'?'selected':''}>5 minutes (default — preserves zoom)</option>
          </select>
          <span class="row-state">Classic layout only. Shorter = more live; longer = zoom/pan persists longer between refreshes</span>
        </div>
      </div>
      <div class="section">
        <div class="section-title">🖱️ Modal Settings</div>
        <div class="row">
          <span class="row-label">Modal Animation</span>
          <select class="row-input" data-key="modal_animation">
            <option value="scale" ${(d.modal_animation||'scale')==='scale'?'selected':''}>Scale (default)</option>
            <option value="slide" ${d.modal_animation==='slide'?'selected':''}>Slide Up</option>
            <option value="fade" ${d.modal_animation==='fade'?'selected':''}>Fade Only</option>
            <option value="none" ${d.modal_animation==='none'?'selected':''}>None</option>
          </select>
        </div>
        <div class="row">
          <span class="row-label">Default Forecast View</span>
          <select class="row-input" data-key="default_forecast_view">
            <option value="combined" ${(d.default_forecast_view||'combined')==='combined'?'selected':''}>Combined</option>
            <option value="power" ${d.default_forecast_view==='power'?'selected':''}>Power</option>
            <option value="soc" ${d.default_forecast_view==='soc'?'selected':''}>SoC</option>
            <option value="price" ${d.default_forecast_view==='price'?'selected':''}>Price</option>
            <option value="loads" ${d.default_forecast_view==='loads'?'selected':''}>Loads</option>
          </select>
        </div>
      </div>
      <div class="section">
        <div class="section-title">💾 Configuration Profiles</div>
        <div style="font-size:10px;color:#666;margin-bottom:8px;">Save up to 3 named snapshots of your entire configuration (entities, features, pricing, display).</div>
        ${(() => {
          const profiles = cfg.profiles || [];
          return [0,1,2].map(i => {
            const p = profiles[i] || null;
            // Use draft name if user has typed something since last render (survives re-renders)
            const nameVal = this._draftProfileNames[i] != null ? this._esc(this._draftProfileNames[i]) : (p ? this._esc(p.name || 'Profile ' + (i+1)) : '');
            const savedAt = p ? new Date(p.savedAt).toLocaleString() : '';
            return '<div style="display:flex;align-items:center;gap:6px;margin-bottom:8px;padding:8px;background:rgba(45,52,81,0.4);border-radius:8px;">' +
              '<span style="font-size:12px;font-weight:600;color:#00d4b8;min-width:18px;">' + (i+1) + '</span>' +
              '<input class="row-input profile-name" data-slot="' + i + '" value="' + nameVal + '" placeholder="Profile ' + (i+1) + '" style="flex:1;max-width:140px;" />' +
              '<button class="profile-save-btn" data-slot="' + i + '" style="padding:4px 8px;background:#00d4b8;color:#1a1f2e;border:none;border-radius:4px;font-size:10px;font-weight:600;cursor:pointer;">Save</button>' +
              (p ? '<button class="profile-load-btn" data-slot="' + i + '" style="padding:4px 8px;background:#3F51B5;color:#fff;border:none;border-radius:4px;font-size:10px;font-weight:600;cursor:pointer;">Load</button>' +
              '<button class="profile-del-btn" data-slot="' + i + '" style="padding:4px 8px;background:#e74c3c;color:#fff;border:none;border-radius:4px;font-size:10px;font-weight:600;cursor:pointer;">✕</button>' : '') +
              (savedAt ? '<span style="font-size:9px;color:#8892a4;">' + savedAt + '</span>' : '<span style="font-size:9px;color:#666;">Empty</span>') +
              '</div>';
          }).join('');
        })()}
      </div>
      </div>
    `;

    // Theme buttons
    el.querySelectorAll('[data-theme]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cfg2 = this._storeGet();
        cfg2.display.theme = btn.dataset.theme;
        this._storeSave(cfg2);
        this._render();
      });
    });

    // Kiosk mode toggle
    const kioskToggle = el.querySelector('[data-key="kiosk_mode_toggle"]');
    if (kioskToggle) {
      kioskToggle.addEventListener('click', () => {
        const cfg2 = this._storeGet();
        cfg2.display.kiosk_mode = !cfg2.display.kiosk_mode;
        this._storeSave(cfg2);
        if (window._sigenergyApplyKiosk) {
          window._sigenergyApplyKiosk(cfg2.display.kiosk_mode);
        }
        if (cfg2.display.kiosk_mode) {
          // Redirect to main overview dashboard
          window.location.href = '/dashboard-sigenergy/0';
          return;
        }
        this._render();
      });
    }

    // Show-battery-stack toggle — rebuilds the overview (adds/removes the battery
    // column) and re-fires the responsive-grid injector so the outer #root switches
    // between the default and battery-stack CSS variants (both plain injected @media,
    // WebKit-safe).
    const batStackToggle = el.querySelector('[data-key="show_battery_stack_toggle"]');
    if (batStackToggle) {
      batStackToggle.addEventListener('click', async () => {
        const cfg2 = this._storeGet();
        cfg2.display.show_battery_stack = !cfg2.display.show_battery_stack;
        this._storeSave(cfg2);
        if (this._hass) await this._buildDashboard();
        if (window._sigenergyReinjectResponsive) window._sigenergyReinjectResponsive();
        this._render();
      });
    }

    this._bindBatteryValueToggle(el);

    // Dashboard section visibility toggles
    const _sectionKeys = ['show_house_card', 'show_sankey', 'show_chart', 'show_smart_loads', 'show_insights'];
    _sectionKeys.forEach(key => {
      const sw = el.querySelector('.switch[data-key="' + key + '"]');
      if (sw) {
        sw.addEventListener('click', async () => {
          const cfg2 = this._storeGet();
          cfg2.display[key] = !(cfg2.display[key] !== false);
          this._storeSave(cfg2);
          if (this._hass) await this._buildDashboard();
          if (window._sigenergyReinjectResponsive) window._sigenergyReinjectResponsive();
          this._render();
        });
      }
    });

    // House card colour pickers
    const _saveHouseColors = (mutate) => {
      const cfg2 = this._storeGet();
      const hc = { ...(cfg2.display.house_colors || {}) };
      mutate(hc);
      cfg2.display.house_colors = hc;
      this._storeSave(cfg2);
      this._syncHouseColorsToDashboard(_genergyHouseColors(cfg2));
    };
    el.querySelectorAll('.hc-color').forEach(inp => inp.addEventListener('change', () => {
      _saveHouseColors(hc => { hc[inp.dataset.ckey] = inp.value; });
    }));
    el.querySelector('.hc-color-reset')?.addEventListener('click', () => {
      _saveHouseColors(hc => { for (const k of Object.keys(hc)) delete hc[k]; });
      this._render();
    });

    // Input/select changes
    const STRING_SELECTS = ['sankey_color_theme', 'chart_range', 'chart_refresh_interval', 'chart_mode', 'chart_layout', 'modal_animation', 'default_forecast_view', 'hp_image_style'];
    el.querySelectorAll('.row-input:not(.profile-name)').forEach(input => {
      input.addEventListener('change', () => {
        const cfg2 = this._storeGet();
        const key = input.dataset.key;
        const val = input.type === 'number' || (input.tagName === 'SELECT' && !STRING_SELECTS.includes(key))
          ? parseInt(input.value) : input.value;
        cfg2.display[key] = val;
        this._storeSave(cfg2);
        // Sync battery_label directly to house card when changed
        if (key === 'battery_label') {
          this._syncBatteryLabelToDashboard(val);
        }
        // Sync heat_pump_label directly to house card when changed
        if (key === 'heat_pump_label') {
          this._syncHeatPumpLabelToDashboard(val);
        }
        if (key === 'ev_charger_label') {
          this._syncEvChargerLabelToDashboard(val);
        }
        if (key === 'solar_label' || key === 'home_label' || key === 'grid_label') {
          this._syncSimpleLabelToDashboard(key, val);
        }
        if (key === 'swap_battery_colors') {
          this._syncSwapBatteryColorsToDashboard(!!val);
        }
        if (key === 'hp_image_style') {
          this._syncHpImageStyleToDashboard(val);
        }
        if (key === 'battery_deadband_w') {
          this._syncBatteryDeadbandToDashboard(val);
        }
        if (key === 'chart_mode' || key === 'chart_layout' || key === 'chart_range' || key === 'inverter_label' || key === 'ev_range_unit') {
          this._buildDashboard();
        }
      });
    });

    // ── Profile handlers ──────────────────────────────────────
    el.querySelectorAll('.profile-save-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const slot = parseInt(btn.dataset.slot);
        const nameInput = (this.shadowRoot || el).querySelector('.profile-name[data-slot="' + slot + '"]');
        const typedName = (this._draftProfileNames[slot] != null ? this._draftProfileNames[slot] : nameInput?.value || '').trim();
        const currentCfg = this._storeGet();
        if (!currentCfg.profiles) currentCfg.profiles = [];
        currentCfg.profiles[slot] = {
          name: typedName || 'Profile ' + (slot + 1),
          savedAt: new Date().toISOString(),
          config: { entities: { ...currentCfg.entities }, features: { ...currentCfg.features }, pricing: { ...currentCfg.pricing }, display: { ...currentCfg.display } }
        };
        this._storeSave(currentCfg);
        delete this._draftProfileNames[slot];
        btn.textContent = '✅'; setTimeout(() => { this._render(); }, 1000);
      });
    });
    el.querySelectorAll('.profile-load-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const slot = parseInt(btn.dataset.slot);
        const cfg2 = this._storeGet();
        const prof = (cfg2.profiles || [])[slot];
        if (!prof?.config) return;
        if (prof.config.entities) cfg2.entities = { ...cfg2.entities, ...prof.config.entities };
        if (prof.config.features) cfg2.features = { ...cfg2.features, ...prof.config.features };
        if (prof.config.pricing) cfg2.pricing = { ...cfg2.pricing, ...prof.config.pricing };
        if (prof.config.display) cfg2.display = { ...cfg2.display, ...prof.config.display };
        this._storeSave(cfg2);
        btn.textContent = '✅ Loaded'; setTimeout(() => { this._render(); }, 500);
      });
    });
    el.querySelectorAll('.profile-del-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const slot = parseInt(btn.dataset.slot);
        delete this._draftProfileNames[slot];
        const cfg2 = this._storeGet();
        if (!cfg2.profiles) cfg2.profiles = [];
        cfg2.profiles[slot] = null;
        this._storeSave(cfg2);
        this._render();
      });
    });
    // Capture profile name as typed so it survives re-renders
    el.querySelectorAll('.profile-name').forEach(input => {
      input.addEventListener('input', () => {
        this._draftProfileNames[parseInt(input.dataset.slot)] = input.value;
      });
    });
  }
}

// ═══════════════════════════════════════════════════════════
// Interval-based flow allocation (issues #36 / #45 / #51)
// The daily totals alone can't say WHICH source fed WHICH destination: an EV that charged
// overnight from the grid and a sunny afternoon look identical in day sums. So allocate per
// recorder-statistics interval (5-minute, or hourly for older days) with the same physical
// priority Home Assistant's energy dashboard uses, then sum the intervals:
//   solar → consumers, then → battery charge, then → grid export
//   battery discharge → consumers, then → grid export
//   grid import → consumers, then → battery charge
// Within a step, consumers (home / EV / heat pump …) share in proportion to their demand in
// that interval. Energy a source can't place (sensor totals that don't conserve) goes to the
// losses node when it exists.
// `intervals`: [{ <entity_id>: kWh, … }, …]; `roles`: { solar, batteryCharge, batteryDischarge,
// gridImport, gridExport, consumers: [eid…], losses }. Returns { [srcEid]: { [dstEid]: kWh } }.
// ═══════════════════════════════════════════════════════════

function _genergyAllocateIntervals(intervals, roles) {
  const m = {};
  let pvSplit = null;   // per interval: [[eid, share], …] when 3rd-party PV is a separate node
  const add = (src, dst, v) => {
    if (!src || !dst || v <= 1e-9) return;
    const parts = src === roles.solar && pvSplit ? pvSplit : [[src, 1]];
    for (const [eid, share] of parts) if (share > 0) (m[eid] = m[eid] || {})[dst] = (m[eid][dst] || 0) + v * share;
  };
  const val = (iv, eid) => (eid && iv[eid] > 0 ? iv[eid] : 0);
  const consumers = roles.consumers || [];
  const solarExtra = roles.solarExtra || [];
  for (const iv of intervals) {
    // All PV sources follow the same priority; flows are split by each one's share
    const pvParts = [roles.solar, ...solarExtra].filter(Boolean).map(eid => [eid, val(iv, eid)]);
    const pvTotal = pvParts.reduce((a, [, v]) => a + v, 0);
    pvSplit = solarExtra.length && pvTotal > 0 ? pvParts.map(([eid, v]) => [eid, v / pvTotal]) : null;
    let solar = solarExtra.length ? pvTotal : val(iv, roles.solar), batD = val(iv, roles.batteryDischarge), gridI = val(iv, roles.gridImport);
    let batC = val(iv, roles.batteryCharge), gridE = val(iv, roles.gridExport);
    const need = {}; consumers.forEach(c => { need[c] = val(iv, c); });
    // Feed consumers from one source, proportionally to their remaining demand
    const feed = (src, avail) => {
      const total = consumers.reduce((s, c) => s + need[c], 0);
      if (avail <= 0 || total <= 0) return avail;
      const give = Math.min(avail, total);
      consumers.forEach(c => { const v = give * need[c] / total; add(src, c, v); need[c] -= v; });
      return avail - give;
    };
    solar = feed(roles.solar, solar);
    let v = Math.min(solar, batC); add(roles.solar, roles.batteryCharge, v); solar -= v; batC -= v;
    v = Math.min(solar, gridE); add(roles.solar, roles.gridExport, v); solar -= v; gridE -= v;
    batD = feed(roles.batteryDischarge, batD);
    v = Math.min(batD, gridE); add(roles.batteryDischarge, roles.gridExport, v); batD -= v; gridE -= v;
    gridI = feed(roles.gridImport, gridI);
    v = Math.min(gridI, batC); add(roles.gridImport, roles.batteryCharge, v); gridI -= v; batC -= v;
    if (roles.losses) { add(roles.solar, roles.losses, solar); add(roles.batteryDischarge, roles.losses, batD); add(roles.gridImport, roles.losses, gridI); }
  }
  return m;
}

// Hourly statistics → flow matrix, cached per day (today refreshes every 5 min). Hourly
// rather than 5-minute: many inverters count energy in 0.1 kWh steps, and at 5 minutes a
// source's step and the matching destination's step often land in different bins (only
// ~85-90% of the energy could be placed on a Deye); hourly places ~93-99% and still
// separates night from day. Long-term hourly statistics also exist for any past date.
// Falls back (returns null) when any Sankey entity lacks recorder statistics, so the
// daily-proportional algorithm below still covers sensors without a state_class.
const _genergyIntervalCache = {};
const _GENERGY_INTERVAL_TTL = 5 * 60 * 1000;

function _genergyLocalDateStr(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Is this EV / heat pump already counted inside Load Energy Today? Per device; unset devices
// follow the older global home_includes_devices option, which defaults to on.
function _genergyDeviceInLoad(features, dev) {
  const v = features[dev + '_in_load'];
  return typeof v === 'boolean' ? v : features.home_includes_devices !== false;
}

// The daily energy entity each Sankey device node uses (daily meter for cumulative sensors)
function _genergyDeviceEntities(f, e) {
  const pick = (cum, meter, raw) => (cum && meter) ? meter : raw;
  return [
    f.show_ev_in_sankey && { dev: 'ev', entity: pick(f.ev_energy_is_cumulative, e.ev_energy_daily_meter, e.ev_energy_today) },
    f.show_ev2_in_sankey && { dev: 'ev2', entity: pick(f.ev2_energy_is_cumulative, e.ev2_energy_daily_meter, e.ev2_energy_today) },
    f.show_hp_in_sankey && { dev: 'hp', entity: pick(f.hp_energy_is_cumulative, e.hp_energy_daily_meter, e.heat_pump_energy_today) },
  ].filter(Boolean);
}

function _genergyKwhFactor(hass, eid) {
  const u = hass?.states?.[eid]?.attributes?.unit_of_measurement || 'kWh';
  return u === 'MWh' ? 1000 : u === 'Wh' ? 0.001 : 1;
}

// Which statistics the interval Sankey uses (issue #56):
//  'hour'    hourly long-term statistics only
//  '5minute' 5-minute short-term statistics for the whole day (hourly when not kept)
//  'hybrid'  hourly, except hours in which flows change direction (battery charged AND
//            discharged, export next to import or discharge, grid charging): those are split
//            into their 5-minute steps, scaled to the hour's totals. Hourly netting can't tell
//            "battery fed the EV at 16:30" from "battery exported at 16:10" (#56), while
//            5-minute steps everywhere add 0.1 kWh counter-step noise to every hour.
const _GENERGY_INTERVAL_MODE = 'hybrid';
// Short-term statistics are purged with the recorder (purge_keep_days, 10 by default)
const _GENERGY_SHORT_TERM_DAYS = 9;

async function _genergyFetchIntervalFlows(hass, nodes, dateStr) {
  const real = nodes.filter(n => n.entity_id && !n.entity_id.startsWith('_'));
  const ids = [...new Set(real.flatMap(n => [n.entity_id, ...(n.add_entities || []), ...(n.subtract_entities || [])]))];
  if (!ids.length) return null;
  const start = new Date(dateStr + 'T00:00:00'), end = new Date(start.getTime() + 86400000);
  const fetch = (period, from = start, to = end) => hass.connection.sendMessagePromise({
    type: 'recorder/statistics_during_period', start_time: from.toISOString(), end_time: to.toISOString(),
    statistic_ids: ids, period, types: ['change'],
  });
  const stats = await fetch('hour');
  // Every entity needs statistics (state_class); otherwise use the daily algorithm
  if (!stats || !ids.every(id => Array.isArray(stats[id]))) return null;
  // Per-interval kWh per node (add / subtract entities folded in), keyed by interval start
  const build = (st) => {
    const byStart = {};
    for (const n of real) {
      for (const [eid, sign] of [[n.entity_id, 1], ...(n.add_entities || []).map(x => [x, 1]), ...(n.subtract_entities || []).map(x => [x, -1])]) {
        const f = _genergyKwhFactor(hass, eid);
        for (const p of st[eid] || []) {
          if (p.start >= end.getTime() || p.change == null) continue;
          const iv = byStart[p.start] = byStart[p.start] || {};
          iv[n.entity_id] = (iv[n.entity_id] || 0) + sign * Math.max(0, p.change * f);
        }
      }
    }
    Object.values(byStart).forEach(iv => { for (const k in iv) if (iv[k] < 0) iv[k] = 0; });
    return byStart;
  };
  const hourly = build(stats);
  const byId = (id) => nodes.find(n => n.id === id)?.entity_id;
  const bc = byId('bat_c'), bd = byId('bat_d'), gi = byId('grid_i'), ge = byId('grid_e');
  const has = (iv, eid) => !!eid && (iv[eid] || 0) >= 0.05;
  const mixed = (iv) => (has(iv, bc) && has(iv, bd)) || (has(iv, ge) && has(iv, bd))
    || (has(iv, ge) && has(iv, gi)) || (has(iv, gi) && has(iv, bc));
  // 5-minute statistics only where they are used: the whole day ('5minute'), or the span
  // of the mixed hours ('hybrid'; none on many days, then no extra query at all)
  const want = _GENERGY_INTERVAL_MODE === '5minute' ? Object.keys(hourly).map(Number)
    : _GENERGY_INTERVAL_MODE === 'hybrid' ? Object.keys(hourly).filter(k => mixed(hourly[k])).map(Number) : [];
  let fine = null;
  if (want.length && Date.now() - start.getTime() < _GENERGY_SHORT_TERM_DAYS * 86400000) {
    try {
      const five = await fetch('5minute', new Date(Math.min(...want)), new Date(Math.min(end.getTime(), Math.max(...want) + 3600000)));
      if (five && ids.every(id => Array.isArray(five[id]) && five[id].length)) fine = build(five);
    } catch (e) { /* no short-term statistics: hourly */ }
  }
  const intervals = [];
  for (const k of Object.keys(hourly).sort((a, b) => a - b)) {
    const hiv = hourly[k], t0 = +k;
    const split = fine && (_GENERGY_INTERVAL_MODE === '5minute' || mixed(hiv));
    const subs = split ? Object.keys(fine).filter(x => x >= t0 && x < t0 + 3600000).sort((a, b) => a - b).map(x => ({ ...fine[x] })) : [];
    if (!subs.length) { intervals.push(hiv); continue; }
    // Keep the hour's totals (long-term statistics are the reference): scale each node's
    // 5-minute steps to its hourly value; energy with no 5-minute step goes in one extra step
    const rest = {};
    for (const eid of Object.keys(hiv)) {
      const sum = subs.reduce((a, iv) => a + (iv[eid] || 0), 0);
      if (sum > 1e-9) subs.forEach(iv => { if (iv[eid]) iv[eid] *= hiv[eid] / sum; });
      else if (hiv[eid] > 0) rest[eid] = hiv[eid];
    }
    intervals.push(...subs);
    if (Object.keys(rest).length) intervals.push(rest);
  }
  const statTotals = {};
  intervals.forEach(iv => Object.entries(iv).forEach(([k, v]) => { statTotals[k] = (statTotals[k] || 0) + v; }));
  return { intervals, statTotals };
}

// Synchronous accessor used by the Sankey renderers. Returns a flow matrix restricted to the
// visible nodes, or null while the statistics are loading / unavailable (caller then uses the
// daily algorithm). Energy not yet in the statistics (the current hour) is allocated as one
// extra interval, so the result always matches the live day totals.
function _genergyIntervalMatrix(hass, nodes, sources, dests, dateStr, getKwh, onReady) {
  if (!hass?.connection || !nodes?.length || !dateStr) return null;
  const isToday = dateStr === _genergyLocalDateStr(new Date());
  // Keyed on the real entities only, so the flow card and the Sankey panel share one fetch
  const key = dateStr + '|' + nodes.filter(n => n.entity_id && !n.entity_id.startsWith('_'))
    .map(n => n.entity_id + '+' + (n.add_entities || []).join('+') + '-' + (n.subtract_entities || []).join('-')).sort().join(',');
  let entry = _genergyIntervalCache[key];
  const stale = entry && isToday && Date.now() - entry.fetchedAt > _GENERGY_INTERVAL_TTL;
  if (!entry || stale) {
    if (!entry?.pending) {
      const prev = entry;
      entry = _genergyIntervalCache[key] = { ...(prev || {}), pending: true, fetchedAt: Date.now(), listeners: new Set(prev?.listeners || []) };
      _genergyFetchIntervalFlows(hass, nodes, dateStr)
        .then(res => { entry.result = res; })
        .catch(err => { console.warn('Genergy: interval Sankey statistics unavailable, using daily allocation', err); entry.result = null; })
        .finally(() => { entry.pending = false; entry.fetchedAt = Date.now(); entry.listeners.forEach(fn => { try { fn(); } catch (e) {} }); entry.listeners.clear(); });
    }
    if (onReady) entry.listeners.add(onReady);
  }
  const res = entry.result;
  if (!res) return null;
  const byId = (id) => nodes.find(n => n.id === id)?.entity_id;
  const roles = {
    solar: byId('solar'), batteryDischarge: byId('bat_d'), gridImport: byId('grid_i'),
    batteryCharge: byId('bat_c'), gridExport: byId('grid_e'), losses: byId('losses'),
    solarExtra: [byId('solar3p')].filter(Boolean),
    consumers: nodes.filter(n => n.type === 'dest' && !['bat_c', 'grid_e', 'losses'].includes(n.id)).map(n => n.entity_id),
  };
  const tail = {}, allNodes = nodes.filter(n => n.entity_id && !n.entity_id.startsWith('_'));
  for (const n of allNodes) tail[n.entity_id] = Math.max(0, getKwh(n.entity_id, n.add_entities, n.subtract_entities) - (res.statTotals[n.entity_id] || 0));
  // Per-interval pass without losses, then one day-level pass that matches what sources
  // couldn't place against destinations still unfilled (counter-step noise across interval
  // boundaries), with the same priority rules; only true leftovers reach the losses node.
  const { losses, ...rolesNoLoss } = roles;
  const matrix = _genergyAllocateIntervals([...res.intervals, tail], rolesNoLoss);
  const placedFrom = {}, placedTo = {};
  Object.entries(matrix).forEach(([s, row]) => Object.entries(row).forEach(([d, v]) => {
    placedFrom[s] = (placedFrom[s] || 0) + v; placedTo[d] = (placedTo[d] || 0) + v; }));
  const residual = {};
  for (const n of allNodes) {
    const total = getKwh(n.entity_id, n.add_entities, n.subtract_entities);
    residual[n.entity_id] = Math.max(0, total - (n.type === 'source' ? placedFrom[n.entity_id] || 0 : placedTo[n.entity_id] || 0));
  }
  // Leftovers are timing noise, so share them proportionally (no priority) between the
  // sources allowed to feed each still-unfilled destination.
  const r = roles, addM = (s, d, v) => { if (s && d && v > 1e-9) (matrix[s] = matrix[s] || {})[d] = (matrix[s][d] || 0) + v; };
  const pv = [r.solar, ...(r.solarExtra || [])];
  const feeders = (d) => d === r.batteryCharge ? [...pv, r.gridImport]
    : d === r.gridExport ? [...pv, r.batteryDischarge] : [...pv, r.batteryDischarge, r.gridImport];
  for (const d of [...(r.consumers || []), r.batteryCharge, r.gridExport].filter(Boolean)) {
    const fs = feeders(d).filter(x => x && residual[x] > 0), avail = fs.reduce((a, x) => a + residual[x], 0);
    const give = Math.min(residual[d] || 0, avail);
    if (give <= 0) continue;
    fs.forEach(x => { const v = give * residual[x] / avail; addM(x, d, v); residual[x] -= v; });
    residual[d] -= give;
  }
  // 0.1 kWh counter steps can leave the destinations needing more than the sources supplied.
  // Consumers are fed first, so the whole shortfall would land on battery charge / export,
  // drawing e.g. a 0.10 kWh Battery node with no flow into it. Spread the shortfall over all
  // destinations in proportion to their totals instead, moving energy from consumer flows.
  const destIds = allNodes.filter(n => n.type === 'dest').map(n => n.entity_id);
  const destTotal = (d) => { const n = allNodes.find(x => x.entity_id === d); return getKwh(n.entity_id, n.add_entities, n.subtract_entities); };
  const destSum = destIds.reduce((a, d) => a + destTotal(d), 0);
  const shortfall = destIds.reduce((a, d) => a + (residual[d] || 0), 0);
  if (shortfall > 1e-6 && destSum > 0) {
    for (const d of [r.batteryCharge, r.gridExport].filter(Boolean)) {
      const want = (residual[d] || 0) - shortfall * destTotal(d) / destSum;
      if (want <= 1e-9) continue;
      const pool = [];
      feeders(d).filter(Boolean).forEach(s => (r.consumers || []).forEach(c => { const v = matrix[s]?.[c] || 0; if (v > 0) pool.push([s, c, v]); }));
      const poolSum = pool.reduce((a, [, , v]) => a + v, 0), take = Math.min(want, poolSum);
      if (take <= 1e-9) continue;
      pool.forEach(([s, c, v]) => { const x = take * v / poolSum; matrix[s][c] -= x; addM(s, d, x); residual[c] = (residual[c] || 0) + x; });
      residual[d] -= take;
    }
  }
  if (r.losses) {
    // Residuals also hold counter-step noise; the Losses node is the sources-minus-dests gap
    const lossKwh = getKwh(r.losses), lossSrc = [...pv, r.batteryDischarge, r.gridImport].filter(Boolean);
    const have = lossSrc.reduce((a, x) => a + (residual[x] || 0), 0);
    const k = have > lossKwh && have > 0 ? lossKwh / have : 1;
    lossSrc.forEach(x => addM(x, r.losses, (residual[x] || 0) * k));
  }
  const dstIds = new Set(dests.map(n => n.entity_id));
  const out = {};
  for (const src of sources) {
    const row = matrix[src.entity_id] || {};
    // Historical overrides can sit slightly below the hourly sums: never exceed the shown total
    const placed = Object.values(row).reduce((a, b) => a + b, 0), live = getKwh(src.entity_id, src.add_entities, src.subtract_entities);
    const scale = placed > live && placed > 0 ? live / placed : 1;
    out[src.entity_id] = {};
    for (const [dst, v] of Object.entries(row)) if (dstIds.has(dst)) out[src.entity_id][dst] = v * scale;
  }
  return out;
}

// ═══════════════════════════════════════════════════════════
// Shared flow allocation: seed + greedy proportional distribution
// Used by both SigenergyEnergyFlowCard and SigenergySankeyPanel
// ═══════════════════════════════════════════════════════════

// Losses node (Settings → Show Losses in Sankey). No sensor measures losses: the node is the
// energy the sources delivered that no destination accounts for, i.e. sum(sources) − sum(dests)
// of the nodes on the chart (inverter / battery round-trip losses plus sensor mismatch). Only
// a positive gap is shown; the card's min_flow (0.1 kWh) hides it when the totals conserve.
const GENERGY_LOSSES_ID = '_sankey_losses';
function _genergyLossesKwh(nodes, getKwh) {
  let src = 0, dst = 0;
  for (const n of nodes || []) {
    if (!n.entity_id || n.entity_id.startsWith('_')) continue;
    const v = getKwh(n.entity_id, n.add_entities, n.subtract_entities);
    if (n.type === 'source') src += v; else if (n.type === 'dest') dst += v;
  }
  return Math.max(0, src - dst);
}

function _computeFlowMatrix(sources, dests, getKwh, conservationEntities) {
  const ce = conservationEntities;
  const remaining = {};
  dests.forEach(d => { remaining[d.entity_id] = getKwh(d.entity_id, d.add_entities, d.subtract_entities); });
  // Losses take only what a source has left after the real destinations, never a proportional share
  const hasLosses = dests.some(d => d.entity_id === GENERGY_LOSSES_ID);
  const leftover = {};

  const flowMatrix = {};
  const srcSeedUsed = {};

  if (ce && ce.solar && ce.battery_charge && ce.grid_import) {
    const solarSrc = sources.find(s => s.entity_id === ce.solar);
    const gridSrc = sources.find(s => s.entity_id === ce.grid_import);
    const batCKwh = remaining[ce.battery_charge] || 0;
    if (solarSrc && gridSrc && batCKwh > 0.005) {
      const gridKwh = getKwh(gridSrc.entity_id, gridSrc.add_entities, gridSrc.subtract_entities);
      const solarKwh = getKwh(solarSrc.entity_id, solarSrc.add_entities, solarSrc.subtract_entities);
      const gridToBat = Math.min(gridKwh, batCKwh);
      const solarToBat = Math.min(Math.max(0, batCKwh - gridKwh), solarKwh);
      if (gridToBat > 0.005) {
        flowMatrix[ce.grid_import] = flowMatrix[ce.grid_import] || {};
        flowMatrix[ce.grid_import][ce.battery_charge] = gridToBat;
        remaining[ce.battery_charge] -= gridToBat;
        srcSeedUsed[ce.grid_import] = (srcSeedUsed[ce.grid_import] || 0) + gridToBat;
      }
      if (solarToBat > 0.005) {
        flowMatrix[ce.solar] = flowMatrix[ce.solar] || {};
        flowMatrix[ce.solar][ce.battery_charge] = solarToBat;
        remaining[ce.battery_charge] -= solarToBat;
        srcSeedUsed[ce.solar] = (srcSeedUsed[ce.solar] || 0) + solarToBat;
      }
    }
  }

  sources.forEach(src => {
    const srcTotal = getKwh(src.entity_id, src.add_entities, src.subtract_entities);
    const srcVal = srcTotal - (srcSeedUsed[src.entity_id] || 0);
    let srcRem = srcVal;
    if (!flowMatrix[src.entity_id]) flowMatrix[src.entity_id] = {};
    const childSet = new Set((src.children || []).filter(eid => remaining[eid] !== undefined));
    dests.forEach(d => { if ((d.parents || []).includes(src.entity_id)) childSet.add(d.entity_id); });
    childSet.delete(GENERGY_LOSSES_ID);
    const children = [...childSet];
    const totalDstRem = children.reduce((s, eid) => s + (remaining[eid] || 0), 0);
    children.forEach(eid => {
      if (totalDstRem > 0 && srcRem > 0) {
        const share = (remaining[eid] || 0) / totalDstRem;
        const flow = Math.min(share * srcVal, srcRem, remaining[eid] || 0);
        flowMatrix[src.entity_id][eid] = (flowMatrix[src.entity_id][eid] || 0) + flow;
        remaining[eid] = (remaining[eid] || 0) - flow;
        srcRem -= flow;
      }
    });
    leftover[src.entity_id] = Math.max(0, srcRem);
  });

  if (hasLosses) {
    const want = remaining[GENERGY_LOSSES_ID] || 0;
    const have = Object.values(leftover).reduce((a, b) => a + b, 0);
    const scale = have > want && have > 0 ? want / have : 1;
    for (const [eid, v] of Object.entries(leftover)) if (v * scale > 0.005) flowMatrix[eid][GENERGY_LOSSES_ID] = v * scale;
  }

  return flowMatrix;
}

// ═══════════════════════════════════════════════════════════
// Custom Energy Flow Card — SVG-based Sankey with thick ribbons
// Replaces ha-sankey-chart HACS integration
// ═══════════════════════════════════════════════════════════

class SigenergyEnergyFlowCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    // Immediate host styling so border-radius applies before first render
    const initStyle = document.createElement('style');
    initStyle.textContent = ':host { display: block; border-radius: 16px; overflow: hidden; }';
    this.shadowRoot.appendChild(initStyle);
    this._config = {};
    this._hass = null;
    this._overriddenStates = null;
    this._lastRenderKey = '';
    this._renderRAF = null;
  }

  setConfig(config) {
    this._config = config || {};
  }

  static getConfigElement() { return document.createElement('div'); }
  static getStubConfig() { return { nodes: [], height: 520 }; }
  getCardSize() { return 6; }

  set hass(hass) {
    this._hass = hass;
    if (this._shouldRerender()) this._scheduleRender();
  }

  set states(states) {
    const newOverride = (states && Object.keys(states).length) ? states : null;
    if (newOverride === this._overriddenStates) return; // same reference, skip re-render
    this._overriddenStates = newOverride;
    this._lastRenderKey = '';
    this._scheduleRender();
  }

  get __sections() {
    const nodes = this._config.nodes || [];
    return [
      { boxes: nodes.filter(n => n.type === 'source').map(n => ({ entity_id: n.entity_id })) },
      { boxes: nodes.filter(n => n.type === 'dest').map(n => ({ entity_id: n.entity_id })) }
    ];
  }

  _handleMouseEnter(box) {
    if (!this.shadowRoot) return;
    const eid = box?.entity_id;
    if (!eid) return;
    this.shadowRoot.querySelectorAll('.flow-path').forEach(p => {
      const src = p.dataset.src, dst = p.dataset.dst;
      p.style.fillOpacity = (src === eid || dst === eid) ? '0.9' : '0.12';
    });
    this.shadowRoot.querySelectorAll('.node-bar').forEach(b => {
      b.style.opacity = b.dataset.entityId === eid ? '1' : '0.45';
    });
  }

  _handleMouseLeave() {
    if (!this.shadowRoot) return;
    this.shadowRoot.querySelectorAll('.flow-path').forEach(p => { p.style.fillOpacity = ''; });
    this.shadowRoot.querySelectorAll('.node-bar').forEach(b => { b.style.opacity = ''; });
  }

  _shouldRerender() {
    const nodes = this._config.nodes || [];
    const states = this._overriddenStates || (this._hass && this._hass.states) || {};
    const key = nodes.map(n => {
      const s = states[n.entity_id];
      let raw = s ? parseFloat(s.state) || 0 : 0;
      if (n.add_entities) {
        for (const ae of n.add_entities) {
          const as = states[ae];
          raw += as ? parseFloat(as.state) || 0 : 0;
        }
      }
      for (const se of n.subtract_entities || []) {
        const ss = states[se];
        raw -= ss ? parseFloat(ss.state) || 0 : 0;
      }
      return Math.round(raw * 10);
    }).join(',');
    if (key === this._lastRenderKey) return false;
    this._lastRenderKey = key;
    return true;
  }

  _scheduleRender() {
    if (this._renderRAF) return;
    this._renderRAF = requestAnimationFrame(() => {
      this._renderRAF = null;
      this._render();
    });
  }

  connectedCallback() { this._scheduleRender(); }
  disconnectedCallback() { if (this._renderRAF) { cancelAnimationFrame(this._renderRAF); this._renderRAF = null; } }

  _getKwh(entityId, addEntities, subtractEntities) {
    if (!entityId) return 0;
    if (entityId === GENERGY_LOSSES_ID) return _genergyLossesKwh(this._config.nodes, (e, a, s) => this._getKwh(e, a, s));
    const states = this._overriddenStates || (this._hass && this._hass.states) || {};
    const s = states[entityId];
    if (!s) return 0;
    const raw = parseFloat(s.state) || 0;
    const unit = (s.attributes && s.attributes.unit_of_measurement) || 'kWh';
    let total;
    if (unit === 'MWh') total = raw * 1000;
    else if (unit === 'Wh') total = raw / 1000;
    else total = raw;
    if (addEntities && addEntities.length) {
      for (const ae of addEntities) {
        const as = states[ae];
        if (!as) continue;
        const ar = parseFloat(as.state) || 0;
        const au = (as.attributes && as.attributes.unit_of_measurement) || 'kWh';
        if (au === 'MWh') total += ar * 1000;
        else if (au === 'Wh') total += ar / 1000;
        else total += ar;
      }
    }
    if (subtractEntities && subtractEntities.length) {
      for (const se of subtractEntities) {
        const ss = states[se];
        if (!ss) continue;
        const sr = parseFloat(ss.state) || 0;
        const su = (ss.attributes && ss.attributes.unit_of_measurement) || 'kWh';
        total -= su === 'MWh' ? sr * 1000 : su === 'Wh' ? sr / 1000 : sr;
      }
      total = Math.max(0, total);
    }
    return total;
  }

  _formatValue(kwh) {
    if (kwh >= 1000) return { v: (kwh / 1000).toFixed(2), u: 'MWh' };
    if (kwh >= 100) return { v: kwh.toFixed(0), u: 'kWh' };
    if (kwh >= 10) return { v: kwh.toFixed(1), u: 'kWh' };
    return { v: kwh.toFixed(2), u: 'kWh' };
  }

  _computeFlowMatrix(sources, dests) {
    const getKwh = (eid, add, sub) => this._getKwh(eid, add, sub);
    const dateStr = this._flowDate || _genergyLocalDateStr(new Date());
    const im = _genergyIntervalMatrix(this._hass, this._config.nodes, sources, dests, dateStr, getKwh,
      () => { this._lastRenderKey = ''; this._scheduleRender(); });
    return im || _computeFlowMatrix(sources, dests, getKwh, this._config.conservation_entities);
  }

  _render() {
    if (!this.shadowRoot || !this._config.nodes) return;
    const nodes = this._config.nodes || [];
    const minKwh = this._config.min_flow || 0.1;
    const sources = nodes.filter(n => n.type === 'source' && this._getKwh(n.entity_id, n.add_entities, n.subtract_entities) >= minKwh);
    const dests = nodes.filter(n => n.type === 'dest' && this._getKwh(n.entity_id, n.add_entities, n.subtract_entities) >= minKwh);
    if (sources.length === 0 && dests.length === 0) {
      this.shadowRoot.innerHTML = '<div style="padding:24px;text-align:center;color:#aaa;font-size:13px;">No energy data available</div>';
      return;
    }

    const isDark = (window._sigenergyResolveTheme ? window._sigenergyResolveTheme(this._hass) : 'dark') === 'dark';
    const height = this._config.height || 520;
    const gap = 8;

    // Compute totals
    const totalSrc = sources.reduce((s, n) => s + this._getKwh(n.entity_id, n.add_entities, n.subtract_entities), 0);
    const totalDst = dests.reduce((s, n) => s + this._getKwh(n.entity_id, n.add_entities, n.subtract_entities), 0);

    // Proportional box height allocation — bars scale with energy values
    const minBarH = 20;
    const srcAvail = height - (sources.length - 1) * gap;
    const dstAvail = height - (dests.length - 1) * gap;
    const _allocateBoxes = (nodeList, totalKwh, avail) => {
      if (nodeList.length === 0) return [];
      const boxes = nodeList.map(n => {
        const kwh = this._getKwh(n.entity_id, n.add_entities, n.subtract_entities);
        return { ...n, kwh, h: totalKwh > 0 ? (kwh / totalKwh) * avail : avail / nodeList.length, cursor: 0 };
      });
      // Enforce minimum heights: bump small bars, shrink large bars proportionally
      let deficit = 0, flexTotal = 0;
      boxes.forEach(b => {
        if (b.h < minBarH) { deficit += minBarH - b.h; b.h = minBarH; }
        else { flexTotal += b.h; }
      });
      if (deficit > 0 && flexTotal > deficit) {
        const shrink = (flexTotal - deficit) / flexTotal;
        boxes.forEach(b => { if (b.h > minBarH) b.h *= shrink; });
      }
      let y = 0;
      boxes.forEach(b => { b.y = y; y += b.h + gap; });
      return boxes;
    };
    const srcBoxes = _allocateBoxes(sources, totalSrc, srcAvail);
    const dstBoxes = _allocateBoxes(dests, totalDst, dstAvail);

    // ── Flow allocation (seed + greedy) via shared method ────────────────────
    const _flowMatrix = this._computeFlowMatrix(sources, dests);
    const flows = [];
    srcBoxes.forEach(src => {
      const srcFlows = _flowMatrix[src.entity_id] || {};
      for (const dstEid of Object.keys(srcFlows)) {
        const dst = dstBoxes.find(d => d.entity_id === dstEid);
        if (dst && srcFlows[dstEid] > 0.005) flows.push({ src, dst, kwh: srcFlows[dstEid] });
      }
    });

    // ── Minimize crossings: reorder destination nodes by weighted source position ──
    // Compute ideal dest position = weighted average of connected source midpoints
    const dstIdeal = {};
    dstBoxes.forEach(d => { dstIdeal[d.entity_id] = { sumKwhY: 0, sumKwh: 0 }; });
    flows.forEach(f => {
      const srcMid = f.src.y + f.src.h / 2;
      dstIdeal[f.dst.entity_id].sumKwhY += f.kwh * srcMid;
      dstIdeal[f.dst.entity_id].sumKwh += f.kwh;
    });
    dstBoxes.sort((a, b) => {
      const wa = dstIdeal[a.entity_id].sumKwh > 0 ? dstIdeal[a.entity_id].sumKwhY / dstIdeal[a.entity_id].sumKwh : a.y;
      const wb = dstIdeal[b.entity_id].sumKwh > 0 ? dstIdeal[b.entity_id].sumKwhY / dstIdeal[b.entity_id].sumKwh : b.y;
      return wa - wb;
    });
    // Recompute dest y positions after reorder
    let _dstY2 = 0;
    dstBoxes.forEach(d => { d.y = _dstY2; _dstY2 += d.h + gap; });

    // ── Resize node bars to their actual connecting-flow throughput ────────────
    // A node's bar was sized to its entity value (node.kwh), but the ribbons only
    // carry the greedy-allocated energy, which sums to <100% when the sensor
    // totals don't conserve (issue #36). That unfilled remainder is exactly the
    // label over-extending past the flows. A correct Sankey sizes each node by
    // the sum of its connecting link widths — so re-size every bar to its flow
    // total and remember that total as b.flowTotal for the ribbon math below.
    // Result: sum(ribbons) === b.h, so the bar bottom lands on the last flow.
    const _resizeByFlow = (boxes, flowTotalMap, avail) => {
      if (boxes.length === 0) return;
      let totalFlow = 0;
      boxes.forEach(b => { b.flowTotal = flowTotalMap[b.entity_id] || 0; totalFlow += b.flowTotal; });
      boxes.forEach(b => { b.h = totalFlow > 0 ? (b.flowTotal / totalFlow) * avail : avail / boxes.length; });
      // Same minBarH bump + proportional shrink as _allocateBoxes, so tiny nodes
      // stay readable (minBarH=20) and the column still fills the full height.
      let deficit = 0, flexTotal = 0;
      boxes.forEach(b => { if (b.h < minBarH) { deficit += minBarH - b.h; b.h = minBarH; } else { flexTotal += b.h; } });
      if (deficit > 0 && flexTotal > deficit) {
        const shrink = (flexTotal - deficit) / flexTotal;
        boxes.forEach(b => { if (b.h > minBarH) b.h *= shrink; });
      }
      let y = 0;
      boxes.forEach(b => { b.y = y; y += b.h + gap; });
    };
    const _srcFlowTotal = {}, _dstFlowTotal = {};
    flows.forEach(f => {
      _srcFlowTotal[f.src.entity_id] = (_srcFlowTotal[f.src.entity_id] || 0) + f.kwh;
      _dstFlowTotal[f.dst.entity_id] = (_dstFlowTotal[f.dst.entity_id] || 0) + f.kwh;
    });
    _resizeByFlow(srcBoxes, _srcFlowTotal, srcAvail);
    _resizeByFlow(dstBoxes, _dstFlowTotal, dstAvail);

    // Pre-assign destination cursor positions: within each dest, flows from
    // upper sources get upper slots
    const flowsByDest = {};
    flows.forEach(f => {
      const deid = f.dst.entity_id;
      if (!flowsByDest[deid]) flowsByDest[deid] = [];
      flowsByDest[deid].push(f);
    });
    Object.values(flowsByDest).forEach(arr => arr.sort((a, b) => a.src.y - b.src.y));
    dstBoxes.forEach(d => { d.cursor = 0; });
    flows.forEach(f => { f._dstSlot = null; });
    dstBoxes.forEach(dst => {
      const dstFlows = flowsByDest[dst.entity_id] || [];
      dstFlows.forEach(f => {
        const ribbonDst = f.dst.flowTotal > 0 ? (f.kwh / f.dst.flowTotal) * f.dst.h : 0;
        f._dstSlot = { dy1: f.dst.y + f.dst.cursor, ribbonDst };
        f.dst.cursor += ribbonDst;
      });
    });
    srcBoxes.forEach(s => { s.cursor = 0; });
    // Process flows by source position for consistent source cursor tracking
    flows.sort((a, b) => {
      const srcDiff = a.src.y - b.src.y;
      if (Math.abs(srcDiff) > 0.1) return srcDiff;
      return a.dst.y - b.dst.y;
    });

    // Compute percentage for each node
    const totalSrcFlow = srcBoxes.reduce((s, b) => s + (b.flowTotal || 0), 0);
    const totalDstFlow = dstBoxes.reduce((s, b) => s + (b.flowTotal || 0), 0);
    const srcPcts = {};
    srcBoxes.forEach(b => { srcPcts[b.entity_id] = totalSrcFlow > 0 ? (((b.flowTotal || 0) / totalSrcFlow) * 100).toFixed(2) : '0'; });
    const dstPcts = {};
    dstBoxes.forEach(b => { dstPcts[b.entity_id] = totalDstFlow > 0 ? (((b.flowTotal || 0) / totalDstFlow) * 100).toFixed(2) : '0'; });

    // Build SVG paths and gradients — FULL WIDTH flows (mySigen style)
    const gradients = [];
    const paths = [];
    flows.forEach((flow, idx) => {
      const gradId = `fg${idx}`;
      gradients.push({ id: gradId, c1: flow.src.color, c2: flow.dst.color });

      const ribbonSrc = flow.src.flowTotal > 0 ? (flow.kwh / flow.src.flowTotal) * flow.src.h : 0;
      const sy1 = flow.src.y + flow.src.cursor;
      const sy2 = sy1 + ribbonSrc;
      flow.src.cursor += ribbonSrc;

      // Use pre-computed destination slot (assigned by source position within each dest)
      const slot = flow._dstSlot || { dy1: flow.dst.y, ribbonDst: 0 };
      const dy1 = slot.dy1;
      const dy2 = dy1 + slot.ribbonDst;

      // Flow connects exactly at node panel edges (16% label columns)
      const x1 = 18;
      const x2 = 82;
      const cp1x = 36;
      const cp2x = 64;

      const d = `M ${x1},${sy1} C ${cp1x},${sy1} ${cp2x},${dy1} ${x2},${dy1} L ${x2},${dy2} C ${cp2x},${dy2} ${cp1x},${sy2} ${x1},${sy2} Z`;
      // Measure crossing: how far the flow goes against the natural direction
      const srcMid = (sy1 + sy2) / 2;
      const dstMid = (dy1 + dy2) / 2;
      const crossDist = Math.abs(srcMid - dstMid);
      const isCrossing = (srcMid > dstMid + 50) || (dstMid > srcMid + 200); // upward or long downward
      paths.push({ d, gradId, srcEid: flow.src.entity_id, dstEid: flow.dst.entity_id, kwh: flow.kwh, crossDist, isCrossing });
    });

    // mySigen-style colors
    const brandTeal = '#00CDB8';
    const txtPrimary = isDark ? '#fff' : '#1a1a2e';
    const txtSecondary = isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.45)';
    const cardBg = isDark
      ? 'linear-gradient(135deg, rgba(18,24,40,0.95) 0%, rgba(26,31,46,0.98) 50%, rgba(20,28,42,0.95) 100%)'
      : '#ffffff';
    const labelBg = isDark ? 'rgba(20,26,42,0.92)' : 'rgba(255,255,255,0.95)';
    const labelBorder = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';

    // Hex→rgb helper for node-tinted backgrounds
    const hexRgb = (hex) => {
      const h = hex.replace('#','');
      return [parseInt(h.substring(0,2),16), parseInt(h.substring(2,4),16), parseInt(h.substring(4,6),16)];
    };

    // Build mySigen-style node panel (full-height bar covering flow edge)
    const makeLabel = (box, pct, align) => {
      const fmt = this._formatValue(box.kwh);
      const h = box.h;
      const alignCls = align === 'left' ? 'lbl-left' : 'lbl-right';
      // Per-node color-tinted background (mySigen style)
      const [r,g,b] = hexRgb(box.color || '#4ECDC4');
      const panelBg = isDark
        ? `linear-gradient(180deg, rgba(${r},${g},${b},0.32) 0%, rgba(${r},${g},${b},0.15) 100%)`
        : `linear-gradient(180deg, rgba(${r},${g},${b},0.18) 0%, rgba(${r},${g},${b},0.08) 100%)`;

      // Tiny inline mode (< 40px): horizontal layout
      if (h < 40) {
        return `<div class="node-panel ${alignCls} lbl-inline-wrap" style="background:${panelBg};">
          <span class="lbl-name">${this._escHtml(box.name)}</span>
          <span class="lbl-inline">${fmt.v}<span class="lbl-u"> ${fmt.u.charAt(0) === 'M' ? 'MWh' : 'kWh'}</span></span>
        </div>`;
      }

      // Proportional sizing: scale font sizes based on bar height
      // Reference: 200px = full size, scale down linearly to 40px = minimum
      const scale = Math.min(1, Math.max(0.45, (h - 40) / 160));
      const nameSize = Math.round(7 + scale * 3);    // 7px → 10px
      const namePadV = scale > 0.6 ? 2 : 1;
      const namePadH = scale > 0.6 ? 8 : 5;
      const nameMb = scale > 0.6 ? 2 : 1;
      const valSize = Math.round(14 + scale * 12);    // 14px → 26px
      const valLh = scale > 0.6 ? 1.1 : 1.0;
      const unitSize = Math.round(8 + scale * 4);     // 8px → 12px
      const pctSize = Math.round(9 + scale * 4);      // 9px → 13px
      const panelPadV = scale > 0.5 ? 6 : 2;
      const panelPadH = scale > 0.5 ? 8 : 5;

      // Calculate content height to decide what fits
      const nameH = Math.ceil(nameSize * 1.4) + namePadV * 2 + nameMb;
      const valH = Math.ceil(valSize * valLh);
      const unitH = Math.ceil(unitSize * 1.15);
      const pctH = Math.ceil(pctSize * 1.15) + 2;
      const availH = h - panelPadV * 2;
      const baseH = nameH + valH;
      const showUnit = (baseH + unitH) <= availH;
      const showPct = showUnit && (baseH + unitH + pctH) <= availH;

      // Use auto-margin centering: margin-top:auto on first + margin-bottom:auto
      // on last child centers the group — auto margins collapse to 0 on overflow
      // (unlike justify-content:center which clips the top on Safari)
      const lastEl = showPct ? 'pct' : showUnit ? 'unit' : 'val';

      return `<div class="node-panel ${alignCls}" style="background:${panelBg};padding:${panelPadV}px ${panelPadH}px;">
        <span class="lbl-name" style="font-size:${nameSize}px;line-height:1.4;padding:${namePadV}px ${namePadH}px;margin-top:auto;margin-bottom:${nameMb}px;">${this._escHtml(box.name)}</span>
        <span class="lbl-val" style="font-size:${valSize}px;line-height:${valLh};${lastEl === 'val' ? 'margin-bottom:auto;' : ''}">${fmt.v}${showUnit ? '' : `<span class="lbl-u" style="font-size:${unitSize}px;font-weight:600;color:${txtSecondary};"> ${fmt.u}</span>`}</span>
        ${showUnit ? `<span class="lbl-unit" style="font-size:${unitSize}px;line-height:1.15;margin-top:0;${lastEl === 'unit' ? 'margin-bottom:auto;' : ''}">${fmt.u}</span>` : ''}
        ${showPct ? `<span class="lbl-pct" style="font-size:${pctSize}px;line-height:1.15;margin-top:2px;margin-bottom:auto;">${pct}%</span>` : ''}
      </div>`;
    };

    // Container height = configured height (bars are allocated to fit within it)
    const totalH = height;
    const vbW = 100;

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; border-radius: 16px; overflow: hidden; }
        .efc-card {
          background: ${cardBg};
          border: 1px solid ${isDark ? 'rgba(0,212,184,0.12)' : 'rgba(0,0,0,0.06)'};
          border-radius: 16px;
          box-shadow: ${isDark ? '0 4px 24px rgba(0,0,0,0.3)' : '0 2px 12px rgba(0,0,0,0.06)'};
          overflow: hidden;
          position: relative;
          padding: 0;
        }
        .efc-container {
          position: relative;
          width: 100%;
          aspect-ratio: 1.04;
        }
        .efc-svg {
          position: absolute;
          top: 0; left: 0;
          width: 100%;
          height: 100%;
        }
        .flow-path {
          transition: fill-opacity 0.3s ease;
          pointer-events: auto;
        }
        .flow-path:hover { fill-opacity: 0.85 !important; }

        /* Node bar columns — flush at chart edges */
        .label-col {
          position: absolute;
          top: 0;
          width: 18%;
          height: 100%;
          z-index: 2;
          pointer-events: none;
        }
        .label-col.left { left: 0; }
        .label-col.right { right: 0; }

        /* Individual node bar wrappers — full height of node */
        .node-bar {
          position: absolute;
          left: 0;
          right: 0;
          pointer-events: auto;
          cursor: pointer;
          overflow: hidden;
          transition: opacity 0.3s ease;
          container-type: inline-size;
        }

        /* mySigen-style node panel (full-height bar) */
        .node-panel {
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          width: 100%;
          height: 100%;
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          padding: 6px 8px;
          gap: 0px;
          box-sizing: border-box;
          overflow: visible;
        }
        .node-panel > * { flex-shrink: 0; min-height: 0; }
        .lbl-left { align-items: center; text-align: center; }
        .lbl-right { align-items: center; text-align: center; }

        .lbl-name {
          display: inline-block;
          background: ${brandTeal};
          color: #fff;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.2px;
          text-transform: uppercase;
          padding: 2px 8px;
          border-radius: 4px;
          line-height: 1.4;
          margin-bottom: 2px;
          white-space: nowrap;
        }
        .lbl-val {
          font-size: 22px;
          font-weight: 900;
          color: ${txtPrimary};
          line-height: 1.1;
        }
        .lbl-unit {
          font-size: 11px;
          font-weight: 600;
          color: ${txtSecondary};
          margin-top: -1px;
        }
        .lbl-pct {
          font-size: 12px;
          font-weight: 700;
          color: ${txtSecondary};
          margin-top: 2px;
        }

        /* Tiny inline label — duplicate both :has() and .lbl-inline-wrap for Safari compat */
        .node-panel:has(.lbl-inline),
        .node-panel.lbl-inline-wrap {
          flex-direction: row;
          align-items: center;
          justify-content: flex-start;
          gap: 4px;
          padding: 3px 5px;
        }
        .node-panel:has(.lbl-inline) .lbl-name,
        .node-panel.lbl-inline-wrap .lbl-name {
          font-size: 8px;
          padding: 1px 5px;
          flex-shrink: 0;
        }
        .lbl-right:has(.lbl-inline),
        .lbl-right.lbl-inline-wrap {
          justify-content: flex-end;
        }
        .lbl-inline {
          font-size: 11px;
          font-weight: 700;
          color: ${txtPrimary};
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          flex: 1;
          min-width: 0;
        }
        /* Narrow label columns (phones): the value wins over the unit and the name chip */
        @container (max-width: 100px) {
          .lbl-u { display: none; }
          .node-panel.lbl-inline-wrap { gap: 3px; padding: 2px 3px; }
          .node-panel.lbl-inline-wrap .lbl-name {
            font-size: 7px; letter-spacing: 0.4px; padding: 1px 3px;
            flex-shrink: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis;
          }
          .lbl-inline { flex: 0 0 auto; overflow: visible; font-size: 10px; }
        }
      </style>
      <ha-card class="efc-card">
        <div class="efc-container">
          <svg class="efc-svg" viewBox="0 0 ${vbW} ${totalH}" preserveAspectRatio="none">
            <defs>
              ${gradients.map(g => `
                <linearGradient id="${g.id}" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="${g.c1}" stop-opacity="0.9"/>
                  <stop offset="100%" stop-color="${g.c2}" stop-opacity="0.85"/>
                </linearGradient>
              `).join('')}
            </defs>
            ${[...paths].sort((a, b) => (b.isCrossing ? 1 : 0) - (a.isCrossing ? 1 : 0)).map(p => `<path class="flow-path" d="${p.d}" fill="url(#${p.gradId})" fill-opacity="${p.isCrossing ? 0.55 : 0.85}" data-src="${p.srcEid}" data-dst="${p.dstEid}"/>`).join('\n            ')}
          </svg>
          <div class="label-col left">
            ${srcBoxes.map(b => {
              return `<div class="node-bar" data-entity-id="${b.entity_id}" style="top:${(b.y / totalH * 100).toFixed(3)}%;height:${(b.h / totalH * 100).toFixed(3)}%;">${makeLabel(b, srcPcts[b.entity_id], 'left')}</div>`;
            }).join('\n            ')}
          </div>
          <div class="label-col right">
            ${dstBoxes.map(b => {
              return `<div class="node-bar" data-entity-id="${b.entity_id}" style="top:${(b.y / totalH * 100).toFixed(3)}%;height:${(b.h / totalH * 100).toFixed(3)}%;">${makeLabel(b, dstPcts[b.entity_id], 'right')}</div>`;
            }).join('\n            ')}
          </div>
        </div>
      </ha-card>
    `;

    // Attach hover/click listeners for interactive highlighting
    const allBoxes = this.shadowRoot.querySelectorAll('.node-bar');
    allBoxes.forEach(box => {
      const eid = box.dataset.entityId;
      box.addEventListener('mouseenter', () => {
        this.shadowRoot.querySelectorAll('.flow-path').forEach(p => {
          p.style.fillOpacity = (p.dataset.src === eid || p.dataset.dst === eid) ? '0.9' : '0.12';
        });
        this.shadowRoot.querySelectorAll('.node-bar').forEach(b => {
          b.style.opacity = b.dataset.entityId === eid ? '1' : '0.45';
        });
      });
      box.addEventListener('mouseleave', () => {
        this.shadowRoot.querySelectorAll('.flow-path').forEach(p => { p.style.fillOpacity = ''; });
        this.shadowRoot.querySelectorAll('.node-bar').forEach(b => { b.style.opacity = ''; });
      });
    });
  }

  _hexToRgba(hex, alpha) {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  _escHtml(str) {
    const d = document.createElement('div');
    d.textContent = str || '';
    return d.innerHTML;
  }
}

// ═══════════════════════════════════════════════════════════
// Sankey Info Panel — Interactive detail panel for Sankey chart
// ═══════════════════════════════════════════════════════════

class SigenergySankeyPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = {};
    this._hass = null;
    this._selectedNode = null;
    this._expanded = false;
    this._lastStatsKey = '';
  }

  set hass(hass) {
    this._hass = hass;
    this._updateStatsPanel();
    this._updatePanel();
  }

  setConfig(config) {
    this._config = config;
    // config.nodes = [{ id, name, color, entity_id, children: [entity_id], parents: [entity_id] }]
    // config.unit_norm = function(eid) expression
  }

  connectedCallback() {
    this._render();
    // Walk the DOM to find the Sankey chart's .box elements and attach click listeners directly.
    // hass-more-info events from ha-sankey-chart don't cross shadow DOM boundaries,
    // so we hook into the boxes directly.
    this._boxClickCleanup = [];
    this._attachBoxListeners();
    this._setupDateNavigation();
  }

  disconnectedCallback() {
    this._cleanupBoxListeners();
    if (this._dateNavInterval) {
      clearInterval(this._dateNavInterval);
      this._dateNavInterval = null;
    }
    if (this._dateNavActive) {
      this._dateNavActive = false;
      this._historicalStates = null;
    }
  }

  _cleanupBoxListeners() {
    if (this._boxClickCleanup) {
      this._boxClickCleanup.forEach(fn => fn());
      this._boxClickCleanup = [];
    }
    if (this._boxObserver) {
      this._boxObserver.disconnect();
      this._boxObserver = null;
    }
  }

  _attachBoxListeners() {
    // Try to find boxes immediately, retry with MutationObserver if not ready
    if (this._tryAttachBoxes()) return;
    // The Sankey chart may not be rendered yet — observe DOM for changes
    this._waitForBoxes();
  }

  _waitForBoxes() {
    let attempts = 0;
    const maxAttempts = 50; // ~5 seconds
    const interval = setInterval(() => {
      attempts++;
      if (this._tryAttachBoxes() || attempts >= maxAttempts) {
        clearInterval(interval);
      }
    }, 100);
    this._boxClickCleanup.push(() => clearInterval(interval));
  }

  _tryAttachBoxes() {
    // Walk up from this element to find the vertical-stack, then find the sankey-chart
    const meta = this._config.nodes;
    if (!meta || meta.length === 0) return false;

    // Search siblings and parents for the sankey chart
    const sankeyBase = this._findSankeyBase();
    if (!sankeyBase || !sankeyBase.shadowRoot) return false;

    const boxes = sankeyBase.shadowRoot.querySelectorAll('.node-bar');
    if (boxes.length === 0) return false;

    // Match DOM boxes to config nodes by data-entity-id attribute.
    // The internal __sections may include synthetic nodes (e.g. _sankey_losses)
    // that have no DOM box, so we cannot rely on index-based matching.

    // Track these boxes so we can detect when the flow card re-renders
    this._attachedBoxes = new Set(boxes);

    // Clicking a Sankey node opens the stream-detail modal. Delegated on the flow card's
    // shadow root: the card replaces its .node-bar elements on every live re-render, so
    // per-box listeners went stale between the 2 s re-attach checks and taps did nothing.
    // Touch taps are handled on pointerup: WebKit does not always synthesize the click
    // after a tap on these elements. A tap that moved (a scroll) is ignored. For a handled
    // tap, touchend's default is cancelled so no compatibility click lands on the modal
    // backdrop that just opened (which closed it again on tablets).
    const root = sankeyBase.shadowRoot;
    if (this._delegatedRoot !== root) {
      const nodeFor = (ev) => {
        const box = ev.composedPath().find(n => n.classList && n.classList.contains('node-bar'));
        return box ? (this._config.nodes || []).find(n => n.entity_id === box.dataset.entityId) : null;
      };
      let down = null, lastTap = 0;
      const onDown = (ev) => { down = ev.pointerType === 'mouse' ? null : { x: ev.clientX, y: ev.clientY }; };
      const onUp = (ev) => {
        if (ev.pointerType === 'mouse' || !down) return;
        const moved = Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 10;
        down = null;
        const node = !moved && nodeFor(ev);
        if (!node) return;
        lastTap = Date.now();
        this._openNodeModal(node);
      };
      const onTouchEnd = (ev) => { if (Date.now() - lastTap < 300 && ev.cancelable) ev.preventDefault(); };
      const onClick = (ev) => {
        const node = nodeFor(ev);
        if (!node) return;
        ev.preventDefault();
        ev.stopPropagation();
        ev.stopImmediatePropagation();
        if (Date.now() - lastTap < 800) return;
        this._openNodeModal(node);
      };
      root.addEventListener('pointerdown', onDown, true);
      root.addEventListener('pointerup', onUp, true);
      root.addEventListener('touchend', onTouchEnd, { capture: true, passive: false });
      root.addEventListener('click', onClick, true);
      this._delegatedRoot = root;
      this._boxClickCleanup.push(() => {
        root.removeEventListener('pointerdown', onDown, true);
        root.removeEventListener('pointerup', onUp, true);
        root.removeEventListener('touchend', onTouchEnd, true);
        root.removeEventListener('click', onClick, true);
        if (this._delegatedRoot === root) this._delegatedRoot = null;
      });
    }

    let attached = 0;
    boxes.forEach((box) => {
      const entityId = box.dataset.entityId;
      if (!entityId) return;
      const node = meta.find(n => n.entity_id === entityId);
      if (!node) return;

      // Attach hover highlighting to the full .box element
      if (sankeyBase._handleMouseEnter && sankeyBase._handleMouseLeave) {
        const hoverBox = { entity_id: entityId };
        const enterHandler = () => sankeyBase._handleMouseEnter(hoverBox);
        const leaveHandler = () => sankeyBase._handleMouseLeave();
        box.addEventListener('mouseenter', enterHandler);
        box.addEventListener('mouseleave', leaveHandler);
        box.style.cursor = 'pointer';
        this._boxClickCleanup.push(() => {
          box.removeEventListener('mouseenter', enterHandler);
          box.removeEventListener('mouseleave', leaveHandler);
        });
      }

      attached++;
    });

    return attached > 0;
  }

  _stabilizeLiveValues() {
    // Prevent destination bars from jumping by quantizing entity values at the
    // SANKEY-CHART level. The chart's render inspects:
    //   Object.keys(this.states).length ? this.states : this.hass.states
    // With energy_date_selection:false, this.states is {} so it falls through to
    // hass.states (full-precision, constantly-changing values → layout jitter).
    // By setting sankeyChart.states to a quantized snapshot, we make the chart
    // use stable values. We only update when the quantized values actually change.
    const sankeyBase = this._findSankeyBase();
    if (!sankeyBase || !this._hass) return;
    // Collect entity IDs from the sankey chart's sections
    const entityIds = [];
    if (sankeyBase.__sections) {
      for (const section of sankeyBase.__sections) {
        if (section.boxes) {
          for (const box of section.boxes) {
            if (box.entity_id && !entityIds.includes(box.entity_id)) entityIds.push(box.entity_id);
          }
        }
      }
    }
    if (entityIds.length === 0) return;
    // Quantize each entity's state to display precision (0.1 kWh)
    const liveStates = this._hass.states;
    const lastQ = this._lastQuantValues || {};
    let changed = false;
    const newQ = {};
    for (const eid of entityIds) {
      const s = liveStates[eid];
      if (!s) continue;
      const raw = parseFloat(s.state);
      if (isNaN(raw)) continue;
      const unit = (s.attributes && s.attributes.unit_of_measurement) || 'kWh';
      let factor;
      if (unit === 'MWh') factor = 10000;   // 4 decimals → 0.1 kWh precision
      else if (unit === 'Wh') factor = 0.01; // nearest 100 Wh → 0.1 kWh
      else factor = 10;                       // 1 decimal kWh
      const rounded = Math.round(raw * factor) / factor;
      newQ[eid] = rounded;
      if (lastQ[eid] !== rounded) changed = true;
    }
    this._lastQuantValues = newQ;
    if (changed || !this._quantStatesCache) {
      // Build a full states object with only the sankey entities quantized
      const qs = Object.assign({}, liveStates);
      for (const eid of entityIds) {
        if (newQ[eid] !== undefined && qs[eid]) {
          qs[eid] = Object.assign({}, qs[eid], { state: String(newQ[eid]) });
        }
      }
      this._quantStatesCache = qs;
      // Set sankeyChart.states to the quantized snapshot.
      // This makes the render template use our stable values instead of hass.states.
      this._setSankeyChartStates(this._quantStatesCache);
    }
    // When unchanged, do nothing — the chart keeps using the previously set states.
  }

  _setupDateNavigation() {
    // Monitor the energy-date-selection card for date changes.
    // energy_date_selection is false (for accurate live values today).
    // When a historical date is selected, fetch HA statistics and
    // directly set the sankeyBase's hass property with overridden states.
    this._dateNavLastStr = null;
    this._dateNavActive = false;
    this._dateNavInterval = setInterval(() => {
      this._checkDateNavigation();
    }, 2000);
  }

  _getSelectedDateStr() {
    // Read the selected date from the energy-date-selection card's period selector.
    try {
      function deepFind(root, sel, depth) {
        if (depth > 15) return null;
        const el = root.querySelector(sel);
        if (el) return el;
        for (const child of root.querySelectorAll('*')) {
          if (child.shadowRoot) {
            const r = deepFind(child.shadowRoot, sel, depth + 1);
            if (r) return r;
          }
        }
        return null;
      }
      // Note: HA uses hui-energy-period-selector (not ha-energy-period-selector)
      const haMain = document.querySelector('home-assistant');
      if (!haMain || !haMain.shadowRoot) return null;
      const periodSel = deepFind(haMain.shadowRoot, 'hui-energy-period-selector', 0);
      if (!periodSel) return null;

      // Read startDate property — this is the start of the selected period in UTC.
      // Convert to local date string (YYYY-MM-DD) since HA stores UTC but the user sees local dates.
      const sd = periodSel.startDate || periodSel._startDate;
      if (sd) {
        const d = new Date(sd);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
      }

      // Fallback: parse the displayed date text from the shadow root
      const sr = periodSel.shadowRoot;
      if (sr) {
        const text = sr.textContent || '';
        const months = {Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11};
        const match = text.match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d+)/);
        if (match) {
          const now = new Date();
          const d = new Date(now.getFullYear(), months[match[1]], parseInt(match[2]));
          const yyyy = d.getFullYear();
          const mm = String(d.getMonth() + 1).padStart(2, '0');
          const dd2 = String(d.getDate()).padStart(2, '0');
          return `${yyyy}-${mm}-${dd2}`;
        }
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  _checkDateNavigation() {
    // Re-attach box listeners if the flow card re-rendered (DOM replaced)
    if (this._attachedBoxes) {
      const sample = this._attachedBoxes.values().next().value;
      if (sample && !sample.isConnected) {
        this._cleanupBoxListeners();
        this._boxClickCleanup = [];
        this._tryAttachBoxes();
      }
    } else if (!this._attachedBoxes) {
      this._tryAttachBoxes();
    }

    const selectedStr = this._getSelectedDateStr();
    if (!selectedStr) return;

    const todayStr = (() => { const n = new Date(); return `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`; })();
    const isToday = selectedStr === todayStr;

    if (isToday) {
      if (this._dateNavActive) {
        this._dateNavActive = false;
        this._historicalStates = null;
        const _sb = this._findSankeyBase(); if (_sb) _sb._flowDate = null;
        this._dateNavLastStr = selectedStr;
        // Clear quantization cache so next _stabilizeLiveValues picks up fresh data
        this._quantStatesCache = null;
        this._lastQuantValues = {};
        // Refresh stats panel to show live data again
        this._updateStatsPanel();
        this._updatePanel();
      }
      if (this._dateNavLastStr !== selectedStr) this._dateNavLastStr = selectedStr;
      // Stabilize live values: quantize entity state values to 1 decimal place
      // so that sub-0.1 kWh fluctuations don't cause pixel-level layout jitter.
      this._stabilizeLiveValues();
      return;
    }

    // When historical date is active, re-apply states only if HA pushed live updates
    // that would overwrite our historical data. Avoid re-applying unchanged states
    // because each _setSankeyChartStates triggers a re-render that destroys DOM
    // elements (and their click handlers).
    if (selectedStr === this._dateNavLastStr && this._dateNavActive && this._historicalStates) {
      const sankeyBase = this._findSankeyBase();
      if (sankeyBase && sankeyBase._overriddenStates !== this._historicalStates) {
        this._setSankeyChartStates(this._historicalStates);
      }
      return;
    }

    this._dateNavLastStr = selectedStr;
    // Historical date selected — fetch stats and override
    this._dateNavActive = true;
    this._fetchAndApplyHistory(selectedStr);
  }

  async _fetchAndApplyHistory(dateStr) {
    if (!this._hass?.connection) return;

    const sankeyBase = this._findSankeyBase();
    if (!sankeyBase) return;

    const startDate = new Date(dateStr + 'T00:00:00');
    const endDate = new Date(startDate.getTime() + 86400000);

    // Collect entity IDs from sankey chart sections
    const entityIds = [];
    if (sankeyBase.__sections) {
      for (const section of sankeyBase.__sections) {
        if (section.boxes) {
          for (const box of section.boxes) {
            if (box.entity_id && !entityIds.includes(box.entity_id)) entityIds.push(box.entity_id);
          }
        }
      }
    }
    // Also add from our config nodes
    if (this._config?.nodes) {
      for (const node of this._config.nodes) {
        if (node.entity_id && !entityIds.includes(node.entity_id)) entityIds.push(node.entity_id);
      }
    }
    if (entityIds.length === 0) return;

    try {
      const stats = await this._hass.connection.sendMessagePromise({
        type: 'recorder/statistics_during_period',
        start_time: startDate.toISOString(),
        end_time: endDate.toISOString(),
        statistic_ids: entityIds,
        period: 'day',
        types: ['change']
      });

      // Build overridden states
      const newStates = { ...this._hass.states };
      const startMs = startDate.getTime();
      const endMs = endDate.getTime();
      for (const entityId of entityIds) {
        const entityStats = stats[entityId];
        let totalChange = 0;
        if (entityStats) {
          for (const period of entityStats) {
            // Only include periods whose start falls strictly within [startDate, endDate)
            // The API can return an extra boundary period at endDate — skip it
            if (period.start >= endMs) continue;
            if (period.change !== null && period.change !== undefined) {
              totalChange += period.change;
            }
          }
        }
        const currentState = this._hass.states[entityId];
        if (currentState) {
          newStates[entityId] = { ...currentState, state: String(totalChange) };
        }
      }

      // For entities with zero/no recorder data, try daily summary fallbacks.
      // Some utility meters (e.g. genergy_*_daily) may lack recorder statistics
      // while the inverter's own day counters have full history.
      const _fallbackMap = {
        'solar': 'deyeinvertermaster_summary_day_pv',
        'battery_charge': 'deyeinvertermaster_summary_day_battery_charge',
        'battery_discharge': 'deyeinvertermaster_summary_day_battery_discharge',
        'grid_import': 'deyeinvertermaster_summary_day_grid_import_buy',
        'grid_export': 'deyeinvertermaster_summary_day_grid_export_sell',
        'load': 'deyeinvertermaster_summary_day_load',
        'hp_energy': 'deyeinvertermaster_summary_day_aux_energy'
      };
      const needsFallback = entityIds.filter(eid => {
        const s = newStates[eid];
        return s && parseFloat(s.state) === 0 && !stats[eid]?.some(p => p.change);
      });
      if (needsFallback.length > 0) {
        // Build fallback entity IDs
        const fallbackIds = [];
        const fallbackMapping = {}; // fallbackEid → originalEid
        for (const eid of needsFallback) {
          for (const [keyword, fallbackSuffix] of Object.entries(_fallbackMap)) {
            if (eid.includes(keyword)) {
              const fbEid = 'sensor.' + fallbackSuffix;
              if (!entityIds.includes(fbEid) && !fallbackIds.includes(fbEid)) {
                fallbackIds.push(fbEid);
                fallbackMapping[fbEid] = eid;
              }
              break;
            }
          }
        }
        if (fallbackIds.length > 0) {
          try {
            const fbStats = await this._hass.connection.sendMessagePromise({
              type: 'recorder/statistics_during_period',
              start_time: startDate.toISOString(),
              end_time: endDate.toISOString(),
              statistic_ids: fallbackIds,
              period: 'day',
              types: ['change']
            });
            for (const fbEid of fallbackIds) {
              const fbData = fbStats[fbEid];
              if (!fbData) continue;
              let fbChange = 0;
              for (const p of fbData) {
                if (p.start >= endMs) continue;
                if (p.change !== null && p.change !== undefined) fbChange += p.change;
              }
              if (fbChange > 0) {
                const origEid = fallbackMapping[fbEid];
                const origState = newStates[origEid];
                if (origState) {
                  // Convert fallback kWh to original entity's unit if needed
                  const origUnit = origState.attributes?.unit_of_measurement || 'kWh';
                  const fbUnit = this._hass.states[fbEid]?.attributes?.unit_of_measurement || 'kWh';
                  let converted = fbChange;
                  // Normalize both to kWh then convert to orig unit
                  if (fbUnit === 'MWh') converted *= 1000;
                  else if (fbUnit === 'Wh') converted /= 1000;
                  // Now converted is in kWh, convert to orig unit
                  if (origUnit === 'MWh') converted /= 1000;
                  else if (origUnit === 'Wh') converted *= 1000;
                  newStates[origEid] = { ...origState, state: String(converted) };
                  console.log(`Genergy: Fallback ${fbEid} → ${origEid}: ${fbChange} ${fbUnit} = ${converted} ${origUnit}`);
                }
              }
            }
          } catch (fbErr) {
            console.warn('Genergy: Fallback stats fetch failed:', fbErr);
          }
        }
      }

      // Only apply if we still want historical data
      if (this._dateNavActive) {
        // Cache the historical states for re-application every tick
        this._historicalStates = newStates;
        // Tell the flow card which day it shows, so it allocates from that day's intervals
        sankeyBase._flowDate = dateStr;

        // Apply via SANKEY-CHART.states (parent, Lit reactive) so it flows through the render template
        this._setSankeyChartStates(newStates);

        // Re-attach click handlers after the flow card re-renders (next frame)
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            this._cleanupBoxListeners();
            this._boxClickCleanup = [];
            this._attachBoxListeners();
          });
        });

        // Refresh the stats panel and detail panel with historical values
        this._updateStatsPanel();
        this._updatePanel();
      }
    } catch (err) {
      console.warn('Genergy: Failed to fetch historical statistics for Sankey:', err);
    }
  }

  _setSankeyChartStates(states) {
    // Set states on the energy flow card via its `states` setter.
    // The card re-renders with overridden values (historical or quantized).
    const sankeyBase = this._findSankeyBase();
    if (!sankeyBase) return;
    sankeyBase.states = states;
  }

  _findSankeyBase() {
    // Walk up to find the enclosing vertical-stack card, then search down for sigenergy-energy-flow-card
    function deepFind(root, sel, depth) {
      if (depth > 20) return null;
      const el = root.querySelector(sel);
      if (el) return el;
      for (const child of root.querySelectorAll('*')) {
        if (child.shadowRoot) {
          const r = deepFind(child.shadowRoot, sel, depth + 1);
          if (r) return r;
        }
      }
      return null;
    }
    // Try from our parent chain first (most efficient)
    let el = this.parentElement || this.getRootNode()?.host;
    while (el) {
      // Search for our custom energy flow card first, fall back to old sankey-chart-base
      const base = deepFind(el, 'sigenergy-energy-flow-card', 0) || deepFind(el, 'sankey-chart-base', 0);
      if (base) return base;
      el = el.parentElement || el.getRootNode()?.host;
    }
    // Fallback: search from document
    return deepFind(document, 'sigenergy-energy-flow-card', 0) || deepFind(document, 'sankey-chart-base', 0);
  }

  _getKwh(entityId, addEntities, subtractEntities) {
    if (!entityId || !this._hass) return 0;
    if (entityId === GENERGY_LOSSES_ID) return _genergyLossesKwh(this._config.nodes, (e, a, s) => this._getKwh(e, a, s));
    // When viewing a historical date, read from the overridden states
    // so stats panel and detail panel show historical values, not live.
    const states = (this._dateNavActive && this._historicalStates) ? this._historicalStates : this._hass.states;
    const stateObj = states[entityId];
    if (!stateObj) return 0;
    const raw = parseFloat(stateObj.state) || 0;
    const unit = (stateObj.attributes?.unit_of_measurement || 'kWh').toString();
    let total;
    if (unit === 'MWh') total = raw * 1000;
    else if (unit === 'Wh') total = raw / 1000;
    else total = raw;
    if (addEntities && addEntities.length) {
      for (const ae of addEntities) {
        const as = states[ae];
        if (!as) continue;
        const ar = parseFloat(as.state) || 0;
        const au = (as.attributes?.unit_of_measurement || 'kWh').toString();
        if (au === 'MWh') total += ar * 1000;
        else if (au === 'Wh') total += ar / 1000;
        else total += ar;
      }
    }
    if (subtractEntities && subtractEntities.length) {
      for (const se of subtractEntities) {
        const ss = states[se];
        if (!ss) continue;
        const sr = parseFloat(ss.state) || 0;
        const su = (ss.attributes && ss.attributes.unit_of_measurement) || 'kWh';
        total -= su === 'MWh' ? sr * 1000 : su === 'Wh' ? sr / 1000 : sr;
      }
      total = Math.max(0, total);
    }
    return total;
  }

  _computeFlowMatrix(sources, dests) {
    const getKwh = (eid, add, sub) => this._getKwh(eid, add, sub);
    const dateStr = (this._dateNavActive && this._dateNavLastStr) || _genergyLocalDateStr(new Date());
    const im = _genergyIntervalMatrix(this._hass, this._config.nodes, sources, dests, dateStr, getKwh,
      () => this._updatePanel());
    return im || _computeFlowMatrix(sources, dests, getKwh, this._config.conservation_entities);
  }

  _toggleExpand() {
    // Toggle between expanded and collapsed breakdown
    this._expanded = !this._expanded;
    this._updatePanel();
  }

  _render() {
    if (!this.shadowRoot) return;
    try {
    const _dk = (window._sigenergyResolveTheme ? window._sigenergyResolveTheme(this._hass) : 'dark') === 'dark';
    const _panelBg = _dk ? 'rgba(15,20,30,0.92)' : 'rgba(255,255,255,0.95)';
    const _panelBgLight = _dk ? 'rgba(15,20,30,0.85)' : 'rgba(255,255,255,0.9)';
    const _subtleBorder = _dk ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
    const _hoverBg = _dk ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';
    const _featGrad = _dk
      ? 'linear-gradient(135deg, rgba(240,216,80,0.18) 0%, rgba(15,20,30,0.92) 60%)'
      : 'linear-gradient(135deg, rgba(240,216,80,0.18) 0%, rgba(255,255,255,0.95) 60%)';
    const _textPrimary = _dk ? '' : '--primary-text-color: #1a1a2e;';
    const _textSecondary = _dk ? '' : '--secondary-text-color: #555;';
    const _divider = _dk ? '' : '--divider-color: rgba(0,0,0,0.12);';
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; margin-top: -8px; ${_textPrimary} ${_textSecondary} ${_divider} }
        .sankey-info-panel {
          border-radius: 16px;
          overflow: hidden;
          transition: max-height 0.3s ease, opacity 0.3s ease;
        }
        .sankey-info-panel.hidden {
          max-height: 0;
          opacity: 0;
          overflow: hidden;
        }
        .sankey-info-panel.visible {
          max-height: 600px;
          opacity: 1;
        }
        /* ── Stats grid (3×2 mySigen-style) ── */
        .stat-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 0;
          background: ${_panelBgLight};
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid var(--divider-color, #2d3451);
          border-radius: 16px;
          overflow: hidden;
        }
        .stat-chip {
          display: flex; align-items: center; gap: 10px;
          padding: 14px 14px;
          transition: background 0.2s ease;
          cursor: pointer;
        }
        .stat-chip:hover {
          background: ${_hoverBg};
        }
        /* Vertical dividers between columns */
        .stat-chip:nth-child(3n+1),
        .stat-chip:nth-child(3n+2) {
          border-right: 1px solid ${_subtleBorder};
        }
        /* Horizontal divider between rows */
        .stat-chip:nth-child(n+4) {
          border-top: 1px solid ${_subtleBorder};
        }
        .stat-chip .chip-dot {
          width: 32px; height: 32px; border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          font-size: 16px; flex-shrink: 0;
        }
        .stat-chip .chip-info { flex: 1; min-width: 0; }
        .stat-chip .chip-val {
          font-size: 20px; font-weight: 800;
          color: var(--primary-text-color, #fff);
          line-height: 1.1;
          white-space: nowrap;
        }
        .stat-chip .chip-val .chip-unit {
          font-size: 12px; font-weight: 500;
          opacity: 0.6;
          margin-left: 2px;
        }
        .stat-chip .chip-label {
          font-size: 10px; font-weight: 600;
          color: var(--secondary-text-color, #aaa);
          margin-top: 2px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        /* ── Expand detail (legacy click panel) ── */
        .info-main {
          padding: 16px 20px 8px;
          text-align: center;
          background: ${_panelBg};
          backdrop-filter: blur(12px);
          border: 1px solid var(--divider-color, #2d3451);
          border-radius: 16px 16px 0 0;
        }
        .info-main .value {
          font-size: 28px; font-weight: bold;
          color: var(--primary-text-color, #fff);
        }
        .info-main .value .unit {
          font-size: 16px; font-weight: normal; opacity: 0.7;
        }
        .info-main .label {
          font-size: 14px;
          color: var(--secondary-text-color, #aaa);
          margin-top: 2px;
        }
        .expand-btn {
          text-align: center; padding: 6px 0; cursor: pointer;
          background: ${_panelBg};
          border-left: 1px solid var(--divider-color, #2d3451);
          border-right: 1px solid var(--divider-color, #2d3451);
          color: var(--secondary-text-color, #aaa);
          user-select: none; line-height: 1;
          display: flex; align-items: center; justify-content: center; gap: 6px;
        }
        .expand-btn .expand-chevron {
          font-size: 10px; transition: transform 0.2s ease;
        }
        .expand-btn.expanded .expand-chevron { transform: rotate(180deg); }
        .expand-btn .expand-hint { font-size: 10px; opacity: 0.5; transition: opacity 0.3s ease; }
        .expand-btn.expanded .expand-hint { opacity: 0; width: 0; overflow: hidden; }
        .breakdown {
          display: flex; flex-wrap: wrap; gap: 0;
          background: ${_panelBg};
          border: 1px solid var(--divider-color, #2d3451);
          border-top: none; border-radius: 0 0 16px 16px;
          overflow: hidden; transition: max-height 0.3s ease;
        }
        .breakdown.collapsed { max-height: 0; }
        .breakdown.open { max-height: 400px; }
        .breakdown-item {
          flex: 1 1 50%; min-width: 140px;
          padding: 12px 16px; box-sizing: border-box;
          display: flex; align-items: center; gap: 12px;
          border-top: 1px solid var(--divider-color, #2d3451);
        }
        .breakdown-item .dot {
          width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0;
        }
        .breakdown-item .details { flex: 1; text-align: center; }
        .breakdown-item .pct {
          font-size: 20px; font-weight: bold;
          color: var(--primary-text-color, #fff);
        }
        .breakdown-item .desc {
          font-size: 12px; color: var(--secondary-text-color, #aaa);
        }
        .breakdown-item .kwh {
          font-size: 12px; color: var(--secondary-text-color, #aaa);
        }

        @media (max-width: 500px) {
          .stat-grid { grid-template-columns: 1fr 1fr; }
          .stat-chip .chip-val { font-size: 16px; }
          .stat-chip .chip-label { font-size: 9px; }
          .stat-chip { padding: 10px 10px; gap: 8px; }
        }
        @media (min-width: 1600px) {
          .stat-chip { padding: 18px 20px; }
          .stat-chip .chip-val { font-size: 24px; }
          .stat-chip .chip-label { font-size: 11px; }
          .info-main .value { font-size: 32px; }
          .breakdown-item .pct { font-size: 24px; }
        }
      </style>
      <div class="sankey-info-panel hidden" id="panel">
        <div class="info-main" id="infoMain"></div>
        <div class="expand-btn" id="expandBtn">
          <span class="expand-chevron">▼</span>
          <span class="expand-hint">tap to expand</span>
        </div>
        <div class="breakdown collapsed" id="breakdown"></div>
      </div>
    `;
    const btn = this.shadowRoot.getElementById('expandBtn');
    if (btn) {
      btn.addEventListener('click', () => this._toggleExpand());
    }
    this._updateStatsPanel();
    } catch (err) {
      console.error('Genergy SankeyPanel render error:', err);
      this.shadowRoot.innerHTML = `<div style="padding:24px;color:#E53935;font-size:13px;">⚠ Energy Flow panel failed to render</div>`;
    }
  }

  _updateStatsPanel() {
    if (!this.shadowRoot || !this._hass || !this._config.nodes) return;
    const statsEl = this.shadowRoot.getElementById('statsPanel');
    if (!statsEl) return;

    const meta = this._config.nodes || [];
    const solar = meta.find(n => n.id === 'solar');
    const load = meta.find(n => n.id === 'load');
    const batC = meta.find(n => n.id === 'bat_c');
    const batD = meta.find(n => n.id === 'bat_d');
    const gridI = meta.find(n => n.id === 'grid_i');
    const gridE = meta.find(n => n.id === 'grid_e');
    const ev = meta.find(n => n.id === 'ev');
    const ev2 = meta.find(n => n.id === 'ev2');
    const hp = meta.find(n => n.id === 'hp');

    const solarVal = solar ? this._getKwh(solar.entity_id) : 0;
    const loadVal = load ? this._getKwh(load.entity_id) : 0;
    const batCVal = batC ? this._getKwh(batC.entity_id) : 0;
    const gridEVal = gridE ? this._getKwh(gridE.entity_id, gridE.add_entities, gridE.subtract_entities) : 0;
    const gridIVal = gridI ? this._getKwh(gridI.entity_id, gridI.add_entities, gridI.subtract_entities) : 0;
    const evVal = ev ? this._getKwh(ev.entity_id) : 0;
    const ev2Val = ev2 ? this._getKwh(ev2.entity_id) : 0;
    const hpVal = hp ? this._getKwh(hp.entity_id) : 0;

    // Build 3×2 stat chips matching Sigenergy layout:
    // Row 1: Solar Produced, Load Consumed, Battery Discharged
    // Row 2: Battery Charged, Grid Imported, Grid Exported
    const batDVal = meta.find(n => n.id === 'bat_d') ? this._getKwh(meta.find(n => n.id === 'bat_d').entity_id) : 0;
    const chips = [];
    if (solar) chips.push({ node: solar, val: solarVal, icon: '☀️', label: 'Solar Produced' });
    if (load) chips.push({ node: load, val: loadVal, icon: '🏠', label: 'Load Consumed' });
    if (meta.find(n => n.id === 'bat_d')) chips.push({ node: meta.find(n => n.id === 'bat_d'), val: batDVal, icon: '🔋', label: 'Battery Discharged' });
    if (batC) chips.push({ node: batC, val: batCVal, icon: '🔋', label: 'Battery Charged' });
    if (gridI) chips.push({ node: gridI, val: gridIVal, icon: '🔌', label: 'Grid Imported' });
    if (gridE) chips.push({ node: gridE, val: gridEVal, icon: '⚡', label: 'Grid Exported' });
    // Add EV/HP only if they fit in a clean 3-column grid (max 6 for 3×2)
    if (chips.length < 6 && ev && evVal > 0.01) chips.push({ node: ev, val: evVal, icon: '🚗', label: ev2 ? 'EV 1 Charged' : 'EV Charged' });
    if (chips.length < 6 && ev2 && ev2Val > 0.01) chips.push({ node: ev2, val: ev2Val, icon: '🚗', label: 'EV 2 Charged' });
    if (chips.length < 6 && hp && hpVal > 0.01) chips.push({ node: hp, val: hpVal, icon: '🌡️', label: 'Heat Pump' });

    const fmt = (v) => v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2);

    const newStatsHtml = `
      <div class="stat-grid">
        ${chips.map(c => {
          return `
            <div class="stat-chip" data-node-id="${c.node.id}">
              <div class="chip-dot" style="background:${c.node.color}22;">
                <span>${c.icon}</span>
              </div>
              <div class="chip-info">
                <div class="chip-val">${fmt(c.val)} <span class="chip-unit">kWh</span></div>
                <div class="chip-label">${c.label}</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    // Only update DOM if values actually changed (prevents hover flash)
    const statsKey = chips.map(c => c.node.id + ':' + Math.round(c.val * 100)).join(',');
    if (statsKey !== this._lastStatsKey) {
      this._lastStatsKey = statsKey;
      statsEl.innerHTML = newStatsHtml;

      // Attach click handlers on stat chips to select/deselect nodes
      statsEl.querySelectorAll('.stat-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          const nodeId = chip.dataset.nodeId;
          if (this._selectedNode === nodeId) {
            this._selectedNode = null;
            this._expanded = false;
          } else {
            this._selectedNode = nodeId;
            this._expanded = false;
          }
          this._updatePanel();
        });
      });
    }
  }

  // Build the per-stream flow breakdown for a node and open the detail modal.
  // Uses the same seed + greedy flow allocation as the render pipeline so the
  // modal's "where it went / came from" split matches the Sankey diagram.
  _openNodeModal(node) {
    if (!node) return;
    const meta = (this._config && this._config.nodes) || [];
    const val = this._getKwh(node.entity_id, node.add_entities, node.subtract_entities);

    const minKwh = this._config.min_flow || 0.1;
    const allSources = meta.filter(n => n.type === 'source' && this._getKwh(n.entity_id, n.add_entities, n.subtract_entities) >= minKwh);
    const allDests = meta.filter(n => n.type === 'dest' && this._getKwh(n.entity_id, n.add_entities, n.subtract_entities) >= minKwh);
    const flowMatrix = this._computeFlowMatrix(allSources, allDests);

    const targets = node.type === 'source' ? (node.children || []) : (node.parents || []);
    const breakdown = targets
      .map(eid => meta.find(n => n.entity_id === eid))
      .filter(Boolean)
      .map(t => {
        const flow = node.type === 'source'
          ? ((flowMatrix[node.entity_id] || {})[t.entity_id] || 0)
          : ((flowMatrix[t.entity_id] || {})[node.entity_id] || 0);
        return { id: t.id, name: t.name, color: t.color, kwh: flow, pct: val > 0 ? (flow / val * 100) : 0 };
      })
      .filter(b => b.kwh > 0.001)
      .sort((a, b) => b.kwh - a.kwh);

    const typeMap = { solar: 'solar', load: 'home', bat_c: 'battery', bat_d: 'battery', grid_i: 'grid', grid_e: 'grid', ev: 'ev', ev2: 'ev2', hp: 'heatpump' };
    const cfg = (window.SigenergyConfig && window.SigenergyConfig.get && window.SigenergyConfig.get()) || {};
    this.dispatchEvent(new CustomEvent('genergy-modal', {
      bubbles: true,
      composed: true,
      detail: {
        type: typeMap[node.id] || 'home',
        label: node.name,
        nodeId: node.id,
        primary: val.toFixed(2) + ' kWh',
        primaryLabel: this._dateNavActive && this._dateNavLastStr ? 'Total ' + this._dateNavLastStr : 'Total today',
        color: node.color,
        direction: node.type === 'source' ? 'out' : 'in',
        breakdown,
        hass: this._hass,
        config: cfg,
      },
    }));
  }

  _updatePanel() {
    if (!this.shadowRoot) return;
    const panel = this.shadowRoot.getElementById('panel');
    const infoMain = this.shadowRoot.getElementById('infoMain');
    const breakdown = this.shadowRoot.getElementById('breakdown');
    const expandBtn = this.shadowRoot.getElementById('expandBtn');
    if (!panel || !infoMain || !breakdown || !expandBtn) return;

    if (!this._selectedNode || !this._config.nodes) {
      panel.className = 'sankey-info-panel hidden';
      return;
    }

    const meta = this._config.nodes;
    const node = meta.find(n => n.id === this._selectedNode);
    if (!node) {
      panel.className = 'sankey-info-panel hidden';
      return;
    }

    panel.className = 'sankey-info-panel visible';

    // Get the value of the selected entity
    const val = this._getKwh(node.entity_id, node.add_entities, node.subtract_entities);
    infoMain.innerHTML = `
      <div class="value">${val.toFixed(2)} <span class="unit">kWh</span></div>
      <div class="label">${node.name}</div>
    `;

    // Build breakdown — show children if source, parents if destination
    const targets = node.type === 'source' ? (node.children || []) : (node.parents || []);
    const targetNodes = targets.map(eid => meta.find(n => n.entity_id === eid)).filter(Boolean);

    if (targetNodes.length === 0) {
      expandBtn.style.display = 'none';
      breakdown.innerHTML = '';
      breakdown.className = 'breakdown collapsed';
      return;
    }

    expandBtn.style.display = '';
    expandBtn.className = this._expanded ? 'expand-btn expanded' : 'expand-btn';

    const minKwh = this._config.min_flow || 0.1;
    const allSources = meta.filter(n => n.type === 'source' && this._getKwh(n.entity_id, n.add_entities, n.subtract_entities) >= minKwh);
    const allDests = meta.filter(n => n.type === 'dest' && this._getKwh(n.entity_id, n.add_entities, n.subtract_entities) >= minKwh);
    const flowMatrix = this._computeFlowMatrix(allSources, allDests);

    // Now extract flows for the selected node
    const selectedVal = val;
    const targetNodes2 = targets.map(eid => meta.find(n => n.entity_id === eid)).filter(Boolean);
    const targetFlows = targetNodes2.map(t => {
      let flow = 0;
      if (node.type === 'source') {
        // Source → child: look up flowMatrix[source][child]
        flow = (flowMatrix[node.entity_id] || {})[t.entity_id] || 0;
      } else {
        // Destination ← parent: look up flowMatrix[parent][dest]
        flow = (flowMatrix[t.entity_id] || {})[node.entity_id] || 0;
      }
      const pct = selectedVal > 0 ? (flow / selectedVal * 100) : 0;
      return { node: t, flow, pct };
    });

    breakdown.innerHTML = targetFlows.map(t => {
      return `
        <div class="breakdown-item">
          <div class="dot" style="background:${t.node.color}"></div>
          <div class="details">
            <div class="pct">${t.pct.toFixed(1)}%</div>
            <div class="desc">${t.node.name}</div>
            <div class="kwh">${t.flow.toFixed(2)} kWh</div>
          </div>
        </div>
      `;
    }).join('');

    breakdown.className = this._expanded ? 'breakdown open' : 'breakdown collapsed';
  }
}

// ═══════════════════════════════════════════════════════════
// Lottie Insights Card — Animated system health overview
// Uses local lottie-web with CDN fallback
// ═══════════════════════════════════════════════════════════

const _LOTTIE_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js';
let _lottiePromise = null;

function _loadLottie() {
  if (window.lottie) return Promise.resolve(window.lottie);
  if (_lottiePromise) return _lottiePromise;
  // Resolve local path: JS served from /genergy_dashboard/js/, lottie at /genergy_dashboard/frontend/
  const localUrl = (import.meta.url || '').replace('/js/', '/frontend/').replace(/\/[^/]+$/, '/lottie.min.js');
  _lottiePromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = localUrl;
    s.onload = () => resolve(window.lottie);
    s.onerror = () => {
      // Fallback to CDN if local fails
      console.warn('Genergy: local lottie-web failed, falling back to CDN');
      const s2 = document.createElement('script');
      s2.src = _LOTTIE_CDN;
      s2.onload = () => resolve(window.lottie);
      s2.onerror = () => reject(new Error('Failed to load lottie-web from both local and CDN'));
      document.head.appendChild(s2);
    };
    document.head.appendChild(s);
  });
  return _lottiePromise;
}

class SigenergyInsightsCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = {};
    this._hass = null;
    this._animations = [];
    this._rendered = false;
  }

  set hass(hass) {
    this._hass = hass;
    try {
      if (this._rendered) this._updateValues();
      else this._renderSync();
    } catch(e) { console.warn('Genergy InsightsCard hass setter error:', e); }
  }

  setConfig(config) { this._config = config; }
  static getConfigElement() { return document.createElement('div'); }
  static getStubConfig() { return {}; }
  getCardSize() { return 4; }

  connectedCallback() { if (!this._rendered) this._renderSync(); }
  disconnectedCallback() {
    this._animations.forEach(a => { try { a.destroy(); } catch(e) {} });
    this._animations = [];
    this._rendered = false;
  }

  _getInsightTiles() {
    const cfg = window.SigenergyConfig ? window.SigenergyConfig.get() : {};
    const ents = cfg.entities || {};
    const feat = cfg.features || {};
    const tiles = [];

    // 1. Battery Health
    tiles.push({
      id: 'battery',
      lottie: 'care_battery.json',
      title: 'Battery Health',
      icon: '🔋',
      getValue: () => {
        const soc = this._getVal(ents.battery_soc);
        const temp = this._getVal(ents.battery_temp);
        const parts = [];
        if (soc !== null) parts.push(`SoC: ${soc.toFixed(0)}%`);
        if (temp !== null) parts.push(`${temp.toFixed(1)}°C`);
        return parts.length ? parts.join(' · ') : 'No data';
      },
      getStatus: () => {
        const soc = this._getVal(ents.battery_soc);
        if (soc === null) return 'unknown';
        if (soc >= 60) return 'good';
        if (soc >= 30) return 'warning';
        return 'critical';
      }
    });

    // 2. Capacity Assessment
    tiles.push({
      id: 'capacity',
      lottie: 'care_capacity.json',
      title: 'Capacity',
      icon: '⚡',
      getValue: () => {
        const cap = this._getVal(ents.battery_capacity);
        const maxSoc = this._getVal(ents.battery_max_soc);
        const minSoc = this._getVal(ents.battery_min_soc);
        const parts = [];
        if (cap !== null) parts.push(`${cap.toFixed(1)} kWh`);
        if (maxSoc !== null && minSoc !== null) parts.push(`Range: ${minSoc.toFixed(0)}–${maxSoc.toFixed(0)}%`);
        return parts.length ? parts.join(' · ') : 'No data';
      },
      getStatus: () => {
        const cap = this._getVal(ents.battery_capacity);
        return cap !== null ? 'good' : 'unknown';
      }
    });

    // 3. Environmental Impact
    tiles.push({
      id: 'environmental',
      lottie: 'care_environmental.json',
      title: 'Environment',
      icon: '🌱',
      getValue: () => {
        const solar = this._getValKWh(ents.solar_energy_today);
        const gridExp = this._getValKWh(ents.grid_export_today);
        const parts = [];
        if (solar !== null) parts.push(`Solar: ${solar.toFixed(1)} kWh`);
        if (gridExp !== null) parts.push(`Exported: ${gridExp.toFixed(1)} kWh`);
        return parts.length ? parts.join(' · ') : 'No data';
      },
      getStatus: () => {
        const solar = this._getValKWh(ents.solar_energy_today);
        if (solar === null) return 'unknown';
        if (solar > 5) return 'good';
        if (solar > 1) return 'warning';
        return 'critical';
      }
    });

    // 4. Equipment Status
    tiles.push({
      id: 'equipment',
      lottie: 'care_equipment.json',
      title: 'Equipment',
      icon: '🔧',
      getValue: () => {
        const invTemp = this._getVal(ents.inverter_temp) || this._getVal(ents.inverter_internal_temp);
        const gridFreq = this._getVal(ents.grid_frequency);
        const parts = [];
        if (invTemp !== null) parts.push(`Inv: ${invTemp.toFixed(1)}°C`);
        if (gridFreq !== null) parts.push(`${gridFreq.toFixed(2)} Hz`);
        return parts.length ? parts.join(' · ') : 'All systems OK';
      },
      getStatus: () => {
        const invTemp = this._getVal(ents.inverter_temp) || this._getVal(ents.inverter_internal_temp);
        if (invTemp === null) return 'good';
        if (invTemp < 45) return 'good';
        if (invTemp < 55) return 'warning';
        return 'critical';
      }
    });

    // 5. Network / Grid
    tiles.push({
      id: 'network',
      lottie: 'care_network.json',
      title: 'Grid',
      icon: '🌐',
      getValue: () => {
        const voltage = this._getVal(ents.grid_voltage);
        const freq = this._getVal(ents.grid_frequency);
        const parts = [];
        if (voltage !== null) parts.push(`${voltage.toFixed(1)} V`);
        if (freq !== null) parts.push(`${freq.toFixed(2)} Hz`);
        return parts.length ? parts.join(' · ') : 'Connected';
      },
      getStatus: () => {
        const v = this._getVal(ents.grid_voltage);
        if (v === null) return 'good';
        if (v >= 207 && v <= 253) return 'good';
        return 'warning';
      }
    });

    // 6. Revenue / Financial
    tiles.push({
      id: 'revenue',
      lottie: 'care_revenue.json',
      title: 'Revenue',
      icon: '💰',
      getValue: () => {
        const cur = cfg.pricing?.currency || '€';
        const savings = this._getVal(ents.emhass_savings_today);
        const cost = this._getVal(ents.emhass_net_cost_today);
        // Fallback to configured daily cost entities, then HA Energy Dashboard defaults
        const _importId = ents.grid_import_cost_today || 'sensor.imported_energy_total_cost';
        const _exportId = ents.grid_export_revenue_today || 'sensor.exported_energy_total_compensation';
        const importCost = savings === null && cost === null ? this._getVal(_importId) : null;
        const exportComp = savings === null && cost === null ? this._getVal(_exportId) : null;
        const parts = [];
        const money = (v) => (v < 0 ? '-' : '') + cur + Math.abs(v).toFixed(2);
        if (savings !== null) parts.push(`Saved: ${money(savings)}`);
        if (cost !== null) parts.push(`Cost: ${money(cost)}`);
        if (importCost !== null) parts.push(`Import: ${cur}${importCost.toFixed(2)}`);
        if (exportComp !== null) parts.push(`Export: ${cur}${exportComp.toFixed(2)}`);
        return parts.length ? parts.join(' · ') : 'No data';
      },
      getStatus: () => {
        const savings = this._getVal(ents.emhass_savings_today);
        const _exportId = ents.grid_export_revenue_today || 'sensor.exported_energy_total_compensation';
        const exportComp = savings === null ? this._getVal(_exportId) : null;
        const v = savings ?? exportComp;
        if (v === null) return 'unknown';
        if (v > 0) return 'good';
        return 'warning';
      }
    });

    return tiles;
  }

  _getVal(entityId) {
    if (!this._hass || !entityId) return null;
    const s = this._hass.states[entityId];
    if (!s || s.state === 'unavailable' || s.state === 'unknown') return null;
    const v = parseFloat(s.state);
    return isNaN(v) ? null : v;
  }

  _getValKWh(entityId) {
    if (!this._hass || !entityId) return null;
    const s = this._hass.states[entityId];
    if (!s || s.state === 'unavailable' || s.state === 'unknown') return null;
    const v = parseFloat(s.state);
    if (isNaN(v)) return null;
    const unit = (s.attributes?.unit_of_measurement || 'kWh').toString().trim();
    if (unit === 'MWh') return v * 1000;
    if (unit === 'Wh' || unit === 'W') return v / 1000;
    if (unit === 'kW' || unit === 'KW') return v;          // kW ≈ kWh for display
    if (unit === 'MW') return v * 1000;
    return v;
  }

  /** Return {value, unit} for a power entity, normalised for display.
   *  Reads the sensor's unit_of_measurement and auto-scales to W or kW. */
  _getValPower(entityId) {
    if (!this._hass || !entityId) return null;
    const s = this._hass.states[entityId];
    if (!s || s.state === 'unavailable' || s.state === 'unknown') return null;
    const raw = parseFloat(s.state);
    if (isNaN(raw)) return null;
    const unit = (s.attributes?.unit_of_measurement || 'W').toString().trim();
    // Normalise to watts
    let w = raw;
    if (unit === 'kW' || unit === 'KW') w = raw * 1000;
    else if (unit === 'MW') w = raw * 1000000;
    // Auto-scale for display
    const abs = Math.abs(w);
    if (abs >= 1000) return { value: w / 1000, unit: ' kW', decimals: 2 };
    return { value: w, unit: ' W', decimals: 0 };
  }

  _statusColor(status) {
    const isDark = (window._sigenergyResolveTheme ? window._sigenergyResolveTheme(this._hass) : 'dark') === 'dark';
    switch (status) {
      case 'good': return isDark ? '#2ecc71' : '#27ae60';
      case 'warning': return isDark ? '#f39c12' : '#e67e22';
      case 'critical': return isDark ? '#e74c3c' : '#c0392b';
      default: return isDark ? '#8892a4' : '#7f8c8d';
    }
  }

  async _render() {
    this._renderSync();
  }

  _renderSync() {
    if (this._rendered) return;
    try {
      const isDark = (window._sigenergyResolveTheme ? window._sigenergyResolveTheme(this._hass) : 'dark') === 'dark';
      const tiles = this._getInsightTiles();

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; }
        ha-card {
          border-radius: 16px !important;
          overflow: hidden !important;
          border: 1px solid ${isDark ? 'rgba(0,212,184,0.12)' : 'rgba(0,0,0,0.06)'} !important;
          background: ${isDark ? 'linear-gradient(135deg, rgba(18,24,40,0.95) 0%, rgba(26,31,46,0.98) 50%, rgba(20,28,42,0.95) 100%)' : 'rgba(255,255,255,0.92)'} !important;
          box-shadow: ${isDark ? '0 4px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.04)' : '0 2px 12px rgba(0,0,0,0.06)'} !important;
        }
        .insights-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          padding: 16px;
        }
        @media (max-width: 800px) {
          .insights-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 480px) {
          .insights-grid { gap: 8px; padding: 10px; }
          .insights-grid .insight-tile { padding: 10px 8px; }
          .insights-grid .lottie-container, .insights-grid .fallback-icon { width: 60px; height: 55px; }
          .insights-grid .tile-title { font-size: 12px; }
          .insights-grid .tile-value { font-size: 10px; }
        }
        @media (max-width: 300px) {
          .insights-grid { grid-template-columns: 1fr; }
        }
        @media (min-width: 1600px) {
          .insights-grid { gap: 16px; padding: 20px; }
          .insight-tile { padding: 20px; border-radius: 20px; }
          .tile-title { font-size: 15px; }
          .tile-value { font-size: 13px; }
          .lottie-container { width: 96px; height: 88px; }
          .card-header { font-size: 18px; padding: 20px 20px 0; }
        }
        .insight-tile {
          background: ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)'};
          border-radius: 16px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          transition: transform 0.2s, box-shadow 0.2s;
          cursor: pointer;
          border: 1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'};
          position: relative;
          overflow: hidden;
        }
        .insight-tile:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 16px ${isDark ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.1)'};
        }
        .insight-tile:active {
          transform: translateY(0);
        }
        .lottie-container {
          width: 80px;
          height: 73px;
          margin-bottom: 8px;
          border-radius: 12px;
          overflow: hidden;
        }
        .fallback-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 80px;
          height: 73px;
          font-size: 36px;
          border-radius: 12px;
          background: ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)'};
        }
        .tile-title {
          font-size: 13px;
          font-weight: 600;
          color: ${isDark ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.85)'};
          margin-bottom: 4px;
        }
        .tile-value {
          font-size: 11px;
          color: ${isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.55)'};
          line-height: 1.4;
        }
        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          margin-bottom: 6px;
          transition: background 0.3s;
        }
        .status-dot.pulse {
          animation: dotPulse 2s ease-in-out infinite;
        }
        @keyframes dotPulse {
          0%, 100% { box-shadow: 0 0 0 0 currentColor; }
          50% { box-shadow: 0 0 6px 3px currentColor; }
        }
        .card-header {
          padding: 16px 16px 0;
          font-size: 16px;
          font-weight: 600;
          color: ${isDark ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.85)'};
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .card-header-icon {
          font-size: 20px;
        }
        .sparkline-container {
          width: 100%;
          height: 28px;
          margin-top: 6px;
          opacity: 0.7;
        }
        .sparkline-container svg {
          width: 100%;
          height: 100%;
        }
        .expand-chevron {
          font-size: 10px;
          color: ${isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'};
          transition: transform 0.2s, color 0.2s;
          margin-top: 4px;
        }
        .insight-tile:hover .expand-chevron {
          color: ${isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.5)'};
        }
        .tile-detail {
          max-height: 0;
          overflow: hidden;
          transition: max-height 0.3s ease, opacity 0.3s ease, margin 0.3s ease;
          opacity: 0;
          width: 100%;
          margin-top: 0;
        }
        .tile-detail.open {
          max-height: 200px;
          opacity: 1;
          margin-top: 8px;
        }
        .tile-detail-inner {
          font-size: 11px;
          color: ${isDark ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.5)'};
          line-height: 1.5;
          padding-top: 8px;
          border-top: 1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'};
          text-align: left;
        }
        .detail-row {
          display: flex;
          justify-content: space-between;
          padding: 2px 0;
        }
        .detail-label { opacity: 0.7; }
        .detail-value { font-weight: 500; }
        .insight-tile.expanded .expand-chevron {
          transform: rotate(180deg);
        }
      </style>
      <ha-card>
        <div class="card-header">
          <span class="card-header-icon">📊</span>
          System Insights
        </div>
        <div class="insights-grid">
          ${tiles.map(t => `
            <div class="insight-tile" data-tile="${t.id}">
              <div class="status-dot" data-status="${t.id}"></div>
              <div class="lottie-container" id="lottie-${t.id}"></div>
              <div class="tile-title">${t.title}</div>
              <div class="tile-value" data-value="${t.id}"></div>
              <div class="sparkline-container" data-sparkline="${t.id}"></div>
              <div class="expand-chevron">▼</div>
              <div class="tile-detail" data-detail="${t.id}">
                <div class="tile-detail-inner" data-detail-inner="${t.id}"></div>
              </div>
            </div>
          `).join('')}
        </div>
      </ha-card>
    `;

    // Add click-to-expand listeners
    this.shadowRoot.querySelectorAll('.insight-tile').forEach(tile => {
      tile.addEventListener('click', () => {
        const id = tile.dataset.tile;
        const detail = tile.querySelector('.tile-detail');
        const isOpen = tile.classList.contains('expanded');
        if (isOpen) {
          tile.classList.remove('expanded');
          detail.classList.remove('open');
        } else {
          tile.classList.add('expanded');
          detail.classList.add('open');
          this._populateDetail(id);
        }
      });
    });

    this._rendered = true;
    this._updateValues();
    this._renderSparklines();

    // Load Lottie animations asynchronously (non-blocking)
    this._loadAnimations(tiles).catch(e => {
      console.warn('Genergy: Lottie animation loading failed', e);
    });
    } catch(e) {
      console.warn('Genergy: InsightsCard render failed', e);
    }
  }

  async _loadAnimations(tiles) {
    const lottiePath = _SIGENERGY_SCRIPT_DIR + 'images/lottie/';
    const isDark = (window._sigenergyResolveTheme ? window._sigenergyResolveTheme(this._hass) : 'dark') === 'dark';

    // Load lottie-web and initialize animations
    try {
      const lottieLib = await _loadLottie();
      this._animations.forEach(a => { try { a.destroy(); } catch(e) {} });
      this._animations = [];

      for (const tile of tiles) {
        const container = this.shadowRoot.getElementById('lottie-' + tile.id);
        if (!container) continue;

        try {
          // Use light theme Lottie variants when in light mode
          const lottieFile = !isDark ? tile.lottie.replace('.json', '_light.json') : tile.lottie;
          let resp = await fetch(lottiePath + lottieFile);
          if (!resp.ok) resp = await fetch(lottiePath + tile.lottie);
          if (!resp.ok) continue;
          const animData = await resp.json();

          const anim = lottieLib.loadAnimation({
            container: container,
            renderer: 'svg',
            loop: true,
            autoplay: true,
            animationData: animData,
          });
          this._animations.push(anim);
        } catch(e) {
          const pngPath = _SIGENERGY_SCRIPT_DIR + 'images/care_' + tile.id + '.png';
          container.innerHTML = `<img src="${pngPath}" style="width:80px;height:80px;object-fit:contain;" onerror="this.outerHTML='<div class=fallback-icon>${tile.icon}</div>'">`;
        }
      }
    } catch(e) {
      console.warn('Genergy: lottie-web failed to load, using fallback icons', e);
      for (const tile of tiles) {
        const container = this.shadowRoot.getElementById('lottie-' + tile.id);
        if (container) {
          const pngPath = _SIGENERGY_SCRIPT_DIR + 'images/care_' + tile.id + '.png';
          container.innerHTML = `<img src="${pngPath}" style="width:80px;height:80px;object-fit:contain;" onerror="this.outerHTML='<div class=fallback-icon>${tile.icon}</div>'">`;
        }
      }
    }

    this._updateValues();
  }

  _renderSparklines() {
    const cfg = window.SigenergyConfig ? window.SigenergyConfig.get() : {};
    const ents = cfg.entities || {};
    const sparkMap = {
      battery: ents.battery_soc,
      environmental: ents.solar_energy_today || ents.solar_power,
      equipment: ents.inverter_temp || ents.inverter_internal_temp,
      network: ents.grid_voltage,
      revenue: ents.emhass_savings_today
    };

    const isDark = (window._sigenergyResolveTheme ? window._sigenergyResolveTheme(this._hass) : 'dark') === 'dark';

    for (const [tileId, entityId] of Object.entries(sparkMap)) {
      if (!entityId || !this._hass) continue;
      const container = this.shadowRoot?.querySelector(`[data-sparkline="${tileId}"]`);
      if (!container) continue;

      const stateObj = this._hass.states[entityId];
      if (!stateObj) continue;

      // Use a simple approach - generate sparkline from recent attribute history if available
      // Otherwise just show a flat line at current value
      const val = parseFloat(stateObj.state);
      if (isNaN(val)) continue;

      const statusColor = this._statusColor(this._getInsightTiles().find(t => t.id === tileId)?.getStatus() || 'unknown');
      this._fetchSparklineData(entityId, container, statusColor, isDark);
    }
  }

  async _fetchSparklineData(entityId, container, color, isDark) {
    try {
      const token = this._hass?.auth?.data?.access_token;
      if (!token) return;

      const end = new Date().toISOString();
      const start = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const url = `/api/history/period/${start}?filter_entity_id=${entityId}&end_time=${end}&minimal_response&no_attributes`;

      const resp = await this._hass.callApi('GET', `history/period/${start}?filter_entity_id=${entityId}&end_time=${end}&minimal_response&no_attributes`);
      if (!resp || !resp[0] || resp[0].length < 2) return;

      const points = resp[0]
        .map(p => parseFloat(p.s || p.state))
        .filter(v => !isNaN(v));

      if (points.length < 2) return;

      // Downsample to ~30 points max
      const step = Math.max(1, Math.floor(points.length / 30));
      const sampled = [];
      for (let i = 0; i < points.length; i += step) sampled.push(points[i]);
      if (sampled.length < 2) return;

      const min = Math.min(...sampled);
      const max = Math.max(...sampled);
      const range = max - min || 1;
      const w = 100;
      const h = 28;
      const pad = 2;

      const pathPoints = sampled.map((v, i) => {
        const x = (i / (sampled.length - 1)) * w;
        const y = pad + (1 - (v - min) / range) * (h - 2 * pad);
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(' ');

      // Fill path (area under curve)
      const lastX = w;
      const fillPath = pathPoints + ` L${lastX},${h} L0,${h} Z`;

      container.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
        <defs><linearGradient id="sg-${entityId.replace(/\./g, '_')}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.3"/>
          <stop offset="100%" stop-color="${color}" stop-opacity="0.02"/>
        </linearGradient></defs>
        <path d="${fillPath}" fill="url(#sg-${entityId.replace(/\./g, '_')})" />
        <path d="${pathPoints}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
      </svg>`;
    } catch (e) {
      // Sparklines are optional — fail silently
    }
  }

  _populateDetail(tileId) {
    const inner = this.shadowRoot?.querySelector(`[data-detail-inner="${tileId}"]`);
    if (!inner) return;

    const cfg = window.SigenergyConfig ? window.SigenergyConfig.get() : {};
    const ents = cfg.entities || {};
    const rows = [];

    const addRow = (label, entityId, unit, decimals, useKWhConvert, usePowerConvert) => {
      if (usePowerConvert) {
        const p = this._getValPower(entityId);
        if (p !== null) rows.push({ label, value: p.value.toFixed(p.decimals) + p.unit });
        return;
      }
      const v = useKWhConvert ? this._getValKWh(entityId) : this._getVal(entityId);
      if (v !== null) rows.push({ label, value: v.toFixed(decimals ?? 1) + (unit || '') });
    };

    switch (tileId) {
      case 'battery':
        addRow('State of Charge', ents.battery_soc, '%', 0);
        addRow('Temperature', ents.battery_temp, '°C', 1);
        addRow('Voltage', ents.battery_voltage, ' V', 1);
        addRow('Current', ents.battery_current, ' A', 2);
        addRow('Power', ents.battery_power, null, null, false, true);
        addRow('Capacity', ents.battery_capacity, ' kWh', 1);
        addRow('Max SoC', ents.battery_max_soc, '%', 0);
        addRow('Min SoC', ents.battery_min_soc, '%', 0);
        addRow('Cycles', ents.battery_cycles, '', 0);
        break;
      case 'capacity':
        addRow('Total Capacity', ents.battery_capacity, ' kWh', 1);
        addRow('Max SoC Limit', ents.battery_max_soc, '%', 0);
        addRow('Min SoC Limit', ents.battery_min_soc, '%', 0);
        addRow('Charge Power', ents.battery_charge_power, null, null, false, true);
        addRow('Discharge Power', ents.battery_discharge_power, null, null, false, true);
        break;
      case 'environmental':
        addRow('Solar Today', ents.solar_energy_today, ' kWh', 1, true);
        addRow('Grid Export', ents.grid_export_today, ' kWh', 1, true);
        addRow('Grid Import', ents.grid_import_today, ' kWh', 1, true);
        addRow('Self-Sufficiency', ents.self_sufficiency, '%', 0);
        addRow('Solar Power Now', ents.solar_power, null, null, false, true);
        break;
      case 'equipment':
        addRow('Inverter Temp', ents.inverter_temp || ents.inverter_internal_temp, '°C', 1);
        addRow('Inverter Power', ents.inverter_active_power, null, null, false, true);
        addRow('Grid Frequency', ents.grid_frequency, ' Hz', 2);
        break;
      case 'network':
        addRow('Voltage', ents.grid_voltage, ' V', 1);
        addRow('Frequency', ents.grid_frequency, ' Hz', 2);
        addRow('Grid Power', ents.grid_active_power || ents.grid_power, null, null, false, true);
        addRow('Import Today', ents.grid_import_today, ' kWh', 1, true);
        addRow('Export Today', ents.grid_export_today, ' kWh', 1, true);
        break;
      case 'revenue': {
        const cur = ' ' + (cfg.pricing?.currency || '€');
        addRow('Savings Today', ents.emhass_savings_today, cur, 2);
        addRow('Net Cost', ents.emhass_net_cost_today, cur, 2);
        addRow('Import Cost', ents.grid_import_cost_today || ents.emhass_import_cost_daily || 'sensor.imported_energy_total_cost', cur, 2);
        addRow('Export Revenue', ents.grid_export_revenue_today || ents.emhass_export_earnings_daily || 'sensor.exported_energy_total_compensation', cur, 2);
        break;
      }
    }

    if (rows.length === 0) {
      inner.innerHTML = '<div style="text-align:center;opacity:0.5;">No detailed data available</div>';
    } else {
      inner.innerHTML = rows.map(r =>
        `<div class="detail-row"><span class="detail-label">${r.label}</span><span class="detail-value">${r.value}</span></div>`
      ).join('');
    }
  }

  _updateValues() {
    if (!this.shadowRoot) return;
    const tiles = this._getInsightTiles();
    for (const tile of tiles) {
      const valEl = this.shadowRoot.querySelector(`[data-value="${tile.id}"]`);
      if (valEl) valEl.textContent = tile.getValue();
      const statusEl = this.shadowRoot.querySelector(`[data-status="${tile.id}"]`);
      if (statusEl) {
        const status = tile.getStatus();
        statusEl.style.background = this._statusColor(status);
        statusEl.style.color = this._statusColor(status);
        if (status === 'critical') statusEl.classList.add('pulse');
        else statusEl.classList.remove('pulse');
      }
    }
  }
}

// ═══════════════════════════════════════════════════════════
// Device Card — Battery Stack Visualization
// ═══════════════════════════════════════════════════════════

class SigenergyDeviceCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = {};
    this._hass = null;
    this._expanded = {};  // track expanded state per device
    this._cardWidth = 999;
    this._ro = null;
    this._rafId = null;
    this._hasRendered = false;
    this._lastRenderKey = '';
  }

  /**
   * Check which required HACS frontend cards are missing.
   * Returns an array of { name, tag, hacs, purpose, owner, repository } objects.
   */
  _checkPrerequisites() {
    const REQUIRED_CARDS = [
      { name: 'Layout Card', tag: 'layout-card', hacs: 'layout-card', owner: 'thomasloven', repository: 'lovelace-layout-card', purpose: 'Responsive grid layout' },
      { name: 'ApexCharts Card', tag: 'apexcharts-card', hacs: 'apexcharts-card', owner: 'RomRider', repository: 'apexcharts-card', purpose: 'Energy time-series charts' },
      { name: 'Mushroom Cards', tag: 'mushroom-template-card', hacs: 'mushroom', owner: 'piitaya', repository: 'lovelace-mushroom', purpose: 'Status pills and cards' },
      { name: 'Card Mod', tag: 'mod-card', hacs: 'lovelace-card-mod', owner: 'thomasloven', repository: 'lovelace-card-mod', purpose: 'CSS styling injection' },
    ];
    const missing = [];
    for (const card of REQUIRED_CARDS) {
      if (!customElements.get(card.tag)) {
        missing.push(card);
      }
    }
    return missing;
  }

  connectedCallback() {
    if (!this._ro) {
      this._ro = new ResizeObserver(entries => {
        var w = entries[0]?.contentRect?.width || 999;
        if ((w < 380) !== (this._cardWidth < 380)) {
          this._cardWidth = w;
          this._render();
        } else {
          this._cardWidth = w;
        }
      });
      this._ro.observe(this);
    }
  }

  disconnectedCallback() {
    if (this._ro) { this._ro.disconnect(); this._ro = null; }
  }

  set hass(hass) {
    this._hass = hass;
    // Show loading skeleton on first render before hass is ready
    if (!this._hasRendered && !hass) {
      this._showSkeleton();
      return;
    }
    // Only re-render if entity values actually changed (prevents hover flash)
    if (this._rafId) cancelAnimationFrame(this._rafId);
    this._rafId = requestAnimationFrame(() => {
      this._rafId = null;
      if (this._shouldRerender()) this._render();
    });
  }

  _shouldRerender() {
    const store = window.SigenergyConfig;
    const packs = store ? store.getFeature('battery_packs') : (this._config.battery_packs || 2);
    const parts = [];
    // Inverter power
    const invEnt = this._config.inverter_power || (store ? store.getEntity('inverter_output_power') : '');
    const invS = invEnt && this._hass.states[invEnt];
    parts.push(invS ? Math.round(parseFloat(invS.state) * 10) : 0);
    // Pack SoCs + expanded state
    for (let p = 1; p <= packs; p++) {
      const pe = store ? store.getEntity('battery_pack' + p + '_soc') : null;
      const ps = pe && this._hass.states[pe];
      parts.push(ps ? Math.round(parseFloat(ps.state) * 10) : 0);
      parts.push(this._expanded['battery' + p] ? 1 : 0);
    }
    parts.push(this._expanded['inverter'] ? 1 : 0);
    parts.push(this._cardWidth < 380 ? 1 : 0);
    const key = parts.join(',');
    if (key === this._lastRenderKey) return false;
    this._lastRenderKey = key;
    return true;
  }

  _showSkeleton() {
    if (!this.shadowRoot) return;
    const _t = 'dark'; // default to dark before knowing theme
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; }
        .skeleton-card { background: var(--ha-card-background, #1a1f2e); border-radius: 16px; padding: 20px; }
        .skeleton-line { background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 8px; }
        .skeleton-img { width: 60%; height: 200px; margin: 0 auto 16px; }
        .skeleton-pill { width: 140px; height: 50px; margin: 8px; display: inline-block; }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
      </style>
      <div class="skeleton-card">
        <div class="skeleton-line skeleton-img"></div>
        <div style="text-align:center">
          <div class="skeleton-line skeleton-pill"></div>
          <div class="skeleton-line skeleton-pill"></div>
          <div class="skeleton-line skeleton-pill"></div>
        </div>
      </div>`;
  }

  setConfig(config) { this._config = config; }
  static getConfigElement() { return document.createElement('div'); }
  static getStubConfig() { return {}; }
  getCardSize() { return 8; }

  _getVal(entityId) {
    if (!this._hass || !entityId) return null;
    const s = this._hass.states[entityId];
    if (!s || s.state === 'unavailable' || s.state === 'unknown') return null;
    return parseFloat(s.state);
  }

  // Get a power entity value normalized to Watts (handles sensors that report in W, kW, or MW)
  _getPowerInWatts(entityId) {
    if (!this._hass || !entityId) return null;
    const s = this._hass.states[entityId];
    if (!s || s.state === 'unavailable' || s.state === 'unknown') return null;
    const v = parseFloat(s.state);
    if (isNaN(v)) return null;
    const unit = (s.attributes.unit_of_measurement || '').toLowerCase();
    if (unit === 'kw') return v * 1000;
    if (unit === 'mw') return v * 1000000;
    return v;
  }

  _fmtPower(w) {
    if (w === null) return '— W';
    const store = window.SigenergyConfig;
    const dps = store ? (store.getDisplay('decimal_places') ?? 1) : 1;
    const abs = Math.abs(w);
    return abs >= 1000 ? (abs / 1000).toFixed(Math.max(dps, 1)) + ' kW' : abs.toFixed(0) + ' W';
  }

  _socColor(soc) {
    if (soc === null) return '#8892a4';
    const store = window.SigenergyConfig;
    const highThreshold = store ? (store.getDisplay('soc_ring_high') ?? 60) : 60;
    const lowThreshold = store ? (store.getDisplay('soc_ring_low') ?? 40) : 40;
    if (soc >= highThreshold) return '#2ecc71';
    if (soc >= lowThreshold) return '#e67e22';
    return '#e74c3c';
  }

  _socRingColor(soc) {
    if (soc === null) return '#8892a4';
    const store = window.SigenergyConfig;
    const highThreshold = store ? (store.getDisplay('soc_ring_high') ?? 60) : 60;
    const lowThreshold = store ? (store.getDisplay('soc_ring_low') ?? 40) : 40;
    if (soc >= highThreshold) return '#2ecc71';
    if (soc >= lowThreshold) return '#e67e22';
    return '#e74c3c';
  }

  _socIcon(soc) {
    if (soc === null) return '🔋';
    if (soc > 80) return '🟢';
    if (soc > 50) return '🟢';
    if (soc > 20) return '🟠';
    return '🔴';
  }


  _render() {
    if (!this._hass) return;
    this._hasRendered = true;
    try {
      this._renderImpl();
    } catch (err) {
      console.error('[Genergy DeviceCard] Render error:', err);
      this.shadowRoot.innerHTML = '<div style="background:var(--ha-card-background,#1a1f2e);border-radius:16px;padding:20px;color:var(--primary-text-color,#fff);text-align:center;">' +
        '<div style="font-size:24px;margin-bottom:8px;">⚠️</div>' +
        '<div style="font-size:14px;font-weight:600;margin-bottom:4px;">Battery System Error</div>' +
        '<div style="font-size:11px;color:#8892a4;">' + (err.message || 'Unknown error').replace(/</g, '&lt;') + '</div></div>';
    }
  }

  // Derive the shared entity prefix for a pack's detail sensors (voltage / current /
  // power / temperature / cell data) from its configured SoC entity. BMS naming
  // differs: Gobel keeps a "_view_" segment on every sibling (`..._view_soc`,
  // `..._view_voltage`), while Seplos/generic use `_state_of_charge` / `_soc` with
  // bare siblings. Old code stripped the whole matched suffix and broke on Gobel
  // (`_view_soc` → `..._` → probed `..._voltage`, which doesn't exist; the real
  // sensor is `..._view_voltage`). Fix: try each candidate suffix least-stripped
  // first and pick the first whose derived prefix actually has a sibling sensor in
  // HA; only fall back to raw stripping when none validate (keeps generic BMS working).
  _derivePackPrefix(packSocEntity) {
    if (!packSocEntity) return '';
    var self = this;
    var probe = function(pfx) {
      return !!(self._hass && (self._hass.states[pfx + 'voltage'] || self._hass.states[pfx + 'current'] || self._hass.states[pfx + 'power']));
    };
    var sfx = ['_view_soc', '_state_of_charge', '_battery_soc', '_battery_level', '_soc_percent', '_soc'];
    var byLen = sfx.slice().sort(function(a, b) { return a.length - b.length; });
    for (var i = 0; i < byLen.length; i++) {
      if (packSocEntity.endsWith(byLen[i])) {
        var cand = packSocEntity.slice(0, -byLen[i].length) + '_';
        if (probe(cand)) return cand;
      }
    }
    // No sibling validated — preserve original priority-order behaviour.
    for (var j = 0; j < sfx.length; j++) {
      if (packSocEntity.endsWith(sfx[j])) return packSocEntity.slice(0, -sfx[j].length) + '_';
    }
    var lu = packSocEntity.lastIndexOf('_');
    return lu > 0 ? packSocEntity.slice(0, lu + 1) : '';
  }

  _buildDetailPanels(np, _t) {
    var self = this;
    var store = window.SigenergyConfig;
    var panels = '';
    var panelStyle = _t === 'light'
      ? 'background:var(--card-background-color,#fff);border:1px solid var(--divider-color,#e0e0e0);border-radius:12px;padding:12px 16px;margin:8px 4px;'
      : 'background:var(--card-background-color,rgba(30,35,54,0.96));border:1px solid var(--divider-color,#2d3451);border-radius:12px;padding:12px 16px;margin:8px 4px;';
    var statStyle = 'display:inline-block;text-align:center;padding:6px 10px;min-width:70px;';
    var statVal = _t === 'light'
      ? 'font-size:18px;font-weight:700;color:var(--primary-text-color,#1a1f2e);display:block;'
      : 'font-size:18px;font-weight:700;color:#fff;display:block;';
    var statLbl = _t === 'light'
      ? 'font-size:10px;color:var(--secondary-text-color,#666);text-transform:uppercase;letter-spacing:1px;'
      : 'font-size:10px;color:#8892a4;text-transform:uppercase;letter-spacing:1px;';
    var headerStyle = _t === 'light'
      ? 'font-size:14px;font-weight:700;color:var(--primary-text-color,#1a1f2e);margin-bottom:8px;letter-spacing:1px;'
      : 'font-size:14px;font-weight:700;color:#e0e4ec;margin-bottom:8px;letter-spacing:1px;';;
    var dps = store ? (store.getDisplay('decimal_places') ?? 1) : 1; // user-configurable decimal places

    var fmtEntity = function(eid, decimals, unit) {
      if (!self._hass || !eid) return '—';
      var s = self._hass.states[eid];
      if (!s || s.state === 'unavailable' || s.state === 'unknown') return '—';
      var v = parseFloat(s.state);
      if (isNaN(v)) return s.state;
      // Unit-aware: if caller expects W but entity reports kW, convert
      var entityUnit = (s.attributes.unit_of_measurement || '').toLowerCase();
      if (unit === 'W' || unit === 'w') {
        if (entityUnit === 'kw') { v = v * 1000; }
        else if (entityUnit === 'mw') { v = v * 1000000; }
      }
      return v.toFixed(decimals !== undefined ? decimals : 1) + (unit || '');
    };

    if (this._expanded['inverter']) {
      // FIX(bug4): Read entity IDs from config store instead of hardcoding Deye names
      var invTemp = store ? store.getEntity('inverter_temp') : '';
      var invIntTemp = store ? store.getEntity('inverter_internal_temp') : '';
      var invOutput = store ? store.getEntity('inverter_output_power') : '';
      var invRated = store ? store.getEntity('inverter_rated_power') : '';
      var pvOne = store ? store.getEntity('pv1_power') : '';
      var pvTwo = store ? store.getEntity('pv2_power') : '';
      var pvStrings = store ? (store.getFeature && store.getFeature('pv_strings')) || 2 : 2;
      var gridV = store ? store.getEntity('grid_voltage') : '';
      var gridHz = store ? store.getEntity('grid_frequency') : '';
      var gridVL2 = store ? store.getEntity('grid_voltage_l2') : '';
      var gridVL3 = store ? store.getEntity('grid_voltage_l3') : '';
      var threePhase = store ? (store.getFeature && store.getFeature('three_phase')) : false;
      panels += '<div style="' + panelStyle + '">';
      panels += '<div style="' + headerStyle + '">⚡ Inverter Details</div>';
      panels += '<div style="display:flex;flex-wrap:wrap;gap:4px;">';
      panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + fmtEntity(invTemp || invIntTemp, dps, '°C') + '</span><span style="' + statLbl + '">Temperature</span></div>';
      panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + fmtEntity(invOutput, 0, 'W') + '</span><span style="' + statLbl + '">Output</span></div>';
      panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + (function() {
        if (!invRated || fmtEntity(invRated, 0, '') === '—') return '—';
        var rs = self._hass.states[invRated]; if (!rs) return '—';
        var rv = parseFloat(rs.state); if (isNaN(rv)) return '—';
        var ru = (rs.attributes.unit_of_measurement || '').toLowerCase();
        if (ru === 'kw') return rv.toFixed(dps) + 'kW';
        if (ru === 'mw') return (rv * 1000).toFixed(dps) + 'kW';
        return (rv / 1000).toFixed(dps) + 'kW';
      })() + '</span><span style="' + statLbl + '">Rated</span></div>';
      for (var pvi = 1; pvi <= pvStrings; pvi++) {
        var pvEnt = store ? store.getEntity('pv' + pvi + '_power') : (pvi === 1 ? pvOne : pvi === 2 ? pvTwo : '');
        if (pvEnt) {
          panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + fmtEntity(pvEnt, 0, 'W') + '</span><span style="' + statLbl + '">PV' + pvi + '</span></div>';
        }
      }
      if (threePhase && gridVL2 && gridVL3) {
        panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + fmtEntity(gridV, dps, 'V') + '</span><span style="' + statLbl + '">Grid L1</span></div>';
        panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + fmtEntity(gridVL2, dps, 'V') + '</span><span style="' + statLbl + '">Grid L2</span></div>';
        panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + fmtEntity(gridVL3, dps, 'V') + '</span><span style="' + statLbl + '">Grid L3</span></div>';
      } else {
        panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + fmtEntity(gridV, dps, 'V') + '</span><span style="' + statLbl + '">Grid V</span></div>';
      }
      panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + fmtEntity(gridHz, dps, 'Hz') + '</span><span style="' + statLbl + '">Grid Hz</span></div>';
      panels += '</div></div>';
    }

    for (var p = 1; p <= np; p++) {
      if (!this._expanded['battery' + p]) continue;
      var pad = p < 10 ? '0' + p : '' + p;
      // Derive battery pack entity prefix from the configured SoC entity.
      // Supports Gobel (_view_soc), Seplos/generic (_state_of_charge, _soc, _battery_level).
      var packSocEntity = store ? store.getEntity('battery_pack' + p + '_soc') : '';
      var prefix = this._derivePackPrefix(packSocEntity);
      // Optional per-pack manual entity overrides (Settings → Entities → Battery System →
      // Detail entity overrides). When set, they win over the auto-derived prefix — for
      // BMS whose sibling sensors don't follow the SoC entity's naming scheme.
      var ovEnt = function(field, derived) {
        var o = (store && store.getEntity) ? store.getEntity('battery_pack' + p + '_' + field) : '';
        return o || derived;
      };
      var cellPrefix = '';
      if (prefix) {
        cellPrefix = prefix.replace(/_view_$/, '_cell_voltage_');
      }
      var tempEntity = '';
      if (prefix) {
        tempEntity = prefix.replace(/_view_$/, '_temperature_01');
      }
      tempEntity = ovEnt('temp', tempEntity);
      panels += '<div style="' + panelStyle + '">';
      panels += '<div style="' + headerStyle + '">🔋 Battery ' + p + ' Details</div>';
      if (!packSocEntity) {
        panels += '<div style="padding:12px;color:#8892a4;font-size:12px;text-align:center;">No SoC entity configured for Pack ' + p + '.<br>Set <b>Pack ' + p + ' SoC</b> in Settings → Entities → 🔋 Battery System.</div>';
        panels += '</div>';
        continue;
      }
      panels += '<div style="display:flex;flex-wrap:wrap;gap:4px;">';
      panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + fmtEntity(prefix + 'soc', dps, '%') + '</span><span style="' + statLbl + '">SoC</span></div>';
      panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + fmtEntity(ovEnt('soh', prefix + 'soh'), dps, '%') + '</span><span style="' + statLbl + '">SoH</span></div>';
      panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + fmtEntity(ovEnt('voltage', prefix + 'voltage'), dps, 'V') + '</span><span style="' + statLbl + '">Voltage</span></div>';
      panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + fmtEntity(ovEnt('current', prefix + 'current'), dps, 'A') + '</span><span style="' + statLbl + '">Current</span></div>';
      panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + fmtEntity(ovEnt('power', prefix + 'power'), 0, 'W') + '</span><span style="' + statLbl + '">Power</span></div>';
      panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + fmtEntity(prefix + 'cycle_number', 0, '') + '</span><span style="' + statLbl + '">Cycles</span></div>';
      panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + fmtEntity(prefix + 'remain_capacity', dps, 'Ah') + '</span><span style="' + statLbl + '">Remain</span></div>';
      panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + fmtEntity(prefix + 'full_capacity', dps, 'Ah') + '</span><span style="' + statLbl + '">Full Cap</span></div>';
      // Cell voltage spread (values are in mV, convert to V)
      var fmtCellV = function(eid) {
        if (!self._hass || !eid) return '—';
        var s = self._hass.states[eid];
        if (!s || s.state === 'unavailable' || s.state === 'unknown') return '—';
        var v = parseFloat(s.state);
        if (isNaN(v)) return s.state;
        return (v / 1000).toFixed(3) + 'V';
      };
      panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + fmtCellV(cellPrefix ? cellPrefix + 'min' : '') + '</span><span style="' + statLbl + '">Cell Min</span></div>';
      panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + fmtCellV(cellPrefix ? cellPrefix + 'max' : '') + '</span><span style="' + statLbl + '">Cell Max</span></div>';
      panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + fmtEntity(cellPrefix ? cellPrefix + 'diff' : '', 0, 'mV') + '</span><span style="' + statLbl + '">Cell Diff</span></div>';
      // Temperature
      var temp1 = fmtEntity(tempEntity, dps, '°C');
      panels += '<div style="' + statStyle + '"><span style="' + statVal + '">' + temp1 + '</span><span style="' + statLbl + '">Temp</span></div>';
      panels += '</div></div>';
    }
    return panels;
  }

  _renderImpl() {
    const store = window.SigenergyConfig;
    const packs = store ? store.getFeature('battery_packs') : (this._config.battery_packs || 2);
    const battSocEntity = store ? store.getEntity('battery_soc') : '';
    const invPowerEntity = this._config.inverter_power || (store ? store.getEntity('inverter_output_power') : '') || '';
    const invPower = this._getPowerInWatts(invPowerEntity);
    const battSocFallback = this._getVal(battSocEntity);
    const packSocs = [];
    for (let p = 1; p <= packs; p++) {
      const packEntity = store ? store.getEntity('battery_pack' + p + '_soc') : null;
      const val = packEntity ? this._getVal(packEntity) : null;
      packSocs.push(val !== null ? val : battSocFallback);
    }
    const invFmt = this._fmtPower(invPower);

    // Check for missing prerequisite cards
    const missingCards = this._checkPrerequisites();
    const prereqDismissed = localStorage.getItem('genergy_prereq_dismissed_overview') === 'true';
    var prereqBanner = '';
    if (missingCards.length > 0 && !prereqDismissed) {
      prereqBanner = '<div style="background:var(--ha-card-background,linear-gradient(135deg,#1a2332,#1e2a3a));border:1px solid #f59e0b;border-radius:12px;padding:12px 16px;margin-bottom:12px;font-family:var(--ha-card-header-font-family,inherit)">' +
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><span style="font-size:18px">⚠️</span><span style="font-size:14px;font-weight:600;color:#f59e0b">Missing Required Cards</span></div>' +
        '<p style="font-size:12px;color:var(--secondary-text-color,#8892a4);margin:0 0 8px;line-height:1.4">Install these HACS plugins for the dashboard to work properly, then hard-refresh (Ctrl+Shift+R).</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">' +
        missingCards.map(function(c) {
          return '<a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=' + c.owner + '&repository=' + c.repository + '&category=plugin" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:4px;background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.3);border-radius:8px;padding:4px 10px;text-decoration:none;font-size:11px;color:#f59e0b;white-space:nowrap">' +
            '<span>' + c.name + '</span><span style="font-size:9px;opacity:0.7">↗</span></a>';
        }).join('') +
        '</div>' +
        '<div style="display:flex;gap:8px">' +
        '<button class="prereq-dismiss-overview" style="background:none;border:1px solid var(--divider-color,#4a4e5866);border-radius:8px;padding:4px 12px;font-size:11px;color:var(--secondary-text-color,#8892a4);cursor:pointer">Dismiss</button>' +
        '<a href="/dashboard-sigenergy/settings" style="display:inline-flex;align-items:center;gap:4px;background:rgba(0,212,184,0.1);border:1px solid rgba(0,212,184,0.3);border-radius:8px;padding:4px 12px;text-decoration:none;font-size:11px;color:#00d4b8">Open Settings ↗</a>' +
        '</div></div>';
    }

    /* ── Theme resolution (shared by compact + wide) ── */
    var _t = window._sigenergyResolveTheme ? window._sigenergyResolveTheme(this._hass) : 'dark';

    /* ── Compact layout for narrow cards ── */
    if (this._cardWidth < 380) {
      var self = this;
      var np = Math.max(1, Math.min(packs, 8));
      var imgSrc = _SIGENERGY_SCRIPT_DIR + 'images/1inverter' + np + 'battery.png';
      var _cBg = _t === 'light' ? '#fff' : '#1a1f2e';
      var _cText = _t === 'light' ? '#1a1f2e' : '#fff';
      var _cPillBg = _t === 'light' ? 'rgba(255,255,255,0.94)' : 'rgba(30,35,54,0.94)';
      var _cBorder = _t === 'light' ? 'rgba(0,0,0,0.1)' : '#2d3451';
      var _cName = _t === 'light' ? '#333' : '#e0e4ec';
      var _chev = function(dev){ return self._expanded[dev] ? '\u2039' : '\u203A'; };
      var html = '<style>:host{display:block}.card{background:var(--ha-card-background,' + _cBg + ');border-radius:16px;padding:12px;overflow:hidden;text-align:center;color:var(--primary-text-color,' + _cText + ')}.img{max-width:100%;height:auto;margin:0 auto 12px;display:block}.labels{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.pill{background:var(--card-background-color,' + _cPillBg + ');border:1px solid var(--divider-color,' + _cBorder + ');border-radius:14px;padding:8px 14px;display:flex;align-items:center;gap:8px;min-width:0;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;outline:none}.pill:hover{filter:brightness(1.08)}.pill:focus{outline:2px solid #00d4b8;outline-offset:2px}.pill.exp{border-color:#00d4b8 !important;box-shadow:0 0 0 1px rgba(0,212,184,0.4)}.pill-dot{width:10px;height:10px;border-radius:50%;flex-shrink:0}.pill-name{font-size:15px;font-weight:600;color:var(--primary-text-color,' + _cName + ');white-space:nowrap}.pill-val{font-size:16px;font-weight:700;color:var(--primary-text-color,' + _cText + ');white-space:nowrap}.pill-chev{font-size:15px;font-weight:700;color:#8892a4;margin-left:1px}</style>';
      html += '<div class="card">';
      html += prereqBanner;
      html += '<img class="img" src="' + imgSrc + '" alt="Battery System"/>';
      html += '<div class="labels">';
      html += '<div class="pill' + (self._expanded['inverter'] ? ' exp' : '') + '" data-device="inverter" role="button" tabindex="0" style="border-color:rgba(46,204,113,0.35)"><span class="pill-dot" style="background:#2ecc71"></span><span class="pill-name">Inverter</span><span class="pill-val">' + invFmt + '</span><span class="pill-chev">' + _chev('inverter') + '</span></div>';
      for (var i = 1; i <= np; i++) {
        var soc = packSocs[i-1];
        var col = this._socColor(soc);
        var socTxt = soc !== null ? soc.toFixed(1) + '%' : '?';
        var socPct = soc !== null ? Math.min(100, Math.max(0, soc)) : 0;
        var _dev = 'battery' + i;
        html += '<div class="pill' + (self._expanded[_dev] ? ' exp' : '') + '" data-device="' + _dev + '" role="button" tabindex="0" style="border-color:' + col + '35;position:relative;overflow:hidden"><div class="soc-bar" style="position:absolute;bottom:0;left:0;width:' + socPct + '%;height:3px;background:' + col + ';border-radius:0 0 14px 14px;transition:width 0.8s ease;opacity:0.7"></div><span class="pill-dot" style="background:' + col + '"></span><span class="pill-name">Batt ' + i + '</span><span class="pill-val">' + socTxt + '</span><span class="pill-chev">' + _chev(_dev) + '</span></div>';
      }
      html += '</div>';
      html += this._buildDetailPanels(np, _t);
      html += '</div>';
      this.shadowRoot.innerHTML = html;
      // Make Inverter/Batt pills tappable to expand their detail panel (mirrors the
      // wide-layout chevron wiring: click + touchend + keyboard, prevent bubbling).
      var _pills = this.shadowRoot.querySelectorAll('.pill[data-device]');
      for (var _pi = 0; _pi < _pills.length; _pi++) {
        var _toggle = (function(el){ return function(e){ e.preventDefault(); e.stopPropagation(); var d = el.getAttribute('data-device'); if (d) { self._expanded[d] = !self._expanded[d]; self._render(); } }; })(_pills[_pi]);
        _pills[_pi].addEventListener('click', _toggle);
        _pills[_pi].addEventListener('touchend', _toggle);
        _pills[_pi].addEventListener('keydown', (function(el){ return function(e){ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); var d = el.getAttribute('data-device'); if (d) { self._expanded[d] = !self._expanded[d]; self._render(); } } }; })(_pills[_pi]));
      }
      return;
    }

    /* ── Layout constants (viewBox user-units) ── */
    var _pillBg = _t === 'light' ? 'rgba(255,255,255,0.94)' : 'rgba(30,35,54,0.94)';
    var _textFill = _t === 'light' ? '#1a1f2e' : '#e0e4ec';
    var _valFill = _t === 'light' ? '#1a1f2e' : '#fff';
    var _chevBg = _t === 'light' ? '#e8eaee' : '#2a2e38';
    var _chevBgExp = _t === 'light' ? '#d0e8e3' : '#3a5e58';
    var P = 4, PW = 150, PH = 58, PR = 16, CR = 28, CL = 8, G = 3;
    var IW = 300;  // image width in SVG units
    // Image pixel heights: 1=552, 2=750, 3=963, 4=1170, 5=1398, 6=1602 (all 795px wide)
    var imgHs = [342, 552, 750, 963, 1170, 1398, 1602, 1602, 1602];
    var np = Math.max(1, Math.min(packs, 8));
    var imgH = imgHs[np] || imgHs[6];
    var IH = IW * imgH / 795;
    var colW = P + PW + G + CR * 2 + G + CL;
    var IX = colW;
    var TW = colW + IW + CL + G + CR * 2 + G + PW + P;
    var TY = 5;
    var TH = IH + TY * 2;
    var imgSrc = _SIGENERGY_SCRIPT_DIR + 'images/1inverter' + np + 'battery.png';
    // Stack face edges (from image analysis: visible content at 13%-87%)
    var sLeft = IX + IW * 0.13;
    var sRight = IX + IW * 0.87;

    /* ── SVG body ── */
    var b = '';
    var self = this;
    // Product image
    b += '<image href="' + imgSrc + '" x="' + IX + '" y="' + TY + '" width="' + IW + '" height="' + IH + '"/>';

    /* ── Row: connector dot + line + chevron + label pill ── */
    var drawRow = function(cy, label, val, col, side, deviceKey, socPct, tempVal) {
      var s = '';
      var isExp = self._expanded[deviceKey];
      var chevChar = isExp ? '\u2039' : '\u203A';
      var hasSocBar = socPct !== undefined && socPct !== null;
      var fillW = hasSocBar ? PW * Math.min(100, Math.max(0, socPct)) / 100 : 0;
      if (side === 'left') {
        s += '<circle cx="' + sLeft + '" cy="' + cy + '" r="3" fill="' + col + '"/>';
        var le = IX - CL;
        s += '<line x1="' + sLeft + '" y1="' + cy + '" x2="' + (le + CR) + '" y2="' + cy + '" stroke="' + col + '" stroke-width="1.5" opacity="0.5" stroke-dasharray="4,2"/>';
        var ccx = le - G - CR;
        s += '<g class="chevron" data-device="' + deviceKey + '" style="cursor:pointer">';
        s += '<circle cx="' + ccx + '" cy="' + cy + '" r="' + CR + '" fill="' + (isExp ? _chevBgExp : _chevBg) + '" stroke="' + (isExp ? col : '#4a4e58') + '" stroke-width="1"/>';
        s += '<text x="' + ccx + '" y="' + (cy + 6) + '" text-anchor="middle" font-size="22" font-weight="700" fill="' + (isExp ? _valFill : '#8892a4') + '">' + chevChar + '</text>';
        s += '</g>';
        var px = P, py = cy - PH / 2;
        // Pill background with clip-path for SoC fill
        s += '<defs><clipPath id="clip-' + deviceKey + '"><rect x="' + px + '" y="' + py + '" width="' + PW + '" height="' + PH + '" rx="' + PR + '"/></clipPath></defs>';
        s += '<rect x="' + px + '" y="' + py + '" width="' + PW + '" height="' + PH + '" rx="' + PR + '" fill="' + _pillBg + '" stroke="' + col + '" stroke-opacity="0.35" stroke-width="1"/>';
        if (hasSocBar) {
          s += '<rect x="' + px + '" y="' + (py + PH - 4) + '" width="' + fillW + '" height="4" fill="' + col + '" opacity="0.6" clip-path="url(#clip-' + deviceKey + ')"/>';
        }
        s += '<text x="' + (px + PW / 2) + '" y="' + (py + 22) + '" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="600" fill="' + _textFill + '">' + label + '</text>';
        s += '<circle cx="' + (px + 16) + '" cy="' + (py + 42) + '" r="5" fill="' + col + '"/>';
        s += '<text x="' + (px + 26) + '" y="' + (py + 47) + '" font-family="sans-serif" font-size="16" font-weight="700" fill="' + _valFill + '">' + val + '</text>';
        if (tempVal) {
          s += '<text x="' + (px + PW - 8) + '" y="' + (py + 47) + '" text-anchor="end" font-family="sans-serif" font-size="10" fill="' + (tempVal > 40 ? '#e74c3c' : '#8892a4') + '">' + tempVal.toFixed(1) + '°</text>';
        }
      } else {
        s += '<circle cx="' + sRight + '" cy="' + cy + '" r="3" fill="' + col + '"/>';
        var re = IX + IW + CL;
        s += '<line x1="' + sRight + '" y1="' + cy + '" x2="' + (re - CR) + '" y2="' + cy + '" stroke="' + col + '" stroke-width="1.5" opacity="0.5" stroke-dasharray="4,2"/>';
        var ccx = re + G + CR;
        s += '<g class="chevron" data-device="' + deviceKey + '" style="cursor:pointer">';
        s += '<circle cx="' + ccx + '" cy="' + cy + '" r="' + CR + '" fill="' + (isExp ? _chevBgExp : _chevBg) + '" stroke="' + (isExp ? col : '#4a4e58') + '" stroke-width="1"/>';
        s += '<text x="' + ccx + '" y="' + (cy + 6) + '" text-anchor="middle" font-size="22" font-weight="700" fill="' + (isExp ? _valFill : '#8892a4') + '">' + chevChar + '</text>';
        s += '</g>';
        var px = TW - P - PW, py = cy - PH / 2;
        s += '<defs><clipPath id="clip-' + deviceKey + '"><rect x="' + px + '" y="' + py + '" width="' + PW + '" height="' + PH + '" rx="' + PR + '"/></clipPath></defs>';
        s += '<rect x="' + px + '" y="' + py + '" width="' + PW + '" height="' + PH + '" rx="' + PR + '" fill="' + _pillBg + '" stroke="' + col + '" stroke-opacity="0.35" stroke-width="1"/>';
        if (hasSocBar) {
          s += '<rect x="' + px + '" y="' + (py + PH - 4) + '" width="' + fillW + '" height="4" fill="' + col + '" opacity="0.6" clip-path="url(#clip-' + deviceKey + ')"/>';
        }
        s += '<text x="' + (px + PW / 2) + '" y="' + (py + 22) + '" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="600" fill="' + _textFill + '">' + label + '</text>';
        s += '<circle cx="' + (px + 16) + '" cy="' + (py + 42) + '" r="5" fill="' + col + '"/>';
        s += '<text x="' + (px + 26) + '" y="' + (py + 47) + '" font-family="sans-serif" font-size="16" font-weight="700" fill="' + _valFill + '">' + val + '</text>';
        if (tempVal) {
          s += '<text x="' + (px + PW - 8) + '" y="' + (py + 47) + '" text-anchor="end" font-family="sans-serif" font-size="10" fill="' + (tempVal > 40 ? '#e74c3c' : '#8892a4') + '">' + tempVal.toFixed(1) + '°</text>';
        }
      }
      return s;
    };

    // Proportional Y-positions: inverter takes imgHs[0] of total imgH
    var invImgH = imgHs[0];  // inverter-only pixel height
    var battModH = (imgH - invImgH) / np;  // each battery module pixel height
    var invFrac = invImgH / imgH;  // fraction of image for inverter
    var battFrac = battModH / imgH;  // fraction per battery module

    // Inverter row (left side) — centered in inverter portion
    var icy = TY + IH * (invFrac / 2);
    b += drawRow(icy, 'Inverter', invFmt, '#2ecc71', 'left', 'inverter');

    // Battery rows (alternate right/left) — centered in each module
    for (var i = 1; i <= np; i++) {
      var mcy = TY + IH * (invFrac + (i - 0.5) * battFrac);
      var packSoc = packSocs[i - 1];
      var soc = packSoc !== null ? packSoc.toFixed(1) : '?';
      var col = this._socColor(packSoc);
      var side = i % 2 === 1 ? 'right' : 'left';
      // Get temperature for this pack (same validated prefix as the detail panel)
      var packSocEntity = store ? store.getEntity('battery_pack' + i + '_soc') : '';
      var _pfx = this._derivePackPrefix(packSocEntity);
      var packTempEntity = _pfx ? _pfx.replace(/_view_$/, '_temperature_01') : '';
      var packTemp = packTempEntity ? this._getVal(packTempEntity) : null;
      b += drawRow(mcy, 'Battery(' + i + ')', soc + '%', col, side, 'battery' + i, packSoc, packTemp);
    }

    /* ── Expansion panels (shared by wide + compact layouts) ── */
    var panels = this._buildDetailPanels(np, _t);

    var _wBg = _t === 'light' ? '#fff' : '#1a1f2e';
    var _wText = _t === 'light' ? '#1a1f2e' : '#fff';
    var _wChevHover = _t === 'light' ? '#d0d4da' : '#3a3e48';
    // Total SoC bar
    var totalSoc = battSocFallback;
    var totalCol = this._socRingColor(totalSoc);
    var totalPct = totalSoc !== null ? Math.min(100, Math.max(0, totalSoc)) : 0;
    var totalSocBar = '<div style="margin:4px 8px 2px;padding:6px 12px;display:flex;align-items:center;gap:10px;">' +
      '<div style="flex:1;height:6px;background:' + (_t === 'light' ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)') + ';border-radius:3px;overflow:hidden;position:relative;">' +
      '<div style="position:absolute;left:0;top:0;height:100%;width:' + totalPct + '%;background:' + totalCol + ';border-radius:3px;transition:width 0.8s ease;"></div></div>' +
      '<span style="font-size:13px;font-weight:700;color:' + totalCol + ';white-space:nowrap;">' + (totalSoc !== null ? totalSoc.toFixed(1) + '%' : '—') + '</span></div>';
    this.shadowRoot.innerHTML =
      '<style>:host{display:block}.card{background:var(--ha-card-background,' + _wBg + ');border-radius:16px;padding:12px 4px;overflow:hidden;color:var(--primary-text-color,' + _wText + ')} .chevron{cursor:pointer;pointer-events:all;-webkit-tap-highlight-color:transparent;touch-action:manipulation;outline:none} .chevron *{pointer-events:all} .chevron:hover circle,.chevron:active circle,.chevron:focus circle{fill:' + _wChevHover + '} .chevron:focus{outline:2px solid #00d4b8;outline-offset:2px;border-radius:50%}</style>' +
      '<div class="card">' + prereqBanner +
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + TW + ' ' + TH + '" width="100%" style="display:block">' +
      b + '</svg>' + totalSocBar + panels + '</div>';

    // Wire up click handlers for chevron buttons
    var svg = this.shadowRoot.querySelector('svg');
    if (svg) {
      var chevrons = svg.querySelectorAll('.chevron');
      for (var c = 0; c < chevrons.length; c++) {
        // Add accessibility attributes
        chevrons[c].setAttribute('tabindex', '0');
        chevrons[c].setAttribute('role', 'button');
        chevrons[c].setAttribute('aria-label', 'Toggle ' + (chevrons[c].getAttribute('data-device') || 'details'));
        var handler = (function(el) {
          return function(e) {
            e.preventDefault();
            e.stopPropagation();
            var device = el.getAttribute('data-device');
            if (device) {
              self._expanded[device] = !self._expanded[device];
              self._render();
            }
          };
        })(chevrons[c]);
        chevrons[c].addEventListener('click', handler);
        chevrons[c].addEventListener('touchend', handler);
        // Keyboard support: Enter and Space
        chevrons[c].addEventListener('keydown', (function(el) {
          return function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              var device = el.getAttribute('data-device');
              if (device) {
                self._expanded[device] = !self._expanded[device];
                self._render();
              }
            }
          };
        })(chevrons[c]));
        chevrons[c].style.pointerEvents = 'all';
      }
    }

    // Wire up dismiss button for prerequisite banner
    var dismissBtn = this.shadowRoot.querySelector('.prereq-dismiss-overview');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', function() {
        localStorage.setItem('genergy_prereq_dismissed_overview', 'true');
        self._render();
      });
    }
  }
}

// ═══════════════════════════════════════════════════════════
// Forecast Modal — fullscreen overlay for EMS forecast cards
// Shows compact trigger bar on dashboard; opens modal on tap
// ═══════════════════════════════════════════════════════════

class SigForecastModal extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._hass = null;
    this._config = {};
    this._innerCard = null;
    this._open = false;
    this._boundKeyHandler = this._onKeyDown.bind(this);
  }

  setConfig(config) {
    if (!config.card) throw new Error('SigForecastModal requires a "card" config');
    this._config = config;
    if (this.shadowRoot) this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._innerCard) this._innerCard.hass = hass;
  }

  getCardSize() { return 1; }

  connectedCallback() { this._render(); }

  _render() {
    const c = this._config;
    const title = c.title || 'Forecasts';
    const icon = c.icon || 'mdi:table-clock';
    const iconColor = c.icon_color || 'teal';
    const bgColor = c.bg || 'rgba(30,35,54,0.94)';
    const borderColor = c.border || '#2d3451';

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; }
        .trigger {
          display: flex; align-items: center; gap: 12px;
          padding: 12px 16px; cursor: pointer;
          background: ${bgColor}; border: 1px solid ${borderColor};
          border-radius: 12px; color: var(--primary-text-color, #e0e4ec);
          transition: background 0.2s, border-color 0.2s;
          user-select: none; -webkit-user-select: none;
        }
        .trigger:hover { border-color: ${iconColor}; }
        .trigger:active { transform: scale(0.99); }
        .trigger-icon { color: ${iconColor}; flex-shrink: 0; --mdc-icon-size: 24px; }
        .trigger-text { flex: 1; font-size: 14px; font-weight: 500; }
        .trigger-hint { font-size: 12px; opacity: 0.5; flex-shrink: 0; }
        .trigger-arrow { opacity: 0.4; --mdc-icon-size: 20px; }

        .overlay {
          position: fixed; top: 0; left: 0; right: 0; bottom: 0;
          z-index: 999; display: none;
          background: rgba(0,0,0,0.6); backdrop-filter: blur(4px);
          align-items: center; justify-content: center;
          animation: fadeIn 0.2s ease;
        }
        .overlay.active { display: flex; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

        .modal {
          background: ${bgColor}; border: 1px solid ${borderColor};
          border-radius: 16px; width: 95vw; max-width: 1200px;
          max-height: 92vh; display: flex; flex-direction: column;
          box-shadow: 0 16px 48px rgba(0,0,0,0.5);
          animation: slideUp 0.25s ease;
          overflow: hidden;
        }
        .modal-header {
          display: flex; align-items: center; gap: 12px;
          padding: 16px 20px; border-bottom: 1px solid ${borderColor};
          flex-shrink: 0;
        }
        .modal-title-icon { color: ${iconColor}; --mdc-icon-size: 24px; }
        .modal-title { flex: 1; font-size: 18px; font-weight: 600; color: var(--primary-text-color, #e0e4ec); }
        .modal-close {
          background: none; border: 1px solid ${borderColor}; border-radius: 8px;
          color: var(--primary-text-color, #e0e4ec); cursor: pointer;
          width: 36px; height: 36px; display: flex; align-items: center;
          justify-content: center; font-size: 18px; transition: background 0.15s;
          flex-shrink: 0;
        }
        .modal-close:hover { background: rgba(255,255,255,0.1); }
        .modal-body {
          flex: 1; overflow-y: auto; padding: 0;
          -webkit-overflow-scrolling: touch;
        }
        .modal-body > * {
          /* Blend the wrapped event card's OUTER surface into the modal via --ha-card-background
             (ha-card checks it before --card-background-color). Do NOT override
             --card-background-color: CSS custom properties inherit through the shadow boundary,
             and the event card's own settings/legend modals + dropdowns use it — nuking it to
             transparent made those overlays render with no background (the reported bug). */
          --ha-card-background: transparent !important;
        }

        @media (max-width: 768px) {
          .modal { width: 100vw; max-width: 100vw; height: 100vh; max-height: 100vh; border-radius: 0; }
          .trigger-hint { display: none; }
        }
      </style>

      <div class="trigger" id="trigger">
        <ha-icon class="trigger-icon" icon="${icon}"></ha-icon>
        <span class="trigger-text">${title}</span>
        <span class="trigger-hint">Tap to open</span>
        <ha-icon class="trigger-arrow" icon="mdi:arrow-expand"></ha-icon>
      </div>

      <div class="overlay" id="overlay">
        <div class="modal" id="modal">
          <div class="modal-header">
            <ha-icon class="modal-title-icon" icon="${icon}"></ha-icon>
            <span class="modal-title">${title}</span>
            <button class="modal-close" id="closeBtn" aria-label="Close">✕</button>
          </div>
          <div class="modal-body" id="modalBody"></div>
        </div>
      </div>
    `;

    this.shadowRoot.getElementById('trigger').addEventListener('click', () => this._openModal());
    this.shadowRoot.getElementById('closeBtn').addEventListener('click', () => this._closeModal());
    this.shadowRoot.getElementById('overlay').addEventListener('click', (e) => {
      if (e.target === this.shadowRoot.getElementById('overlay')) this._closeModal();
    });
    // Stop modal clicks from propagating to overlay backdrop
    this.shadowRoot.getElementById('modal').addEventListener('click', (e) => e.stopPropagation());
  }

  _openModal() {
    const overlay = this.shadowRoot.getElementById('overlay');
    overlay.classList.add('active');
    this._open = true;
    document.addEventListener('keydown', this._boundKeyHandler);

    if (!this._innerCard) {
      const body = this.shadowRoot.getElementById('modalBody');
      const cardConfig = Object.assign({}, this._config.card);
      // Remove card_mod — we style the modal ourselves
      delete cardConfig.card_mod;
      const tag = cardConfig.type.startsWith('custom:') ? cardConfig.type.slice(7) : 'hui-' + cardConfig.type + '-card';
      try {
        this._innerCard = document.createElement(tag);
        this._innerCard.setConfig(cardConfig);
        if (this._hass) this._innerCard.hass = this._hass;
        body.appendChild(this._innerCard);
      } catch (err) {
        body.innerHTML = '<div style="padding:20px;color:#e57373;">Failed to load card: ' + err.message + '</div>';
      }
    }
  }

  _closeModal() {
    this.shadowRoot.getElementById('overlay').classList.remove('active');
    this._open = false;
    document.removeEventListener('keydown', this._boundKeyHandler);
  }

  _onKeyDown(e) {
    if (e.key === 'Escape' && this._open) {
      e.preventDefault();
      this._closeModal();
    }
  }

  disconnectedCallback() {
    document.removeEventListener('keydown', this._boundKeyHandler);
  }
}

// ═══════════════════════════════════════════════════════════
// Robust Element Registration — belt-and-suspenders approach
// Handles ES module caching, race conditions, and timing issues
// ═══════════════════════════════════════════════════════════

// Store class references on window for resilient re-registration
window.__sigCardClasses = window.__sigCardClasses || {};
window.__sigCardClasses['sigenergy-settings-card'] = SigenergySettingsCard;
window.__sigCardClasses['sigenergy-device-card'] = SigenergyDeviceCard;
window.__sigCardClasses['sigenergy-sankey-panel'] = SigenergySankeyPanel;
window.__sigCardClasses['sigenergy-insights-card'] = SigenergyInsightsCard;
window.__sigCardClasses['sigenergy-energy-flow-card'] = SigenergyEnergyFlowCard;
window.__sigCardClasses['sigenergy-forecast-modal'] = SigForecastModal;

// Core registration function — safe to call repeatedly
function _sigRegisterAll() {
  var registered = 0;
  var classes = window.__sigCardClasses;
  if (!classes) return 0;
  for (var name in classes) {
    if (!customElements.get(name)) {
      try {
        customElements.define(name, classes[name]);
        registered++;
      } catch(e) { /* already defined or invalid — ignore */ }
    }
  }
  return registered;
}

// Attempt 1: Immediate (module evaluation time)
_sigRegisterAll();

// Attempt 2: Microtask (after current task completes)
if (typeof queueMicrotask === 'function') {
  queueMicrotask(_sigRegisterAll);
}

// Attempt 3: Next animation frame
requestAnimationFrame(_sigRegisterAll);

// Attempt 4: Next tick
setTimeout(_sigRegisterAll, 0);

// Attempt 5: Fast watchdog — 100ms for first 10s, then 1s for 50s
// Also handles error card recovery after late registration
(function _sigWatchdog() {
  var checks = 0;
  var phase1 = 100;  // 100 checks × 100ms = 10 seconds
  var phase2 = 50;   // 50 checks × 1000ms = 50 seconds

  function _replaceErrorCards() {
    try {
      var ha = document.querySelector('home-assistant');
      if (!ha || !ha.shadowRoot) return;
      var main = ha.shadowRoot.querySelector('home-assistant-main');
      if (!main || !main.shadowRoot) return;
      var panel = main.shadowRoot.querySelector('ha-panel-lovelace');
      if (!panel || !panel.shadowRoot) return;
      var root = panel.shadowRoot.querySelector('hui-root');
      if (!root || !root.shadowRoot) return;
      function walkShadow(node) {
        if (!node) return;
        var children = node.children || [];
        for (var i = 0; i < children.length; i++) {
          var child = children[i];
          if (child.tagName && child.tagName.toLowerCase() === 'hui-error-card') {
            var msg = child.shadowRoot?.querySelector('.error')?.textContent || '';
            if (msg.includes('sigenergy-settings-card') || msg.includes('sigenergy-device-card')) {
              var parent = child.parentElement;
              if (parent && typeof parent._rebuildCard === 'function') {
                parent._rebuildCard();
              } else if (parent && parent.config) {
                var cfg = parent.config;
                parent.config = undefined;
                requestAnimationFrame(function() { parent.config = cfg; });
              }
            }
          }
          if (child.shadowRoot) walkShadow(child.shadowRoot);
          walkShadow(child);
        }
      }
      walkShadow(root.shadowRoot);
    } catch(e) { /* DOM traversal failed — not critical */ }
  }

  function check() {
    checks++;
    var fixed = _sigRegisterAll();
    if (fixed > 0) {
      setTimeout(_replaceErrorCards, 50);
    }
    if (checks < phase1) {
      setTimeout(check, 100);
    } else if (checks < phase1 + phase2) {
      setTimeout(check, 1000);
    }
  }

  setTimeout(check, 50);
})();

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'sigenergy-settings-card',
  name: 'Genergy Settings',
  description: 'Dashboard configuration: entities, features, pricing, display preferences',
  preview: true,
  documentationURL: 'https://github.com/SpengeSec/Genergy-Dashboard',
});
window.customCards.push({
  type: 'sigenergy-device-card',
  name: 'Genergy Device Card',
  description: 'Battery stack visualization with inverter and battery modules',
  preview: true,
});
window.customCards.push({
  type: 'sigenergy-insights-card',
  name: 'Genergy Insights',
  description: 'Animated system health overview with Lottie animations',
  preview: true,
});

console.info(
  '%c GENERGY-DASHBOARD %c v2.33.0 ',
  'color: orange; font-weight: bold; background: black',
  'color: white; font-weight: bold; background: dimgray'
);

// ═══════════════════════════════════════════════════════════
// Responsive Grid Fix: inject CSS into grid-layout shadow DOM
// Mobile-first: default 1fr, JS adds desktop/tablet spans
// No setTimeout — injects when the grid first renders (grid-layout firstUpdated hook)
// ═══════════════════════════════════════════════════════════
(function() {
  function buildResponsiveCSS() {
    var topCount = 2;
    try {
      var c = window.SigenergyConfig && window.SigenergyConfig.get && window.SigenergyConfig.get();
      if (c && c.display) {
        topCount = (c.display.show_house_card !== false ? 1 : 0)
                 + (c.display.show_sankey !== false ? 1 : 0)
                 + (c.display.show_battery_stack ? 1 : 0);
      }
    } catch (e) {}
    if (topCount < 1) topCount = 0;

    var rules = [];
    var shared = 'min-width: 0 !important; max-width: 100% !important; overflow: hidden !important; box-sizing: border-box !important;';

    rules.push('@media (max-width: 1024px) {');
    rules.push('  :host { overflow-x: hidden !important; max-width: 100vw !important; }');
    rules.push('  #root { grid-template-columns: 1fr !important; grid-template-rows: repeat(12, auto) !important; overflow-x: hidden !important; max-width: 100% !important; box-sizing: border-box !important; }');
    rules.push('  #root > * { grid-column: 1 !important; grid-row: auto !important; ' + shared + ' }');
    rules.push('}');

    if (topCount <= 1) {
      rules.push('@media (min-width: 1025px) {');
      rules.push('  #root { grid-template-columns: 1fr !important; }');
      rules.push('  #root > * { grid-column: 1 / -1 !important; ' + shared + ' }');
      rules.push('}');
    } else if (topCount === 2) {
      rules.push('@media (min-width: 1025px) {');
      rules.push('  #root { grid-template-columns: minmax(420px, 1.15fr) minmax(360px, 0.85fr) !important; }');
      rules.push('  #root > *:nth-child(1) { grid-column: 1 !important; grid-row: 1 !important; }');
      rules.push('  #root > *:nth-child(2) { grid-column: 2 !important; grid-row: 1 !important; }');
      rules.push('  #root > *:nth-child(n+3) { grid-column: 1 / -1 !important; }');
      rules.push('  #root > * { ' + shared + ' }');
      rules.push('}');
    } else {
      rules.push('@media (min-width: 1025px) and (max-width: 1499px) {');
      rules.push('  #root { grid-template-columns: minmax(420px, 1.15fr) minmax(360px, 0.85fr) !important; }');
      rules.push('  #root > *:nth-child(1) { grid-column: 1 !important; grid-row: 1 !important; }');
      rules.push('  #root > *:nth-child(2) { grid-column: 2 !important; grid-row: 1 !important; }');
      rules.push('  #root > *:nth-child(n+3) { grid-column: 1 / -1 !important; }');
      rules.push('  #root > * { ' + shared + ' }');
      rules.push('}');
      rules.push('@media (min-width: 1500px) {');
      rules.push('  #root { grid-template-columns: minmax(300px, 0.8fr) minmax(440px, 1.2fr) minmax(400px, 1.05fr) !important; grid-template-rows: auto !important; }');
      rules.push('  #root > *:nth-child(1) { grid-column: 1 !important; grid-row: 1 !important; }');
      rules.push('  #root > *:nth-child(2) { grid-column: 2 !important; grid-row: 1 !important; }');
      rules.push('  #root > *:nth-child(3) { grid-column: 3 !important; grid-row: 1 !important; }');
      rules.push('  #root > *:nth-child(n+4) { grid-column: 1 / -1 !important; }');
      rules.push('  #root > * { ' + shared + ' }');
      rules.push('}');
    }

    rules.push('@media (min-width: 1800px) { #root { grid-gap: 14px !important; } }');
    rules.push('@media (min-width: 2400px) { #root { grid-gap: 16px !important; } }');
    return rules.join('\n');
  }

  // Only the Genergy overview grid: outermost grid-layout whose layout-card carries our
  // stored config (or sits on our overview before the first save). Grids nested inside it
  // (stat cards) and layout-card grids on the user's own dashboards are left alone.
  function isGenergyMainGrid(gl) {
    var node = gl, rootNode, host;
    while ((rootNode = node.getRootNode()) !== document) {
      host = rootNode.host;
      if (!host || host.localName === 'grid-layout') return false;
      node = host;
    }
    var card = gl.getRootNode().host;
    if (!card || card.localName !== 'layout-card') return false;
    return !!(card._config && card._config._sigenergy_config)
      || /^\/dashboard-sigenergy(\/(overview|0)?)?\/?$/.test(window.location.pathname);
  }

  function applyResponsiveCSS(gl) {
    if (!gl.shadowRoot) return;
    var style = gl.shadowRoot.querySelector('#sigenergy-responsive-fix');
    if (!isGenergyMainGrid(gl)) {
      if (style) style.remove();
      return;
    }
    if (!style) {
      style = document.createElement('style');
      style.id = 'sigenergy-responsive-fix';
      gl.shadowRoot.appendChild(style);
    }
    var css = buildResponsiveCSS();
    if (style.textContent !== css) style.textContent = css;
  }

  function injectResponsiveCSS() {
    function findDeep(root, tag) {
      var found = [];
      if (root.querySelectorAll) {
        found = Array.prototype.slice.call(root.querySelectorAll(tag));
        Array.prototype.slice.call(root.querySelectorAll('*')).forEach(function(el) {
          if (el.shadowRoot) found = found.concat(findDeep(el.shadowRoot, tag));
        });
      }
      return found;
    }
    findDeep(document, 'grid-layout').forEach(applyResponsiveCSS);
  }

  // Expose so the Display-tab toggle can re-fire injection live (on->off->on without
  // a reload) after _buildDashboard restructures the cards.
  window._sigenergyReinjectResponsive = injectResponsiveCSS;

  // Inject immediately on script load
  injectResponsiveCSS();

  // Inject whenever a grid first renders. HA switches dashboards inside shadow roots, which
  // the body observer below cannot see: opening Genergy from another dashboard (always the
  // case in the Companion app) left the grid without this CSS, so the Sankey stayed squeezed
  // in a second column on phones. Hook firstUpdated, not connectedCallback: the browser
  // captures connectedCallback when the element is defined, so patching it has no effect.
  customElements.whenDefined('grid-layout').then(function() {
    var proto = customElements.get('grid-layout').prototype;
    if (proto.__genergyResponsiveHook) return;
    proto.__genergyResponsiveHook = true;
    var firstUpdated = proto.firstUpdated;
    proto.firstUpdated = function() {
      try { applyResponsiveCSS(this); } catch (e) { /* never break the user's layout-card */ }
      return firstUpdated ? firstUpdated.apply(this, arguments) : undefined;
    };
    injectResponsiveCSS();   // grids that rendered before this hook was in place
  });

  // Fallback for light-DOM changes
  var observer = new MutationObserver(function() {
    injectResponsiveCSS();
  });
  observer.observe(document.body, { childList: true, subtree: true });
})();

// ═══════════════════════════════════════════════════════════
// Shared sunrise/sunset annotation builder for the forecast chart.
// Used by BOTH _buildDashboard and the self-refresh updater below so they emit an
// identical annotation set. sun.sun's next_rising/next_setting are always in the
// future; when the next event is tomorrow (UTC date differs) today's was 24h earlier.
// Offsets span yesterday..day-after-tomorrow so the 48h window is covered at any hour.
// ═══════════════════════════════════════════════════════════
window.genergyBuildSunAnnotations = function (sunEntity, enabled) {
  const anns = [];
  if (!enabled || !sunEntity || !sunEntity.attributes ||
      !sunEntity.attributes.next_rising || !sunEntity.attributes.next_setting) return anns;
  const nextRise = new Date(sunEntity.attributes.next_rising);
  const nextSet = new Date(sunEntity.attributes.next_setting);
  const todayUtc = new Date().toISOString().slice(0, 10);
  const todayRise = nextRise.toISOString().slice(0, 10) === todayUtc
    ? nextRise : new Date(nextRise.getTime() - 86400000);
  const todaySet = nextSet.toISOString().slice(0, 10) === todayUtc
    ? nextSet : new Date(nextSet.getTime() - 86400000);
  const fmt = (d) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const sunAnno = (ts, text, clr) => ({
    x: ts, borderColor: clr, strokeDashArray: 4,
    label: { text, borderColor: clr, orientation: 'horizontal', position: 'top',
      style: { color: '#fff', background: clr, fontSize: '9px', padding: { left: 3, right: 3, top: 1, bottom: 1 } } }
  });
  for (const offset of [-86400000, 0, 86400000, 172800000]) {
    const r = new Date(todayRise.getTime() + offset);
    const s = new Date(todaySet.getTime() + offset);
    anns.push(sunAnno(r.getTime(), '☀ ' + fmt(r), offset === 0 ? 'rgba(255,165,0,0.6)' : 'rgba(255,165,0,0.35)'));
    anns.push(sunAnno(s.getTime(), '🌙 ' + fmt(s), offset === 0 ? 'rgba(100,80,180,0.6)' : 'rgba(100,80,180,0.35)'));
  }
  return anns;
};

// ═══════════════════════════════════════════════════════════
// Lanes layout of the forecast chart (Settings > Display > Chart Layout).
// Price, power, appliances and battery level above each other on one time axis. Drawn by
// Genergy itself: measured values come from Home Assistant's 5-minute statistics (one small
// request instead of the raw history), plans from the attributes of the plan sensors.
// ═══════════════════════════════════════════════════════════
window.GENERGY_LANE_COLORS = {
  dark: { solar: '#e0a01b', battery: '#12b594', grid: '#ee6a6a', load: '#9b8bf2', soc: '#4a9bf5',
    loads: ['#f0772f', '#2fb0d6', '#2fbf4a', '#c99a3a', '#ea5f99', '#8fbf4d', '#cf8ae0', '#7fa6bd'], price: [[43, 190, 145], [236, 190, 84], [238, 104, 98]],
    ink: '#eceef6', muted: 'rgba(236,238,246,0.62)', line: 'rgba(255,255,255,0.075)', zero: 'rgba(255,255,255,0.34)', panel: 'rgba(255,255,255,0.045)', hatch: 'rgba(255,255,255,0.07)', day: '#ffd27a', accent: '#00d4b8', onAccent: '#06251f' },
  light: { solar: '#d99400', battery: '#00a184', grid: '#e03c3e', load: '#6a4ce2', soc: '#257de0',
    loads: ['#e8601c', '#0f86a8', '#0a8a1f', '#94661a', '#d6447f', '#5f8a1f', '#a04cb8', '#4d7890'], price: [[20, 160, 115], [222, 165, 40], [222, 70, 66]],
    ink: '#1d2333', muted: 'rgba(29,35,51,0.66)', line: 'rgba(0,0,0,0.075)', zero: 'rgba(0,0,0,0.34)', panel: 'rgba(0,0,0,0.035)', hatch: 'rgba(0,0,0,0.07)', day: '#ffb300', accent: '#00b8a0', onAccent: '#ffffff' },
};

const GENERGY_SLOT = 900000;   // one bar = 15 minutes
const GENERGY_WINDOWS = ['12 h', 'Today', 'Tomorrow', '48 h'], GENERGY_PAST_WINDOWS = ['12 h', 'Today'];   // without any forecast

// Tick step (1, 2 or 5 times a power of ten) giving at most `count` intervals
function _genergyNiceStep(span, count) {
  const raw = span / count, pow = Math.pow(10, Math.floor(Math.log10(raw)));
  return pow * [1, 2, 5, 10].find(m => m * pow >= raw * 0.9999);
}

// Plan points → one value per quarter, from the next quarter on (the running one is measured).
// Plans in 30 or 60 minute steps are repeated, plans in shorter steps averaged.
window.genergyLanePlan = function (points, now) {
  const p = (points || []).filter(q => q && Number.isFinite(q[0]) && Number.isFinite(q[1])).sort((a, b) => a[0] - b[0]);
  const out = new Map();
  if (!p.length) return out;
  const steps = p.slice(1).map((q, i) => q[0] - p[i][0]).filter(d => d > 0).sort((a, b) => a - b);
  const step = steps.length ? steps[steps.length >> 1] : GENERGY_SLOT;
  const next = Math.ceil(now / GENERGY_SLOT) * GENERGY_SLOT;
  if (step < GENERGY_SLOT) {
    const n = new Map();
    p.forEach(([t, v]) => {
      const s = Math.floor(t / GENERGY_SLOT) * GENERGY_SLOT;
      if (s < next) return;
      n.set(s, (n.get(s) || 0) + 1);
      out.set(s, (out.get(s) || 0) + (v - (out.get(s) || 0)) / n.get(s));
    });
    return out;
  }
  p.forEach((q, i) => {
    const stop = p[i + 1] ? Math.min(p[i + 1][0], q[0] + 2 * step) : q[0] + step;
    for (let t = Math.ceil(q[0] / GENERGY_SLOT) * GENERGY_SLOT; t < stop; t += GENERGY_SLOT) if (t >= next) out.set(t, q[1]);
  });
  return out;
};

// Time-weighted average of stepped points [[time, value|null], ...] between two moments
window.genergyLaneAverage = function (pts, from, to) {
  if (!pts || !pts.length || to <= from) return null;
  let a = 0, b = pts.length;
  while (a < b) { const m = (a + b) >> 1; if (pts[m][0] <= from) a = m + 1; else b = m; }
  let sum = 0, time = 0;
  for (let i = Math.max(0, a - 1); i < pts.length && pts[i][0] < to; i++) {
    const start = Math.max(from, pts[i][0]), end = Math.min(to, pts[i + 1] ? pts[i + 1][0] : to);
    if (pts[i][1] !== null && end > start) { sum += pts[i][1] * (end - start); time += end - start; }
  }
  return time ? sum / time : null;
};

class SigenergyForecastCard extends HTMLElement {
  setConfig(config) {
    if (!config || !Array.isArray(config.series)) throw new Error('series is required');
    this._config = { ...config, series: config.series.map(s => ({ ...s })) };      // Home Assistant freezes its copy
    this._c = window.GENERGY_LANE_COLORS[config.theme === 'light' ? 'light' : 'dark'];
    this._data = {};          // entity → stepped points in kW, % or price
    this._plans = {};         // series index → plan points
    this._planState = {};
    this._seen = {};
    this._ready = false;
    this._loadedAt = 0;
    this._loading = false;
    this._win = null;
    this._pin = this._hover = null;
    const hass = this._hass;
    this._hass = null;
    if (this.shadowRoot) { this._tilesHtml = null; this._frame(); }
    if (hass) this.hass = hass;
  }

  static getStubConfig() { return { series: [] }; }
  getCardSize() { return 11; }

  connectedCallback() {
    if (!this.shadowRoot) { this.attachShadow({ mode: 'open' }); this._frame(); }
    this._resize = this._resize || new ResizeObserver(() => { if (this.offsetWidth !== this._drawnWidth) this._draw(); });
    this._resize.observe(this);
    this._timer = setInterval(() => this._tick(), 20000);
    this._visible = this._visible || (() => { if (!document.hidden) this._tick(); });
    document.addEventListener('visibilitychange', this._visible);
    this._draw();
  }

  disconnectedCallback() {
    this._resize?.disconnect();
    clearInterval(this._timer);
    document.removeEventListener('visibilitychange', this._visible);
  }

  // Height available in the enlarged view; undefined = the normal size
  set fillHeight(px) { this._fill = px; this._draw(); }

  set hass(hass) {
    const first = !this._hass, now = Date.now();
    // a pause in the updates (sleeping tablet, lost connection) leaves a hole: load again
    if (!first && this._hassAt && now - this._hassAt > 180000) this._loadedAt = 0;
    this._hass = hass;
    this._hassAt = now;
    let changed = first, planned = first;
    (this._config?.series || []).forEach((s, i) => {
      const st = hass.states[s.entity];
      if (s.js) {
        if (st && this._planState[i] !== st) { this._planState[i] = st; this._readPlan(s, i, st); planned = true; }
      } else if (st && this._seen[s.entity] !== st) {
        this._seen[s.entity] = st;
        changed = true;
        if (this._ready) this._add(s.entity, new Date(st.last_updated).getTime(), this._number(s, st.state));
      }
    });
    if (first) this._load();
    if (changed && !this._readTimer) this._readTimer = setTimeout(() => { this._readTimer = null; this._read(); }, first ? 0 : 1000);
    if (planned) this._soon();
  }

  _soon() {
    clearTimeout(this._drawTimer);
    this._drawTimer = setTimeout(() => this._draw(), 60);
  }

  _tick() {
    if (document.hidden || !this._hass) return;
    if (Date.now() - this._loadedAt > 1800000) this._load();
    else this._draw();
  }

  _scale(s) {
    if (s.lane === 'price') return _genergyPriceFactor(this._hass, s.entity);      // €/MWh, ct/kWh → currency per kWh
    if (s.lane !== 'power') return 1;
    const unit = this._hass?.states[s.entity]?.attributes?.unit_of_measurement || '';
    return unit === 'kW' ? 1 : unit === 'MW' ? 1000 : /wh$/i.test(unit) ? NaN : 0.001;
  }
  _number(s, state) { const v = parseFloat(state) * this._scale(s); return Number.isFinite(v) ? v : null; }
  _add(entity, t, v) {
    const p = this._data[entity] = this._data[entity] || [];
    if (!p.length || t > p[p.length - 1][0]) p.push([t, v]);
  }

  async _readPlan(s, i, entity) {
    try {
      const run = s._run = s._run || Object.getPrototypeOf(async function () {}).constructor('entity', 'start', 'end', 'hass', 'moment', s.js);
      const points = await run(entity, new Date(Date.now() - 43200000), new Date(Date.now() + 172800000), this._hass, window.moment);
      this._plans[i] = (points || []).map(p => [new Date(p[0]).getTime(), p[1] === null ? NaN : Number(p[1]) * (s.lane === 'price' ? this._scale(s) : 1)]);
    } catch (err) { console.warn('Genergy forecast: plan of ' + s.name + ' not readable', err); this._plans[i] = []; }
    this._soon();
  }

  // Measured values since midnight, and at least 12 hours back
  async _load() {
    if (this._loading) return;
    this._loading = true;
    this._loadedAt = Date.now();
    const config = this._config, list = config.series.filter(s => !s.js && s.lane), ids = [...new Set(list.map(s => s.entity))].filter(id => this._hass.states[id]);
    const midnight = new Date(); midnight.setHours(0, 0, 0, 0);
    const from = Math.min(midnight.getTime(), this._hour(Date.now()) - 43200000), call = (m) => this._hass.connection.sendMessagePromise(m);
    try {
      let stats = {};
      try {
        stats = await call({ type: 'recorder/statistics_during_period', start_time: new Date(from).toISOString(), statistic_ids: ids, period: '5minute', types: ['mean'] }) || {};
      } catch (err) { /* recorder without statistics: raw history below */ }
      const data = {}, tail = {};
      list.forEach(s => {
        const scale = this._scale(s), pts = data[s.entity] = [], ms = (v) => typeof v === 'number' ? v : new Date(v).getTime();
        let end = null;
        (stats[s.entity] || []).forEach(r => {
          const start = ms(r.start), v = r.mean === null || r.mean === undefined ? null : r.mean * scale;
          if (end !== null && start > end + 1000) pts.push([end, null]);
          pts.push([start, Number.isFinite(v) ? v : null]);
          end = ms(r.end);
        });
        // statistics run a few minutes behind; an entity without them gets its history
        tail[s.entity] = end !== null && Date.now() - end < 3600000 ? end : from;
      });
      const groups = new Map();
      ids.forEach(id => { const k = tail[id]; groups.set(k, [...(groups.get(k) || []), id]); });
      for (const [start, entities] of groups) {
        const raw = await call({ type: 'history/history_during_period', start_time: new Date(start).toISOString(), entity_ids: entities, minimal_response: true, no_attributes: true, significant_changes_only: false }) || {};
        list.filter(s => entities.includes(s.entity)).forEach(s => {
          const pts = data[s.entity] = data[s.entity].filter(p => p[0] < start);
          (raw[s.entity] || []).forEach(r => { const t = Math.max(start, (r.lu ?? r.lc) * 1000), v = this._number(s, r.s); if (pts.length && pts[pts.length - 1][0] === t) pts[pts.length - 1][1] = v; else pts.push([t, v]); });
        });
      }
      // states that arrived meanwhile
      list.forEach(s => {
        const st = this._hass.states[s.entity], pts = data[s.entity], t = st && new Date(st.last_updated).getTime();
        if (st && (!pts.length || t > pts[pts.length - 1][0])) pts.push([t, this._number(s, st.state)]);
      });
      if (config !== this._config) return;      // replaced meanwhile
      this._data = data;
      this._ready = true;
      this._failed = false;
    } catch (err) {
      if (config !== this._config) return;
      console.warn('Genergy forecast: history not loaded', err);
      this._failed = true;
      this._loadedAt = Date.now() - 1770000;      // again in half a minute
    }
    this._loading = false;
    this._draw();
  }

  get _future() { return this._config.series.some(s => s.js); }
  get _windows() { return this._future ? GENERGY_WINDOWS : GENERGY_PAST_WINDOWS; }
  get _window() {
    if (this._win) return this._win;
    let w = null;
    try { w = localStorage.getItem('genergy_forecast_window'); } catch (e) { /* storage blocked */ }
    return this._win = this._windows.includes(w) ? w : this._future ? '48 h' : 'Today';
  }

  _span(now) {
    const d = new Date(now), day = (n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime(), h = this._hour(now);
    if (this._window === 'Today') return [day(0), day(1)];
    if (this._window === 'Tomorrow') return [day(1), day(2)];
    if (!this._future) return [h - 39600000, h + 3600000];
    return this._window === '12 h' ? [h - 7200000, h + 36000000] : [h - 43200000, h + 129600000];
  }

  // Everything per quarter, for the whole loaded range
  _model(now) {
    const S = this._config.series, slots = new Map(), current = Math.floor(now / GENERGY_SLOT) * GENERGY_SLOT;
    const slot = (t, plan) => { let q = slots.get(t); if (!q) slots.set(t, q = { t, plan, up: {}, down: {}, home: null, grid: null }); return q; };
    const put = (t, plan, s, v) => { if (Math.abs(v) >= 0.01) { const m = v > 0 ? slot(t, plan).up : slot(t, plan).down; m[s.base] = (m[s.base] || 0) + Math.abs(v); } };
    const power = S.map((s, i) => ({ s, i })).filter(x => x.s.lane === 'power');
    let from = Infinity;
    Object.values(this._data).forEach(p => { if (p.length) from = Math.min(from, p[0][0]); });
    from = Math.ceil((from - 60000) / GENERGY_SLOT) * GENERGY_SLOT;
    for (let t = from; t <= current; t += GENERGY_SLOT) {
      let loads = 0, outside = 0;
      const avg = (s) => window.genergyLaneAverage(this._data[s.entity], t, Math.min(t + GENERGY_SLOT, now));
      power.filter(x => !x.s.js && x.s.load).forEach(({ s }) => { const v = avg(s); if (v > 0.01) { if (s.outside) outside += v; else loads += v; put(t, false, s, -v); } });
      power.filter(x => !x.s.js && !x.s.load).forEach(({ s }) => {
        const v = avg(s);
        if (v === null) return;
        slot(t, false);
        if (s.base === 'Home') { slot(t, false).home = Math.max(v, 0) + outside; put(t, false, s, -Math.max(0, v - loads)); return; }   // most loads are part of the meter reading
        if (s.base === 'Grid') slot(t, false).grid = v * s.sign;
        put(t, false, s, v * s.sign);
      });
    }
    let end = 0;
    power.filter(x => x.s.js).forEach(({ s, i }) => {
      window.genergyLanePlan(this._plans[i], now).forEach((v, t) => {
        end = Math.max(end, t + GENERGY_SLOT);
        const q = slot(t, true);
        if (s.base === 'Grid') q.grid = (q.grid || 0) + v * s.sign;
        if (s.base === 'Home' || s.load) q.home = (q.home || 0) + Math.abs(v);
        put(t, true, s, v * s.sign);
      });
    });
    // stepped lines: measured up to now, then the first plan that knows the moment
    const line = (base) => {
      const real = S.find(s => s.lane !== 'power' && s.base === base && !s.js), plans = S.map((s, i) => ({ s, i })).filter(x => x.s.lane !== 'power' && x.s.base === base && x.s.js)
        .map(x => window.genergyLanePlan(this._plans[x.i], now - GENERGY_SLOT));
      return (t) => {
        if (t <= current && real) { const v = window.genergyLaneAverage(this._data[real.entity], t, Math.min(t + GENERGY_SLOT, now)); if (v !== null || t < current) return v; }
        for (const p of plans) if (p.has(t)) return p.get(t);
        return null;
      };
    };
    const model = { now, current, slots, end, buy: line('Buy'), sell: line('Sell'), soc: line('Level'), runs: [] };
    // runs of the appliances, with short breaks (defrosting, a soak) closed
    [...new Set(power.filter(x => x.s.load).map(x => x.s.base))].forEach(base => {
      const s = power.find(x => x.s.base === base).s;
      let run = null;
      [...slots.values()].sort((a, b) => a.t - b.t).forEach(q => {
        const v = q.down[base] || 0;
        if (v < 0.05) return;
        if (!run || q.t - run.end > GENERGY_SLOT || run.plan !== q.plan) model.runs.push(run = { base, label: s.label, color: s.color, plan: q.plan, start: q.t, end: q.t, kwh: 0 });
        run.end = q.t + GENERGY_SLOT;
        run.kwh += v / 4;
      });
    });
    return model;
  }

  _frame() {
    const c = this._c, esc = this._esc;
    this.shadowRoot.innerHTML = `<style>
      :host{display:block}
      ha-card{display:block;position:relative;background:var(--ha-card-background,var(--card-background-color,#23283a));border:1px solid var(--divider-color,rgba(92,156,230,.12));border-radius:16px;color:${c.ink};padding:14px 16px 10px;box-sizing:border-box;overflow:hidden}
      .top{display:flex;align-items:center;justify-content:space-between;gap:10px 16px;flex-wrap:wrap}
      .title{font-size:15px;font-weight:600}.when{font-size:12px;color:${c.muted};margin-top:2px;font-variant-numeric:tabular-nums}.when b{color:${c.accent};font-weight:600}
      .seg{display:flex;gap:2px;padding:3px;border-radius:10px;background:${c.panel}}
      .seg button{all:unset;box-sizing:border-box;text-align:center;padding:6px 13px;border-radius:8px;font-size:12px;font-weight:500;cursor:pointer;color:${c.muted};transition:background .15s,color .15s}
      .seg button:hover{color:${c.ink}}.seg button[aria-pressed=true]{background:${c.accent};color:${c.onAccent};font-weight:600}
      .seg button:focus-visible,.tile:focus-visible,svg:focus-visible{outline:2px solid ${c.accent};outline-offset:1px}
      .tiles{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:8px;margin:12px 0 8px}
      .tile{all:unset;box-sizing:border-box;background:${c.panel};border-radius:10px;padding:8px 10px 7px;min-width:0;border-left:3px solid var(--k,transparent);transition:opacity .15s,background .15s;cursor:default}
      .tile[data-k]{cursor:pointer}.tile[aria-pressed=true]{background:${c.hatch}}
      .tile .l,.tile .s{font-size:11px;color:${c.muted};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:14px;line-height:14px}
      .tile .v{font-size:19px;font-weight:600;line-height:25px;font-variant-numeric:tabular-nums;white-space:nowrap}.tile .v small{font-size:11px;font-weight:400;color:${c.muted};margin-left:3px}
      .old{opacity:.4}
      .sum{display:flex;flex-wrap:wrap;gap:1px 14px;font-size:12px;color:${c.muted};min-height:17px}.sum b{color:${c.ink};font-weight:600;font-variant-numeric:tabular-nums}
      svg{display:block;width:100%;touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:crosshair;margin-top:4px;border-radius:6px}
      svg:focus:not(:focus-visible){outline:none}
      svg text{font-family:inherit;pointer-events:none}svg text.h{paint-order:stroke;stroke:var(--ha-card-background,var(--card-background-color,#23283a));stroke-width:4px;stroke-linejoin:round}
      svg.focus [data-k]{opacity:.13;transition:opacity .15s}svg.focus [data-k].on{opacity:1}
      @media(prefers-reduced-motion:reduce){*{transition:none!important}}
      .narrow{padding:12px 10px 8px}.narrow .seg{width:100%}.narrow .seg button{flex:1;padding:9px 2px}.narrow .tiles{gap:6px}.narrow .tile{padding:6px 7px 5px}.narrow .tile .v{font-size:16px;line-height:21px}.narrow .tile .s{font-size:10px}
    </style><ha-card><div class="top"><div><div class="title">${esc(this._config.title || 'Forecast')}</div><div class="when"></div></div><div class="seg" role="group" aria-label="Time window"></div></div>
      <div class="tiles"></div><div class="sum"></div><svg tabindex="0" role="img" aria-label="Forecast chart: arrow keys move through the quarters"></svg></ha-card>`;
    const $ = (q) => this.shadowRoot.querySelector(q);
    this._windows.forEach(name => {
      const b = document.createElement('button');
      b.type = 'button';
      b.tabIndex = 0;
      b.textContent = name;
      b.addEventListener('click', () => {
        try { localStorage.setItem('genergy_forecast_window', name); } catch (e) { /* not remembered */ }
        this._win = name;
        this._hover = null;
        this._draw();
        if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) this._svg.animate?.([{ opacity: 0.3 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
      });
      $('.seg').appendChild(b);
    });
    const svg = this._svg = $('svg');
    const point = (ev) => { if (!this._at) return; const t = this._at(ev.clientX - svg.getBoundingClientRect().left); if (t !== this._hover) { this._hover = t; this._read(); } };
    svg.addEventListener('pointermove', point);
    svg.addEventListener('pointerdown', (ev) => {
      const before = this._hover;
      point(ev);
      if (ev.pointerType !== 'mouse' && before && before === this._hover) { this._hover = null; this._read(); }   // tap again: back to now
    });
    svg.addEventListener('pointerleave', (ev) => { if (ev.pointerType === 'mouse') { this._hover = null; this._read(); } });
    svg.addEventListener('keydown', (ev) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[ev.key];
      if (ev.key === 'Escape' && this._hover) { this._hover = null; ev.stopPropagation(); } else if (step && this._m) {
        const [a, b] = this._span(this._m.now), start = this._hover ?? Math.min(b - GENERGY_SLOT, Math.max(a, this._m.current));
        this._hover = Math.min(b - GENERGY_SLOT, Math.max(a, start + step * GENERGY_SLOT));
        ev.preventDefault();
      } else return;
      this._read();
    });
    const tiles = $('.tiles');
    const key = (ev) => ev.target.closest?.('.tile')?.dataset.k;
    tiles.addEventListener('pointerover', (ev) => { if (ev.pointerType === 'mouse') this._light(key(ev) || this._pin); });
    tiles.addEventListener('pointerleave', () => this._light(this._pin));
    tiles.addEventListener('click', (ev) => { const k = key(ev); if (k) { this._pin = this._pin === k ? null : k; this._light(this._pin); this._read(); } });
  }

  _width(s, size) {
    const x = this._pen = this._pen || document.createElement('canvas').getContext('2d');
    x.font = size + 'px ' + getComputedStyle(this._svg).fontFamily;
    return x.measureText(s).width;
  }
  _hour(t) { return new Date(t).setMinutes(0, 0, 0); }      // whole hour on the wall clock
  _esc(v) { return String(v).replace(/[&<>"']/g, ch => '&#' + ch.charCodeAt(0) + ';'); }
  _money(v, digits) { return (v < 0 && Number(Math.abs(v).toFixed(digits)) ? '-' : '') + (/[\p{L}]$/u.test(this._config.currency) ? this._config.currency + ' ' : this._config.currency) + Math.abs(v).toFixed(digits); }
  // Decimals of a price per kWh: 0.254 euro, 2.54 krona, 35.4 yen
  _digits() { return this._top >= 20 ? 0 : this._top >= 5 ? 1 : 2; }
  // 12 or 24 hours as set in the Home Assistant profile ("language": the habit of the home's country)
  _twelve() {
    const l = this._hass?.locale || {}, lang = l.language || 'en', country = this._hass?.config?.country, set = [l.time_format, lang, country].join();
    if (this._clockSet !== set) {
      this._clockSet = set;
      let h12 = l.time_format === '12';
      if (!['12', '24'].includes(l.time_format)) {
        const tag = l.time_format === 'system' ? undefined : country && /^[a-z]{2}$/i.test(lang) ? lang + '-' + country : lang;
        try { h12 = !!new Intl.DateTimeFormat(tag, { hour: 'numeric' }).resolvedOptions().hour12; } catch (err) { h12 = false; }
      }
      this._h12 = h12;
    }
    return this._h12;
  }
  _clock(t, short) {
    const d = new Date(t), m = String(d.getMinutes()).padStart(2, '0'), h = d.getHours();
    if (!this._twelve()) return String(h).padStart(2, '0') + ':' + m;
    return (h % 12 || 12) + (short && m === '00' ? '' : ':' + m) + (h < 12 ? ' AM' : ' PM');
  }
  _day(t) { return new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', ''); }

  // Point at a tile: its colour stays, the rest fades
  _light(k) {
    this._svg.classList.toggle('focus', !!k);
    this._svg.querySelectorAll('[data-k]').forEach(el => el.classList.toggle('on', el.dataset.k === k || (k === 'Home' && el.dataset.load !== undefined)));
  }

  // Tiles: the present, or the quarter pointed at
  _read() {
    if (!this._hass || !this._m || !this.shadowRoot) return;
    const m = this._m, t = this._hover, c = this._c, S = this._config.series, esc = this._esc, q = t ? m.slots.get(t) : null, future = t > m.current;
    const live = (base) => { const s = S.find(x => !x.js && x.base === base); const v = s && this._hass.states[s.entity] ? this._number(s, this._hass.states[s.entity].state) : null; return v === null ? null : v * (s.lane === 'power' && base !== 'Home' ? s.sign : 1); };
    const has = (base) => S.some(s => s.base === base);
    const net = (base) => t ? (q && (!future || S.some(s => s.js && s.base === base)) ? (q.up[base] || 0) - (q.down[base] || 0) : null) : live(base);
    const dec = this._config.decimals ?? 1, names = { Solar: 'Solar', Home: 'Home', Grid: 'Grid', ...this._config.names }, still = Math.max(0.02, (this._config.deadband || 0) / 1000);
    const tiles = [], kw = (v) => v === null ? ['–', ''] : [Math.abs(v).toFixed(dec), 'kW'];
    const add = (label, [value, unit], sub, color, k, old) => tiles.push(`<${k ? 'button type="button" tabindex="0"' : 'div'} class="tile${old ? ' old' : ''}" ${k ? `data-k="${k}" aria-pressed="${this._pin === k}"` : ''} style="--k:${color || 'transparent'}"><div class="l">${esc(label)}</div><div class="v">${esc(value)}<small>${esc(unit)}</small></div><div class="s">${esc(sub || '')}</div></${k ? 'button' : 'div'}>`);
    const way = (v, up, down, min = 0.02) => v === null || Math.abs(v) < min ? '' : v > 0 ? up : down;
    if (has('Solar')) add(names.Solar, kw(net('Solar')), '', c.solar, 'Solar');
    if (has('Home')) {
      const loads = [...new Map(S.filter(s => s.load).map(s => [s.base, s.label]))].map(([b, l]) => [l, t ? (q?.down[b] || 0) : Math.abs(live(b) || 0)]).filter(x => x[1] >= 0.05).sort((x, y) => y[1] - x[1]);
      const extra = S.filter(s => s.outside).reduce((p, s) => p + Math.max(0, live(s.base) || 0), 0), now = live('Home');
      add(names.Home, kw(t ? q ? q.home : null : now === null ? null : now + extra), loads.map(x => x[0] + ' ' + x[1].toFixed(dec)).join(', '), c.load, 'Home');
    }
    if (has('Battery')) { const v = net('Battery'); add('Battery', kw(v), way(v, 'discharging', 'charging', still), c.battery, 'Battery'); }
    if (has('Grid')) { const v = net('Grid'); add(names.Grid, kw(v), way(v, 'buying', 'selling'), c.grid, 'Grid'); }
    if (has('Level')) { const v = t ? m.soc(t) : live('Level'); add('Battery level', v === null ? ['–', ''] : [String(Math.round(v)), '%'], '', c.soc, 'Level'); }
    if (has('Buy')) {
      const v = t ? m.buy(t) : live('Buy') ?? m.buy(m.current), s = t ? m.sell(t) : live('Sell') ?? m.sell(m.current);
      add('Price', v === null ? ['–', ''] : [this._money(v, this._digits() + 1), ''], s === null ? '' : (this._narrow ? 'sell ' : 'selling ') + this._money(s, this._digits() + 1), v === null || !this._tint ? null : this._tint(v), 'Price');
    }
    (this._config.stats || []).forEach(s => {
      const st = this._hass.states[s.entity], v = parseFloat(st?.state), unit = st?.attributes?.unit_of_measurement || '';
      const [, name, today] = s.name.match(/^(.*?)(?: (Today))?$/);
      add(name, !Number.isFinite(v) ? ['–', ''] : !unit || unit === this._config.currency || /^[A-Z]{3}$/.test(unit) ? [this._money(v, 2), ''] : [v.toFixed(2), unit], today ? 'today so far' : '', null, null, !!t);
    });
    const box = this.shadowRoot.querySelector('.tiles');
    box.style.setProperty('--n', this._narrow ? 4 : tiles.length);
    const active = this.shadowRoot.activeElement?.dataset?.k, html = tiles.join('');
    if (html !== this._tilesHtml) { box.innerHTML = this._tilesHtml = html; if (active) box.querySelector(`[data-k="${active}"]`)?.focus(); }
    const nothing = t && !q && m.buy(t) === null ? (m.end && t >= m.end ? this._planner ? ' · no plan yet' : ' · no forecast' : ' · no data') : '';
    this.shadowRoot.querySelector('.when').innerHTML = t ? `<b>${this._day(t)} ${this._clock(t)}-${this._clock(t + GENERGY_SLOT)}</b>${nothing || (future ? this._planner ? ' · plan' : ' · forecast' : ' · measured')}` : `Now · ${this._clock(Date.now())}`;
    this._cursor?.(t);
  }

  // An energy plan (EMHASS, HAEO), or only a solar forecast / prices
  get _planner() { return this._config.series.some(s => s.js && s.lane === 'power' && s.base !== 'Solar'); }

  _draw() {
    const svg = this._svg, W = svg?.clientWidth;
    if (!this._hass || !W || !this._config) return;
    this._drawnWidth = this.offsetWidth;
    const c = this._c, narrow = this._narrow = this.offsetWidth < 600, now = Date.now(), m = this._m = this._model(now), [a, b] = this._span(now), S = this._config.series, esc = this._esc;
    this.shadowRoot.querySelector('ha-card').classList.toggle('narrow', narrow);
    this.shadowRoot.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-pressed', x.textContent === this._window));
    this._sum(m, a, b);
    this._read();                          // the tiles take their height first

    const hasPrice = S.some(s => s.base === 'Buy'), hasSoc = S.some(s => s.base === 'Level'), hasPower = S.some(s => s.lane === 'power');
    const highPrice = hasPower ? 78 : 200, highPower = !hasPower ? 0 : narrow ? 200 : 236;
    const rows = [...new Set(m.runs.filter(r => r.end > a && r.start < b).map(r => r.base))];
    const names = S.filter(s => s.load).map(s => s.label.length), room = Math.max(0, ...names);
    const L = narrow ? 58 : Math.min(116, Math.max(64, Math.round(room * 6.1 + 12))), R = narrow ? 6 : 10, rowH = 24, head = 24, gap = 14;
    const fixed = 22 + (hasPrice ? head + gap : 0) + (hasPower ? head : -gap) + (rows.length ? head + rows.length * rowH + gap - 4 : 0) + (hasSoc ? head + gap : 0) + 24;
    let flex = (hasPrice ? highPrice : 0) + highPower + (hasSoc ? 82 : 0);
    if (this._fill) flex = Math.max(flex * 0.75, this._fill - (this.shadowRoot.querySelector('ha-card').offsetHeight - (svg.clientHeight || 0)) - fixed);
    const unit = flex / (((hasPrice ? highPrice : 0) + highPower + (hasSoc ? 82 : 0)) || 1);
    const X = (t) => Math.round(L + (t - a) / (b - a) * (W - L - R)), out = [], ink = [], n1 = (v) => v.toFixed(1);
    const text = (x, y, s, o = {}) => ink.push(`<text${o.h ? ' class="h"' : ''} x="${n1(x)}" y="${n1(y)}" fill="${o.c || c.muted}" font-size="${o.z || 11}" text-anchor="${o.a || 'start'}" font-weight="${o.w || 400}"${o.k ? ` data-k="${esc(o.k)}"` : ''}>${esc(s)}</text>`);
    const rule = (y, color) => out.push(`<line x1="${L}" x2="${W - R}" y1="${Math.round(y) + 0.5}" y2="${Math.round(y) + 0.5}" stroke="${color || c.line}"/>`);
    const title = (y, s) => text(L, y - 9, s, { c: c.ink, z: 12, w: 600, h: 1 });
    const top = 22;
    let y = top;
    const lanes = {};
    if (hasPrice) { y += head; lanes.price = [y, highPrice * unit]; y += highPrice * unit + gap; }
    if (hasPower) { y += head; lanes.power = [y, highPower * unit]; y += lanes.power[1] + gap; }
    if (rows.length) { y += head; lanes.rows = [y, rows.length * rowH]; y += lanes.rows[1] + gap - 4; }
    if (hasSoc) { y += head; lanes.soc = [y, 82 * unit]; y += 82 * unit + gap; }
    const bottom = y - gap + 4, H = bottom + 22;

    // background: daylight, hours, midnight, and the part without a plan
    const stop = Math.max(a, now, m.end), open = S.some(s => s.js && s.lane === 'power') && stop < b - 2 * GENERGY_SLOT, lit = open ? stop : b;
    if (this._config.sun) {
      let rise = null;
      window.genergyBuildSunAnnotations(this._hass.states['sun.sun'], true).sort((p, q) => p.x - q.x).forEach(s => {
        if (s.label.text.includes('☀')) { rise = s.x; return; }
        if (rise !== null && s.x > a && rise < lit) { const x = X(Math.max(rise, a)); out.push(`<rect x="${x}" y="${top}" width="${X(Math.min(s.x, lit)) - x}" height="${n1(bottom - top)}" fill="${c.day}" opacity=".05"/>`); }
        rise = null;
      });
    }
    const every = [1, 2, 3, 4, 6, 12].find(k => (b - a) / 3600000 / k * (narrow ? 50 : 66) < W - L) || 12, used = [];
    const days = [], hours = [];
    for (let t = a; t < b; t += 3600000) { const h = new Date(t).getHours(); if (h === 0) days.push(t); else if (h % every === 0) hours.push(t); }
    days.forEach(t => { const x = X(t), w = 66, at = Math.min(W - R - w, Math.max(L, x - (t === a ? 0 : w / 2))); used.push([at - 4, at + w + 4]); if (t !== a) out.push(`<line x1="${x + 0.5}" x2="${x + 0.5}" y1="${top}" y2="${n1(bottom)}" stroke="${c.zero}"/>`); text(at + (t === a ? 0 : w / 2), bottom + 16, this._day(t), { c: c.ink, w: 600, a: t === a ? 'start' : 'middle' }); });
    hours.forEach(t => { const x = X(t); out.push(`<line x1="${x + 0.5}" x2="${x + 0.5}" y1="${top}" y2="${n1(bottom)}" stroke="${c.line}"/>`); if (!used.some(u => x + 16 > u[0] && x - 16 < u[1]) && x + 14 < W) text(Math.max(x, L + 12), bottom + 16, this._clock(t, true), { a: 'middle' }); });
    if (open) { const x = X(stop); out.push(`<rect x="${x}" y="${top}" width="${W - R - x}" height="${n1(bottom - top)}" fill="url(#none)"/>`); }

    const shape = (list, base, plan, k, load) => {
      if (!list.length) return;
      let d = '';
      let i = 0;
      while (i < list.length) {
        let j = i;
        while (list[j + 1] && list[j + 1][0] === list[j][0] + GENERGY_SLOT) j++;
        let fore = 'M' + X(list[i][0]) + ' ' + n1(list[i][2]), back = '';
        for (let n = i; n <= j; n++) {
          const [t, inner, outer] = list[n], x0 = X(t), x1 = X(t + GENERGY_SLOT);
          fore += 'V' + n1(outer) + 'H' + x1;
          back = 'H' + x1 + 'V' + n1(inner) + 'H' + x0 + back;
        }
        d += fore + 'V' + n1(list[j][1]) + back.replace(/^H[\d.-]+V[\d.-]+/, '') + 'Z';
        i = j + 1;
      }
      out.push(`<path data-k="${esc(k)}"${load ? ' data-load' : ''} d="${d}" fill="${base}" fill-opacity="${plan ? 0.42 : 0.95}" ${plan ? `stroke="${base}" stroke-opacity=".85" stroke-width="1" stroke-linejoin="round"` : ''}/>`);
    };

    // price: colour and height both say how expensive it is
    if (hasPrice) {
      const [y0, h] = lanes.price, all = [], shown = [];
      for (let t = Math.min(a, now - 43200000 - now % GENERGY_SLOT); t < Math.max(b, m.end || 0); t += GENERGY_SLOT) { const v = m.buy(t); if (v !== null) { all.push(v); if (t >= a && t < b) shown.push([t, v, m.sell(t)]); } }
      const lo = Math.min(...all), hi = Math.max(...all), known = this._top;
      this._top = all.length ? Math.max(Math.abs(lo), Math.abs(hi)) : 0;
      if (known !== this._top) this._tilesHtml = null;
      const spread = Math.max(hi - lo, 0.03);
      const tint = this._tint = (v) => { if (this._config.price_colors === false) return c.accent; const f = Math.min(1, Math.max(0, (v - lo) / spread)) * 2, k = f < 1 ? 0 : 1, p = c.price; return `rgb(${p[k].map((w, i) => Math.round(w + (p[k + 1][i] - w) * (f - k))).join(',')})`; };
      const values = shown.flatMap(p => p[2] === null ? [p[1]] : [p[1], p[2]]), max = Math.max(0.05, ...values) * 1.2, min = Math.min(0, ...values), low = min < -0.01 ? min * 1.12 : 0, Y = (v) => y0 + h * (max - v) / (max - low);
      title(y0, narrow || !S.some(s => s.base === 'Sell') ? 'Price per kWh' : 'Price per kWh, selling price as line');
      const step = _genergyNiceStep(max - low, 3);
      for (let v = Math.ceil(low / step) * step; v <= max; v += step) { rule(Y(v), Math.abs(v) < 1e-9 ? c.zero : null); text(L - 6, Y(v) + 4, this._money(v, this._digits()), { a: 'end' }); }
      if (shown.length) {
        const stops = [];
        shown.forEach((p, i) => { const f = (t) => ((X(t) - L) / (W - L - R) * 100).toFixed(2) + '%', col = tint(p[1]); if (!i || col !== tint(shown[i - 1][1]) || i === shown.length - 1) stops.push(`<stop offset="${f(p[0] + GENERGY_SLOT / 2)}" stop-color="${col}"/>`); });
        out.push(`<defs><linearGradient id="gp" gradientUnits="userSpaceOnUse" x1="${L}" x2="${W - R}" y1="0" y2="0">${stops.join('')}</linearGradient></defs>`);
        [false, true].forEach(plan => {
          const part = shown.filter(p => (p[0] > m.current) === plan);
          let area = '', edge = '', sell = '', prev = null, prevSell = null;
          part.forEach(p => {
            const x0 = X(p[0]), x1 = X(p[0] + GENERGY_SLOT), joined = prev === p[0] - GENERGY_SLOT;
            area += `M${x0} ${n1(Y(0))}V${n1(Y(p[1]))}H${x1}V${n1(Y(0))}Z`;
            edge += (joined ? 'V' : `M${x0} `) + n1(Y(p[1])) + 'H' + x1;
            if (p[2] !== null) { sell += (joined && prevSell === prev ? 'V' : `M${x0} `) + n1(Y(p[2])) + 'H' + x1; prevSell = p[0]; }
            prev = p[0];
          });
          out.push(`<g data-k="Price"><path d="${area}" fill="url(#gp)" fill-opacity="${plan ? 0.32 : 0.55}" shape-rendering="crispEdges"/><path d="${edge}" fill="none" stroke="url(#gp)" stroke-width="2"/><path d="${sell}" fill="none" stroke="${c.ink}" stroke-opacity=".6" stroke-width="1.2"${plan ? ' stroke-dasharray="4 3"' : ''}/></g>`);
        });
        const near = spread * 0.02, vals = shown.map(p => p[1]), top1 = Math.max(...vals), low1 = Math.min(...vals);
        if (top1 - low1 > 0.015) [shown.find(p => p[1] >= top1 - near), shown.find(p => p[1] <= low1 + near)].forEach((p, n, both) => {
          if (n && Math.abs(X(p[0]) - X(both[0][0])) < 52) return;      // would cover the first
          // above the highest bar under the label
          const x = Math.min(W - R - 18, Math.max(L + 18, X(p[0] + GENERGY_SLOT / 2))), over = shown.filter(q => X(q[0] + GENERGY_SLOT) > x - 18 && X(q[0]) < x + 18).map(q => q[1]);
          text(x, Y(Math.max(0, ...over)) - 5, this._money(p[1], this._digits()), { c: c.ink, z: 12, w: 600, a: 'middle', k: 'Price', h: 1 });
        });
      }
    }

    // power: stacked, sources up and use down
    if (hasPower) {
      const [y0, h] = lanes.power, vis = [...m.slots.values()].filter(q => q.t >= a && q.t < b).sort((p, q) => p.t - q.t), sum = (o) => Object.values(o).reduce((p, q) => p + q, 0);
      const up = Math.max(0.6, ...vis.map(q => sum(q.up))) * 1.06, down = Math.max(0.6, ...vis.map(q => sum(q.down))) * 1.06, k = h / (up + down), zero = y0 + up * k, step = _genergyNiceStep(up + down, 5);
      title(y0, narrow ? 'Power (sources up, use down)' : 'Power, where it comes from (up) and where it goes (down)');
      for (let v = -Math.floor(down / step) * step; v <= up + 1e-9; v += step) { const z = Math.abs(v) < 1e-9; if (!z) rule(zero - v * k); text(L - 6, zero - v * k + 4, z ? '0' : Number(Math.abs(v).toFixed(2)) + ' kW', { a: 'end' }); }
      const order = ['Solar', 'Battery', 'Grid'], color = {}, loads = new Set();
      S.filter(s => s.lane === 'power').forEach(s => { color[s.base] = s.color; if (s.load) loads.add(s.base); });
      const under = ['Home', ...loads, 'Battery', 'Grid', 'Solar'];
      [false, true].forEach(plan => {
        const part = vis.filter(q => q.plan === plan), lists = {};
        part.forEach(q => {
          let e = zero;
          order.concat([...loads, 'Home']).forEach(n => { const v = q.up[n]; if (v) { (lists['+' + n] = lists['+' + n] || []).push([q.t, e, e - v * k]); e -= v * k; } });
          e = zero;
          under.forEach(n => { const v = q.down[n]; if (v) { (lists['-' + n] = lists['-' + n] || []).push([q.t, e, e + v * k]); e += v * k; } });
        });
        Object.entries(lists).forEach(([n, list]) => shape(list, color[n.slice(1)], plan, n.slice(1), loads.has(n.slice(1))));
      });
      rule(zero, c.zero);
      if (open) { const x = X(stop), word = this._planner ? 'plan' : 'forecast', label = m.end <= now ? 'No ' + word + ' available' : 'No ' + word + ' yet' + (m.end > a ? ' after ' + this._clock(m.end) : ''); if (W - R - x > label.length * 6.6 + 12) text((x + W - R) / 2, zero - 10, label, { a: 'middle', z: 12, w: 500 }); }
      if (!this._ready && a < now) text((L + X(Math.min(b, now))) / 2, zero - 10, this._failed ? 'History not available, trying again' : 'Loading…', { a: 'middle', z: 12 });
    }

    // appliances: when, how long and how much
    if (rows.length) {
      const [y0] = lanes.rows;
      title(y0, 'Appliances');
      rows.forEach((base, i) => {
        const yy = y0 + i * rowH, runs = m.runs.filter(r => r.base === base && r.end > a && r.start < b), name = runs[0].label, size = narrow ? 10 : 11;
        let shortName = name;
        while (shortName.length > 2 && this._width(shortName, size) > L - 8) shortName = shortName.replace(/…$/, '').slice(0, -1).trim() + '…';
        out.push(`<rect x="${L}" y="${yy}" width="${W - L - R}" height="18" rx="5" fill="${c.panel}"/>`);
        text(L - 6, yy + 13, shortName, { a: 'end', z: narrow ? 10 : 11 });
        let busy = L;
        runs.forEach((r, n) => {
          const x = X(Math.max(a, r.start)), w = Math.max(5, X(Math.min(b, r.end)) - x), label = (r.plan && r.start > now ? this._clock(r.start) + ' · ' : '') + r.kwh.toFixed(1) + ' kWh', tw = label.length * 6.1;
          out.push(`<rect data-k="${esc(base)}" data-load x="${x}" y="${yy + 1}" width="${w}" height="16" rx="4" fill="${r.color}" fill-opacity="${r.plan ? 0.42 : 0.95}"${r.plan ? ` stroke="${r.color}"` : ''}><title>${esc(name + ' ' + this._clock(r.start) + '-' + this._clock(r.end) + ', ' + r.kwh.toFixed(2) + ' kWh' + (r.plan ? ' (plan)' : ''))}</title></rect>`);
          const next = runs[n + 1] ? X(runs[n + 1].start) : W - R;
          if (w > tw + 10) text(x + w / 2, yy + 13, label, { a: 'middle', c: r.plan ? c.ink : '#fff', w: 500 });
          else if (x + w + tw + 8 < next) { text(x + w + 5, yy + 13, label, { c: r.plan ? c.ink : c.muted, w: r.plan ? 500 : 400, h: 1 }); busy = x + w + tw + 8; return; }
          else if (x - tw - 8 > busy) text(x - 5, yy + 13, label, { a: 'end', c: r.plan ? c.ink : c.muted, w: r.plan ? 500 : 400, h: 1 });
          busy = x + w;
        });
      });
    }

    // battery level
    if (hasSoc) {
      const [y0, h] = lanes.soc, Y = (v) => y0 + h * (1 - v / 100), pts = [];
      for (let t = a; t < b; t += GENERGY_SLOT) { const v = m.soc(t); if (v !== null) pts.push([t, v]); }
      title(y0, 'Battery level');
      [0, 50, 100].forEach(v => { rule(Y(v), v ? null : c.zero); text(L - 6, Y(v) + 4, v + '%', { a: 'end' }); });
      out.push(`<defs><linearGradient id="gs" x1="0" x2="0" y1="0" y2="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(0 ${n1(y0)}) scale(1 ${n1(h)})"><stop offset="0" stop-color="${c.soc}" stop-opacity=".45"/><stop offset="1" stop-color="${c.soc}" stop-opacity=".04"/></linearGradient></defs>`);
      const cut = m.current;
      [pts.filter(p => p[0] <= cut), pts.filter(p => p[0] >= cut)].forEach((part, plan) => {
        if (part.length < 2) return;
        const x = (p) => X(p[0] === cut && now < b ? now : p[0]), last = part[part.length - 1];
        const d = part.map((p, i) => (i ? 'L' : 'M') + x(p) + ' ' + n1(Y(p[1]))).join('') + (last[0] === cut ? '' : 'H' + X(last[0] + GENERGY_SLOT));
        out.push(`<g data-k="Level"><path d="${d}V${n1(Y(0))}H${x(part[0])}Z" fill="url(#gs)"${plan ? ' opacity=".55"' : ''}/><path d="${d}" fill="none" stroke="${c.soc}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"${plan ? ' stroke-dasharray="1 5"' : ''}/></g>`);
      });
      if (pts.length > 1) {
        const v = pts.map(p => p[1]), hi = Math.max(...v), lo = Math.min(...v), mark = (p, above) => { const x = X(p[0]); out.push(`<circle data-k="Level" cx="${x}" cy="${n1(Y(p[1]))}" r="3.2" fill="${c.ink}" stroke="${c.soc}" stroke-width="1.5"/>`); text(Math.min(W - R - 16, Math.max(L + 18, x)), Y(p[1]) + (above ? -8 : 17), Math.round(p[1]) + '%', { c: c.ink, z: 12, w: 600, a: 'middle', k: 'Level', h: 1 }); };
        if (hi - lo > 3) { mark(pts.find(p => p[1] >= hi - 1), hi < 84); mark(pts.find(p => p[1] <= lo + 1), lo < 24); }
      }
    }

    if (now > a && now < b) { const x = X(now); out.push(`<line x1="${x + 0.5}" x2="${x + 0.5}" y1="18" y2="${n1(bottom)}" stroke="${c.accent}" stroke-width="1.5"/><rect x="${x - 17}" y="1" width="35" height="17" rx="8.5" fill="${c.accent}"/>`); text(x + 0.5, 13.5, 'Now', { c: c.onAccent, w: 600, a: 'middle' }); }
    const cursor = `<g class="cur" visibility="hidden"><rect y="20" height="${n1(bottom - 20)}" fill="${c.ink}" fill-opacity=".14"/><rect class="pill" y="1" width="44" height="17" rx="8.5" fill="${c.ink}"/><text y="13.5" font-size="11" font-weight="600" text-anchor="middle" fill="${this._config.theme === 'light' ? '#fff' : '#1a1f2e'}"></text></g>`;
    svg.setAttribute('height', Math.round(H));
    svg.setAttribute('viewBox', `0 0 ${W} ${Math.round(H)}`);
    svg.innerHTML = `<defs><pattern id="none" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" x2="0" y1="0" y2="7" stroke="${c.hatch}" stroke-width="2.5"/></pattern></defs>` + out.join('') + ink.join('') + cursor;
    this._at = (px) => { const t = Math.floor((a + (px - L) / (W - L - R) * (b - a)) / GENERGY_SLOT) * GENERGY_SLOT; return px >= L && t >= a && t < b ? t : null; };
    this._cursor = (t) => {
      const g = svg.querySelector('.cur');
      if (!g) return;
      g.setAttribute('visibility', t && t >= a && t < b ? 'visible' : 'hidden');
      if (!t) return;
      const x = X(t), w = Math.max(2, X(t + GENERGY_SLOT) - x), mid = Math.min(W - 23, Math.max(23, x + w / 2)), [bar, pill, label] = g.children;
      bar.setAttribute('x', x); bar.setAttribute('width', w); label.textContent = this._clock(t); const pw = this._twelve() ? 58 : 44, pm = Math.min(W - pw / 2 - 1, Math.max(pw / 2 + 1, mid)); pill.setAttribute('width', pw); pill.setAttribute('x', pm - pw / 2); label.setAttribute('x', pm);
    };
    this._read();
    if (this._pin) this._light(this._pin);
  }

  // Totals of the window, the running quarter counted whole at its average so far; the cost only when every quarter with grid power has a price
  _sum(m, a, b) {
    const t = { solar: 0, home: 0, buy: 0, sell: 0, cost: 0 }, known = {}, S = this._config.series, has = (n) => S.some(s => s.base === n);
    m.slots.forEach(q => {
      if (q.t < a || q.t >= b) return;
      const hours = 0.25;
      if (q.home !== null) known.home = true;
      if (has('Solar') && (!q.plan || S.some(s => s.js && s.base === 'Solar'))) known.solar = true;
      if (q.grid !== null) known.grid = true;
      t.solar += (q.up.Solar || 0) * hours; t.home += (q.home || 0) * hours;
      t[q.grid > 0 ? 'buy' : 'sell'] += Math.abs(q.grid) * hours;
      const rate = q.grid > 0 ? m.buy(q.t) : m.sell(q.t);
      if (Math.abs(q.grid) >= 0.02) t.cost = rate === null || t.cost === null ? null : t.cost + q.grid * hours * rate;
    });
    const names = this._config.names || {}, item = (l, v) => `<span>${this._esc(l)} <b>${this._esc(v)}</b></span>`, kwh = (v) => v.toFixed(1) + ' kWh', out = [`<span>${{ '12 h': 'These 12 hours', Today: 'Whole day', Tomorrow: 'Tomorrow', '48 h': 'These 48 hours' }[this._window]}:</span>`];
    if (known.solar) out.push(item(names.Solar || 'Solar', kwh(t.solar)));
    if (known.home) out.push(item('Use', kwh(t.home)));
    if (known.grid) { out.push(item('From grid', kwh(t.buy))); if (t.sell >= 0.05) out.push(item('To grid', kwh(t.sell))); if (t.cost !== null && has('Buy')) out.push(item('Grid cost', this._money(t.cost, 2))); }
    if (!this._planner && a < m.now && b > m.now && (known.home || known.grid)) out.push(`<span>(${[known.solar && !S.some(s => s.js && s.base === 'Solar') && 'solar', known.home && 'use', known.grid && 'grid'].filter(Boolean).join(', ').replace(/, (\w+)$/, ' and $1')} so far)</span>`);
    if (m.end > Math.max(a, m.now) && m.end < b - 2 * GENERGY_SLOT) out.push(`<span>(${this._planner ? 'planned' : 'solar forecast'} until ${this._clock(m.end)})</span>`);
    this.shadowRoot.querySelector('.sum').innerHTML = !this._ready && a < m.now ? '<span>Loading…</span>' : out.length > 1 ? out.join('') : '';
  }
}

if (!customElements.get('sigenergy-forecast-card')) {
  customElements.define('sigenergy-forecast-card', SigenergyForecastCard);
}

// ═══════════════════════════════════════════════════════════
// Sunrise/sunset annotation self-refresh.
// The sun lines are baked into the forecast apexcharts-card's config, which is saved
// into the lovelace config at _buildDashboard time. A fresh page load renders that
// SAVED config WITHOUT recomputing, so after midnight the lines go a day stale and
// "tomorrow" drops off the top. This recomputes from the live sun.sun and patches the
// card in place — durably: it ALSO seeds the card's stored _config so the card's own
// ~5-min data refresh re-applies the fresh set (updateOptions alone is clobbered by it).
// ═══════════════════════════════════════════════════════════
(function _sigSunAnnotationRefresh() {
  function findDeep(root, tag) {
    var found = [];
    if (root.querySelectorAll) {
      found = Array.prototype.slice.call(root.querySelectorAll(tag));
      Array.prototype.slice.call(root.querySelectorAll('*')).forEach(function (el) {
        if (el.shadowRoot) found = found.concat(findDeep(el.shadowRoot, tag));
      });
    }
    return found;
  }
  function isSunLabel(a) {
    var t = (a && a.label && a.label.text) || '';
    return t.indexOf('☀') >= 0 || t.indexOf('🌙') >= 0;
  }
  function hasSun(arr) { return (arr || []).some(isSunLabel); }

  function refresh() {
    try {
      var store = window.SigenergyConfig;
      var hass = store && store._hass;
      if (!hass || !hass.states) return;
      var cfg = (store.get && store.get()) || {};
      if (!(cfg.features && cfg.features.sunrise_sunset)) return;   // feature off → nothing baked
      var fresh = window.genergyBuildSunAnnotations(hass.states['sun.sun'], true);
      if (!fresh.length) return;
      var todayKey = new Date().toISOString().slice(0, 10);
      findDeep(document, 'apexcharts-card').forEach(function (el) {
        var ch = el._apexChart, c = el._config;
        if (!ch || !ch.w || !c || !c.apex_config) return;
        var liveX = (ch.w.config.annotations && ch.w.config.annotations.xaxis) || [];
        var cfgX = (c.apex_config.annotations && c.apex_config.annotations.xaxis) || [];
        if (!hasSun(liveX) && !hasSun(cfgX)) return;                // not the forecast card
        if (el.__genergySunDay === todayKey) return;                // already fresh today (idempotent)
        // durability: seed the card's stored config so its own refresh re-applies fresh
        c.apex_config.annotations = c.apex_config.annotations || {};
        c.apex_config.annotations.xaxis = fresh.slice();
        // immediate: patch the live chart, preserving non-sun annotations (e.g. the Now line)
        var kept = liveX.filter(function (a) { return !isSunLabel(a); });
        try { ch.updateOptions({ annotations: { xaxis: kept.concat(fresh) } }, false, false); }
        catch (e) { return; }
        el.__genergySunDay = todayKey;
      });
    } catch (e) { /* never let this break the dashboard */ }
  }
  window._genergyRefreshSunAnnotations = refresh;

  // Retry frequently while the card mounts, then settle to a periodic tick that
  // catches the midnight rollover (kiosks stay open) and SPA re-navigation.
  var fast = setInterval(refresh, 2000);
  setTimeout(function () { clearInterval(fast); }, 30000);
  setInterval(refresh, 60000);
  refresh();
})();

// ═══════════════════════════════════════════════════════════
// Auto-provide hass to config store when HA main element loads
// This ensures persistence works even with cached old modules
// ═══════════════════════════════════════════════════════════
(function() {
  function provideHass() {
    var ha = document.querySelector('home-assistant');
    if (ha && ha.hass && window.SigenergyConfig) {
      var store = window.SigenergyConfig;
      if (typeof store.setHass === 'function') {
        store.setHass(ha.hass);
      } else {
        // Fallback: add HA persistence if method is missing (ES module cache)
        store._hass = ha.hass;
        if (!store._saveToHA) {
          store._saveToHA = async function(config) {
            if (!this._hass) return;
            try {
              var dc = await this._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
              var v = dc && dc.views && dc.views.find(function(x) { return x.path === 'overview'; });
              if (v && v.cards && v.cards[0]) {
                v.cards[0]._sigenergy_config = config;
                await this._hass.callWS({ type: 'lovelace/config/save', url_path: 'dashboard-sigenergy', config: dc });
              }
            } catch(e) { console.warn('SigConfig: HA save failed', e); }
          };
          // Patch _save to also write to HA
          var origSave = store._save;
          store._save = function(config) {
            this._config = config;
            try { localStorage.setItem('sigenergy-dashboard-config', JSON.stringify({ ...config, _version: 1, _saved: new Date().toISOString() })); } catch(e) {}
            this._saveToHA(config);
          };
          // Load from HA on first run
          (async function() {
            try {
              var dc = await store._hass.callWS({ type: 'lovelace/config', url_path: 'dashboard-sigenergy' });
              var v = dc && dc.views && dc.views.find(function(x) { return x.path === 'overview'; });
              var stored = v && v.cards && v.cards[0] && v.cards[0]._sigenergy_config;
              if (stored) {
                var merged = store._merge(store.get(), stored);
                store._config = merged;
                try { localStorage.setItem('sigenergy-dashboard-config', JSON.stringify({ ...merged, _version: 1, _saved: new Date().toISOString() })); } catch(e) {}
                store._notify();
              }
            } catch(e) {}
          })();
        }
      }
    }
  }
  // Try immediately and then observe for HA loading
  setTimeout(provideHass, 2000);
  setTimeout(provideHass, 5000);
  var hassObserver = new MutationObserver(function() { provideHass(); });
  hassObserver.observe(document.body, { childList: true, subtree: true });

  // === Sankey destination bar height auto-fix ===
  // Adjusts destination bars so they match the gradient flow height exactly,
  // preventing bars from extending beyond where the flows end.
  (function fixSankeyDestBars() {
    var sankeyObserver = null;
    var lastBaseSr = null;
    var patching = false;

    function findSankeyBase() {
      try {
        var ha = document.querySelector('home-assistant');
        if (!ha || !ha.shadowRoot) return null;
        var main = ha.shadowRoot.querySelector('home-assistant-main');
        if (!main || !main.shadowRoot) return null;
        var panel = main.shadowRoot.querySelector('ha-panel-lovelace');
        if (!panel || !panel.shadowRoot) return null;
        var huiRoot = panel.shadowRoot.querySelector('hui-root');
        if (!huiRoot || !huiRoot.shadowRoot) return null;
        var view = huiRoot.shadowRoot.querySelector('hui-view');
        if (!view) return null;
        var panelView = view.querySelector('hui-panel-view');
        if (!panelView || !panelView.shadowRoot) return null;
        var huiCard = panelView.shadowRoot.querySelector('hui-card');
        if (!huiCard) return null;
        var lc = huiCard.querySelector('layout-card');
        if (!lc || !lc.shadowRoot) return null;
        var gl = lc.shadowRoot.querySelector('grid-layout');
        if (!gl || !gl.shadowRoot) return null;
        var root = gl.shadowRoot.querySelector('#root');
        if (!root) return null;
        var stacks = root.querySelectorAll('hui-vertical-stack-card');
        for (var i = 0; i < stacks.length; i++) {
          var sr = stacks[i].shadowRoot;
          if (!sr) continue;
          var cards = sr.querySelectorAll('hui-card');
          for (var j = 0; j < cards.length; j++) {
            var sankey = cards[j].querySelector('sankey-chart');
            if (sankey && sankey.shadowRoot) {
              var base = sankey.shadowRoot.querySelector('sankey-chart-base');
              if (base && base.shadowRoot) return base;
            }
          }
        }
        return null;
      } catch(e) { return null; }
    }

    // Find the sankey-chart element (parent of sankey-chart-base)
    function findSankeyChart() {
      try {
        var ha = document.querySelector('home-assistant');
        if (!ha || !ha.shadowRoot) return null;
        var main = ha.shadowRoot.querySelector('home-assistant-main');
        if (!main || !main.shadowRoot) return null;
        var panel = main.shadowRoot.querySelector('ha-panel-lovelace');
        if (!panel || !panel.shadowRoot) return null;
        var huiRoot = panel.shadowRoot.querySelector('hui-root');
        if (!huiRoot || !huiRoot.shadowRoot) return null;
        var view = huiRoot.shadowRoot.querySelector('hui-view');
        if (!view) return null;
        var panelView = view.querySelector('hui-panel-view');
        if (!panelView || !panelView.shadowRoot) return null;
        var huiCard = panelView.shadowRoot.querySelector('hui-card');
        if (!huiCard) return null;
        var lc = huiCard.querySelector('layout-card');
        if (!lc || !lc.shadowRoot) return null;
        var gl = lc.shadowRoot.querySelector('grid-layout');
        if (!gl || !gl.shadowRoot) return null;
        var root = gl.shadowRoot.querySelector('#root');
        if (!root) return null;
        var stacks = root.querySelectorAll('hui-vertical-stack-card');
        for (var i = 0; i < stacks.length; i++) {
          var sr = stacks[i].shadowRoot;
          if (!sr) continue;
          var cards = sr.querySelectorAll('hui-card');
          for (var j = 0; j < cards.length; j++) {
            var sankey = cards[j].querySelector('sankey-chart');
            if (sankey) return sankey;
          }
        }
        return null;
      } catch(e) { return null; }
    }

    function patchDestBars(baseSr) {
      if (patching) return;
      patching = true;
      try {
        // --- 1. Patch SVG gradient stops: make destination-end stops 30% opacity ---
        // This preserves source colors through the flow path with semi-transparent overlap at destinations.
        var conns = baseSr.querySelectorAll('.connectors');
        for (var c = 0; c < conns.length; c++) {
          var svg = conns[c].querySelector('svg');
          if (!svg) continue;
          var grads = svg.querySelectorAll('linearGradient');
          for (var g = 0; g < grads.length; g++) {
            var stops = grads[g].querySelectorAll('stop');
            if (stops.length < 2) continue;
            var lastStop = stops[stops.length - 1];
            // Make destination-end gradient stop 30% opacity to preserve source colors
            lastStop.setAttribute('stop-opacity', '0.3');
          }
          // --- 2. Boost flow path opacity for better visibility (closer to Sigenergy reference) ---
          var paths = svg.querySelectorAll('path');
          for (var p = 0; p < paths.length; p++) {
            var fo = paths[p].getAttribute('fill-opacity');
            if (fo && parseFloat(fo) < 0.5) {
              paths[p].setAttribute('fill-opacity', '0.55');
            }
          }
        }

        // --- 3. Inject per-flow percentage labels on connectors ---
        // Each SVG path represents a source→destination flow. We label significant
        // flows (>2% of destination) with the percentage of that destination's energy
        // coming from each source. This matches the Sigenergy app's per-flow labels.
        try {
          var ha = document.querySelector('home-assistant');
          var states = ha && ha.hass && ha.hass.states;
          if (states) {
            var cfg;
            try { cfg = JSON.parse(localStorage.getItem('sigenergy-dashboard-config')); } catch(e) { cfg = null; }
            if (cfg && cfg.entities) {
              var ents = cfg.entities;
              var feat = cfg.features || {};
              function _toKwh(eid) {
                var s = states[eid];
                if (!s) return 0;
                var v = parseFloat(s.state) || 0;
                var u = (s.attributes && s.attributes.unit_of_measurement) || 'kWh';
                if (u === 'MWh') return v * 1000;
                if (u === 'Wh') return v / 1000;
                return v;
              }
              var solar = _toKwh(ents.solar_energy_today);
              var batD = _toKwh(ents.battery_discharge_today);
              var gridI = _toKwh(ents.grid_import_today || ents.grid_import_high_tariff || ents.grid_import_low_tariff);
              var totalSrc = solar + batD + gridI;

              // Only inject labels if we have meaningful source data
              if (totalSrc > 0.1) {
                // Find the connector SVGs and remove any old percentage labels
                var connSvgs = baseSr.querySelectorAll('.connectors svg');
                for (var si = 0; si < connSvgs.length; si++) {
                  var svgEl = connSvgs[si];
                  // Remove previous percentage labels (flow-pct-label disabled — clutters wide layout)
                  var oldLabels = svgEl.querySelectorAll('.flow-pct-label');
                  for (var ol = 0; ol < oldLabels.length; ol++) oldLabels[ol].remove();
                  // Flow percentage labels disabled — node boxes already show percentages via CSS ::after
                }
              }
            }
          }
        } catch(e) { /* flow label injection failed silently */ }
      } finally {
        patching = false;
      }
    }

    // Inject proportional connection entities for multi-source flow distribution.
    // Calculates how much each source contributes to HP/EV based on source proportions.
    // Accepts a states object to inject into (defaults to ha.hass.states)
    function injectConnectionEntities(states) {
      try {
        if (!states) {
          var ha = document.querySelector('home-assistant');
          if (!ha || !ha.hass || !ha.hass.states) return false;
          states = ha.hass.states;
        }
        // Helper: read entity state converting to kWh
        function toKwh(eid) {
          var s = states[eid];
          if (!s) return 0;
          var v = parseFloat(s.state) || 0;
          var u = (s.attributes && s.attributes.unit_of_measurement) || 'kWh';
          if (u === 'MWh') return v * 1000;
          if (u === 'Wh') return v / 1000;
          return v;
        }
        // Source entity IDs — read from config stored in localStorage
        var cfg;
        try { cfg = JSON.parse(localStorage.getItem('sigenergy-dashboard-config')); } catch(e) { return false; }
        if (!cfg || !cfg.entities) return false;
        var ents = cfg.entities;
        var feat = cfg.features || {};
        var solar = toKwh(ents.solar_energy_today);
        var batD = toKwh(ents.battery_discharge_today);
        var gridI = toKwh(ents.grid_import_today || ents.grid_import_high_tariff || ents.grid_import_low_tariff);
        var total = solar + batD + gridI;
        if (total <= 0) return false;
        var solarPct = solar / total;
        var batPct = batD / total;
        var gridPct = gridI / total;
        // Destination small consumers — mirror the entity selection in the main sankey builder
        var hpEnt = (feat.hp_energy_is_cumulative && ents.hp_energy_daily_meter) ? ents.hp_energy_daily_meter : ents.heat_pump_energy_today;
        var hp = hpEnt ? toKwh(hpEnt) : 0;
        var evEnt = (feat.ev_energy_is_cumulative && ents.ev_energy_daily_meter) ? ents.ev_energy_daily_meter : ents.ev_energy_today;
        var ev = evEnt ? toKwh(evEnt) : 0;
        var now = new Date().toISOString();
        // Inject fake entities for each source→destination connection
        function inject(id, val) {
          states[id] = { entity_id: id, state: String(val), attributes: { unit_of_measurement: 'kWh' }, last_changed: now, last_updated: now };
        }
        if (hp > 0) {
          inject('_conn_solar_to_hp', hp * solarPct);
          inject('_conn_bat_to_hp', hp * batPct);
          inject('_conn_grid_to_hp', hp * gridPct);
        }
        if (ev > 0) {
          inject('_conn_solar_to_ev', ev * solarPct);
          inject('_conn_bat_to_ev', ev * batPct);
          inject('_conn_grid_to_ev', ev * gridPct);
        }
        return true; // injected something
      } catch(e) { return false; }
    }

    // Install a hass property interceptor on the sankey-chart element.
    // Every time HA sets `hass` on the sankey chart, we inject connection entities
    // into the states object BEFORE the chart's original setter processes them.
    var hassInterceptorInstalled = false;
    function installHassInterceptor() {
      if (hassInterceptorInstalled) return;
      var sankeyEl = findSankeyChart();
      if (!sankeyEl) return;
      // Get the original hass setter from the prototype chain
      var proto = Object.getPrototypeOf(sankeyEl);
      var desc = null;
      var p = proto;
      while (p && !desc) {
        desc = Object.getOwnPropertyDescriptor(p, 'hass');
        if (desc) break;
        p = Object.getPrototypeOf(p);
      }
      if (!desc || !desc.set) return;
      var origSet = desc.set;
      var origGet = desc.get;
      // Intercept the hass setter on the INSTANCE (doesn't affect other elements)
      Object.defineProperty(sankeyEl, 'hass', {
        configurable: true,
        get: origGet ? function() { return origGet.call(this); } : undefined,
        set: function(newHass) {
          if (newHass && newHass.states) {
            injectConnectionEntities(newHass.states);
          }
          origSet.call(this, newHass);
        }
      });
      hassInterceptorInstalled = true;
    }

    function trySetup() {
      try {
        // Install hass interceptor on the sankey chart (once) to inject connection
        // entities into every hass update before the chart renders.
        installHassInterceptor();

        // Also inject into current hass.states (for the initial render)
        injectConnectionEntities();

        var base = findSankeyBase();
        if (!base || !base.shadowRoot) return;
        var baseSr = base.shadowRoot;

        // Patch immediately
        patchDestBars(baseSr);

        // Fix Sankey ha-card background: clone the adopted stylesheet and set transparent
        // ha-card uses a SHARED adopted stylesheet with :host { background: var(--ha-card-background) }
        // Modifying it directly would make ALL ha-cards transparent (shared CSSStyleSheet object).
        // Instead, clone the stylesheet for THIS ha-card only.
        try {
          var haCard = baseSr.querySelector('ha-card');
          if (haCard && haCard.shadowRoot && haCard.shadowRoot.adoptedStyleSheets && haCard.shadowRoot.adoptedStyleSheets.length > 0) {
            var origSheet = haCard.shadowRoot.adoptedStyleSheets[0];
            var hostRule = origSheet.cssRules[0];
            if (hostRule && hostRule.selectorText === ':host' && hostRule.style.background && hostRule.style.background.indexOf('transparent') === -1) {
              // Clone by creating a new sheet and copying rules
              var newSheet = new CSSStyleSheet();
              for (var ri = 0; ri < origSheet.cssRules.length; ri++) {
                newSheet.insertRule(origSheet.cssRules[ri].cssText, ri);
              }
              // Set transparent on the cloned sheet only
              newSheet.cssRules[0].style.setProperty('background', 'transparent', 'important');
              haCard.shadowRoot.adoptedStyleSheets = [newSheet];
            }
          }
        } catch(e) {}

        // If we already observe this exact shadowRoot, skip
        if (lastBaseSr === baseSr) return;
        lastBaseSr = baseSr;

        // Disconnect old observer if any
        if (sankeyObserver) sankeyObserver.disconnect();

        // Observe for future re-renders (debounced to avoid feedback loops)
        var debounceTimer = null;
        sankeyObserver = new MutationObserver(function() {
          if (patching) return;
          clearTimeout(debounceTimer);
          debounceTimer = setTimeout(function() {
            patchDestBars(baseSr);
          }, 100);
        });
        sankeyObserver.observe(baseSr, { childList: true, subtree: true });
      } catch(e) {}
    }

    // Periodic check: find sankey, set up observer, re-patch if DOM changed
    setInterval(trySetup, 3000);
    // Also try quickly after page load
    setTimeout(trySetup, 1000);
    setTimeout(trySetup, 2000);
  })();
})();
