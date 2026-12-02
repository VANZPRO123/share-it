# Share It — release and rollback runbook

This runbook is for the isolated staging migration. It is not authorization to change the live service.

## Release gates
- [ ] Apps Script deployment is a dedicated TEST project, not the archived production project.
- [ ] Apps Script points to the approved TEST spreadsheet and expected tab.
- [ ] Script Property GOOGLE_CLIENT_ID matches the UI OAuth Web Client ID.
- [ ] Worker APPS_SCRIPT_URL points to the TEST /exec deployment.
- [ ] Worker ALLOWED_ORIGIN exactly matches the staging UI origin.
- [ ] UI SHAREIT_API_URL points to the staging Worker; no placeholder remains.
- [ ] OAuth client allows the staging UI origin.
- [ ] Owner A can create/read/edit/delete their own test record.
- [ ] Owner B can read public data but cannot edit/delete Owner A's record.
- [ ] Public responses omit Email Address and Timestamp.
- [ ] Existing ID KAJIAN values remain unchanged after read/edit cycles.
- [ ] Dashboard counts match the TEST spreadsheet.
- [ ] TEST spreadsheet and deployed Apps Script source are backed up.

## Acceptance test sequence
1. Sign in as Test Owner A using a private browser session.
2. Create a uniquely named test record and note its ID KAJIAN.
3. Reload and confirm the record and ID remain unchanged.
4. Edit the record as Owner A; confirm only editable fields change.
5. Sign in as Test Owner B; confirm the record is readable but edit/delete are denied server-side.
6. Sign in as Owner A, delete the test record, and confirm dashboard totals update.
7. Review browser console, Worker logs, and Apps Script executions.

Use test-only records and accounts. Never use real member records for acceptance tests.

## Cutover sequence — separate explicit approval required
1. Freeze live edits for the agreed maintenance window.
2. Export the production spreadsheet and preserve all existing headers and ID KAJIAN values.
3. Deploy the reviewed production backend as a new version; do not delete the old deployment.
4. Configure the Worker to the production /exec URL only after backend smoke tests pass.
5. Change the UI endpoint only after Worker smoke tests pass.
6. Perform read-only verification, then one approved test write and remove only that test record.
7. Confirm historical records and IDs are intact before reopening normal use.

Never regenerate, normalize, bulk rewrite, or repurpose historical ID KAJIAN values.

## Rollback
1. Stop new writes by taking the migrated UI out of service or disabling its write entry point.
2. Restore the previous UI endpoint and Worker configuration from recorded values.
3. Keep the new Apps Script deployment available for investigation; do not delete it.
4. Compare production with the pre-cutover export; do not overwrite newer legitimate rows with an old backup.
5. Reconcile migration-window writes by ID KAJIAN, preserving IDs and owner identity.
6. Reopen the previous service only after a read-only smoke test succeeds.

If ownership, privacy filtering, or ID immutability fails, stop the release and investigate in TEST. Do not attempt bulk repair on production.