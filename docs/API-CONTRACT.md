# Share It staging API contract

The browser UI uses a compatibility adapter that forwards the legacy `google.script.run` calls through a single Cloudflare Worker endpoint. The Worker forwards only the methods listed below to the Apps Script test Web App.

## Transport

- Method: `POST`
- Content-Type: `application/json`
- Request: `{"method":"<allowlisted-method>","args":[...]}`
- Response success: `{"success":true,"data":...}`
- Response error: `{"success":false,"error":"..."}`
- CORS origin must exactly match the configured GitHub Pages origin.
- Browser must never connect directly to Apps Script or contain a spreadsheet ID.

## Allowlisted methods

| Method | Arguments | Purpose | Access |
|---|---|---|---|
| `getCurrentUser` | `[idToken]` | Verify Google identity and return normalized email | Valid Google ID token |
| `getData` | `[idToken?]` | Read public kajian rows; sets `canEdit` only for the owner | Public read; optional token |
| `getKajianById` | `[id, idToken?]` | Read one row by stable `ID KAJIAN` | Public read; optional token |
| `getDashboard` | `[]` | Return dashboard aggregates | Public read |
| `createKajian` | `[payload, idToken]` | Create a row and generate a new `ID KAJIAN` | Valid Google ID token |
| `updateKajian` | `[id, payload, idToken]` | Update only a row owned by the caller | Owner only |
| `deleteKajian` | `[id, idToken]` | Delete only a row owned by the caller | Owner only |

## Data and identity safeguards

- The Apps Script server verifies ID tokens with Google's token-info endpoint, checks issuer, audience, verified email, subject, and expiration, then normalizes the email.
- The expected OAuth audience is Script Property `GOOGLE_CLIENT_ID`; keep it aligned with the OAuth client used by the staging UI.
- Public read responses remove `Email Address` and `Timestamp`.
- Create/update/delete operations enforce row ownership on the server. UI visibility is not an authorization boundary.
- Update operations must not alter `ID KAJIAN`, owner email, timestamp, or score fields.
- The stable identifier column is exactly `ID KAJIAN`; do not regenerate or overwrite existing IDs.
- Worker rejects foreign origins, non-POST methods, unknown methods, malformed argument arrays, and oversized argument lists.
- Worker only follows HTTPS Apps Script redirects to `script.googleusercontent.com`.

## Spreadsheet contract

Staging Apps Script is configured for the test spreadsheet and tab `Form Responses 1`. The production spreadsheet ID must not appear in staging source or be used by staging credentials. Preserve the 18-column production schema, especially `Email Address`, `Score`, and `ID KAJIAN`, during any separately approved production cutover.
