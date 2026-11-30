-- "מבצעי השבוע": short-lived offers a business publishes itself from /account.
-- Shown until ends_on (inclusive, Israel date). At most 2 active per business.
CREATE TABLE deals (
  id          TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  title       TEXT NOT NULL,
  details     TEXT NOT NULL DEFAULT '',
  ends_on     TEXT NOT NULL,
  created_at  TEXT NOT NULL
);
CREATE INDEX idx_deals_business ON deals(business_id);
CREATE INDEX idx_deals_ends ON deals(ends_on);
