# Results

Owner: Anamika

## Purpose

Scores a submitted quiz and displays answers, explanations and scores by topic.

## Files

- Frontend: [`frontend/results.js`](../../frontend/results.js)
- Backend: [`backend/routes/results.js`](../../backend/routes/results.js)

## API

`POST /api/attempts with quiz_id and answers array`

## Behavior and limitations

Scoring uses the server-stored quiz. The attempt, question details and score are saved in SQLite. Results are displayed after submission; the UI does not yet open a saved attempt separately.

Return to the [project README](../../README.md) for setup and shared configuration.
