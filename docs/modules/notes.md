# Notes Library

Owner: Santosh

## Purpose

Lists, selects, creates and deletes notes. Text or Markdown files are read in the browser and submitted as text. The database seeds the three supplied notes when the notes table is empty.

## Files

- Frontend: [`frontend/notes.js`](../../frontend/notes.js)
- Backend: [`backend/routes/notes.js`](../../backend/routes/notes.js)

## API

`GET /api/notes; GET /api/notes/{id}; POST /api/notes; DELETE /api/notes/{id}`

## Behavior and limitations

Title, subject and content are required. Notes persist in SQLite. Seed data is only added if the notes table is empty.

Return to the [project README](../../README.md) for setup and shared configuration.
