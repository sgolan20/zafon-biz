-- "הכירו את העסק": a weekly story about one business. The newest published
-- story is "the business of the week" on the home page.
CREATE TABLE stories (
  id           TEXT PRIMARY KEY,
  business_id  TEXT NOT NULL,
  slug         TEXT NOT NULL UNIQUE,
  title        TEXT NOT NULL,
  excerpt      TEXT NOT NULL,
  body         TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TEXT,
  created_at   TEXT NOT NULL,
  updated_at   TEXT
);
CREATE INDEX idx_stories_published ON stories(status, published_at);
CREATE INDEX idx_stories_business ON stories(business_id);
