# Independent verification sheet

Scope is one loopback-only installation on a trusted machine. Each setting is fictional. Keep this with the completed checklist.

## Choice and limits

A supported managed CMS merits first consideration for a real project with a media library, multiple environments, vendor support and SSO. Verify its export, remediation costs, moderation model, updates and licensing against the agency contract. A supported self-hosted distribution also needs patch operations, extensions and a database service. For a repeatable offline exercise, the smallest suitable implementation here is a single Node 24 server and one local SQLite database per site. No shared tenancy, plugin runtime, browser scripts, internet services or recurring platform licenses. Do not extend this into a production platform by simply changing the bind address.

- Separate directories, service identities, encryption keys, hosts and backups per deployment. Trust the local OS operator. Run no untrusted loopback services on the same host. Sessions are memory-only, HttpOnly, SameSite Strict with absolute expiry, origin and CSRF checks. Local HTTP lacks transport encryption. Require approved TLS, Secure cookies, named identities, MFA, server-side distributed revocation, identity recovery, independent access reviews, sustained abuse protection and protected audit retention before any network deployment.
- The SQL search joins only each item's live revision and scans small text sets. English case folding, substring queries and fixed fields suit this exercise. No stemming, PDF extraction or AI. The service form accepts predefined topics and locations only. For configurable forms require a reviewed field schema, routing owner, versioned validation, purpose, retention, accessible errors and receipt reconciliation. GIS needs official layers, license, accessible address or text lookup, outage fallback and test credentials. Require sandbox review for identities, vendor APIs and workflows. No payment or personal data processing.
- Legacy migration assumes an authorized curated public inventory. Only the packaged fixtures use this shortcut. Review the input offline, determine record ownership, assign stable ID and legacy path, preserve content dates and relationships, review alternatives, then compare the inventory to a clean import. Duplicate IDs, invalid content and missing links abort the transaction. The public URL is /record/{id}. Portable format alder/1 is ordinary JSON in UTF-8. items contains live and editing pointers, revisions holds the full text and links, events identifies approvals and audit sequence, requests contains exercise routing. Join by id and revision version. The SHA-256 manifest carries file counts. Restrict all four tables to authorized recipients. No binary document library or public export endpoint.
- Only reviewed small plain text is rendered and downloaded as an attachment. No PDF, Office, HTML, rich text, image or script ingestion. A broader library needs quarantine, format verification, malware scanning, metadata review, accessible replacement and qualified human review. A checkbox records the reviewer's decision and cannot measure accessibility.

## Operations exercise

Before and after practice run the integrity check and verify the home page, sign-in and one legacy redirect. Inspect disk space, failure messages, audit sequence, disabled users and age of the latest verified backup. For training, snapshot before changes and after approved publication, retain two encrypted copies separately through exercise acceptance, then purge per authorized instructions. Rehearse restore after version changes. No automatic off-site backup or active monitoring is included.

For compromise or data loss stop access and writes, preserve evidence separately, notify the designated security and agency contacts through approved channels, establish the last good point, rotate compromised credentials and restore to a clean directory. Verify hashes, compare counts and approval history, enforce revocations made after the backup and validate representative records before an authorized cutover. Retain the old directory for rollback. Use a fresh copy for a failed restore. Log recovery time, unrepresented changes and follow-up review. Agency retention, legal holds, reporting deadlines, independent monitoring, alert delivery, restore frequency and recovery objectives require written agreement.

## Qualified accessibility review · pending

Test against WCAG 2.1 AA where applicable plus internal 2.2 AA and any agency additions. For each task capture reviewer, date, browser, OS, AT/version, criterion, route, role, precise keys and setup, expected and actual behavior, severity, workaround, owner, evidence, fix and independent retest date. Block acceptance for task-preventing failures.

| Task | Verify manually |
|---|---|
| Directory, search and service | NVDA with Firefox and VoiceOver with Safari. Verify landmarks, skip target, logical headings, link purposes, count and no-match feedback, labels, required states, native errors and receipt meaning. |
| Authentication and review | Keyboard only through login, password manager, edit, date, validation, file picker, review checkbox, sign out and expired session. Confirm focus remains visible and unobscured, no trap, no lost work without warning. Log timeout and error recovery barriers. |
| Document and revision | Read the HTML in order against the text file. Confirm access and purpose before download, suitable alternatives, link destinations, expanded state, and that status uses words independent of color. |
| Visual | Inspect at 200% and 400% zoom, 320 CSS px and landscape, enlarged spacing, forced colors and reduced motion. Measure ordinary text 4.5:1, large text 3:1 and essential control boundaries 3:1, including focus, invalid and hover states. Inspect touch targets. |
| Agency content | If supplied later, test tables with row and column associations, descriptive alt text, captions, transcripts, audio description, tagged file structure and third-party controls using actual assistive technology. Record untested media as out of scope. |

Automated checks assist triage. No accessibility certification, legal determination or agency acceptance has occurred.
