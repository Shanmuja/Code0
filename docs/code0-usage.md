# Code0 development log

Status: **pending applicant verification**. These are four suggested activities, not completed sessions. Install CodeZero, sign in using your own account, open only this project's Git checkout, and add that checkout in the CodeZero sidebar if needed. Check indexing status. Keep demo-only data and credentials out of commits, screenshots, and prompts. Product controls may vary by version; use the publisher's Marketplace instructions.

| Activity to run in Code0 | Independent cross-check |
|---|---|
| Trace Add loan from the React handler through the POST route to MongoDB. Use Functions or Code0 Chat to trace the code, then choose one clarity improvement if warranted. | Read `client/main.jsx`, `server/app.js` and `server/loan.js`. Create an entry in the browser and refresh to check persistence. |
| Ask Code0 to review date validation and shortlist boundary cases. | Read `isCalendarDate`. Run `npm test`; confirm an invalid leap day is rejected and a valid leap day works. |
| Ask whether repeat or concurrent return requests overwrite the first return timestamp. | Read the conditional update and fallback lookup. Run the concurrent return test; check the response timestamps and stored record. |
| Inspect your own before/after change in CodeZero's Git Tree. Ask where the change affects behavior, then check the actual diff. | Compare with `git diff` or `git show`; rerun the affected workflow. Keep the before/after evidence and note any incorrect suggestion. |

For each completed activity, add a dated entry with this structure:

- **Task and Code0 feature:** what you were trying to do and which tool view or prompt you used.
- **Code0 contribution:** what it surfaced, suggested, or missed.
- **My independent check:** exact file, command, observed result, or screenshot.
- **Outcome:** what changed, stayed the same, or was rejected and why. Link a commit or sanitized screenshot if available.

Replace the pending note in the README only after these activities actually happen. Before publishing, review your changes and make sure you can explain why each one was made. Do not copy prompts or expected outcomes as if you observed them.
