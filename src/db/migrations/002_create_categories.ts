export const migration002 = `
CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    parent_id INTEGER REFERENCES categories(id),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(name, parent_id)
);
`;
