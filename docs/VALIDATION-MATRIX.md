# Share It migration validation matrix

| Area | Test | Expected result | Current state |
|---|---|---|---|
| Worker | CORS preflight from configured origin | 204 and exact allow-origin | Automated |
| Worker | Request from foreign origin | 403 | Automated |
| Worker | Non-POST request | 405 | Automated |
| Worker | Unknown API method | 400 | Automated |
| Worker | Missing Apps Script URL | 500 configuration error | Automated |
| Worker | Apps Script redirect to Googleusercontent | JSON response forwarded | Automated |
| Worker | Redirect to any other host | Rejected | Automated |
| Worker | Non-JSON upstream response | 502 | Automated |
| Worker | Too many arguments | 400 without upstream call | Automated |
| Apps Script | Staging spreadsheet ID | Test spreadsheet only | Source contract |
| Apps Script | Public data privacy | Email and timestamp omitted | Source contract |
| Apps Script | Create/update/delete identity | Google token verified | Source contract |
| Apps Script | Row ownership | Other users' rows cannot be edited/deleted | Source contract |
| UI | API adapter and no production spreadsheet ID | Present | Source contract |
| E2E | Google login against deployed staging | Must verify manually | Pending |
| E2E | Read existing test records | Must verify manually | Pending |
| E2E | Create, update own, delete own | Must verify manually | Pending |
| E2E | Attempt update/delete another user's record | Must be rejected | Pending |
| Cutover | Production ID and existing ID KAJIAN preserved | Must verify and approve separately | Blocked |


## Worker hardening regression coverage (added)
| Test | Expected result | Automated status |
|---|---|---|
| Malformed JSON body | 400; Apps Script is not called | Passed |
| Request body above 64 KiB | 413; Apps Script is not called | Passed |
| Chained redirect after Googleusercontent | 502; second redirect is not followed | Passed |
| Worker response security headers | `Cache-Control: no-store`, `X-Content-Type-Options: nosniff` | Implemented |

## Additional hardening regression coverage

| Test | Expected result | Automated status |
|---|---|---|
| Malformed JSON body | 400; Apps Script is not called | Passed |
| Request body above 64 KiB | 413; Apps Script is not called | Passed |
| Non-JSON content type | 415; Apps Script is not called | Passed |
| Chained redirect after Googleusercontent | 502; second redirect is not followed | Passed |
| Kajian update | Does not modify ID KAJIAN or owner email | Source contract passed |
| GitHub Pages inline JavaScript | All embedded scripts parse | Passed |
| Worker response security headers | Cache-Control no-store, X-Content-Type-Options nosniff | Implemented |

Latest local release package validation: **21/21 tests passed**; all JavaScript syntax checks passed.
