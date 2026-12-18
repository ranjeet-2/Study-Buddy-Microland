import { DatabaseSync } from 'node:sqlite';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const db = new DatabaseSync(path.join(root, 'studybuddy.sqlite'));
db.exec(`CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, title TEXT NOT NULL, subject TEXT NOT NULL, content TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS attempts (id INTEGER PRIMARY KEY, note_id INTEGER, created_at TEXT NOT NULL, score INTEGER NOT NULL, total INTEGER NOT NULL, details TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS quizzes (id TEXT PRIMARY KEY, note_id INTEGER NOT NULL, questions TEXT NOT NULL, created_at TEXT NOT NULL);`);
if (!db.prepare('SELECT COUNT(*) AS n FROM notes').get().n) {
  for (const [filename, title, subject] of [['notes_computer_networks.md','Computer Networks','Computer Networks'],['notes_dbms.md','DBMS','DBMS'],['notes_operating_systems.md','Operating Systems','Operating Systems']]) {
    const file = path.join(root, 'data', filename);
    if (existsSync(file)) db.prepare('INSERT INTO notes (title,subject,content,created_at) VALUES (?,?,?,?)').run(title, subject, readFileSync(file,'utf8'), new Date().toISOString());
  }
}

export { db };
