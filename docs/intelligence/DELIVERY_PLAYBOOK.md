# Municipal implementation and acceptance · DEL-01

All assignments are roles awaiting named staff and backup. [schedule.csv](templates/schedule.csv) is an editable dependency sequence. Set actual dates from contract, staff availability and agency calendars. Nothing in this guide guarantees duration or support hours.

| # | Stage / accountable role | Agency responsibility | Prerequisite | Deliverable and exit evidence | Escalate to |
|---|---|---|---|---|---|
| 1 | Award review / contracts | Supply executed term, funds and start authority | Award notice | Clause register reconciled to signed terms and exclusions | Founder and counsel |
| 2 | Kickoff / project lead | Name decision makers, alternates and channels | 1 | Signed charter, schedule and risk owners | Sponsor |
| 3 | Discovery / analyst | Validate resident tasks, languages and obligations | 2 | Prioritized requirements and confirmed acceptance scripts | Steering group |
| 4 | Inventory / migration lead | Supply export, retention rules and owners | 3 | Reconciled page/file counts and remediation sample | Records officer |
| 5 | Information architecture / UX | Approve navigation and URLs | 4 | Task test and redirect plan accepted | Communications lead |
| 6 | Design / designer | Approve mobile and desktop prototype | 5 | Reviewed templates and documented corrections | Sponsor |
| 7 | Development / engineer | Confirm access, SSO and role map | 6 | Staging build, permissions and component tests pass | Technical lead |
| 8 | Migration / content lead | Resolve disposition, holds and translations | 4,7 | Source totals match moved, merged, retained and excluded rows. Broken links cleared | Records officer |
| 9 | Integrations / engineer | Approve sandbox and supplier access | 7,8 | Error, fallback and reconciliation tests recorded | Vendor manager |
| 10 | Accessibility / qualified tester | Confirm governing standards and alternatives | 8,9 | Findings closed or remediated and retested per obligations | Accessibility lead |
| 11 | Security and QA / independent reviewer | Confirm recovery and incident contacts | 9,10 | Role isolation, dependency, browser, backup restore and rollback evidence | Security lead |
| 12 | User acceptance / agency product owner | Perform agreed tasks and sign | 10,11 | Each mandatory script passed against release candidate | Sponsor |
| 13 | Training / trainer | Authors and approvers complete exercises | 12 | Task observation, attendance and job aids accepted | Department heads |
| 14 | Release / release manager | Approve cutover, freeze and rollback owner | 12,13 | Signed go/no-go, final delta, DNS snapshot, health checks and previous revision available | Incident lead |
| 15 | Stabilization / operations | Report urgent failures and confirm priority paths | 14 | Search, redirects, receipt and error review accepted | Incident lead |
| 16 | Support / service owner | Review report and authorize changes | 15 | Approved ticket, patch, accessibility, restore and service review record | Contract owner |
| 17 | Renewal / account owner | Decide renewal, procurement or exit before notice date | 16 | Executed option or verified export, access removal and closeout | Founder and contracting officer |

**Gate for every stage.** Record the named approver, deliverable version, expected test, result, evidence reference and date in acceptance.csv. An unmet mandatory criterion blocks advancement. Log impact and workaround, escalate to the row’s decision maker and retest before closure. For scope changes use changes.csv, identify affected obligations, cost, accessibility, schedule, risks and prior evidence. Obtain authorized written agency and FYTER approval before implementing. Reopen dependent gates when the baseline changes. Follow the contract for response and notice timing.

## Reusable checklists

- **Kickoff** — confirm contacts, purchasing authority, communication restrictions, calendars, file exchange, owner of each system, incumbent handover, exclusions, privacy, record holds, reporting cadence, escalation chain and first acceptance review.
- **Migration** — inventory.csv covers source URL and format, size, PDF pages, owner, disposition, redirect, accessibility status and reviewer. Dry-run with a representative batch, compare checksums and contents, test redirects, freeze changes, reconcile deltas and obtain department signoff. Preserve original records under agency retention rules.
- **Training** — orient roles and accessible templates. Have each author create a notice, caption media, add a dated event and supply HTML for a document. Have reviewers reject and correct one defect, approve publication and verify search and rollback. Have administrators revoke a user, export records and open a support incident. Retest missed tasks and hand over accessible job aids.
- **Launch** — confirm inventory delta, approval signatures, privacy and mail settings, restore and rollback rehearsal, TLS renewal, DNS rollback values, monitoring, on-call coverage, support channel, content freeze and authorized cutover. Test key journeys from outside the host. Roll back on lost content, broken critical paths, security concerns or unmet acceptance. Preserve new writes before switching revisions.
- **Closeout** — compare estimated and actual effort by content type, document support demand and root causes, update generic fixtures and estimation factors after review. Remove client data before contributing improvements to shared templates. Schedule notice reminders, annual access review and an observed export drill.
