# Share It — Staging Acceptance Plan

Status: prepared; execution is blocked until the complete reviewed Apps Script and UI source are committed.

## Scope and safety boundary

- Target only the dedicated test Apps Script project and test spreadsheet.
- Never point staging at the production spreadsheet or production Web App URL.
- Preserve every existing `ID KAJIAN` value; updates must not regenerate IDs or replace owner identity.
- Do not enable production GitHub Pages, merge the migration PR, or replace the live endpoint as part of staging.

## Required staging configuration

Record these values in the deployment operator's secure environment; do not commit secrets:

- Test Apps Script deployment URL.
- Cloudflare Worker staging URL.
- Google OAuth client ID authorized for the staging web origin.
- Test spreadsheet ID and worksheet name.
- Two distinct test-account email addresses (owner and non-owner).

The browser UI must reference the staging Worker URL. The Worker must reference only the test Apps Script URL. The Apps Script OAuth audience must match the staging OAuth client ID.

## Acceptance sequence

1. **Configuration isolation**
   - Confirm the Worker origin allowlist contains only the intended staging origin.
   - Confirm the Worker upstream is the test Apps Script deployment.
   - Confirm the Apps Script spreadsheet constant is the test spreadsheet.
   - Confirm no production URL or production spreadsheet ID is present in staging configuration.

2. **Authentication**
   - Sign in as test account A and confirm the server resolves A's verified email.
   - Sign in as test account B and confirm the server resolves B's verified email.
   - Reject missing, expired, malformed, wrong-audience, and unverified-email tokens.

3. **Read access**
   - Load the dashboard and list records.
   - Confirm public responses omit email addresses and timestamps.
   - Confirm records with private fields do not expose those fields through detail lookup.

4. **Create**
   - Create one record as A.
   - Confirm exactly one row is added and a new `ID KAJIAN` is assigned.
   - Confirm the owner is A and the generated ID is returned to the UI.

5. **Update and ownership**
   - Update A's record as A; confirm editable fields change while `ID KAJIAN`, timestamp policy, and owner identity follow the documented contract.
   - Attempt to update A's record as B; expect a permission denial and no spreadsheet mutation.
   - Attempt to submit a forged owner or ID field; confirm server-side mapping ignores/rejects it.

6. **Delete and ownership**
   - Attempt to delete A's record as B; expect a permission denial and no spreadsheet mutation.
   - Delete a disposable test record as A; confirm only that row is removed.

7. **Transport and malformed requests**
   - Reject non-JSON content types, malformed JSON, unsupported methods, oversized bodies, and invalid IDs.
   - Confirm CORS allows the staging origin and denies unrelated origins.
   - Confirm the Worker validates the expected Google redirect and rejects redirect chains.

8. **Regression and operational readiness**
   - Run the repository CI workflows on the exact staging source commit.
   - Save the test run URLs, deployment versions, and test-account outcomes in the release record.
   - Verify rollback instructions restore the prior staging deployment without touching production.

## Release decision

Staging is accepted only when every step above passes and evidence is recorded. Any failed ownership, identity, data-isolation, or ID-preservation test blocks release.

Production cutover requires a separate explicit approval after staging acceptance. No production action is authorized by this checklist.
