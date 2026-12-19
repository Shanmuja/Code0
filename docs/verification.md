# Verification notes

These are results from the supplied build, not the applicant's Code0 evidence.

Tested on 19 December 2026 with Node.js 24.24.0, MongoDB 7.0.24 and Chromium. All test data was fictional and the database ran locally.

| Check | Observed result |
|---|---|
| Build the frontend | `npm run build` succeeded. |
| Create and read | API returned 201, trimmed names, ignored a supplied return timestamp and listed the saved loan. |
| Reject invalid fields | API returned 400 for whitespace, wrong type and invalid leap day; no record was inserted. |
| Return a loan twice concurrently | Both replies returned the same timestamp; the list showed the same saved timestamp. |
| Handle malformed or unknown IDs | Invalid format returned 400, valid but missing ID returned 404. |
| Handle bad request bodies | Malformed JSON returned 400; oversized JSON returned 413. |
| Browser workflow | Created a loan, reloaded it, filtered overdue loans, marked one returned and confirmed it appeared under Returned. A whitespace-only item showed a clear error. |
| Narrow browser viewport | At 390 CSS pixels the page had no horizontal overflow; no uncaught browser errors were recorded during the run. |

All five API integration tests are in `test/loans.test.js`. The browser screenshot in this folder was captured from the running application before the final return check. No hosted deployment, multi-user security or production readiness was tested.
