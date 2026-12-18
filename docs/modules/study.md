# Study View

Owner: Krishna

## Purpose

Generates a note-based summary, key concepts and at least eight clickable flashcards.

## Files

- Frontend: [`frontend/study.js`](../../frontend/study.js)
- Backend: [`backend/routes/study.js`](../../backend/routes/study.js)

## API

`POST /api/study with note_id`

## Behavior and limitations

The backend checks the response structure and flashcard count. The LLM can still make factual mistakes. Invalid output returns an error.

Return to the [project README](../../README.md) for setup and shared configuration.
