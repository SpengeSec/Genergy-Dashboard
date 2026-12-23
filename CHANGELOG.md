# Changelog

All notable changes to the Genergy Dashboard are documented here.

## [2.33.0] - 2026-12-23

**New forecast chart layout: Lanes.** Price, power, appliances and battery level above each other on one time axis, with time window buttons and live values. Turn it on under Settings > Display > Charts > **Chart Layout**, then click **Apply Settings to Dashboard**. Classic stays the default. Lanes is new and has been tested on one real home and on simulated setups, so feedback is welcome: please open an issue with your energy system (EMHASS, HAEO, Solcast, none) and a screenshot.

After updating, fully reload open dashboards (and the Companion app) on every device before you change the layout.

The chart can now show a price forecast for the hours whose prices are not published yet, from the [Energy Price Forecast EU](https://github.com/BackupBaTTerY/energypriceforecast-home-assistant) integration (HACS, 37 European price zones, free, no API key). After updating, fully reload open dashboards (and the Companion app), then click **Apply Settings to Dashboard** once.

### Added
- **Lanes layout for the forecast chart** -- Settings > Display > Charts > **Chart Layout**. Price, power, appliances and battery level are drawn above each other on one time axis instead of on top of each other. Power is stacked per 15 minutes: solar, battery and grid above zero, home, loads, charging and export below. Measured values are solid, planned ones dimmed. The price goes from green (cheap) to red (expensive). Appliances have their own rows with start time, length and energy per run. Works in detailed mode for EMHASS, HAEO, Solcast, price-only and measured-only setups, in dark and light theme: parts without sensors are left out. EV chargers and the heat pump from the settings get a row too, and count on top of the home meter when you set them as not included. Follows the Genergy settings for currency, decimals, names, battery deadband and Color Coding, converts prices per MWh or in cents, and uses the 12 or 24 hour clock of your Home Assistant profile. Classic stays the default and is unchanged.
- **The Lanes chart is drawn by Genergy itself**, without ApexCharts. It loads Home Assistant's 5-minute statistics instead of the raw history, which is a fraction of the data, and switches windows at once. Averages are weighted by time.
- **Time window buttons in the Lanes chart** -- 12 h, Today, Tomorrow and 48 h, with the energy totals and grid cost of the chosen window. Each device remembers its own choice. When the plan ends inside the window (EMHASS can plan a shorter period), the chart says from when there is no plan yet and the totals say until when they count.
- **Value tiles above the Lanes chart** -- show the present, or the quarter of an hour you point at, tap or reach with the arrow keys. Point at a tile to highlight it in the chart, click to keep it highlighted.
- **Deferrable loads 2, 3 and 4** -- Settings > Entities > Deferrable Loads now has an entity, a label and a measured power sensor for five EMHASS loads instead of two. They are not auto-detected, because a load may already be part of another plan sensor you configured.
- **Price Forecast (EPF)** entity in Settings > Entities > Price Entities -- Pick the integration's **Current retail price** sensor (the all-in price from its estimate or your own formula) or its **Price forecast series** sensor (the bare market price). The price auto-detect fills it in and prefers the retail price; the CO2 series is skipped.
- **Import Price (forecast)** line in the chart -- A dashed orange line from the integration's `raw_forecast` list: it starts where the published prices end (midnight before about 13:00 CET, the day after once tomorrow's prices are out) and runs up to 48 hours ahead on the free plan. With no other import price set, the line also draws the published prices from the current slot on.

### Fixed
- **Expand Chart cut off the time axis and legend** -- the enlarged chart now fits the space under its header.
- **Settings lost when another device saves** -- an open tab or app with older settings wrote its whole copy back on any change, undoing what was set elsewhere in the meantime. A save now only changes what was changed on that device.

## [2.32.3] - 2026-12-13

After updating, fully reload open dashboards (and the Companion app). No need to click Apply Settings to Dashboard: the fix works with the saved dashboard.

### Fixed
- **Sankey squeezed into a narrow strip on phones and small windows** -- When you opened Genergy from another dashboard (in the Companion app, nearly always), the responsive layout was not applied: the Sankey stayed in a tiny second column, everything else was too narrow, and resizing the window didn't help. The layout is now applied every time the dashboard opens: one column up to 1024 px, side by side above that. The saved dashboard also stacks correctly on its own after the next Apply.
- **Layout Card grids on your own dashboards are left alone** -- The responsive layout could also be applied to Layout Card grids outside Genergy.

## [2.32.2] - 2026-12-08

The chart's future price lines now work with Nordpool and with standard EMHASS sensor names. After updating, fully reload open dashboards (and the Companion app), then click **Apply Settings to Dashboard** once: the chart's price lines are stored on Apply, so hand edits to the chart YAML are replaced as well.

### Fixed
- **Import Price (plan) empty with Nordpool** ([#59](https://github.com/SpengeSec/Genergy-Dashboard/issues/59)) -- The dashed future price line only read EMHASS forecasts and Amber-style `forecasts` lists, so a Nordpool price sensor drew nothing. It now also reads the Nordpool (HACS) `raw_today` and `raw_tomorrow` prices, from the current 15-minute slot to the last published one (tomorrow's prices appear once Nordpool publishes them, around 13:00 CET). With Buy Price empty, the Nordpool entity from Settings > Entities is used as the import price. Nordpool publishes one price list, so it is only used for the export line if you put the Nordpool sensor in Sell Price; with a different feed-in price (e.g. after net metering ends), set Sell Price to that sensor. Home Assistant's built-in Nord Pool and Tibber integrations don't put prices on the sensor, so they can't feed this line.
- **Future price line flat at 0 with standard EMHASS names** -- EMHASS names the value in its price forecast after the sensor (`unit_load_cost`, `unit_prod_price`), but the line looked for `mpc_general_price` / `mpc_feed_in_price` or `price` and drew 0 for every point otherwise. It now reads the key named after the sensor, as the power plan lines do since v2.31.1. Values that aren't numbers are skipped instead of being drawn as 0.

## [2.32.1] - 2026-12-08

The Losses node in the Sankey works again. After updating, fully reload open dashboards (and the Companion app). Click **Apply Settings to Dashboard** once so a tap on the Losses node shows where it came from; the node itself appears after the reload.

### Fixed
- **"Show Losses in Sankey Graph" showed nothing** -- Since the native Sankey card replaced ha-sankey-chart (v2.19.0), the Losses node had no value and was always hidden, so the setting only changed its own border colour. There is no losses sensor: Losses is the energy the sources delivered that no destination accounts for, i.e. Solar + Battery discharge + Grid import minus Home + Battery charge + Grid export (+ EV / heat pump when shown). That covers inverter and battery round-trip losses as well as sensors that don't add up exactly. The node shows when that gap is at least 0.1 kWh. Each source feeds it only with what is left after Home, battery and export have been supplied, never more than the gap itself. Tapping the node lists the sources it came from. The setting stays on by default, so with this update the node appears on dashboards where sources add up to more than destinations; turn off **Show Losses in Sankey Graph** in Settings > Entities to hide it.

## [2.32.0] - 2026-12-04

The house card can now show the Sigenergy Gateway, the battery stack and energy meter can be moved, you can add your own power lines and pick the house card colours. After updating, fully reload open dashboards (and the Companion app). Nothing changes until you turn something on in Settings > Features.

### Added
- **Sigenergy Gateway on the house card** ([#12](https://github.com/SpengeSec/Genergy-Dashboard/issues/12), artwork by @Timieh in [#58](https://github.com/SpengeSec/Genergy-Dashboard/pull/58)) -- Turn on **Sigenergy Gateway** in Settings > Features > Optional Equipment. The gateway hangs on the wall where the artwork puts it, and the energy meter steps left to make room (until you place it yourself).
- **Movable battery stack, energy meter and gateway** ([#12](https://github.com/SpengeSec/Genergy-Dashboard/issues/12)) -- The Asset Position Editor (Settings > Features > Developer) now has drag handles for the battery stack (🔋), the energy meter (📟) and the gateway (🛡️). The SoC ring moves with the battery stack; reroute the cables in the Cable Path Editor. **Reset Stack / Meter / Gateway** puts them back.
- **Extra power lines** ([#12](https://github.com/SpengeSec/Genergy-Dashboard/issues/12)) -- Settings > Features > Extra Power Lines: add up to 6 lines, each with a name, a power sensor (W or kW) and a colour, e.g. a Shelly-monitored hot water tank. Each line gets an animated flow and a label with its live power (click it for the entity's history). Positive power flows out of the house along the line, negative power flows back. A new line starts as a short stub: draw its route in the Cable Path Editor (it is listed by name) and move its label with the Label Position Editor. These lines are on the house card only, not in the Sankey. A line without a sensor is drawn as a plain cable (e.g. inverter to gateway).
- **House card colours** ([#12](https://github.com/SpengeSec/Genergy-Dashboard/issues/12)) -- Settings > Display > House Card Colors: pick the flow and label colour for solar, home, battery charge and discharge, grid import and export, EV and heat pump. **Reset** goes back to the defaults; the battery colour swap still applies.

### Fixed
- **Asset Position Editor had no Save button without a heat pump** -- The editor panel only appeared with the heat pump enabled, so EV charger positions in the two-garage scene could not be saved without one. The panel now always shows; the heat pump sliders only when the heat pump is on.

## [2.31.1] - 2026-12-03

Standard EMHASS installs now work out of the box. After updating, fully reload open dashboards, click 🔍 in Settings > EMS once, then **Apply Settings to Dashboard** (the chart's plan lines are stored on Apply).

### Fixed
- **EMS auto-detect found nothing on a standard EMHASS add-on** -- The 🔍 button only recognised EMHASS through a custom `sensor.emhass_*_mode` sensor, which the add-on never creates. It now detects the sensors EMHASS publish-data creates: `sensor.p_batt_forecast`, `p_grid_forecast`, `p_pv_forecast`, `p_load_forecast`, `soc_batt_forecast`, `p_deferrable0/1`, `optim_status` and `total_cost_fun_value`, as well as the `custom_*_id` style names (`sensor.mpc_batt_power`, ...). It fills in the MPC entities and selects EMHASS as EMS. Only sensors carrying an EMHASS forecast list count, so Solcast's `*_pv_forecast` sensors are not mistaken for EMHASS. When both name sets exist (e.g. stale sensors from an occasional dayahead publish), the set updated most recently is used.
- **EMHASS card showed no data with standard sensor names** -- Without card config the card always read the `sensor.mpc_*` names. It now uses the standard EMHASS name when the `mpc_*` sensor doesn't exist. The standard optimisation status is `sensor.optim_status` (was looked up as `sensor.mpc_optim_status`), and the status set in Settings is now passed to the card.
- **Chart plan lines empty with standard sensor names** -- The Solar/Battery/Grid/Load/SOC/Deferrable (plan) lines read a hard-coded `mpc_*` value key from the forecast list. EMHASS names that key after the sensor, so they now read it from the entity id.

## [2.31.0] - 2026-12-03

Price entities are editable for every setup and cost totals are no longer mistaken for prices, daily energy sensors are recognised by their daily reset instead of their size, and the Sankey and Battery Value card no longer lose track of the order of events within an hour. After updating, **fully reload every open dashboard** (hard refresh in the browser; in the Companion app force-close and reopen it), then click **Apply Settings to Dashboard** once. Apply is needed for the chart's price lines to skip a cost entity; the Settings changes, the Battery Value card and the Sankey work right after the reload. The setup-wizard changes only affect new installs (and need a Home Assistant restart to load).

### Fixed
- **Sankey sent battery energy to the grid in hours where flows changed direction** ([#56](https://github.com/SpengeSec/Genergy-Dashboard/issues/56)) -- The Sankey splits the day per hour. When export, battery discharge and battery charge happened at different times within one hour (e.g. export at 16:10, EV charging from PV and battery at 16:30), that hour's totals were netted, and the battery discharge ended up as battery → grid instead of battery → EV. Those hours are now split into their 5-minute statistics (Home Assistant keeps them about 10 days; older days stay hourly). Other hours stay hourly, because with inverters that count in 0.1 kWh steps 5-minute data everywhere adds as much error as it removes. Measured over 9 days against the power sensors on a Deye system: hourly 3.7% of the energy on the wrong link, 5-minute everywhere 3.75%, the new split 2.3%. The extra statistics query only runs on days with such hours and only covers them.
- **Battery Value card: solar charge counted as grid charge in busy hours** -- The automatic price replays hourly totals. In an hour where solar charged the battery first and the house ran on the grid later (or the battery charged and discharged), the hour's net made solar charge look like grid charge. Those hours are now replayed in their 5-minute steps, like the Sankey (Home Assistant keeps them about 10 days, so the whole 7-day window). Steps of completed hours are kept between refreshes, so each refresh only fetches the newest ones.
- **Import/Export price showing cost entities** ([#57](https://github.com/SpengeSec/Genergy-Dashboard/issues/57)) -- The live Import/Export Price fields could only be edited with EMHASS or HAEO selected as EMS, but the chart, Insights and Battery Value card use them before Buy/Sell Price. They are now in Settings > Entities > Price Entities for everyone. A cost or earnings total (a currency amount that keeps adding up, e.g. EUR today) in a price field gets a warning there, and the Battery Value card and the chart price lines skip it and use the next price entity instead. Settings > Pricing says which entity was skipped and why.
- **Setup wizard filled in EMHASS entity names that don't exist** -- "Enable EMHASS (auto-fills standard entity names)" now only fills in names that exist in your Home Assistant (same for Solcast and Energy Manager).
- **New installs opened with EMHASS selected as EMS** -- The generated dashboard now follows the EMHASS / HAEO / Energy Manager choice from setup (or None).
- **"Lifetime entity detected" on large daily counters** -- A daily energy sensor above 50 kWh (e.g. battery charge with a 58 kWh battery) was taken for a lifetime counter, and auto-detect could replace it with a daily helper. Whether a counter is daily is now decided by whether it resets: if the hourly statistics show it dropping back to about zero once a day over the last 3 days, it is daily, whatever its size or the time of the reset (many inverters reset on their own clock or at first light). A counter that never went down in that time is not daily, even if it is small. Only without enough history does the size rule still apply, raised to 3× the battery capacity for battery counters. The warning shows the reason, e.g. "never reset in the last 3 days".

## [2.30.1] - 2026-11-18

The Battery Value card now works with any setup. No Apply needed; fully reload open dashboards (and the Companion app) after updating.

### Fixed
- **Battery Value card: works with more setups** -- The automatic price only worked when every energy counter and both price sensors had recorder history, and stopped with an error otherwise. Now:
  - Only the battery charge counter and an import price are required. Solar, home load, export price, SoC history and the discharge counter are optional and only make the solar/grid split more accurate. The grid import/export counters are no longer used (they never changed the split).
  - The import price is taken from Import Price, then Buy Price, Nordpool, HAEO or Energy Manager, whichever is set first (export: Export Price, Sell Price, HAEO, Energy Manager).
  - A price sensor without history uses its current value for every hour, and a counter without energy statistics (state_class total or total_increasing) is skipped.
  - When the automatic price can't be calculated (no battery charge counter, no statistics, or no charging in the last 7 days), the card uses the current import price and says why instead of showing an error.
  - Settings > Pricing lists every input with the entity it uses, whether it has history, and what happens when it is missing, so you can see exactly how the value is worked out for your setup.
  - Battery capacity is read the same way as the runtime estimate (also Ah at 51.2 V), and price units in c/kWh, ct/kWh, p/kWh, öre/kWh, øre/kWh and per MWh are converted.

## [2.30.0] - 2026-11-18

A new optional Battery Value card, a fix for Smart Loads being cut off on phones, and exact price steps on the energy chart. After updating, restart Home Assistant, then **fully reload every open dashboard** (hard refresh in the browser; in the Companion app force-close and reopen it, or use Settings > Companion app > Debugging > Reset frontend cache). Then click **Apply Settings to Dashboard** once (Settings). Clicking Apply in a tab that still runs the old version rebuilds the old dashboard.

### Added
- **Battery Value card** -- An optional card next to Self-Sufficiency and Solar Coverage that shows what the energy in the battery is worth: stored energy (SoC x capacity, optionally above a reserve SoC) times a price per kWh. Turn it on in Settings > Display > Dashboard Sections or in Settings > Pricing, where you also pick the price:
  - **Automatic (default):** the average cost of the energy that went in, from the last 7 days of hourly statistics. Battery charge from the grid costs that hour's import price; charge from solar costs that hour's export price (the feed-in you gave up), or nothing if you choose "Free". Discharge takes energy out at the running average. Tap the card to see the solar/grid share.
  - **Current import price**, **current export price**, a **fixed price**, or **any price sensor**.
  It uses the entities already set in Settings > Entities (battery SoC and capacity, the daily battery/grid/solar/load energy counters, and the import/export price). Off by default. After turning it on, the dashboard is rebuilt automatically. On phones it gets its own row below the other two cards.

### Fixed
- **Smart Loads and System Insights cut off on the right on phones** ([#55](https://github.com/SpengeSec/Genergy-Dashboard/issues/55)) -- A smart load with a long name made its tile column wider than the screen, which pushed the whole card (and System Insights beside it) past the right edge. Tiles now always share the width equally, long names wrap to two lines and are then shortened, and the column count also follows the card's own width. The card fix works right after updating; the matching fix in the Smart Loads/Insights row needs **Apply Settings to Dashboard** once.
- **Price steps drawn up to 15 minutes early on the energy chart** -- The actual import and export price lines were averaged in 15-minute buckets. Those buckets are counted back from "now", not from the quarter hour, so a price change could appear up to 15 minutes before it happened. The lines now follow the price sensor exactly. Needs **Apply Settings to Dashboard** once.

## [2.29.2] - 2026-10-15

### Fixed
- **Error in the log after installing or reloading, and no "Missing HACS Cards" notice** ([#54](https://github.com/SpengeSec/Genergy-Dashboard/issues/54)) -- When the integration was added or reloaded while Home Assistant was already running, the check for missing HACS cards was started from a background thread. Current Home Assistant versions block that, logging "calls hass.async_create_task from a thread other than the event loop", so the check never ran. New installs therefore got no notification about missing cards, and those cards showed "Configuration error" on the dashboard. The check now runs correctly and is cancelled if the integration is unloaded first.

## [2.29.1] - 2026-10-14

Price lines on the energy chart now follow 15-minute prices. After updating, click **Apply Settings to Dashboard** once (Settings) so the chart is rebuilt.

### Fixed
- **Price line jumped at "Now"** -- The actual import and export price lines were averaged per hour (30 minutes when the plan and actual price come from the same sensor). With 15-minute prices, a rising hour was drawn as one flat average, so the line jumped to the plan's current price at "Now" (for example 0.40 to 0.43). The lines now use 15-minute steps and meet the plan line. Hourly prices look the same as before, since each hour simply repeats its price four times.

## [2.29.0] - 2026-10-11

Battery SoC on the energy chart without an EMS, chart fixes around the EMS provider and price overlay, a Sankey fix, and a per-device "Included in Load Energy Today" switch. After updating, click **Apply Settings to Dashboard** once (Settings) so the chart is rebuilt.

### Fixed
- **Sankey drew a Battery node with no flow into it** -- Energy counters that step in 0.1 kWh could leave the destinations needing slightly more than the sources supplied, and the whole shortfall landed on battery charge or export. It is now spread over all destinations in proportion to their totals.
- **Battery SoC missing from the energy chart without an EMS** -- The actual SoC line was only drawn when EMHASS forecasts or HAEO were on. It now shows whenever a Battery SoC entity is set (detailed chart mode); only "SOC (plan)" still needs an EMS.
- **EMHASS forecast lines missing after auto-detect** -- Auto-detect set the EMS provider but not the older EMHASS switch the chart still read, so the title said "Energy + EMHASS Forecast" with no forecast lines (and HAEO users who had used EMHASS before got both). The chart now follows the EMS provider, and auto-detect keeps both in sync.
- **Older configs showed EMS "None" while EMHASS was on** -- Configs saved before the EMS provider selector now pick EMHASS correctly.
- **"Price on Charts" switch had no effect** -- Turning it off now hides the price lines and price axis.
- **Forecast.Solar users got an empty 48-hour forecast chart** -- Only Solcast provides chart data, so Forecast.Solar alone no longer switches the chart to the forecast layout.
- **Solar Forecast legend showed 0 kW** -- The legend showed the forecast's last point (end of day) instead of a current value, so it is no longer shown there.

### Changed
- **"Included in Load Energy Today" is now a switch per device** -- The single **Home Total Includes EV / Heat Pump** option is replaced by a switch in each EV, EV 2 and heat pump Sankey section (Settings -> Entities), so a device on a circuit your load sensor does not measure can be excluded on its own. Existing settings carry over. If a device used more energy on some day of the last week than the whole load sensor, the switch shows a warning that it is probably not included.

## [2.28.0] - 2026-10-05

Post-2.27.0 review: chart gap at "Now", EV and heat pump no longer counted twice in the Sankey, Sankey node taps, and phone / tablet layout fixes.

### Fixed
- **Gap between the actual and forecast lines when zoomed in** -- EMS plans round their first point to the next slot, so the dashed forecast started up to 15 minutes after the actual lines ended, and the actual price line stopped at the start of the current hour. Forecasts now connect at "Now" and actual series run up to "Now".
- **EV and heat pump energy counted twice in the Sankey** -- Home used the house load total, which normally already includes the EV chargers and heat pump, and those were then added again as their own destinations. Home is now the remainder (like the device breakdown in HA's Energy dashboard). New option **Home Total Includes EV / Heat Pump** (on by default; Settings -> Entities, shown when an EV or heat pump node is enabled): turn it off if your load sensor already excludes them.
- **Tapping a Sankey node often did nothing** -- The click handlers were lost every time the Sankey re-rendered with live values. The detail modal now opens on every click or single touch tap (on iPhone / iPad a tap was treated as a hover, and on tablets the modal closed again immediately); its headline is labelled "Total today" (or the selected date), and energy sensors reported in MWh or Wh are shown in kWh.
- **Phones: small Sankey values cut to "0..."** and the unit dropped on medium bars; the value now always fits.
- **Phones: weather badge covered the HOME value** on the house card.
- **Phones: Settings page scrolled sideways** when an entity had a long state, and the Display tab was cut off.
- **Revenue tile showed "€-0.48"**; negative amounts now read "-€0.48".

### Changed
- **System Insights on phones** uses two compact columns instead of six full-width tiles.
- **Solar forecast chips** are hidden while their sensor is unavailable instead of showing "Unavailable".

### Upgrade note
- Click **Settings -> Apply Settings to Dashboard** once after updating. The chart gap fix, the EV / heat pump double-count fix and the hidden unavailable forecast chips are stored in your dashboard layout, so they only take effect after Apply.

## [2.27.0] - 2026-10-04

Issue sweep: a more accurate Sankey, Forecasts fixes for non-Sigenergy inverters, EV and heat pump fixes, and Settings view repairs.

### Fixed
- **Sankey shows the wrong sources** (#36, #45, #51) -- Flows were split from daily totals, which can't tell which source fed which destination: an EV charged overnight from the grid showed up as Solar + Battery, and night-time battery discharge looked like it was exported. The Sankey now allocates energy per hour from Home Assistant's recorder statistics, using the same priority as the HA Energy dashboard (solar to consumers, then battery, then export; battery to consumers, then export; grid to consumers, then battery), and sums the day. Past dates in the date picker use the same method. Entities without long-term statistics fall back to the previous method.
- **HAEO Forecasts "Past Events" empty** (#52) -- The bundled HAEO card fetched history for one sensor but read the table from another, so the Past tab showed "No sensor data" inside Genergy while working standalone.
- **Forecasts Past tab battery inverted on Deye / Goodwe** (#41) -- The EMHASS and HAEO cards now negate the recorded battery power when **Positive = Charging** is off.
- **Heat pump image oversized** (#50) -- The heat pump's 3D perspective now scales with the house card width; on wide cards or with a strong tilt it could blow up to many times the card size.
- **Settings view tiles show `states('')`, "Deye SUN-SG05LP1-EU" and €** (#48, #49) -- Tiles for unconfigured entities are now removed instead of rendering broken templates, the currency follows your Home Assistant / Pricing setting, and **Apply Settings** regenerates these tiles from your Settings-card entity mapping (cards you added to that stack are kept). New **Display -> Inverter Name** sets the inverter tile title (defaults to the device registry, then "Inverter").
- **Card Mod reported missing with UIX installed** (#46) -- UIX (card-mod's successor) now satisfies the card-mod prerequisite (thanks @neoKushan, PR #47).
- **Apply Settings could revert the dashboard it just built** -- A config save made during the build overwrote the freshly built layout.
- **EV Chargers panel broke when the vehicle SoC was unavailable** -- Shows a dash instead.
- **Detail modals fell back to €** for price sensors without a unit; they now use the Pricing currency.

### Added
- **EV "Plugged In" entity** (#44) -- Optional per EV (e.g. `binary_sensor.*_car_plugged`). When set it decides connected / disconnected, while the charger state and power still drive "Charging". Fixes chargers whose state sensor reports "Ready" with no car attached.
- **EV range unit** (#44) -- Range now uses the sensor's own unit, with **Display -> EV Range Unit** (Auto / km / mi) to convert.
- **3rd-party PV as a separate Sankey node** (#35) -- Optional, like the mySigen app's "3rd inv" (Settings -> Entities -> Daily Energy).
- **Forecasts settings show the entity in use** (#42) -- The EMHASS / HAEO card settings show which sensor each field actually resolves to (and flag missing ones); the inverter-brand auto-fill only fills empty fields with sensors that exist.

### Notes
- The EMHASS / HAEO event-card fixes (#41, #42, #52) are local patches to the bundled cards, listed at the top of each card file.

## [2.26.1] - 2026-07-22

Sankey card responsive scaling and dashboard column rebalance.

### Fixed
- **Sankey card height now scales with container** -- Replaced fixed pixel height with `aspect-ratio: 1.04` and converted node bar positions from pixels to percentages, so the Sankey resizes correctly when the dashboard column width changes.
- **Dashboard grid columns rebalanced** -- House card column now gets ~58% width and Sankey column ~42%, giving more room to the house card and battery stack. Previously both columns were forced to equal width by a `1fr 1fr !important` override in the responsive grid fix.

## [2.26.0] - 2026-07-18

Major cable editor overhaul, EV 2 Sankey support, dashboard section toggles, and a new simplified chart mode.

### Added
- **Cable Path Editor: full-screen modal with zoom and pan** -- The editor now opens as a full-screen overlay with scroll-to-zoom (0.5x-5x, cursor-centered like Google Maps), drag-to-pan, and zoom controls (+, -, reset %) in the header. Makes it practical to position cable points on fine details like individual solar panels.
- **Cable Path Editor: click-to-place and right-click-to-delete** -- With a path selected, click the canvas to append a new control point (snapped to 5px grid). Right-click a point (or near one) to remove it. Previously you could only drag existing points or use +pt/-pt buttons.
- **Cable Path Editor: active-path focus and visibility toggles** -- A "Draw Path" selector highlights which path is being edited. Only the active path shows draggable circles; inactive paths render as thin dim lines. A "Show/Hide" panel lets you toggle individual paths and the SoC ring on/off, eliminating the visual overload when many paths are present.
- **Cable Path Editor: cancel without saving** -- A dedicated Cancel button exits the editor without applying changes, reverting the dashboard config.
- **EV 2 in Sankey graph** -- Second EV charger can now appear as a separate destination node in the Sankey energy flow diagram with its own color, energy entity, cumulative sensor support, and utility meter. Toggle in Settings -> Entities -> EV 2.
- **Dashboard section visibility toggles** -- New "Dashboard Sections" panel in Display settings lets you independently show/hide the House Card, Sankey diagram, Energy Chart, Smart Loads, and System Insights sections. The responsive grid adapts column count automatically.
- **Chart mode: detailed vs simplified** -- New toggle in Display settings. Simplified mode hides SOC traces, price overlays, and forecast SOC lines while keeping power series and solar forecasts. Series switch from line to filled area style for a cleaner look.
- **Solar Coverage stat card** -- New card showing solar production as a percentage of home consumption, displayed alongside the existing Self-Sufficiency card.
- **EV 2 cable path color** -- The `ev2` cable path has its own distinct color (#D4605A) in the editor, separate from EV 1.

### Improved
- **Cable editor declutter** -- Inactive paths now show only thin semi-transparent lines (no circles, no labels). Active path shows smaller circles (r=16 vs r=22) with just the point index number. Coordinate text removed entirely.
- **SVG coordinate accuracy** -- Replaced `getScreenCTM().inverse()` with `getBoundingClientRect()`-based linear interpolation for converting mouse clicks to SVG viewBox coordinates. Eliminates offset drift when CSS transforms (zoom/pan) are applied to ancestor elements.
- **Self-sufficiency calculation** -- Now uses `(1 - grid_import / load)` when a grid import sensor is available, which is more accurate than the previous `solar / load` approximation. Falls back to the old formula when grid import is not configured.
- **Configuration profiles stored in HA** -- Profiles migrated from browser localStorage to the HA config store, so they persist across devices and browsers. Existing localStorage profiles are auto-migrated on first load.
- **Static cables hidden during editing** -- The normal cable backbone, labels, weather overlay, SoC ring, and comet animations are all suppressed while the cable editor is open, so only the editable path overlays are visible against the clean house image.
- **Responsive layout refactored** -- Replaced hardcoded CSS variants with a dynamic generator that builds grid rules based on the actual number of visible top-row sections (0-3 columns).

### Fixed
- **Right-click triggered drag** -- `_onDragStart` now guards on `e.button !== 0`, so right-click no longer accidentally starts a drag operation.
- **Click-after-drag placing unwanted points** -- A `_justDragged` / `_justPanned` flag prevents a drag/pan release from being misinterpreted as a click-to-place action.
- **Scroll-wheel zoom not intercepted** -- The wheel listener now attaches to `document` with `{ capture: true }` so it intercepts scroll events before the HA dashboard scroll container can consume them.

## [2.25.1] - 2026-07-18

Sankey energy flow accuracy fix (issue #36) and EV 2 modal improvements.

### Fixed
- **Sankey energy flow mismatch** (issue #36) — The Sankey chart now uses a unified flow allocation algorithm with **conservation seed flows**: grid import is prioritized for battery charging before solar is allocated, matching real inverter behavior. Previously, the proportional greedy algorithm incorrectly showed solar charging the battery when grid was the actual source. The fix also corrects a compounding under-allocation bug in the render pipeline (`share * srcRem` replaced with `share * srcVal`) that stranded up to ~29% of source energy on multi-destination nodes.
- **Sankey flow consistency** — The render pipeline, node detail modal, and info panel now share a single `_computeFlowMatrix` method, ensuring all three views show identical flow breakdowns. The `min_flow` filter (default 0.1 kWh) is now applied consistently in all three paths.
- **Sankey percentage labels** — Node percentage labels now use flow-based values (matching bar heights) instead of raw entity values, so the displayed percentage matches the visual proportion.
- **EV 2 detail modal on house card** — Clicking the EV 2 zone on the house card now opens its own detail modal with EV 2-specific metrics (was silently failing because `ev2` was missing from the modal type registry).

### Added
- **Time to full charge** — New optional `ev_time_to_full` / `ev2_time_to_full` entity fields (Settings -> Entities -> EV) shown in the EV detail modal when configured. Works with any EV integration that exposes a "time to full" sensor (Tesla, Easee, Zaptec, Wallbox, etc.).

## [2.25.0] - 2026-07-12

A second EV / two-car garage for the house card, latest EMS event cards, and a round of Forecasts fixes so the **"X Forecasts"** modal works across every supported EMS (EMHASS, HAEO, Energy Manager).

### Added
- **Two-EV / two-car garage house scene** (thanks @Timieh for the artwork, PR #29) — When **Number of EV Chargers = 2** (Settings → Features), the house card switches to a two-bay garage that tracks each EV independently: both bays open with cars when both are connected, only the left/right bay open when just EV 1 / EV 2 is connected, and both closed when neither is — so the layout (and its cables/chargers) stays fixed and aligned in every state. Enable via **Two-Garage House Scene**.
- **Second AC charger + EV 2 flow line** — In two-garage mode a charger is drawn on each bay (drag to reposition via the **Asset Position Editor** 🔌 handles), and EV 2 gets its own animated flow cable (route it via the **Cable Path Editor**).
- **EV Chargers panel + EV labels are now toggleable** — New **Show EV Chargers Panel** and **Show EV Labels on House** switches let you choose where per-EV info appears (the stat cards below the house, the labels on the scene, or both).

### Changed
- **Event cards updated to latest** (via PR #39, thanks @Roving-Ronin) — Energy Manager Event Card **v2.8.28**, HAEO Events Card **v3.2.69**, EMHASS Events Card **v2.6.7**.
- **EV labels consolidated** — One compact label per EV (e.g. `EV 1 · 3.2 kW · 62%`) instead of two stacked labels.

### Fixed
- **EV status no longer shows "Charging" at 0 W** — the EV panel now derives Charging/Connected from power (above/below the charging threshold) rather than the raw charger-state string.
- **EV charger-panel icon threshold** — the panel icon now turns green at the same charging threshold that shows the car on the house card (was a separate hardcoded value).
- **Cable/label/asset editors no longer open detail modals** — while editing on the house card, clicks route to the editor instead of popping element modals.

### Fixed
- **Forecasts "Past Events" tab now works on non-Sigenergy inverters** — The EMHASS/HAEO event cards' Past-Events (BESS) tab defaulted to `sensor.sigen_plant_*`, which don't exist on Deye/SolaX/Goodwe/etc., so the tab showed *"No BESS sensor data for this period."* The dashboard now sources the Past tab's battery/load/solar/grid power from your **Genergy Core-Power settings** (and the HAEO **Future** tab from your HAEO addon entities), so the Forecasts card is driven by the entities you already configured — no separate setup. The Past tab's **actual prices** are now sourced from your live import/export price sensors too (EMHASS `past_buy_price`/`past_sell_price` defaulted to Amber-Electric sensors → €0.0000 for non-Amber users). Verified live on a Deye system: the Past tab went from empty to a full recorded timeline with real prices. *Notes:* the Past **energy** columns still use card defaults (the card wants lifetime totals; the dashboard exposes daily), and the card has no per-entity sign flip, so on inverters where positive = discharge (Deye/Goodwe) the Past **battery** column reads inverted — a card-side follow-up. Both old and new HAEO key names are sent for backward-compatibility.
- **HAEO Forecasts entity-API change** — HAEO Events Card v3 renamed its config keys (`entity_haeo_*`/`entity_past_*`, was `entity_*`); the dashboard now sends the new keys so HAEO reads your configured entities instead of the card's built-in defaults. EMHASS and Energy Manager wiring verified against the new cards too.
- **Transparent settings/legend modal in the Forecasts card** — Opening a forecast event card's settings (or legend) modal showed no background. The forecast modal wrapper was forcing `--card-background-color: transparent` on the whole card, and that variable inherits through the shadow DOM into the card's own overlays; it now only makes the card's outer surface transparent (`--ha-card-background`), so the settings modal is opaque again.
- **Forecast chart modal blank space** — Closing the expanded forecast chart no longer leaves a large empty gap below it (the chart wrapper's expand height is now cleared after the chart relayouts).
- **Missing "tomorrow" on the forecast chart's sunrise/sunset lines** — The sun-time annotations are baked into the saved dashboard config and were never recomputed on a fresh load, so after midnight they went a day stale and tomorrow's sunrise dropped off. They now self-refresh from `sun.sun` on load and across the day.

## [2.23.1] - 2026-07-09

Follow-up release with an optional battery-stack dashboard layout, battery detail-panel improvements, EV-card polish, and a round of fixes on top of `2.23.0`.

### Added
- **Show Battery Stack on Dashboard** (Settings → Display) — Optional toggle that adds the battery pack stack as a third column beside the energy-flow Sankey on wide screens (≥ 1500 px), aligned with the chart and responsive/mobile-first (it stacks below on smaller screens). Off by default; when off the battery stack stays in the battery detail modal. Layout uses only standard grid media queries, verified in Chromium and WebKit/Safari with no horizontal overflow.
- **Battery pack detail entity overrides** — Optional per-pack **Voltage / Current / Power / SoH / Temperature** entity fields (Settings → Entities → 🔋 Battery System, up to 8 packs) for BMS whose sensor names don't follow the auto-detected pattern. Auto-detection stays the default; overrides only apply when set.

### Fixed
- **Sankey node labels over-extending** — Node bars are now sized to the actual connecting-flow throughput, so a label's colored panel ends exactly where its flows end instead of hanging below them.
- **Battery pack detail rows showing "—"** — The per-pack detail entity derivation now validates candidate names against entities that actually exist, so BMS that keep a `_view_` segment on their sibling sensors (e.g. Gobel) resolve voltage / current / SoH / power / temperature / cell data correctly.
- **"Number of EV Chargers" reverting to 1** — The selector's change handler was bound in the wrong settings tab and never fired; the setting now persists.

### Changed
- **EV charger cards are now conditional** — The EV Chargers panel only renders a card for a charger that has entities configured, and hides it when the charger is disconnected/unavailable — no more "Not configured" placeholder cards.
- **Battery card compact (mobile) layout** — The Inverter / Batt pills are now tap-to-expand for per-pack detail, matching the wide layout.

## [2.23.0] - 2026-07-08

Stable release finalizing the interactive dashboard line (`2.23.0-pre.1`), with new EV, Sankey, event-card, and Energy Manager features plus a round of community-reported fixes.

### Added
- **Two AC EV chargers** — New **Number of EV Chargers** option (Features → Optional Equipment). Set it to 2 to add a second charger (EV 2) with its own entity config (charger power/state, vehicle SoC, range); both chargers then appear in a new **EV Chargers panel** showing each vehicle's Power · SoC · Range · State. EV 1 keeps its house-card garage node. Fully backward compatible — existing single-EV setups are unchanged.
- **Interactive Sankey stream modals** — Clicking any node in the energy-flow Sankey (Solar, Home, Battery, Grid, EV, Heat Pump) opens a detailed modal with the daily total, live power, and a **flow breakdown**: where that stream's energy went (sources) or came from (destinations), with per-connection kWh and %. Replaces the old static stat-chip row beneath the Sankey.
- **HAEO & Energy Manager Event Cards V2** — Native rebuilt event cards (Future Decisions + Past Events tabs, live status bar with SoC / prices / grid timing), replacing the previous Jinja2 `html-template-card` approach.
- **Energy Manager (Node-RED) EMS provider** — Selectable Energy Manager provider with auto-filled decision and buy/sell price entities.
- **Configurable Solar / Home / Grid labels** — Rename the house-card node labels from Settings → Display.
- **Daily cost / revenue without an EMS** — Import-cost / export-revenue entity config that falls back to the Home Assistant Energy Dashboard sensors, so non-EMHASS users still get a daily € figure.
- **Outdoor heat-pump house image** — New side-mounted exterior heat-pump asset replaces the oversized generic image.

### Fixed
- **"HTML Template Card" false-positive notification** — Removed the stale `html-template-card` entry from the integration's HACS-prerequisite check. The card is no longer used (the native HAEO/EM event cards replaced it), so the missing-card persistent notification / repair issue no longer appears.
- **Chart date & range** — "Today" now anchors to local midnight, with correct 24 h-rolling and 7-day options, and the chart-range setting is actually applied.
- **Chart auto-refresh** — Default changed 60 s → 5 min to preserve chart zoom state longer.
- **Battery flow colors** — Default is now charge = green / discharge = red (previously reversed), with a toggle to swap.
- **Grid power vs energy** — Clarified the W-vs-kWh entity expectations in Settings.
- **EV SoC on the house-card node** — The configured EV SoC entity now surfaces on the EV node.
- **Profile save** — Fixed the profile name being lost when saving a settings profile.
- **Sankey false battery export** — Removed spurious battery-charge/export detection when the inverter reports a residual value with the battery disabled.

### Changed
- Removed the static Sankey stat-chip row in favor of the interactive per-node detail modals.

## [2.23.0-pre.1] - 2026-05-08

> **Pre-release / work in progress:** Please do **not** open bug reports for the new pre-release functions in this section yet. They are intentionally being published early for validation and may change before the stable release.

### Added — Interactive Dashboard Pre-release
- **Interactive House Card Modals** — Clicking Solar, Home, Battery, Grid, EV, or Heat Pump labels can now open a detailed modal with device-specific wording and live entity context.
- **Battery Modal Stack Details** — The battery modal now embeds the existing battery-stack/device card when available, bringing pack-level detail into the contextual battery view.
- **Forecast Modal Actions** — Added a Lovelace-compatible forecast modal trigger with actions for opening forecast details and focusing the energy chart area.
- **Smart Load Modals and Controls** — Smart-load cards can open detail modals and optionally expose an `entity_switch`/control entity for toggle actions from the modal.
- **Visual Click-Zone Editor** — Developer settings now include a click-zone editor for customizing the interactive regions on the house card.
- **Draggable Label Position Editor** — Developer settings now include a label-position editor for moving house-card labels/values without hand-editing YAML.
- **Heat Pump House Visual Update** — The house card now uses the smaller smart-load heat-pump asset and positions it as a side-mounted exterior device instead of the oversized generic image.

### Fixed
- **ApexCharts Missing Entity Errors** — Generated chart series now skip missing, `unknown`, or `unavailable` entities to avoid blocking the chart with stale EMHASS placeholder sensors.
- **Forecast Trigger Configuration Error** — The forecast modal button now implements the required Lovelace custom-card API methods.
- **Source Map Noise** — Added release notes for third-party source-map 404 mitigation used during validation.

## [2.22.0] - 2026-05-04

### Added — EV, Battery, and Chart Controls
- **Auto EV Gate / Vehicle + Charger** — New automatic EV visual mode shows the car, charger, cable, labels, and animated EV flow only when the charger/vehicle state or charger power indicates the EV is connected or charging.
- **EV SoC and Range Display** — The house card can now show EV battery SoC and remaining range when matching entities are configured or auto-detected.
- **Expanded EV Auto-Detect** — EV detection now recognizes a broader set of charger and vehicle integrations, including Tesla/Teslemetry, Zappi, Easee, Zaptec, Wallbox, ChargePoint, OCPP, BMW, FordPass, Hyundai/Kia, Volkswagen, Polestar, Volvo, Mercedes, BYD, MG, and more.
- **EV Charger Label Override** — Display settings now include an EV charger label field so users can rename the AC/DC charger label shown on the house card.
- **Battery Flow Color Swap** — Display settings now include a battery flow color option for installations where charge/discharge colors feel reversed after applying the selected battery sign convention.
- **Configurable ApexCharts Refresh Interval** — Display settings now include 10s, 30s, 60s, and 5min refresh choices. The default is now 60s to reduce unwanted ApexCharts zoom/pan resets.

### Fixed
- **Grid Power vs Daily Energy Setup Clarity** — Entity labels and helper text now distinguish live W/kW power sensors from daily kWh energy sensors, and the Settings card warns when an entity appears to be mapped to the wrong type.
- **Volcast Solar Forecast Overlay** — Forecast overlay generation now accepts forecast rows that expose `power_w` instead of `pv_estimate`.
- **V2 Event Card Loading Recovery** — HAEO, EMHASS, and Energy Manager event cards now recover from interrupted initial history loads instead of remaining stuck in a loading state.
- **Sankey Prerequisite Cleanup** — The third-party `ha-sankey-chart` card is no longer listed as a required prerequisite because the dashboard uses the built-in `sigenergy-energy-flow-card`.

### Changed
- **Sigenergy2mqtt Auto-Discovery** — Sigenergy auto-detection now includes patterns used by sigenergy2mqtt-style `sensor.sigen_*` entity families.
- **Energy Manager Notes** — Documentation now reflects the Energy Manager provider and V2 event-card path alongside EMHASS and HAEO.

## [2.21.1] - 2026-04-12

### Fixed — Dual Tariff Sankey Grid Totals
- **Grid Nodes Missing with Dual Tariff** — Fixed the built-in Sankey energy flow card and detail panel when `dual_tariff` is enabled and only high/low tariff daily entities are configured. Grid import/export nodes now carry `add_entities`, both `_getKwh()` implementations sum primary + secondary tariff sensors with unit conversion, and rerender detection includes aggregated tariff values so the grid bars and totals stay visible.

## [2.21.0] - 2025-07-12

### Added — V2 Event Cards (by Roving-Ronin)
- **HAEO Events Card V2** — Integrated the [HAEO Events Card](https://github.com/Roving-Ronin/myHomeAssistant) by [@Roving-Ronin](https://github.com/Roving-Ronin). Replaces the Jinja2 html-template-card for HAEO users with a native custom element featuring two tabs: "Future Decisions" (forecast-based event classification with 16 color-coded scenarios) and "Past Events" (historical kWh deltas via HA history API). Includes status bar with live SoC, buy/sell prices, and grid timing predictions
- **EMHASS Events Card V2** — Integrated the EMHASS Events Card by [@Roving-Ronin](https://github.com/Roving-Ronin). Three-tier sensor fallback (card YAML → MPC sensors → standard EMHASS sensors), per-slot cost calculation from forecast data (grid power × price × step duration), daily cost totals, and 16 color-coded event scenarios
- **Energy Manager Events Card V2** — Integrated the Energy Manager Events Card by [@Roving-Ronin](https://github.com/Roving-Ronin) for Node-RED Energy Manager users. Same V2 feature set adapted for `sensor.energy_manager_plan` and `sensor.energy_manager_decision` entities
- **Entity Auto-Mapping** — All three V2 event cards automatically map entities from the Genergy config store to the card's entity config keys

### Added — Forecast Modal Overlay
- **SigForecastModal** — New `sigenergy-forecast-modal` custom element replaces the old toggle + conditional card pattern for forecast tables. Compact trigger bar on the dashboard opens a fullscreen modal overlay (position: fixed, z-index: 999, backdrop blur) with the V2 event card inside. Close via ✕ button, backdrop click, or Escape key. Mobile-responsive (100vw × 100vh on small screens). Lazy card creation on first open for better page load performance
- **No More `input_boolean` Dependency** — Removed the `input_boolean.genergy_forecast_table` toggle requirement. Single card replaces two (toggle + conditional)

### Added — Energy Manager Provider
- **4th EMS Provider Option** — Added "Energy Manager" as a fourth EMS provider alongside None, EMHASS, and HAEO. Auto-detects `sensor.energy_manager_decision` and `sensor.energy_manager_plan` entities. Includes dedicated entity configuration section in Settings with links to the Energy Manager GitHub repository

### Added — Currency Symbol Support
- **Settings-Driven Currency** — All three V2 event cards now read `currency_symbol` from their config (passed from `cfg.pricing.currency` via the dashboard builder). Replaces hardcoded `$` with the user's configured currency symbol in all cost columns, daily totals, and price headers

### Added — Smart Load Types
- **Shelly Device** — New smart load type with keyword matching for Shelly-based devices
- **Generator** — New smart load type with multilingual keyword support (generator, genset, aggregaat, groupe electrogene, etc.)
- **Circuit Breaker** — New smart load type with keywords for circuit breakers, RCBOs, MCBs, switchboards, and distribution boards (multilingual)

### Changed — V2 Card UX Improvements
- **Collapsible Legend** — Changed V2 event card legends from always-visible `<div>` to collapsible `<details>` elements. Start collapsed to save space; click "📘 Legend" to expand
- **Tightened Table Layout** — Reduced column widths (Event 40%→30%, Buy/Sell 68→62px, data cols 44–46→40–44px), font size (12→11px), and cell padding (4px 6px→3px 4px) with overflow:hidden + text-overflow:ellipsis to prevent table overflow on narrow screens

### Changed — Local Lottie Animations
- **CDN Independence** — Downloaded `lottie.min.js` locally. The `_loadLottie()` function now tries the local path first (derived from `import.meta.url`), falling back to the CDN only on error. Removes dependency on the Sigenergy CDN for animated icons

### Fixed
- **Heat Pump Label** — House card now respects `heat_pump_label` config for the heat pump tile (was only reading `battery_label` for battery)
- **Smart Load Empty State** — Smart load card no longer clears rendered content when load list temporarily becomes empty (keeps last known state visible)
- **V2 Card Registration** — `__init__.py` now registers all three V2 event card JS files (`haeo-events-card.js`, `emhass-events-card.js`, `em-events-card.js`) with MD5 hash-based cache busting

### Changed — V2 Event Card Table Improvements
- **Sticky Table Headers** — All V2 event card tables now use `position: sticky; top: 0; z-index: 2` headers that stay visible while scrolling through timeslots. Consolidated from separate header/body tables into a single table with sticky `<thead>`
- **Collapsible Legend Chevron** — Added animated rotating chevron indicator (`▶` → `▼`) to legend collapse toggle for clearer expand/collapse affordance
- **Theme Variable Fix** — Replaced `--card-background-color` with `--primary-background-color` for sticky header backgrounds — ensures correct rendering across HA light and dark themes
- **Table Scroll Fix** — Changed overflow from `overflow-y: auto` to `overflow: auto` enabling horizontal scrolling when table exceeds container width (`min-width: 700px`)
- **Grid Export Classification** — EMHASS events card now correctly classifies grid export scenarios in forecast data

### Changed — Responsive Layout
- **iPad Portrait Breakpoint** — Updated responsive breakpoint from `769px`/`800px` to `1025px`, keeping iPad portrait (768–834px) in single-column layout to avoid cramped cards
- **Smart Load Grid** — Smart loads section now switches to single-column at `≤1024px` (was `≤600px`), matching the main dashboard breakpoint

### Changed — Energy Charts
- **Price Precision** — Reduced price chart `float_precision` from `4` to `2` decimal places for cleaner price display
- **Extended Chart Span** — Changed extended chart history from `-6h` to `-12h` for better context when viewing past data

### Changed — Battery Auto-Detect
- **Extended Battery Entity Matching** — Auto-detect now discovers battery power, temperature, cycle count, and capacity entities from battery pack prefixes (previously only voltage and current were detected)

### Changed — Sankey Panel
- **Click Toggle Behavior** — Clicking a Sankey node now toggles selection (select/deselect) instead of the previous expand → collapse → deselect three-state cycle
- **Expand Button** — Expand/collapse button now correctly toggles the breakdown panel with visual state feedback

### Changed — Insights Power Display
- **Auto-Scaling Power Units** — Power values in System Insights (battery, solar, inverter, grid) now auto-scale between W/kW/MW using `_getValPower()` instead of always displaying in watts

## [2.20.1] - 2025-04-09

### Fixed — Smart Load Persistence (Critical)
- **`_merge()` Metadata Preservation** — Fixed critical bug where `_ts`, `_version`, and `_saved` metadata keys were silently dropped during config merge (only `Object.keys(defaults)` were iterated). This broke timestamp-based conflict resolution in `setHass()`, causing stale HA dashboard config to always overwrite fresh localStorage data (`0 >= 0` always true). Smart loads configured by users would disappear on page refresh if `_saveToHA()` hadn't completed yet

### Fixed — Config Store Resilience
- **`_loadFromHA()` — Search All Cards** — Now searches all cards in the overview view for `_sigenergy_config`, not just `cards[0]`. Prevents silent config loss if the layout card structure changes or a card is reordered
- **`_saveToHA()` — Retry Logic** — Added retry mechanism (up to 2 retries with 1.5s delay) when saving config to HA dashboard YAML fails. Logs clear warnings when dashboard or view is not found instead of failing silently

### Fixed — Unit Conversion
- **`_getValKWh()` Power Unit Handling** — Added support for power units (`W`, `kW`/`KW`, `MW`) alongside existing energy units (`Wh`, `kWh`, `MWh`). Fixes incorrect display where e.g. 30 kW solar production was shown as "30 W" on the System Insights Environment tile
- **Unit String Trimming** — Added `.trim()` to unit-of-measurement string to handle trailing whitespace from some integrations

## [2.20.0] - 2025-04-08

### Added — Auto-Detection for New Integrations
- **HomeWizard Auto-Detect** — Discovers HomeWizard P1 meter and Energy Socket entities (`_total_power_import_kwh`, `_active_power_w`, `_state_of_charge_pct` suffixes). Maps grid import/export, load power, and battery SoC when available
- **Marstek Auto-Detect** — Discovers Marstek battery inverters via both Modbus (`sensor.marstek*` prefix) and Local API integrations. Detects system aggregates versus per-device entities using sensor naming patterns
- **Zendure Auto-Detect** — Discovers Zendure portable power stations via `_electric_level` + `_solar_input_power` suffix patterns. Maps battery SoC and solar input power
- **Battery Sign Convention Update** — Battery charge/discharge detection updated to recognize Marstek and Zendure naming patterns alongside existing Sigenergy Modbus conventions

### Fixed — Sankey Energy Flow Labels (Safari)
- **Proportional Font Scaling** — Rewrote `makeLabel()` to use linear proportional scaling based on bar height (`scale = (h - 40) / 160`, clamped 0.45–1.0) instead of fixed breakpoints. Font sizes: name 7–10px, value 14–26px, unit 8–12px, pct 9–13px
- **Calculate-Based Element Visibility** — Unit and percentage elements are only rendered if their calculated height fits within the available bar space, preventing overflow clipping on any browser
- **Safari Auto-Margin Centering** — Replaced `justify-content: center` with `margin-top: auto` / `margin-bottom: auto` on first/last children. Auto margins collapse to 0 on overflow (instead of clipping the top on Safari)
- **Explicit Inline Styles** — All font sizes, line-heights, margins, and padding are set via inline `style=` attributes, eliminating browser-default variations between Chrome and Safari
- **Panel Overflow Fix** — Changed `.node-panel` from `overflow: hidden` to `overflow: visible` so the parent `.node-bar` handles clipping symmetrically

### Fixed — Sankey Historical Navigation
- **Historical Date Click Fix** — Clicking bars on historical dates now works reliably. Added identity check in `set states()` setter and conditional re-apply guard in `_checkDateNavigation()` to prevent constant DOM re-renders that destroyed click handlers
- **Post-Fetch Click Handler Re-Attachment** — After fetching historical data, click handlers are re-attached via double-RAF timing to ensure new DOM nodes are ready
- **Safari `:has()` Fallback** — Added `.lbl-inline-wrap` class as fallback for Safari versions without `:has()` pseudo-class support

### Changed
- **Dashboard JS Version** — Updated console banner to v2.20.0
- **Removed Fixed CSS Breakpoints** — Removed `.lbl-compact` rules and `@media` blocks with `!important` overrides that conflicted with proportional inline sizing

## [2.19.0] - 2026-04-08

### Added — Native Energy Flow Card (replaces ha-sankey-chart dependency)
- **Custom SVG Energy Flow Card** — New `sigenergy-energy-flow-card` custom element replaces the third-party `ha-sankey-chart` HACS plugin. Renders thick gradient SVG ribbon flows between source and destination bars with smooth hover highlighting, click interaction, and proportional bar sizing. No external Sankey chart dependency required
- **Proportional Bar Allocation** — Energy flow bars use a true proportional algorithm: `(kWh / totalKwh) × availableHeight` with 20px minimum floor and proportional shrinkage of larger bars to compensate. Bars always fill the full container height (520px)
- **Adaptive Bar Labels** — Three label modes based on bar height: Normal (≥105px: badge + value + unit + percentage), Compact (55–104px: badge + value + unit), and Inline (<55px: badge + value as single line)
- **Safari Cross-Browser Compatibility** — Defensive CSS (`overflow: hidden` on panels, `flex-shrink: 1` + `min-height: 0` on flex children) ensures consistent rendering across Chrome, Safari, and Firefox
- **Sankey Hover Highlighting** — Flow paths respond to hover with smooth opacity transitions. Hovering a bar highlights its connected flows while dimming unrelated paths
- **Sankey Stats Panel** — Click any node (Solar, Battery, Grid, Home, EV, HP) in the info panel to see a breakdown with current power/energy values. Re-render flash eliminated via `_lastStatsKey` comparison

### Added — Kiosk Mode
- **Kiosk Mode** — New Display setting that hides the HA sidebar, header, and toolbar for dedicated display/tablet installations. Injects CSS overrides into HA's shadow DOM hierarchy with resolution-aware spacing (1080p, 1440p, 4K)
- **Kiosk Exit Button** — Floating ✕ button in top-right corner when kiosk is active. Click to disable kiosk mode and reload. Hover effect transitions between subtle and red highlight
- **Kiosk Warning Label** — Orange warning in Display settings below the kiosk toggle explaining that it hides all navigation
- **Kiosk Redirect** — Enabling kiosk mode automatically redirects to the main dashboard tab (`/dashboard-sigenergy/0`)

### Added — BMS Auto-Detection
- **Third-Party BMS Integration** — Auto-detect now discovers JK BMS, PACE BMS, Seplos BMS, BMS BLE (generic Bluetooth), and BMS Connector entities. Detects per-pack SoC sensors and maps them to battery pack slots, with voltage and current entity inference
- **Battery System Settings Section** — Battery Voltage and Battery Current entities moved from the Inverter & PV section to a new dedicated Battery System section in Settings

### Added — Smart Load Enhancements
- **Hide Inactive Loads** — New toggle to hide smart load tiles for devices below the standby threshold
- **Adaptive Column Count** — Smart load grid automatically adjusts columns based on load count (2 cols for ≤2 loads, 3 for ≤6, 4 for more) when no explicit column count is set
- **Standby Threshold Parsing** — Fixed threshold comparison using `parseFloat()` for consistent numeric handling

### Added — Chart & Visual Enhancements
- **Sunrise/Sunset Annotations** — Energy chart now shows ☀ sunrise and 🌙 sunset vertical line annotations on the time axis, derived from the `sun.sun` entity. Covers yesterday, today, and tomorrow for full 48h span
- **Losses Node in Energy Flow** — When "Show Losses" is enabled, a Losses destination node appears in the energy flow chart showing conversion/distribution losses
- **Light Theme** — New `sigenergy_light` theme bundled and auto-installed alongside the dark theme. Backend `_install_theme()` now iterates both themes

### Added — Settings & UX
- **Settings Tab Persistence** — Active settings tab is remembered via `sessionStorage` across page navigations within the same session
- **Section Dividers** — Settings sections now use styled divider elements with icons for clearer visual grouping

### Fixed
- **Device Card Hover Flash** — `SigenergyDeviceCard` no longer re-renders on every `hass` update. New `_shouldRerender()` method with `_lastRenderKey` comparison prevents unnecessary DOM rebuilds
- **Smart Load Tile State Classes** — Tiles now correctly apply `off` CSS class when power is zero/unavailable (was missing `tileCls = 'off'` assignment)
- **House Card Solar Color** — Updated solar accent color from `#f5c542` to `#F0D850` across all house card references (path editor, cable editor, YAML output)
- **House Card SoC Ring Color** — Updated ring accent from `#00d4aa` to `#00d4b8` for better contrast
- **House Card Button Transitions** — Added `transition: background 0.2s` to copy, apply, and small buttons in the cable path editor for smoother hover effects

### Changed
- **Sankey Chart Dependency Removed** — The third-party `ha-sankey-chart` HACS plugin is no longer required. The dashboard now uses the built-in `sigenergy-energy-flow-card` for energy flow visualization. Existing installations that still have the Sankey chart plugin can keep it — it will simply not be used
- **Dashboard JS Version** — Updated console banner to v2.19.0
- **House Card Version** — v3.16.2 (color tweaks, transition improvements)

## [2.18.3] - 2026-06-17

### Fixed
- **Smart Load Card Tile Flashing** — Tiles no longer flash between grey and normal color on hover or during state updates. Replaced full `innerHTML` re-render on every `hass` update with in-place DOM value updates (`_updateValues()` method). Full re-render only triggers on initial load or when configured load keys change
- **Sankey Click Target Mismatch** — Clicking "Battery" on the Sankey destination side no longer opens "Heat Pump" detail. Reordered destination entities so EV and Heat Pump appear after Battery and Grid Export (hidden items at bottom don't shift main click targets). Increased `min_state` threshold from 0.01 to 0.1 kWh to prevent tiny energy consumers from briefly appearing

### Thanks
- **@Roving-Ronin** for reporting both the tile flashing and Sankey click target issues

## [2.18.2] - 2026-06-17

### Added
- **Smart Load Monitoring Card** — New `sigenergy-smart-load-card` custom element displaying auto-detected appliance power consumption in a responsive grid. 24 appliance types with multilingual keyword matching, auto-classification by entity name, real-time power display with animated icons
- **Smart Load Auto-Detect** — Automatically finds power sensors for appliances (dishwasher, washing machine, dryer, fridge, oven, etc.) by filtering out system sensors (inverter, battery, grid, solar, EMHASS). Configurable on the Features tab
- **Smart Load Entity Autocomplete** — Entity input fields for smart loads now feature autocomplete dropdown (search by name or entity_id, shows friendly name + current value)
- **Include EMS Loads Toggle** — Optional toggle on Features tab to include entities already assigned as Heat Pump, Boiler, or Deferrable Loads in the EMS config in auto-detect results

### Fixed
- **html-template-card HACS Install Link** — Corrected the HACS repository owner/name from `nicufarmache/lovelace-html-template-card` (non-existent) to `PiotrMachowski/Home-Assistant-Lovelace-HTML-Jinja2-Template-card`. The prerequisite banner now links to the correct repository (fixes install error on fresh setups)
- **Grid Frequency Missing from Sigenergy Defaults** — When using "Use Sigenergy Default Sensors", the Grid Frequency field was left empty. Now defaults to `sensor.sigen_inverter_grid_frequency` which is the correct inverter-level entity from Sigenergy Local Modbus

### Changed
- **README Prerequisites Table** — Added HTML Jinja2 Template Card to the required HACS plugins table with correct install link

### Thanks
- **@Roving-Ronin** for reporting both the broken HACS install link and the missing grid frequency default

## [2.18.1] - 2026-06-17

### Fixed
- **Theme Not Applying in HA Light Mode** (fixes #7) — The `sigenergy_dark` theme only defined variables under `modes: dark:`, so they were ignored when HA was in light mode (white background). Added top-level defaults and a `modes: light:` section that forces dark styling regardless of the user's HA light/dark mode setting
- **Automatic Theme Reload** — The integration now calls `frontend.reload_themes` after installing or updating the theme, so users don't need to manually reload themes or restart HA

## [2.18.0] - 2026-06-17

### Added
- **HTML Forecast Tables** — Rewrote HAEO and EMHASS forecast tables as native HTML `<table>` elements using `custom:html-template-card` for pixel-perfect rendering. Replaces markdown tables that suffered from alignment and styling inconsistencies
- **Net Cost Column** — New "Net €" column in both forecast tables showing `Buy − Sell` per timeslot with color-coded positive (red) and negative (green) values
- **Today/Tomorrow/Future Sections** — Forecast tables now group timeslots under collapsible "Today", "Tomorrow", and future date headers instead of inline day dividers
- **Forecast Table Toggle** — `input_boolean.genergy_forecast_table` auto-created by the integration on setup for show/hide toggle support

### Fixed
- **House Card Negative PV Display** — Merged PR #8 from @Timieh: `_formatPower()` now correctly displays negative power values for micro inverters that consume power at night. Added sign handling (`val < 0 ? '-' : ''`) before formatted output (House Card v3.16.1 → v3.16.2)

### Changed
- **html-template-card Dependency** — Added `custom:html-template-card` (by PiotrMachowski) to `REQUIRED_HACS_CARDS` for automatic prerequisite detection

### Thanks
- **@Timieh** for contributing PR #8 — negative PV power display fix for micro inverters
- **@Roving-Ronin** for continued testing, feedback, and bug reports

## [2.17.1] - 2026-04-02

### Fixed
- **EMHASS Forecast Table Data** — Fixed empty table caused by each MPC entity storing forecasts in separate attributes. Rewrote template to use time-keyed lookups across `sensor.mpc_pv_power`, `sensor.mpc_grid_power`, `sensor.mpc_load_power`, `sensor.mpc_batt_power`, and `sensor.mpc_batt_soc` independently
- **String-to-Float Conversion** — All EMHASS forecast values are strings; added `| float(0)` conversion before arithmetic operations
- **Table Rendering** — Removed `<details>` HTML wrapper that broke markdown table parsing; tables now render as proper HTML tables
- **Buy/Sell Prices Per Timeslot** — EMHASS buy/sell prices now use `unit_load_cost_forecasts` and `unit_prod_price_forecasts` attributes for per-timeslot price forecasts instead of static current state values

### Added
- **Collapsible Toggle** — Mushroom tap-to-toggle header card above forecast table using `input_boolean.genergy_forecast_table` + conditional card. Collapsed by default, tap to expand
- **Day Dividers** — Bold 📅 date separator rows (e.g., "📅 Wednesday 01 Apr") inserted between days in both HAEO and EMHASS forecast tables
- **Current Time Indicator** — Bold ▶ arrow highlights the nearest 15-minute timeslot to the current time in the forecast table
- **Colored Values** — Buy prices in red, sell prices in green, grid values color-coded by direction (green=export, red=import, grey=zero)
- **Dimmed Zero PV** — Zero PV generation values displayed in grey instead of white for visual de-emphasis
- **Column Units** — Headers now show "PV kW", "Load kW", "Grid kW", "Batt kW", "SoC %", "Buy €", "Sell €" (with configured currency)
- **SoC Percentage Symbol** — SoC column values now display with a `%` suffix

### Changed
- **Currency From Settings** — Forecast table headers use the configured currency symbol from Settings → Pricing instead of hardcoded `¢`/`€`
- **Scrollable Table Content** — Table content scrolls independently within a 400px max-height container with sticky column headers

## [2.17.0] - 2026-04-02

### Added
- **Forecast Timeline Table** — New scrollable markdown card that displays upcoming EMS forecast data in tabular form. Shows Time, Buy/Sell prices, PV, Load, Grid, Battery, and SoC columns. Supports both HAEO (via `forecast` attributes) and EMHASS (via MPC `forecasts`/`battery_scheduled_power`/`battery_scheduled_soc` attributes). Theme-aware styling with sticky headers and scrollable content area
- **Forecast Table Toggle** — New "Forecast Table" toggle in Features → Energy Management (EMS) section for both EMHASS and HAEO providers
- **HAEO Price Entities** — Added `haeo_import_price` and `haeo_export_price` entity fields for HAEO price forecast sources (e.g., `number.grid_import_price`). Auto-detected during HAEO detection
- **HAEO Price Auto-Detect** — Both "Detect All" and section-level HAEO detection now find `number.*import_price` and `number.*export_price` entities automatically

## [2.16.1] - 2026-04-02

### Added
- **Theme Auto-Detect** — New "🔄 Auto" theme mode in Display settings that automatically follows your Home Assistant light/dark theme. Uses 3-tier detection: HA theme preference → browser prefers-color-scheme → CSS variable luminance analysis
- **SoC Ring Low/High Settings** — Added configurable SoC Ring Low and SoC Ring High inputs to the Display tab. Controls the battery ring color thresholds (below low = red pulse, above high = green, between = orange)

### Fixed
- **HAEO Auto-Detect Bug** — Fixed entity mapping failure when HAEO entities use the short `_optimizer_status` suffix instead of `_network_optimization_status`. Both code paths (single detect and "Detect All") now correctly derive `_cost` and `_duration` entities from either naming pattern
- **Blocking I/O in `__init__.py`** — Replaced synchronous `read_bytes()`, `is_file()`, and `exists()` calls with `async_add_executor_job()` wrappers in both `_NoCacheJSView.get()` and `async_setup()`. Prevents blocking the HA event loop during dashboard resource loading
- **Light Theme Support** — Dashboard card styles, Sankey expansion panels, and SVG battery labels now adapt to light/dark theme. Uses CSS variable fallbacks appropriate to the resolved theme instead of hardcoded dark-mode colors

## [2.16.0] - 2026-04-01

### Added
- **Sankey Info Panel** — New interactive detail panel below the Sankey chart. Click any box (Solar, Battery, Grid, Home, EV, HP) to see a breakdown of its children, contributions, and current power/energy values. Includes historical data navigation via HA's `energy-date-selection` card
- **Sankey Date Navigation** — Added HA's built-in `energy-date-selection` card next to the Sankey title for browsing historical energy flow data by day/week/month
- **Sankey Hover Highlighting** — Flow paths now respond to hover with smooth opacity transitions. Hovering a box highlights its connected paths while dimming unrelated flows. Box areas are fully clickable with cursor pointer feedback
- **Sankey Fresh Install CSS** — New code path creates complete Sankey card_mod CSS from scratch when no existing `sankey-chart-base$` CSS is found (first install or corrupted state), preventing blank/unstyled Sankey charts

### Fixed
- **EMHASS Detection Accuracy** — Improved EMHASS auto-detect to require `sensor.emhass_` prefix AND confirmatory evidence (published `p_batt`/`p_grid`/`p_pv` forecast sensors, custom EMHASS cost/savings entities, or MPC entities). Prevents false EMHASS detection on non-EMHASS systems
- **Sankey Proportional Allocation** — Replaced greedy source→destination allocation with proportional distribution based on remaining capacity. Each source now distributes to its children proportionally, preventing large destinations from starving smaller ones (e.g., EV/HP getting zero flow)
- **Sankey CSS Cleanup** — Additional cleanup passes to remove orphaned Jinja template endings, stale fill-opacity overrides, duplicate box cursor/transition rules, and broken ha-card rules that accumulated across rebuilds
- **Sankey Title Rebuild** — Sankey title card is now always rebuilt fresh (was previously inheriting stale config from previous layout). Renamed from "Energy Flow Today" to "Energy Statistics" to better reflect historical date range support

### Changed
- **Sankey Throttle** — Increased Sankey chart throttle from 300ms to 10000ms to reduce excessive re-renders during rapid state changes, improving dashboard performance on slower devices
- **Sankey Chart Discovery** — Sankey card is now located by type (`custom:sankey-chart`) instead of positional index, making layout modifications more robust

## [2.15.0] - 2026-05-28

### Fixed
- **Mushroom Energy Cards MWh/Wh→kWh Normalization** — Mushroom stat cards (Solar, Load, Charged, Discharged, Imported, Exported) now auto-detect `unit_of_measurement` and normalize to kWh. Previously hardcoded `{{ states(entity) | round(1) }} kWh` which showed raw MWh values as near-zero (e.g. 0.0 instead of 14.2 kWh). Also fixes dual-tariff sum cards and the self-sufficiency percentage (was comparing MWh solar vs kWh load)
- **Sankey Chart Percentage Labels** — Sankey Jinja percentage variables (`--pct-src-solar`, `--pct-dst-load`, etc.) now normalize entity values to kWh before computing ratios. Previously used raw `states()` values, causing MWh entities to appear as <2% while kWh entities dominated (e.g. Solar showing 1.09% instead of 74.88%)
- **ApexChart Header Values Matching House Card** — Changed power and SOC series from `group_by: { func: 'avg', duration: '5min' }` to `{ func: 'last', duration: '1min' }` so chart header values closely track the real-time house card instead of showing 5-minute rolling averages
- **ApexChart Financial Headers** — Changed EMHASS Cost Today, Savings Today, and HAEO Optim Cost series to `in_header: 'raw'` so they display the current sensor state directly instead of the last chart data point (which could be stale or affected by group_by transforms)
- **Sankey CSS Accumulation Cleanup** — Added multi-pass CSS cleanup to strip orphaned Jinja fragments, stale `--pct-` lines, broken `ha-card` rules, and standalone overflow rules that accumulated across repeated dashboard rebuilds
- **Sankey Grid Entity Selection** — Sankey sources/destinations now prefer the non-tariff total entity (`grid_import_today`/`grid_export_today`) for accurate sizing. Only falls back to tariff `add_entities` summation when the total entity is missing
- **Sankey EV/HP Child Ordering** — Small consumers (EV, HP) are now placed before large destinations (Home, Grid Export) in the greedy allocation order so they get visible flow lines instead of being starved by larger destinations

### Improved
- **Auto-Detect Flat Grid Format** — HA Energy Dashboard may use separate grid entries with `stat_energy_from`/`stat_energy_to` directly on each entry (no `flow_from`/`flow_to` arrays). Auto-detect now handles this flat format, correctly identifying single or dual tariff configurations
- **Daily Helper Creation for Tariff Entities** — The "Create Daily Helper" button now supports tariff entity keys (`grid_import_high_tariff`, `grid_import_low_tariff`, `grid_export_high_tariff`, `grid_export_low_tariff`) in addition to the standard `*_today` keys
- **Sankey Throttle** — Added `throttle: 300` to reduce Sankey chart re-render frequency during rapid state changes

## [2.14.3] - 2026-03-30

### Fixed
- **Sankey CSS Reverted to v2.13.7** — Reverted the Sankey chart CSS handling back to the proven v2.13.7 approach. The "nuclear CSS rebuild" introduced in v2.14.0-v2.14.2 destroyed user-customized card_mod styling (wide colored boxes, label positioning, value fonts). The original regex-based CSS fix-and-prepend approach preserves existing user styling while only updating Jinja percentage variables, layout fix rules, and EV/HP border colors. Also reverted `min_state` back to `0.01`

## [2.14.2] - 2026-03-30

### Improved
- **Sankey Chart Box Styling** — Complete visual overhaul of the Sankey energy flow chart. Boxes now have wide colored backgrounds (90px) with prominently displayed large bold values (22px), entity names at the top in uppercase, kWh units below, and percentage labels at the bottom. Matches the polished look with colored card-style boxes instead of thin bars with inline text. Connectors adjusted to span between the wider source/destination boxes. Responsive breakpoint updates for mobile

## [2.14.1] - 2026-03-30

### Fixed
- **Sankey CSS on Fresh Installs** — The nuclear CSS rebuild was gated by `if (sankeyChart.card_mod?.style?.['sankey-chart-base$'])` which meant fresh installs (no existing card_mod) got **no CSS styling at all**. Removed the guard so the CSS is always built from scratch, with `card_mod` structure initialized if absent. Existing installs also benefit: CSS rebuild is unconditional, ensuring consistent styling regardless of prior state

## [2.14.0] - 2026-03-30

### Fixed
- **Sankey CSS Accumulation Bug** — The Jinja :host{} block cleanup regex failed to strip accumulated CSS fragments, causing the CSS to grow to 38KB+ across rebuilds. Source percentage labels (Solar 0.00%, Battery 70.61%) were broken because stale Jinja fragments overrode the fresh calculations. Replaced the entire regex-cleanup approach with a nuclear CSS rebuild: the card_mod CSS is now built from scratch on every dashboard save, preserving only the ha-card background theme rule from the original config. This eliminates all accumulated fragments and ensures correct percentage display
- **Sankey min_state Threshold** — Increased min_state from 0.01 to 0.1 kWh so entities below 0.1 kWh (like HP at 0.04 kWh) are hidden from the chart, reducing visual clutter and preventing tiny orphaned boxes
- **Sankey Source Percentage Labels** — The nuclear CSS rebuild now includes proper source percentage `::after` rules for Solar, Battery, and Grid source nodes, plus all destination percentage selectors (Home, Battery, Grid, EV, HP). Previously these were only in the user's original card_mod and got lost during partial CSS rebuilds
- **Sankey Flow Allocation Stability** — Reverted the v2.13.8/v2.13.9 children reordering and children_sum changes back to the stable v2.13.7 configuration after they caused flow visualization issues. The original greedy allocation order works correctly for most setups

## [2.13.7] - 2026-03-30

### Fixed
- **ApexCharts Update Interval** — Reduced chart refresh from 60s to 10s, matching house card responsiveness. Power, SOC, and price overlay data now updates every 10 seconds instead of every minute
- **House Card Decimal Places** — The house card's power display (`_formatPower`) now respects your configured Display → Decimal Places setting. Previously hardcoded (0 for W, 2 for kW below 10, 1 for kW above 10), now uses the user-configured decimal count consistently
- **Grid Voltage Auto-Detect for Sigenergy** — Auto-detect now prefers `plant_grid_phase_*_voltage` sensors (grid-side measurement) over `inverter_phase_*_voltage` (inverter-side). The `!k.includes('plant')` filter was excluding the correct grid voltage sensor. Also fixes 3-phase detection to prefer plant-level sensors for all L1/L2/L3 phases

## [2.13.6] - 2025-07-15

### Fixed
- **L1/L2/L3 Voltage Auto-Detect** — When a 3-phase grid voltage entity was detected via L2, auto-detect wrote L1 to the non-existent config key `grid_voltage_l1` instead of `grid_voltage`. L1 voltage was silently lost and the Genergy House Card showed no grid voltage. Now correctly writes to `grid_voltage`
- **Dual Tariff Daily Helper Enforcement** — The v2.13.5 auto-detect fix only ran during Settings → Auto-Detect. If a user rebuilt the dashboard without re-running auto-detect, the sankey/mushroom cards could still receive cumulative lifetime tariff entities. Added a runtime guard in `_buildDashboard` that checks tariff entities on every dashboard rebuild and transparently converts any remaining cumulative sensors to daily utility meter helpers

## [2.13.5] - 2025-07-15

### Fixed
- **Dual Tariff Sankey/Mushroom Showing Cumulative Values** — When dual tariff metering was enabled with genergy daily helpers (high/low), the sankey chart and mushroom stat cards displayed lifetime cumulative grid values (e.g. 8,616 kWh) instead of daily sums. Root cause: auto-detect overwrote `grid_import_today` with the first cumulative tariff entity from HA energy preferences, even when dual tariff was already enabled
  - Auto-detect now skips grid entity assignment from HA energy prefs when `dual_tariff` is on (steps 1–3 of `_autoDetectDailyEnergy`)
  - Sankey chart uses `add_entities` to sum high + low tariff into a single Grid node (both import source and export destination)
  - Mushroom stat cards use Jinja templates to sum high + low tariff for Imported/Exported display
  - Jinja CSS variables (`grid_i`/`grid_e`) sum both tariff entities for self-sufficiency percentage calculations
  - Edge cases: handles mixed scenarios (e.g. import has 2 tariffs, export has 1) via separate dual-import/dual-export flags

## [2.13.4] - 2025-07-15

### Fixed
- **Sankey Chart Unit Display** — Restored `unit_prefix: 'k'` that was incorrectly removed in v2.13.3. Without it, the sankey-chart normalizes all entities to base Wh (e.g. 22,800 Wh instead of 22.8 kWh). Now correctly displays kWh regardless of whether source entities report in Wh, kWh, or MWh
- **Auto-Scale Threshold Wired** — The `power_threshold` setting (W↔kW crossover) was stored in config but never read by any code. Now wired to the dashboard Jinja power templates and the house card's `_formatPower()` — respects your configured threshold for auto-scaling power display
- **MW Power Handling** — Added megawatt support to power display (`_toWatts()`, `_formatPower()`, `_powerTpl`, and 48h chart `powerTransform`). Large commercial systems reporting in MW now convert correctly to kW for display
- **48h Chart MW→kW Conversion** — Fixed `powerTransform` which passed MW values through as-is. Now correctly converts: MW×1000→kW, kW as-is, W÷1000→kW

### Improved
- **Inverter Detection Patterns** — Added auto-detection patterns for Deye (`summary_day_*`), Huawei (`daily_yield_*`), GoodWe (`day_*`), SunGrow (`daily_*`), and Growatt (`today_*`) daily energy sensors. Auto-detect now finds native daily sensors for these brands before falling back to utility meter helper creation

### Documentation
- **README — Helper Data Acquisition** — Added note that utility meter helpers only track energy from the moment of creation and do not retroactively import historical data. Recommends using native daily sensors when available
- **README — Troubleshooting** — Added entry for daily helpers showing very low values with explanation and resolution

## [2.13.3] - 2025-07-15

### Fixed
- **MWh/Wh Unit Handling** — Inverters reporting energy in MWh or Wh (instead of kWh) now display correctly across the entire dashboard:
  - Settings card converts MWh→kWh (×1000) and Wh→kWh (÷1000) automatically
  - Six mushroom status cards (Solar, Load, Charge, Discharge, Import, Export) dynamically detect the entity's unit via `state_attr()` and convert to kWh
  - Sankey chart respects entity native units instead of forcing kWh via hardcoded `unit_prefix`
  - EV/HP auto-detect now matches MWh and Wh energy entities, not just kWh

## [2.13.2] - 2025-07-15

### Improved
- **Daily Helper "Unknown" State UX** — Newly created utility meter helpers start as "unknown" in Home Assistant (normal HA behavior). Added clear user guidance:
  - Info note below the "Create Daily Helper" button explaining the temporary unknown state
  - Post-creation message confirming the helper may show "unknown" for a few minutes
  - Force-initialization: after creating a utility meter, the dashboard now calls `homeassistant.update_entity` on the source sensor to trigger an immediate state update, significantly reducing the time the helper stays in "unknown" state

### Documentation
- **README — Troubleshooting** — Added entry for daily helpers showing "unknown" with explanation and resolution steps
- **README — Daily Energy Totals** — Added note about auto-created utility meter helpers and temporary unknown state after creation

## [2.13.1] - 2026-03-29

### Fixed
- **Label Overflow in Entity Rows** — Long entity row labels (e.g. "Battery Reserved SoC") were overflowing their container and overlapping input fields. Replaced `white-space: nowrap` with `overflow: hidden; text-overflow: ellipsis` on `.row-label`, widened max-width to 140px.
- **Hardcoded Entity Fallbacks Removed** — Nine chart series and mushroom status cards had `|| 'sensor.xxx'` fallbacks that showed "entity not found" errors on fresh installs. All series and cards are now conditional — they only render when the entity is actually configured.
- **EMHASS False-Positive Auto-Detect** — The EMS auto-detect was too broad: any entity containing "emhass" triggered EMHASS mode, and backward-compat migration used `!== false` (truthy for `undefined`). Now requires both the mode entity AND MPC entities to be present, and uses strict `=== true` check.
- **Daily Energy Helper Auto-Creation** — `_autoDetectDailyEnergy` only queried `energy/get_prefs` with no fallback. Now uses a 3-step process: HA energy preferences → pattern matching → automatic `utility_meter` helper creation via `_ensureDailyMeter()` for cumulative sensors that lack daily variants.
- **Unit of Measurement in Entity Picker** — Candidate entities in the picker dropdown and autocomplete now show their unit of measurement (e.g. "sensor.grid_power — W"), making it easier to distinguish between similarly-named sensors with different units.
- **"Create Daily Helper" Button** — Entity rows for cumulative energy sensors now show a dedicated button to create a `utility_meter` daily helper on demand, providing a one-click solution when auto-detect doesn't find a daily sensor.

### Notes
- **HACS Icon** — Investigated the HACS dashboard not showing the Genergy brand icon. This is a HACS limitation: HACS 2.x hardcodes CDN URLs (`brands.home-assistant.io`) for entity pictures. The local `brand/` directory works correctly in native HA UI. No fix possible on our side — requires a HACS update or accepted brands PR.

## [2.13.0] - 2026-03-29

### Changed
- **Production-Ready Defaults** — Removed ALL developer-specific hardcoded entity defaults from the integration. Previous defaults referenced Deye inverter entities (`sensor.deyeinvertermaster_*`), Gobel Battery Monitor entities (`sensor.battery_monitor_pack_*`), Belgium Nordpool (`sensor.nordpool_kwh_be_*`), and a custom grid template sensor. All entity fields now default to empty — users configure their own entities via auto-detect or manual entry.
- **EMS Provider Defaults to None** — New installations no longer default to EMHASS. The EMS provider is set to "None" and financial tracking is disabled by default. Battery packs default to 0.
- **Pricing Source Defaults to Custom** — No longer defaults to Nordpool, which is Europe-specific.
- **Battery Pack Details Derived from Config** — The battery pack detail panels (SoH, voltage, current, cell voltages, temperature) now derive entity prefixes from the configured pack SoC entity instead of hardcoding the Gobel Battery Monitor naming pattern.

## [2.12.9] - 2026-03-29

### Fixed
- **EMHASS Entities No Longer Pre-Filled by Default** — Cleared all EMHASS-specific entity defaults (28 entities: `sensor.emhass_*`, `sensor.mpc_*`, `automation.emhass_*`, `input_boolean.emhass_enabled`). Non-EMHASS users no longer see “❌ Not found” errors on fields they never configured. The auto-detect button fills these in when EMHASS is actually installed.
- **EMHASS Enabled Field Now Conditional** — The "EMHASS Enabled" entity row under the System section now only appears when EMHASS is selected as the EMS provider, eliminating confusion about duplicate EMHASS on/off controls.

## [2.12.8] - 2026-03-29

### Fixed
- **Entity Input Fields Now Span Full Width** — Entity input boxes in the Settings card were only ~150px wide instead of filling the available row space. The `.row-input` inside `.entity-input-wrap` lacked `width: 100%` — the `flex: 1` property had no effect since the parent wrapper is not a flex container. Entity names are now fully visible without truncation.

## [2.12.7] - 2026-03-29

### Removed
- **Removed legacy bootstrap YAML** — Deleted `dashboards/genergy.yaml` (formerly `sigenergy.yaml`) and the `dashboards/` directory. This file was legacy code from before the config flow was implemented. The dashboard is now fully auto-created by the integration's config flow and dashboard generator — no manual YAML pasting needed.

## [2.12.6] - 2026-03-29

### Changed
- **Rebrand Bootstrap YAML** — Renamed `dashboards/sigenergy.yaml` to `dashboards/genergy.yaml`. Updated all user-visible text (title, comments) from "Sigenergy" to "Genergy". The `dashboard-sigenergy` URL path and `custom:sigenergy-settings-card` element name are kept unchanged for backward compatibility.

## [2.12.5] - 2026-03-29

### Fixed
- **Price Lines Now Visible on Chart** — Changed the price Y-axis from `show: false` to `show: true`. ApexCharts.js has a known issue where hidden Y-axes don't properly map series data to independent scales — price values (~0.2 $/kWh) were being plotted against the power axis (-100 to 10 kW) making them invisible at the zero line. The price axis now renders as a subtle secondary axis on the right side with muted styling.

## [2.12.4] - 2026-03-29

### Fixed
- **Duplicate Price Lines in Legend** — When both `buy_price` (EMHASS entity) and `current_import_price` (actual price sensor) are configured, only one "Import Price" state-tracked line now appears. The `buy_price` state-tracked line is suppressed when a separate `current_import_price` exists, preventing two near-identical values in the chart legend. Same logic applied for export prices.

## [2.12.3] - 2026-03-29

### Fixed
- **Price Chart Works With Any EMS Provider** — Moved price series (buy_price, sell_price, current_import_price, current_export_price) out of the EMHASS-only code block. Price overlays now render for HAEO, standalone, and any EMS provider — not just EMHASS.
- **Price Y-Axis Always Created** — The `price` Y-axis is now added whenever price entities are configured, even without EMHASS or HAEO forecasts enabled. Previously, apexcharts silently dropped price series because no matching yaxis_id existed.
- **Dynamic Currency Everywhere** — Fixed hardcoded `€/kWh` in the Price Entities section header; now uses the configured currency symbol. Fixed HAEO optim cost unit from hardcoded `$` to use configured currency.
- **Currency Change Re-renders UI** — Changing the Currency Symbol input now immediately re-renders the Pricing tab so threshold labels update to the new currency.
- **Extended Chart for Price Entities** — The chart now uses the 48h extended view when price entities are configured with `show_price_overlay`, so Amber/Nordpool forecast data is visible beyond 24h.

## [2.12.2] - 2026-03-29

### Fixed
- **Entity Input Fields Wider** — Reduced label min-width from 130px to 110px, reduced state column from 90px to 80px, added `min-width: 0` to entity-input-wrap and row-input for proper flex shrinking. Entity names like `sensor.deyeinvertermaster_battery_power` are no longer cut off.
- **Input Font Size** — Reduced entity input font from 12px to 11px to fit more characters.
- **Text Overflow** — Added `text-overflow: ellipsis` on inputs and `white-space: nowrap` on labels/states for cleaner overflow handling.

## [2.12.1] - 2026-03-29

### Fixed
- **Amber Electric Price Support** — Price chart series now use universal data_generators that handle EMHASS forecast attributes, Amber Electric forecast arrays (`per_kwh`, `start_time`), and plain state-history price sensors. Previously only EMHASS-specific `unit_load_cost_forecasts` attributes were supported, causing Amber entities to show no data.
- **Dynamic Currency** — Replaced all hardcoded `EUR` references in charts, Y-axis titles, and EMHASS financial headers with the user's configured currency symbol from Pricing tab. Thresholds now display the configured currency.
- **Buy/Sell Price as Actual Lines** — When `buy_price`/`sell_price` entities are set, they now also render as state-tracked history lines (not just forecast overlays). This means any simple price sensor (Amber, Tibber, Nordpool) shows actual price history on the chart.
- **Duplicate Price Lines** — When `current_import_price` is the same entity as `buy_price`, only one line is rendered (prevents duplicate series).

### Added
- **Amber Auto-Setup** — Selecting "Amber Electric" on the Pricing tab now auto-populates `buy_price` and `sell_price` with detected Amber entities and sets currency to `$`.
- **Amber Auto-Detect** — Price auto-detect now sets currency to `$` and source to `amber` when Amber Electric entities are found.
- **Broader Price Patterns** — Added `general_price`, `import_price`, and Amber-specific patterns to price auto-detection.

## [2.12.0] - 2026-03-29

### Added
- **Universal Multi-Candidate Entity Picker** — All auto-detect methods (Core Power, Prices, EMS, System) now support multi-candidate selection. When multiple matching entities are found, a clickable picker appears below the entity input showing entity ID, friendly name, current value, and disabled badge. Users choose the correct entity for their setup.
- **Generic Inverter Support** — Core Power auto-detect no longer requires Sigenergy-specific entities. Generic power/SoC/capacity patterns match entities from Deye, Goodwe, Huawei, SolarEdge, Fronius, and other inverter brands with candidate picker for disambiguation.
- **Universal `_findEntityCandidates()` Helper** — Centralized entity search supporting string, regex, and function pattern matchers with unit filtering, domain filtering, exclude patterns, and HA entity registry lookup for disabled entities.
- **Universal `_assignCandidate()` Helper** — Automatic single-match assignment with multi-candidate picker fallback for all entity keys.
- **Detect All Candidate Integration** — The main "Detect All" button now also populates candidate pickers for price, weather, and SoC entities when multiple matches exist.

### Improved
- **Entity Picker UX** — Candidate items now show friendly name (italic) alongside entity ID for easier identification.
- **Refactored Auto-Detect** — All 5 per-section detect methods plus Detect All now use the same candidate infrastructure, ensuring consistent behavior across all entity types.

## [2.11.1] - 2026-03-29

### Added
- **Multi-Candidate SoC Entity Picker** — When auto-detecting SoC limit entities (Max SoC, Min SoC, Reserved SoC), the system now queries the HA entity registry to discover both enabled and disabled entities. If multiple candidates are found, a clickable candidate picker appears below each entity input showing entity ID, current value, and a "disabled" badge for entities that are disabled in HA. Single candidates are auto-assigned; multiple candidates let the user choose.

### Fixed
- **SoC Auto-Detect for Sigenergy Users** — Previously, SoC limit entities (charge/discharge cutoff) would not auto-detect when those entities were disabled (common for Sigenergy users using HAEO). Now disabled entities are shown as candidates with guidance to enable them in HA or set values manually on the Features tab.

## [2.11.0] - 2026-03-29

### Added
- **Entity Autocomplete Dropdown** — All entity input fields now show a filterable dropdown of matching HA entities as you type, with entity ID, friendly name, and current state. Replaces manual entity ID entry.
- **Per-Section Auto-Detect** — Each entity section (Core Power, Daily Energy, Prices, EMS, System) now has its own 🔍 auto-detect button. Only detects entities for that section, preserving manually configured entities in other sections.
- **Settings Profiles** — Save up to 3 named configuration profiles on the Display tab. Save current settings, load a previous profile, or delete a slot. Each profile stores a complete snapshot of all entities, features, pricing, and display settings.
- **Detect All Warning** — The main "Detect All" button now shows a warning that it may overwrite manual changes, directing users to per-section buttons instead.

### Fixed
- **HAEO Auto-Detect** — Fixed entity patterns to match HAEO's actual naming convention: `*_network_optimization_status` (not `*_optimization_status`), `*_battery_power_charge/discharge`, `*_battery_state_of_charge`. Entity hints updated accordingly.
- **HAEO Chart Forecasts** — HAEO forecast overlays now correctly read the `forecast` attribute (array of `{time, value}` points) from HAEO sensors and render as dashed overlay lines on the ApexCharts energy chart.

### Improved
- **HAEO Support Matured** — Full auto-detection, chart overlay, status card, and EMS provider toggle now work end-to-end with the HAEO (Home Assistant Energy Optimizer) integration.

## [2.10.1] - 2026-03-29

### Improved
- **Global Save & Apply Action Bar** — "Save All Settings" and "Apply Settings to Dashboard" buttons now visible at the bottom of **every tab** (Entities, Features, Pricing, Display), not just the Display tab. Users no longer need to navigate to a specific tab to apply changes.
- **Apply Reminder Banner** — Prominent yellow warning banner above the action buttons reminds users to click Apply after making changes.
- **README — Restart Emphasis** — New "When to Restart" section with clear table, red 🔴 callouts on all installation steps, updated prerequisite notes.
- **README — Save & Apply Section** — New dedicated section explaining what Apply does and why it's essential.
- **Quick Start Guide Updated** — Apply step emphasized with yellow callout.

## [2.10.0] - 2026-03-29

### Added
- **HAEO (Home Assistant Energy Optimizer) Support** — Full integration of HAEO as an alternative energy management system alongside EMHASS. HAEO is a native HA integration using HiGHS linear programming for energy optimization with a flexible graph-based topology.
- **EMS Provider Selector** — Replaced the single EMHASS toggle with a 3-way EMS provider selector (None / EMHASS / HAEO) in both the Entities and Features tabs. Backward-compatible: existing configs with `emhass: true` automatically migrate to `ems_provider: 'emhass'`.
- **HAEO Entity Slots** — 9 new entity fields in the Entities tab when HAEO is selected: battery charge/discharge/SoC, grid power, solar power, load power, optimization status/cost/duration.
- **HAEO Forecast Overlays** — When EMS = HAEO and HAEO Forecasts enabled, the energy chart shows 7 dashed forecast series (battery charge, battery discharge, solar, grid, load, SoC on secondary axis, prices) read from HAEO sensor `forecast` attributes.
- **HAEO Status Card** — Purple-gradient status card showing optimization status, cost, and solve duration (parallel to the green EMHASS status card showing mode/reason).
- **HAEO Auto-Detection** — The auto-detect button now searches for `*_optimization_status` sensors to identify HAEO networks, then automatically maps battery, grid, solar, and load sensors with `forecast` attributes.
- **HAEO Feature Toggle in Config Flow** — Added "Enable HAEO" checkbox in the config flow extras step.

### Improved
- **README Documentation** — Added HAEO entity reference table, updated Feature Toggles table with EMS Provider row, updated troubleshooting section for HAEO forecasts, added HAEO to optional integrations table.

## [2.9.0] - 2026-03-29

### Added
- **Reserved SoC (Backup Reserve)** — New "Reserved SoC" concept for grid outage backup reserves. Supports both entity-based (`battery_reserved_soc`) and manual percentage (`battery_reserved_soc_pct`) configuration. When discharging, runtime estimate shows time-to-reserve instead of time-to-min. Auto-detected for Sigenergy (`ess_backup_state_of_charge`) and generic patterns (`*backup*soc*`, `*reserve*soc*`).
- **SoC Entity Rows in Entities Tab** — Added entity selector rows for `battery_max_soc`, `battery_min_soc`, and `battery_reserved_soc` in the Entities tab. Previously these were only auto-detected with no way to set them manually.
- **Reserved SoC % Manual Input** — Added "Reserved SoC (%)" input in Features → Battery section alongside existing Max/Min SoC targets.
- **Generic Reserved SoC Auto-Detection** — The auto-detect button now searches for backup/reserve SoC entities across all brands using pattern matching.

### Improved
- **README Clarity** — Rewrote Step 3 instructions with explicit guidance for non-Sigenergy users (leave toggle off, pick entities from dropdowns). Added all-brands instructions before the Sigenergy note. Updated entity reference with Reserved SoC. Added battery_label and runtime toggle to documented settings.
- **Sigenergy Auto-Detect** — Backup SoC (`ess_backup_state_of_charge`) is now mapped to `battery_reserved_soc` (separate from `battery_min_soc`), and discharge cutoff (`ess_discharge_cut_off_state_of_charge`) is mapped to `battery_min_soc`.

## [2.8.4] - 2026-03-29

### Fixed
- **Mushroom Chips W/kW Display** — Fixed Jinja template in overview status chips (Solar, Home, Grid) that always showed watts regardless of sensor unit. The old template used `| default('W')` which doesn't replace `None` in all HA Jinja environments. New template normalizes to watts via `(state_attr(...) or 'W')`, then auto-scales by magnitude (≥1000 W → kW), matching the house card behavior. Sigenergy users (sensors in kW) now see correct "9.81 kW" instead of "10 W".

## [2.8.3] - 2026-03-29

### Fixed
- **Dashboard Name** — Dashboard sidebar title changed from "Sigenergy" to "Genergy" so non-Sigenergy users don't see a brand-specific name.
- **Config Entry Title** — Config flow entries now display as "Genergy Dashboard" instead of "Sigenergy Dashboard".

### Improved
- **Config Flow UX** — Rewrote the initial setup step description to clearly explain: if you have a Sigenergy inverter, enable the toggle for pre-filled defaults; otherwise leave it off and select your entities manually. Toggle renamed from "Use Sigenergy defaults" to "I have a Sigenergy inverter — use pre-filled defaults".

### Added
- **Configurable Battery Label** — The house card battery label (previously hardcoded as "SigenStor") now defaults to "BATTERY" and can be customized via Settings → Display → Battery Label. Sigenergy auto-detect sets it to "SigenStor" automatically.

## [2.8.2] - 2026-03-29

### Fixed
- **ApexCharts W/kW Unit Mismatch** — Fixed bug where the energy overview chart always divided sensor values by 1000ergardless of the sensor's unit of measurement. Sensors reporting in kW (e.g. Sigenergy) were being double-divided, while sensors in W showed the raw value with "kW" suffix. The transform now reads `entity.attributes.unit_of_measurement` and only divides when the source is W.
- **ApexCharts Decimal Precision** — Chart header, legend, and tooltip now respect the Display → "Decimal Places" setting instead of hardcoded `1`.
- **EMHASS Forecast Double Transform Removed** — Removed redundant `transform: 'return x / 1000;'` from all data_generator series (PV, Battery, Grid, Load forecasts). The data_generator already divides by 1000 internally, and the apexcharts-card ignores `transform` for data_generator series — so while harmless, the dead code was confusing.

### Added
- **Electricity Price Auto-Detection** — Auto-detect now identifies common electricity price entities: Amber Electric (`sensor.amber_general_price`, `sensor.amber_feed_in_price`), Tibber (`sensor.electricity_price`), Nordpool, EnergiDataService, Octopus Energy, and generic patterns (`*spot_price*`, `*energy_price*`, `*buy_price*`, `*feed_in_price*`).
- **Sigenergy Battery Capacity Auto-Detection** — Added `sensor.sigen_plant_rated_energy_capacity` to the Sigenergy auto-detect map. Previously, battery capacity was only detected for non-Sigenergy brands via the generic detection patterns.
- **Sigenergy SoC Limit Auto-Detection** — Added detection for Sigenergy ESS charge/discharge cutoff SoC entities (`ess_charge_cut_off_state_of_charge`, `ess_discharge_cut_off_state_of_charge`, `ess_backup_state_of_charge`).

## [2.8.1] - 2026-03-28

### Fixed
- **Battery Runtime Not Showing** — Fixed runtime prediction not displaying below "Discharging"/"Charging" status. Root cause: battery_capacity entity was not populated automatically during dashboard builds, requiring manual "Auto Detect" click. Dashboard build now auto-fills the battery capacity entity when not configured.
- **Settings Resetting After Feature Toggle** — Fixed race condition where `_buildDashboard()` could read stale dashboard config before the config store finished writing. Dashboard rebuild now awaits pending store saves before proceeding.
- **SoC Target Persistence** — Fixed explicit set/delete logic for `battery_capacity_kwh`, `battery_max_soc_pct`, and `battery_min_soc_pct` during dashboard rebuilds. Previously, clearing a manual override had no effect because the value was only *set* (never deleted).
- **Min SoC 0% Not Applied** — Fixed falsy check for `"0"` string in `_syncSocTargetsToDashboard()`. `parseInt("0")` is `0` which is falsy in JavaScript, causing the value to be treated as "not set". Now uses proper null/empty-string checks.

## [2.8.0] - 2026-03-28

### Added
- **Solar Forecast Chart Overlay** — Reads Solcast `detailedForecast` attribute from `sensor.solcast_pv_forecast_today` (and optionally tomorrow) and overlays the forecast as a dashed gold area series on the ApexCharts energy overview. Chart span extends to 48h when solar forecast feature is enabled.
- **Battery Runtime Estimate** — Computes estimated time-to-full or time-to-empty based on battery capacity, current SoC, charge/discharge power, and configurable SoC targets. Displayed on a separate line below the battery "Charging"/"Discharging" status on the house card.
- **Manual SoC Targets (%)** — New "Max SoC Target" and "Min SoC Target" numeric inputs on the Features → Battery section let you set charge/discharge cutoff percentages directly (e.g. 95% max, 10% min) without needing an entity.
- **Manual Battery Capacity Override** — New "Manual Capacity (kWh)" input in Settings → Features → Battery. Set capacity manually when no capacity entity is available.
- **Ah-to-kWh Conversion** — Battery capacity entities reporting in Ah are now automatically converted to kWh using nominal voltage (configurable, defaults to 51.2V for LFP).
- **Battery Polarity Auto-Detection** — Auto-detect now identifies the correct battery sign convention from the entity name: entities containing "output" or "discharge" are set to positive = discharging (correct for Deye, Goodwe, etc.). Sigenergy entities keep positive = charging.
- **Broadened Auto-Detection** — Battery capacity detection now matches `rated_capacity`, `rated_energy`, `capacity_kwh`, and `capacity_ah` patterns. SoC limit detection matches charge cutoff, discharge cutoff, battery_shutdown, backup_soc, reserve_soc, min_soc, and max_soc patterns across all inverter brands.

### Changed
- **Settings UI Overhaul** — All four tabs (Entities, Features, Pricing, Display) restructured with clearer sections, unit hints (W/kWh/°C/V/Hz), cross-references between tabs, and contextual help text for each entity group.
- **Features Tab Reorganized** — Grouped into logical sections: System Components, EMHASS Optimizer, Solar Forecast, Optional Equipment, Battery, Developer. Each section includes links to relevant integrations and references to the Entities tab.
- **Battery Runtime Display** — Runtime prediction ("Xh Ym to N%") is now shown on a **separate line** below the "Charging"/"Discharging" status label.
- **Battery SoC Entity Rows Removed** — "Battery Max SoC" and "Battery Min SoC" entity pickers removed from the Entities tab. Replaced by simpler numeric % inputs on the Features tab. Entity-based SoC targets still work via auto-detection for supported inverters.

### Fixed
- **Features Tab Not Loading** — Fixed critical bug where the Features tab showed a blank page due to an undefined variable reference (`e` instead of `cfg.entities`).
- **Battery Showing "Charging" When Discharging** — Fixed incorrect battery status on Deye and similar inverters where positive power = discharging. The default `battery_positive_charging` setting is now properly auto-detected based on entity naming conventions.

## [2.7.3] - 2025-07-25

### Fixed
- **Transparent card backgrounds** — House card, Sankey chart, and Battery device card backgrounds are now transparent so they blend seamlessly with the dashboard background color instead of showing a contrasting `#1a1f2e` / `#22273a` background.
  - House card: `.house-container` background set to `transparent`
  - Battery device card: `.card` background set to `transparent` (both compact and full layouts)
  - Settings card: `.card` background set to `transparent`
  - Sankey chart: Runtime patch replaces ha-card's adopted stylesheet `:host` background with `transparent !important` (required because ha-card uses adopted stylesheets that cannot be overridden from outside its shadow DOM)

## [2.7.0] - 2025-07-25

### Fixed
- **Sankey: Grid source not connecting to destinations** — Grid import energy was only linked to Home/Load as a child, missing Battery (charge). This caused Grid source to appear disconnected in the Sankey chart when grid energy primarily charged the battery. Added `battery_charge_today` to `gridImportChildren`.
- **Sankey: HP/EV percentage not showing** — When Heat Pump or EV was enabled in the Sankey graph, the percentage labels showed nothing (var undefined). Root cause: the Jinja `:host {}` CSS variable block (which calculates `--pct-dst-hp` and `--pct-dst-ev`) was never regenerated when HP/EV toggles changed — only the CSS rules referencing these variables were added. Fixed by rebuilding the entire Jinja `:host {}` block on every dashboard build, dynamically including `--pct-dst-hp`/`--pct-dst-ev` when those features are enabled. The destination sum now correctly includes HP/EV energy for percentage calculations.

### Improved
- **Theme compatibility** — Replaced hardcoded dark-theme colors with HA CSS variable fallbacks across all cards:
  - Stat cards / status cards: `background` → `var(--ha-card-background, ...)`, `border` → `var(--divider-color, ...)`
  - Apex chart: Removed hardcoded white legend labels and grid border colors (let HA theme handle them)
  - Sankey chart: `ha-card` background uses `var(--ha-card-background, #1a1f2e)` instead of hardcoded `#1a1f2e`
  - Sankey title: Uses `var(--primary-text-color, #fff)` instead of hardcoded `white`
  - Device card / battery card: Background, text, and pill colors use CSS variables
  - House card container: Uses `var(--ha-card-background, #1a1f2e)` 
  - Settings: PV strings select dropdown, prereq banner, dismiss button all use CSS variables
  - This allows the dashboard to adapt to both light and dark HA themes

## [2.6.4] - 2025-07-25

### Fixed
- **Exported card layout** — The "Exported" energy stat card appeared on its own row instead of alongside Discharged and Imported in a 3-column grid. Root cause: the responsive CSS injection (MutationObserver) was being applied to ALL `grid-layout` shadow DOMs, including nested ones (stat cards, status cards). The desktop CSS rules (`nth-child(5): span 2`, `nth-child(6): 1 / -1`) intended for the 6 top-level dashboard cards were also hitting the 5th/6th stat card inside the inner grid, forcing "Imported" to span 2 columns and "Exported" to span the full width. Fixed by only injecting responsive CSS into the outermost grid-layout (ancestor check traverses shadow DOM boundaries to skip nested grids).
- **Sankey chart vertical rendering** — Reverted the 3-section Sankey layout introduced in v2.6.1 back to the flat 2-section layout (Sources → Destinations). The 3-section passthrough layout caused the chart to render vertically at narrow container widths. Added `layout: 'horizontal'` to force horizontal rendering at all widths. EV and HP are now children of all source nodes (Battery/Solar/Grid) as in v2.6.0.
- **Sankey CSS accumulation** — Added deduplication for accumulated Sankey CSS rules that were being appended on each `_buildDashboard()` call.

## [2.6.2] - 2025-07-25

### Fixed
- **CRITICAL: Configuration Error on load** — Fixed duplicate `sankeySections` variable declaration (dead legacy code from an earlier version conflicted with the new 3-section Sankey builder). ES modules throw `SyntaxError` on duplicate `const`/`let` in the same scope, which prevented `customElements.define()` from running, causing all custom cards to show "Configuration Error". Removed the dead code block.

## [2.6.1] - 2025-07-25

### Fixed
- **Sankey HP/EV flow topology** — *(Reverted in v2.6.3 — the 3-section layout caused vertical rendering at narrow widths.)* Originally changed to a 3-section layout showing HP/EV as sub-consumers of Home; reverted to flat 2-section layout with `layout: 'horizontal'`.
- **Daily meter auto-creation** — The `_ensureDailyMeter` function now accepts `state_class: total` in addition to `total_increasing`, lowered the cumulative threshold from 100→50 kWh, and supports MWh/Wh unit conversions. Entities with "daily", "today", or "summary_day" in their name are now correctly skipped (already daily-resetting). This fixes auto-detect not creating daily utility meters for some integrations.

## [2.6.0] - 2025-07-25

### Added
- **sigenergy2mqtt compatibility** — Added fallback entity patterns for the [seud0nym/sigenergy2mqtt](https://github.com/seud0nym/sigenergy2mqtt) integration. 8 auto-detect patterns were missing sigenergy2mqtt entity names (load_power, battery_soc, daily energy sensors, inverter_temp, battery_temp, grid import/export daily). All now have `||` fallback patterns using `endsWith()`.

### Changed
- **Genergy branding** — Renamed all user-facing "Sigenergy" text to "Genergy" (Settings header, card registry names, console banner, file header, documentation URL). Internal identifiers (element types, localStorage keys, JS class names, dashboard URL path) remain unchanged for backward compatibility.

## [2.5.5] - 2025-07-25

### Fixed
- **Sigenergy auto-detect pattern matching** — Changed all inverter-level entity matching from `includes()` to `endsWith()`. Fixes detection failure on systems with numbered inverters (e.g., `sensor.sigen_inverter_1_active_power` was not matched by `includes('inverter_active_power')`). This was the root cause of "2W" instead of "2kW" on SigenStor and wrong PV values.
- **House card image path** — Removed stale `image_path: /local/Sigenergy` from dashboard template and added explicit cleanup in `_buildDashboard()` to remove old values from existing dashboard YAML. The house card now correctly auto-detects the image path from `import.meta.url`.
- **Decimal places setting** — Wired up the `display.decimal_places` setting to all device panel values (temperature, voltage, current, Hz, %, Ah, rated power). Previously this setting was stored but never read.

### Added
- **3-phase voltage detection** — Added `_phase_b_voltage` pattern for Sigenergy naming and `phase_a/phase_b/phase_c` name inference for L1/L2/L3.
- **Disabled entity hints** — When auto-detect can't find grid_frequency, battery_temp, rated_power, or phase_voltage, a helpful message tells the user to enable these entities in HA (disabled by default in TypQxQ/Sigenergy-Local-Modbus).
- **Plant entity fallbacks** — Added alternative entity name patterns for TypQxQ (plant_ess_power, plant_consumed_power, plant_grid_sensor_active_power, plant_daily_consumed_energy).

## [2.5.3] - 2025-07-24

### Added
- **Lifetime→daily auto-conversion** — Auto-detect now checks all core energy entities for cumulative/lifetime values. If state > 100 kWh with `state_class: total_increasing`, automatically creates a HA daily `utility_meter` helper and uses that in the Sankey chart and stats.
- **Config versioning (anti-overwrite)** — Settings now include a timestamp (`_ts`). On page refresh, the dashboard config only overwrites localStorage if it has a newer timestamp, preventing manually entered entities from being reverted.
- **Heat pump power auto-detect** — When a heat pump is found via HA Energy Dashboard device consumption, auto-detect now also scans for matching power entities (W/kW).
- **3-phase voltage auto-detect** — Scans for phase 2/3 voltage entities (L2/L3 patterns) and auto-enables 3-phase mode.
- **Auto-rebuild after detect** — After successful auto-detect, the dashboard is automatically rebuilt. No more manual "Apply Settings to Dashboard" needed.

### Fixed
- **House card HP entity fix** — Dashboard builder now uses the explicit `heat_pump_power` entity instead of always falling back to EMHASS `deferrable0_power`.
- **Settings view decimal cleanup** — Entity state badges now display rounded values instead of raw float precision.

## [2.5.2] - 2025-07-24

### Added
- **Missing cards notification on Overview** — Amber warning banner when required HACS plugins are not installed, with direct HACS install links and dismiss button.
- **HACS integration icon** — Added `icon.png` (48×48 green "G" logo) for the HACS store listing.
- **HACS install button** — README badge now opens in a new tab with `&category=integration` parameter.

## [2.5.1] - 2025-07-24

### Fixed
- **Battery image height fix** — Corrected battery stack image heights for 7-pack and 8-pack layouts in the device card.

## [2.5.0] - 2025-07-24

### Added
- **Sigenergy auto-detect** — Comprehensive entity auto-detection for Sigenergy inverter systems. Scans `sensor.sigen_*` entities and automatically maps plant-level and inverter-level sensors.
- **Dynamic PV strings (1–6)** — New "PV Strings" dropdown in Settings → Inverter & PV.
- **Battery packs extended to 8** — Battery pack support increased from 6 to 8 modules.
- **Unit-aware power templates** — Mushroom status cards use a smart Jinja template that checks `unit_of_measurement` and formats correctly (kW with 2dp, W with 0dp).
- **Battery sign convention** — `battery_positive_charging` configuration with Settings toggle in Features → Battery.

### Fixed
- **Prerequisite detection race condition** — Fixed false positives by deferring check using `EVENT_HOMEASSISTANT_STARTED`.

## [2.4.0] - 2025-07-23

### Added
- **Automated prerequisite detection** — Two-layer system checking for required HACS plugins on both backend startup and in the frontend Settings view.
- **Prerequisite install banner** — Red banner in Settings with direct "Install via HACS" buttons using my.home-assistant.io redirects.
- **Backend notifications** — Missing cards trigger persistent notifications and Repair issues.

## [2.3.0] - 2025-07-22

### Added
- **Sankey graph threshold** — Entities below 0.1 kWh auto-hidden (`min_state: 0.1`).
- **Broadened auto-detect keywords** — 30+ EV brands and 20+ heat pump brands.
- **Cumulative sensor support** — Detects lifetime-total sensors and creates daily utility meters.

### Changed
- **Compact Sankey labels** — Heat Pump renamed to "HP" for narrow charts.
- **EV color changed to pink** — Differentiated from Grid's purple/blue.

### Fixed
- **Responsive settings UI** — State updates now refresh badges inline instead of full DOM rebuild.
- **Removed duplicate feature toggles** — Grid/Sankey toggles consolidated to Entities tab.

## [2.2.0] - 2025-07-21

### Added
- **Dual tariff + 3-phase support** — Separate high/low tariff entities with `DualTariffSumSensor`. Per-phase voltage monitoring.
- **Conditional toggle UI** — Grid Metering, Voltage, EMHASS, Solar sections expand inline.
- **EV & Heat Pump in Sankey** — Toggle to add as destination nodes in the Sankey chart.

### Fixed
- **Weather entity reset** — Find-and-replace now uses previous value instead of default.
- **Dashboard builder** — Reads from config store instead of cached value.

## [2.1.0] - 2025-07-20

### Changed
- **Robust custom element registration** — Multi-attempt registration with fallbacks.
- **No-cache JS serving** — `Cache-Control: no-store` headers prevent stale caching.
- **Error card recovery** — Automatic detection and replacement of "Configuration error" placeholders.

### Fixed
- **Improved stability** — Class initialization order, image path resolution, and silent module failures.
- **Config flow** — Extended Deye/SunSynk default entity mappings.

## [2.0.0] - 2025-07-19

### Added
- **Converted to HA integration** — Full config flow with guided entity mapping, auto-dashboard creation, and sidebar registration.
- **Settings card** — 4-tab UI for entity mapping, feature toggles, pricing, and display preferences.
- **Device card** — Battery stack visualization with expandable pack details.
- **House card** — Animated isometric house with power flow comets, cable path editor, and responsive design.
- **Bundled theme** — Auto-installed `sigenergy_dark` theme.
