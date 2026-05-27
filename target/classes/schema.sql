CREATE TABLE IF NOT EXISTS simulation_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT NOT NULL,
    x REAL, y REAL, z REAL, A REAL, k REAL, m REAL,
    concentration REAL, dCdx REAL, dCdy REAL, dCdz REAL,
    gradientMag REAL, interpretation TEXT
);
