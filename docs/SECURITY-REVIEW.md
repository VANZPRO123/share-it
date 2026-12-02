# Security review — staging bridge

## Worker protections
- Exact Origin allowlist; requests from other origins are rejected.
- Only POST and CORS preflight are accepted.
- API methods are allowlisted; argument count is capped.
- Request bodies are limited to 64 KiB and malformed JSON is rejected before contacting Apps Script.
- Apps Script deployment URL must use the expected HTTPS Google Apps Script host/path.
- The first Apps Script redirect is accepted only for HTTPS `script.googleusercontent.com`; chained redirects are rejected.
- JSON responses are marked `no-store` and `nosniff`.

## Apps Script protections observed in the recovered staging source
- Uses the dedicated test spreadsheet, not the production spreadsheet.
- Google ID tokens are verified server-side against the configured OAuth client.
- Write methods verify identity and compare the authenticated email with the row owner.
- Public read responses omit email and timestamp.
- Update logic only writes the approved kajian fields; it does not update the `ID KAJIAN`, owner email, or timestamp.

## Remaining verification
- The full Apps Script source and full UI must be committed into the repository before review can be performed against the repository tree.
- Set Script Property `GOOGLE_CLIENT_ID` in the staging Apps Script project.
- Verify OAuth origin and login using the deployed staging domain.
- Run end-to-end tests with at least two Google accounts to prove cross-owner edit/delete is rejected.
- Confirm the Cloudflare Worker secret points only to the test Apps Script deployment.

## Not performed
No production spreadsheet, production Apps Script deployment, Cloudflare account, or live Pages configuration was changed by this review.

## Additional Worker hardening
- Rejects request bodies above 64 KiB before forwarding.
- Rejects malformed JSON and non-JSON Content-Type values before forwarding.
- Rejects chained redirects after the approved Googleusercontent redirect.
- Adds regression checks confirming update operations do not overwrite the existing kajian ID or owner email.
- Embedded JavaScript in the Pages HTML is syntax-checked as part of the local release package.

Latest local release package: **21/21 tests passed**. These are automated source/contract tests; they do not replace live staging verification.
