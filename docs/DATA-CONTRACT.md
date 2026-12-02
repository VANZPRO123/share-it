# Share It — data contract

## Record identity and ownership
- ID KAJIAN is the stable identifier for each kajian record.
- New records receive a generated ID at creation time.
- Edit operations may update only the allowlisted form fields.
- Edit operations must never rewrite ID KAJIAN, Timestamp, or Email Address.
- Edit/delete authorization is checked server-side using the verified Google account email.
- The browser canEdit flag is a UI hint, not an authorization boundary.

## Public response fields
Public reads may include normalized kajian content and ID KAJIAN, but must omit Email Address and Timestamp. Do not add personal/internal columns to public responses without a privacy review.

## Header compatibility
Supported ID header variants: ID KAJIAN, ID Kajian, and ID. The owner column is Email Address. Header aliases support compatibility; they are not a reason to rename the actual spreadsheet header row.

## Write allowlist
Accepted normalized fields: Nama, Divisi, Nama UKM, Nama Acara, Tanggal acara, Tema atau konsep, Kelebihan, Kekurangan, Kualitas teknis, Antusiasme penonton, Ide atau inovasi, Pelajaran, Saran, and Kesimpulan singkat. Values are type-checked and length-limited before writes. Unknown payload properties are ignored.

## Compatibility rule
Changes to field names, required columns, ownership semantics, or ID format require a migration plan and regression tests. Never silently regenerate historical IDs.