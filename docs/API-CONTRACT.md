# Share It API contract — target, not yet implemented

Status: **design target only**. The recovered ZIP does not currently implement this API. Do not use this document as evidence that authentication, privacy filtering, or write authorization already works.

## Current source compatibility

The recovered Apps Script source currently exposes only:
- `doGet(e)`
- `getData()`
- `getKajianById(id)`
- `getDashboard()`
- field normalization helpers

The HTML calls `google.script.run` directly. There is no `doPost(e)` JSON endpoint, no ID-token verification, and no create/update/delete implementation. Therefore the current source cannot be connected to the repository Worker or GitHub Pages UI as-is.

## Target transport

The intended Pages-to-Worker request format is:

```json
{"method":"<allowlisted-method>","args":[...]}
```

The intended response format is:

```json
{"success":true,"data":{}}
{"success":false,"error":"..."}
```

The browser must call only the staging Worker URL. It must never connect directly to Apps Script or contain a spreadsheet ID. The Worker must forward only methods implemented and reviewed in the Apps Script backend.

## Proposed method set (pending implementation and review)

| Method | Proposed arguments | Purpose | Authorization target |
|---|---|---|---|
| `getCurrentUser` | `[idToken]` | Verify Google identity | Valid Google ID token |
| `getData` | `[idToken?]` | Return public kajian list and caller permissions | Public fields only |
| `getKajianById` | `[id, idToken?]` | Read one kajian by stable ID | Public fields only |
| `getDashboard` | `[]` | Return aggregate statistics | Public aggregate |
| `createKajian` | `[payload, idToken]` | Create a row and assign an ID | Valid Google ID token |
| `updateKajian` | `[id, payload, idToken]` | Update an owned row | Owner only |
| `deleteKajian` | `[id, idToken]` | Delete an owned row | Owner only |

These methods are a proposed interface, not existing functions. The method list must remain synchronized across the Worker, Apps Script backend, browser UI, and tests.

## Required security behavior before enabling the target API

- Verify Google ID tokens server-side; check issuer, audience, expiry, verified email, and subject.
- Keep expected OAuth audience in Apps Script Script Properties, not in user-controlled request fields.
- Never trust a browser-supplied email or owner identifier.
- Remove `Email Address` and `Timestamp` from public dashboard/detail payloads unless a reviewed use case requires them.
- Enforce ownership for every update and delete on the server.
- Ignore or reject attempts to change `ID KAJIAN`, owner email, timestamp, or score through update payloads.
- Preserve all existing `ID KAJIAN` values exactly.
- Use only the dedicated staging spreadsheet and Apps Script deployment during testing.

## Spreadsheet compatibility

The source normalizer recognizes the 18 fields returned by the current sheet, including `Email Address`, `Score`, and `ID KAJIAN`. Any write implementation must inspect actual headers and avoid changing the existing schema. No schema migration is authorized by this contract.

## Release gate

Do not enable staging Pages or declare acceptance until:
1. The full reviewed source is committed.
2. The UI is migrated from `google.script.run` to the Worker transport.
3. Apps Script implements the target API and server-side authorization.
4. Contract tests pass.
5. Two-account negative tests prove cross-owner writes are rejected.
6. Data privacy and ID preservation are verified against the staging spreadsheet.

Production cutover remains a separate decision requiring explicit approval.
