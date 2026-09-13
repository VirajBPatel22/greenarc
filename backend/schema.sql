-- Copied verbatim from docs/BACKEND.md § 3. The doc is the contract:
-- change it there first, then paste the block here. tests/test_health.py
-- checks the table list; a drift in columns shows up in the repo round-trip.

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

-- ---------------------------------------------------------------- engine data
-- schema.Facility. tariff and melted_total_t are engine *call parameters*
-- (interventions.generate), not Facility fields; they live here so one row
-- fully determines one assessment.
CREATE TABLE IF NOT EXISTS facility (
  id                   TEXT PRIMARY KEY,
  name                 TEXT NOT NULL,
  sector               TEXT NOT NULL,
  district             TEXT,
  contract_demand_kva  REAL,
  product_unit         TEXT NOT NULL DEFAULT 't',
  product_value        REAL,
  product_unit_m       TEXT,          -- Measured.unit of product_output
  product_tier         TEXT CHECK (product_tier IN ('T1','T2','T3','T4')),
  product_source       TEXT,
  tariff_inr_per_kwh   REAL NOT NULL DEFAULT 7.50,
  melted_total_t       REAL,
  created_at           TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at           TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- schema.Node. The validator in schema.py (a process node has a full rating
-- XOR a quantity) runs in repo.load_facility(); the DB does not re-express it.
CREATE TABLE IF NOT EXISTS node (
  facility_id     TEXT NOT NULL REFERENCES facility(id) ON DELETE CASCADE,
  id              TEXT NOT NULL,
  name            TEXT NOT NULL,
  role            TEXT NOT NULL CHECK (role IN ('input','process','output')),
  node_class      TEXT NOT NULL,      -- schema.NodeClass value, e.g. 'holding_furnace'
  rated_kw        REAL,
  hours_per_year  REAL,
  load_factor     REAL CHECK (load_factor IS NULL OR (load_factor BETWEEN 0 AND 1)),
  fuel            TEXT,
  quantity_value  REAL,
  quantity_unit   TEXT,
  quantity_tier   TEXT CHECK (quantity_tier IS NULL OR quantity_tier IN ('T1','T2','T3','T4')),
  quantity_source TEXT,
  destination     TEXT,               -- schema.Destination value
  factor_key      TEXT,
  temperature_c   REAL,
  moisture_pct    REAL,
  contamination   TEXT CHECK (contamination IS NULL OR contamination IN ('low','medium','high')),
  tier            TEXT NOT NULL DEFAULT 'T3' CHECK (tier IN ('T1','T2','T3','T4')),
  sort            INTEGER NOT NULL DEFAULT 0,   -- preserves declared order; the engine is order-stable
  PRIMARY KEY (facility_id, id)
);

-- schema.Stream
CREATE TABLE IF NOT EXISTS stream (
  facility_id     TEXT NOT NULL REFERENCES facility(id) ON DELETE CASCADE,
  id              TEXT NOT NULL,
  source          TEXT NOT NULL,
  target          TEXT NOT NULL,
  kind            TEXT NOT NULL,      -- schema.StreamKind value
  quantity_value  REAL NOT NULL,
  quantity_unit   TEXT NOT NULL,
  quantity_tier   TEXT NOT NULL CHECK (quantity_tier IN ('T1','T2','T3','T4')),
  quantity_source TEXT,
  destination     TEXT,
  PRIMARY KEY (facility_id, id),
  FOREIGN KEY (facility_id, source) REFERENCES node(facility_id, id),
  FOREIGN KEY (facility_id, target) REFERENCES node(facility_id, id)
);

-- schema.BillingPeriod. fuel is dict[str, Measured]; stored as JSON because
-- its keys are open-ended. Everything else is columns.
CREATE TABLE IF NOT EXISTS billing_period (
  facility_id            TEXT NOT NULL REFERENCES facility(id) ON DELETE CASCADE,
  label                  TEXT NOT NULL,     -- '2026-07' or '2025-26'
  electricity_value      REAL,
  electricity_unit       TEXT,
  electricity_tier       TEXT CHECK (electricity_tier IS NULL OR electricity_tier IN ('T1','T2','T3','T4')),
  electricity_source     TEXT,
  amount_value           REAL,
  amount_unit            TEXT,
  amount_tier            TEXT,
  amount_source          TEXT,
  fuel_json              TEXT NOT NULL DEFAULT '{}',
  extraction_confidence  REAL NOT NULL DEFAULT 1.0 CHECK (extraction_confidence BETWEEN 0 AND 1),
  source_file            TEXT,              -- set by intake; NULL when typed in
  sort                   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (facility_id, label)
);

-- One row per engine run. `document` is the exact JSON the client types as
-- Assessment (the make_fixture.py shape). The summary columns exist so the
-- history endpoint never parses a blob.
CREATE TABLE IF NOT EXISTS assessment (
  id              TEXT PRIMARY KEY,   -- ulid or uuid4; sortable by created_at regardless
  facility_id     TEXT NOT NULL REFERENCES facility(id) ON DELETE CASCADE,
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  trigger         TEXT NOT NULL CHECK (trigger IN ('seed','node','billing','stream','facility','replay','manual')),
  trigger_ref     TEXT,               -- node id / period label that caused it
  input_hash      TEXT NOT NULL,      -- sha256 of the canonical Facility JSON + tariff + melted_t
  baseline_t      REAL NOT NULL,
  closure_rho     REAL NOT NULL,
  closure_gap_kwh REAL NOT NULL,
  sec_value       REAL NOT NULL,
  sec_gamma       REAL NOT NULL,
  bundle_capex    REAL NOT NULL,
  annual_saving   REAL NOT NULL,
  attributable_kwh REAL NOT NULL DEFAULT 0,
  billed_kwh      REAL NOT NULL DEFAULT 0,
  per_asset_json  TEXT NOT NULL DEFAULT '[]',   -- [{nodeId, kwh}] so Trend can draw a unit without the blob
  document        TEXT NOT NULL       -- JSON
);
CREATE INDEX IF NOT EXISTS assessment_facility_time ON assessment(facility_id, created_at);

-- ---------------------------------------------------------------- UI state
-- Nothing below carries a figure. If a column here ever holds a kWh, a tonne
-- or a rupee, it is a bug.

-- Canvas position and presentation per node (app/src/data/roster.ts patches).
CREATE TABLE IF NOT EXISTS layout (
  facility_id  TEXT NOT NULL REFERENCES facility(id) ON DELETE CASCADE,
  node_id      TEXT NOT NULL,
  x            REAL NOT NULL,
  y            REAL NOT NULL,
  label        TEXT,                  -- 'MELT-01'
  sprite       TEXT,                  -- beige | blue | cooler | dryer | tank
  callout      TEXT,                  -- left | right | none
  location     TEXT,
  type_label   TEXT,                  -- 'Process / melting' (display only; node_class is the truth)
  PRIMARY KEY (facility_id, node_id)
);

-- Pipes drawn on the canvas (app/src/data/plant.ts Pipe). Decoration, not
-- schema.Stream: a drawn pipe carries no quantity.
CREATE TABLE IF NOT EXISTS pipe (
  facility_id       TEXT NOT NULL REFERENCES facility(id) ON DELETE CASCADE,
  id                TEXT NOT NULL,
  points_json       TEXT NOT NULL,    -- [{x,y},...]
  length            REAL,
  connected_to_json TEXT NOT NULL DEFAULT '[]',
  PRIMARY KEY (facility_id, id)
);

-- Action plan board (app/src/data/plan.ts PlanTask).
CREATE TABLE IF NOT EXISTS plan_task (
  facility_id   TEXT NOT NULL REFERENCES facility(id) ON DELETE CASCADE,
  id            TEXT NOT NULL,
  title         TEXT NOT NULL,
  device_id     TEXT NOT NULL,
  body          TEXT NOT NULL DEFAULT '',
  "column"      TEXT NOT NULL CHECK ("column" IN ('critical','overdue','progress')),
  due           TEXT NOT NULL,        -- YYYY-MM-DD
  assignee_id   TEXT NOT NULL,
  source        TEXT NOT NULL CHECK (source IN ('macc','loss','user')),
  sort          INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (facility_id, id)
);

-- Workspace (app/src/data/workspace.ts). Single-tenant for the demo.
CREATE TABLE IF NOT EXISTS employee (
  id           TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  employee_id  TEXT NOT NULL UNIQUE,
  position     TEXT NOT NULL,
  access       TEXT NOT NULL CHECK (access IN ('Admin','Operational Control','Read-Only')),
  sort         INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS profile (
  id           TEXT PRIMARY KEY DEFAULT 'me',
  first_name   TEXT NOT NULL, last_name TEXT NOT NULL,
  employee_id  TEXT NOT NULL, department TEXT NOT NULL,
  username     TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL,
  country      TEXT NOT NULL, access TEXT NOT NULL, photo TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS notify_prefs (
  id           TEXT PRIMARY KEY DEFAULT 'me',
  prefs_json   TEXT NOT NULL         -- NotifyPrefs verbatim; it is one object the UI owns
);
-- Developer settings: provider keys the Settings → Developer tab owns.
-- The GET route masks the key; the PUT route pushes it into the process env.
CREATE TABLE IF NOT EXISTS developer_prefs (
  id           TEXT PRIMARY KEY DEFAULT 'me',
  prefs_json   TEXT NOT NULL
);
