CREATE TABLE IF NOT EXISTS scenarios (
  id TEXT PRIMARY KEY NOT NULL,
  position INTEGER NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload) AND json_extract(payload,'$.id') IS id),
  published INTEGER NOT NULL DEFAULT 0 CHECK(published IN (0,1))
);
CREATE INDEX IF NOT EXISTS scenarios_public ON scenarios(published, position);
