-- The "soul" of meko.biz: what makes a business here more than a listing.
--   ships_nationwide  delivers / serves all of Israel ("הצפון מגיע אליכם")
--   reopened          reopened after the war ("חזרנו")
--   story             a few lines in the owner's own words ("הסיפור שלנו")
--   owner_key         R2 key of the owner's photo
-- "Founding business" is not stored: it is any business created before the
-- rebrand (FOUNDING_CUTOFF in lib/db.ts).
ALTER TABLE businesses ADD COLUMN ships_nationwide INTEGER NOT NULL DEFAULT 0;
ALTER TABLE businesses ADD COLUMN reopened INTEGER NOT NULL DEFAULT 0;
ALTER TABLE businesses ADD COLUMN story TEXT NOT NULL DEFAULT '';
ALTER TABLE businesses ADD COLUMN owner_key TEXT;

-- Clicks on "call" and "WhatsApp", one row per business, kind and Israel day.
-- Feeds the impact counter on the home page and the owner's monthly numbers.
CREATE TABLE contact_clicks (
  business_id TEXT NOT NULL,
  kind        TEXT NOT NULL CHECK (kind IN ('phone', 'whatsapp')),
  day         TEXT NOT NULL,
  n           INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (business_id, kind, day)
);
CREATE INDEX idx_clicks_day ON contact_clicks(day);
