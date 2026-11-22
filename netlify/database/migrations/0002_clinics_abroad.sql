-- Clinics abroad (Spain, Greece, Czechia), decided Nov 2026. Additive only: every existing row
-- keeps working, and UK clinics take the defaults.

ALTER TABLE clinics
  ADD COLUMN country TEXT NOT NULL DEFAULT 'United Kingdom'
    CHECK (country IN ('United Kingdom', 'Spain', 'Greece', 'Czechia'));

CREATE INDEX clinics_country_idx ON clinics (country);

ALTER TABLE clinic_services
  -- Abroad only. NULL for UK clinics, where travel does not apply.
  ADD COLUMN travel_included     BOOLEAN,
  ADD COLUMN travel_estimate_gbp INTEGER CHECK (travel_estimate_gbp >= 0),
  -- Egg freezing abroad: the published cost of shipping eggs home.
  ADD COLUMN egg_shipping_gbp    INTEGER CHECK (egg_shipping_gbp >= 0),
  -- Set when a price was converted to GBP, so the card can say "Converted from €X on [date]".
  ADD COLUMN original_currency   TEXT CHECK (original_currency IN ('EUR', 'CZK')),
  ADD COLUMN original_amount     INTEGER CHECK (original_amount >= 0),
  ADD COLUMN converted_on        DATE;

-- Success data is no longer HFEA only. Clinic-reported figures abroad are stored but never ranked.
ALTER TABLE success_rates DROP CONSTRAINT IF EXISTS success_rates_source_check;
ALTER TABLE success_rates
  ADD CONSTRAINT success_rates_source_check CHECK (source IN ('HFEA', 'clinic_reported')),
  ADD COLUMN source_url TEXT,
  ADD COLUMN data_year  INTEGER;
