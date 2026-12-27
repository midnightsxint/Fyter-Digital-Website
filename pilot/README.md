# Alder Crossing · staff practice site

All names and records are fictional. Use only the supplied exercise data. This package needs Node.js 24 LTS with built-in SQLite. No package installation, network connection, CRM, API key or fee is required. Check `node --version`. Extract this folder, open a terminal here and run

    node start.mjs

Open **http://127.0.0.1:4317/** on that computer. Keep the terminal private. On first start it creates six random local passwords and 12 sample records in `~/.alder-crossing-v/town.sqlite`. Subsequent starts reuse them. Stop with Ctrl+C. For lost passwords, stop the pilot and run `node start.mjs keys` once, then start again. This rotates all passwords, preserving disabled status. The optional `ALDER_HOME` must be a dedicated private directory. Use a fresh home for each exercise, one process per home. Use `ALDER_PORT` to change the port. Always browse with 127.0.0.1 on a trusted workstation. Never expose the port or share terminal output, private exports or backups. On Windows restrict folder access to your OS account.

## Follow the exercise

1. From Town hall search for **paving**. Open Cedar Street paving and follow its department link. In Request a service, select Street repair and Bridge. Confirm the local routing receipt. No email or agency system is involved.
2. Choose Staff login. Sign in as **works**. Check Service inbox. Open Cedar Street paving. Replace the title with **Cedar Street reopens Friday** and the summary with “The north lane reopens Friday at 9 am. Use the park path while crews remove signs.” Save draft. Confirm v2 and follow View public version 1. Return to Workspace, open the edited notice and submit the saved draft for review. Sign out. Search for Friday. It should still be private.
3. Sign in as **review**. Open the submission. Verify dates, accuracy, descriptive text, reading order, meaningful link targets, keyboard access and document equivalence. Return for editing if any check fails. Otherwise check the confirmation and approve. Sign out. The public version should still be v1.
4. As **publish**, inspect the approved revision. Publish to town hall and sign out. Search for Friday, check Revision 2, refresh and repeat after a restart. Return as **works**, expand v1 under Revision history and restore as draft. V2 stays public until another approval and publication. If two tabs conflict, reopen the latest record and reconcile changes manually.
5. As **parks**, edit the garden workshop date or Parks department entry. As **clerk**, update the council meeting and link its agenda using Related public record. For new items choose Create a record and a stable ID such as `fall-session`. Use a date and include the time, zone, location and access arrangements in plain text. Each item follows steps 2–4. Related targets must be published first.
6. As **clerk**, create a Documents record with ID `agenda-two`. Attach the enclosed `sample.txt`. Use the title “Library meeting agenda” and summary “Review access to the library and the proposed trail route.” Use UTF-8 plain text up to 32 KiB or either packaged training PDF. Check the rendered HTML against the source. Upload alone never proves accessibility. After review and publication, test search, HTML and download. Replace the file via a new draft. Confirm the old copy remains public until approval and release.
7. **admin** can disable or re-enable staff and inspect audit activity. The administrator has no editorial override. Sessions expire after 15 idle minutes or 30 minutes total and end on restart. Report unexpected access or missing content immediately to the exercise lead. Stop the server, preserve the data folder, record UTC time, record ID, role, last action and symptom without passwords. Resume only after the operator verifies a clean copy.

## Independent acceptance

Mark each item pass, fail or blocked. Log reviewer, date, OS, browser, version, record, actual result, screenshot reference, severity and retest. A failed access boundary, broken publication, data loss or blocking accessibility failure stops acceptance.

- [ ] Verify every step above including a rejected review, an invalid date, an invalid file and the earlier-version check.
- [ ] In a signed-out private window open /staff/street-work and confirm sign-in is required. As parks try the same path and expect an unavailable record. Neither account can approve it.
- [ ] Try no service selections and confirm focus and error. Navigate with Tab, Shift+Tab, Enter and Space. Check visible focus, headings and labels, 200% zoom and a narrow window.
- [ ] Reload, restart, inspect revision history, test the original /legacy/record-101 link, and confirm disabled accounts stay disabled.
- [ ] Run `node --test pilot.test.mjs` for an isolated automated demonstration. It uses disposable sites and reports transfer counts and restore times. Review the separate verification guide before signing off.

## Authorized operator drill

Run from this folder with the site stopped. Use private local storage outside the package. Examples for a POSIX shell use fresh directories. Replace the prefixes with `$env:ALDER_HOME = "$HOME\alder-restored"` etc. in PowerShell. Close that terminal to clear overrides.

    node start.mjs check
    node start.mjs export "$HOME/alder-transfer"
    node start.mjs backup "$HOME/alder-backup"
    ALDER_HOME="$HOME/alder-restored" node start.mjs restore "$HOME/alder-backup"
    ALDER_HOME="$HOME/alder-restored" node start.mjs check
    ALDER_HOME="$HOME/alder-import" node start.mjs import "$HOME/alder-transfer"
    ALDER_HOME="$HOME/alder-import" node start.mjs export "$HOME/alder-roundtrip"
    ALDER_HOME="$HOME/alder-restored" node start.mjs

Compare all four SHA-256 hashes inside both transfer manifests. Timestamps on the manifests may differ. Check both sign-in restrictions and current/previous revisions in the restored site. Transfers contain full authorized content, drafts, plain text attachments, stable IDs, redirect paths, activity and practice tickets. Imports issue fresh synthetic accounts. Backups also contain password verifiers and permissions. Protect them separately. Checksums detect corruption. Verify trusted provenance independently before opening an archive. Reject unexpected or partial transfers. Retain the original through review.

The pilot is intended for local proof only. See VERIFICATION.md for limits and the manual test sheet.

## Phase V · additional practice

- **Document exercise.** As clerk, create a Documents record named `library-agenda` with a descriptive title, meeting date, summary and `agenda.pdf`. Confirm that the alternative contains all three agenda items in order. Submit. As review, compare the rendered text to the supplied source and check the accuracy box only after verification. As publish, release and search by “seating”. Compare the download with the supplied PDF. Repeat with `minutes.pdf` as a new draft. The live agenda remains until release. Files other than the exact two controlled PDFs or approved small plain text are rejected. No general antivirus service or automatic accessibility clearance is connected.
- **Routing.** Request a service, choose Path lighting and Bridge. Keep the receipt number. Sign in as works and find Service inbox. Mark the request assigned, then resolved. Confirm it remains absent from the parks inbox. The workflow configuration and route map are in workflows.mjs. It accepts predefined training choices only. Reassignments, resident contact information and external dispatch are out of scope.
- **Recovery and disposal.** With the service stopped use `node start.mjs recover clerk` to rotate one password without enabling a disabled account. Five incorrect sign-ins for one name temporarily block that name. Authentication events appear under admin. Operating as the trusted local custodian, `node start.mjs dispose training-30` permanently removes only resolved synthetic records at least 30 days old. This is an exercise rule. It has no authority over actual public records. Preserve any copy subject to a hold.
- **Capacity drill.** Run `node pilot/exercise.mjs` from the repository root or `node exercise.mjs` in this package. Two disposable processes exercise 240 and 2,400 fictional records. No connection to the running site is needed.
- **Transfer.** The v2 transfer includes document categories, restricted PDF data as base64 in the bytes field, HTML-equivalent text, workflow state and history. Protect the entire export. A clean import also accepts trusted Phase IV alder/1 exports. To preserve staff verifiers and disabled status instead, stop both sites, back up the original and set ALDER_HOME to a new private path. Run `node start.mjs upgrade "$HOME/.alder-crossing-pilot"`. This copies and upgrades the old SQLite database. Check contents and rotate credentials before use. The old database stays untouched. Old snapshots require their original software for restoration before upgrade.
