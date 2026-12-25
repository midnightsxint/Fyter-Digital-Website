# Accessibility operations · ACC-01

## Applicability decision

For covered state and local government web content and mobile applications the Title II technical standard generally uses WCAG 2.1 Level AA. FYTER’s internal target is WCAG 2.2 AA. Record additional solicitation requirements separately. Both target statements come from the supplied directive and historical materials. **Current compliance dates were not independently verified.** The official [DOJ guide](https://www.ada.gov/resources/small-entity-compliance-guide/) could not be retrieved on 2026-12-24. Do not rely on earlier schedules, calculate a deadline from population alone or promise legal compliance.

Before a bid, a qualified agency reviewer must record entity type including special district status, applicable population source and date, relevant web and mobile services, outsourced content, exceptions and alternative access duties. Compare the current DOJ guide, operative 28 CFR Part 35 text and any later amendments, stays or extensions. Record citation, effective date, governing deadline, reviewer, retrieval date and next review. Resolve discrepancies with counsel. Treat any mandatory legal question as open until resolved.

## Acceptance and ongoing testing

| Area | Reproducible checks | Required manual evidence |
|---|---|---|
| Structure and keyboard | Assert titles, headings, names, native buttons and labels. Tab into dialogs, cycle, Escape and restore. | Keyboard-only completion in logical order with visible, unobscured focus, skip navigation and no unintended traps. |
| Screen readers and forms | Verify instructions, required fields, validation summary, error IDs and status messages. | NVDA with Firefox or Chrome, VoiceOver with Safari and TalkBack with Android. Record announcements, recovery and successful task completion. |
| Presentation | Scan both themes and narrow widths. Check motion preferences, contrast and controls. | Test 200% and 400% browser zoom, text spacing, landscape, forced colors, reduced motion, 320 CSS px reflow and target spacing. Review meaningful graphics and focus indicators visually. |
| Information | Inspect alt text, headings, captions, data table headers, units and names. | Confirm image purpose, complex diagram alternatives, table navigation, transcripts, caption accuracy and audio description where needed. |
| Documents | Confirm accessible HTML path and printable output. Inspect PDF tags, title, language and text extraction. | Qualified document reviewer checks reading order, links, lists, tables, figures, form fields and assistive-technology output. Record PDF/UA evidence only where actually assessed. |
| Publishing | Reject empty, vague or markup-only demo copy, preview plain text and require a review step. | Agency author and reviewer rehearse notices, urgent changes, calendars, document alternatives and rollback. Validate vendor widgets, login and external fallback. |

Use scripts/check-site.cjs, check-ui.cjs, check-browsers.cjs and check-municipal.cjs for regression. Record build, route or asset, locale, browser, device, input method, standard and criterion, steps, result, user impact, severity, owner, due date, alternate access, evidence, fix and independent retest in [acceptance.csv](templates/acceptance.csv). Automated findings are limited to selected rules, pages and states.

A blocked essential task or mandatory failure stops acceptance. Give an accessible alternative immediately and notify the designated client officer through the approved channel. Assign a technical or content owner, correct the source template and all affected derivatives, retest in the original environment and a second assistive-technology path, then obtain reviewer closure. Reopen on recurrence. Check each publication, every release, after vendor changes and following a complaint. Propose monthly sample checks and quarterly manual journeys subject to contract. Report open barriers, age, affected tasks, accessible alternatives and verified closures. A clean scan is never certification.

## Phase IV date evidence · 2026-12-24

SRC-IV-ADA and SRC-IV-DOJ are official guidance links externally checked by ChatGPT according to the founder on December 24, 2026. The April 2026 interim final rule reportedly extended the dates to **April 26, 2027** for covered entities with at least 50,000 people and **April 26, 2028** for smaller covered entities and special districts. The applicable rule standard is WCAG 2.1 AA. FYTER targets WCAG 2.2 AA internally. Codex retrieval was blocked. Confirm entity class, current rule, exceptions and any earlier or additional contractual requirements individually. Use [the qualified pilot worksheet](../../pilot/VERIFICATION.md) to collect manual evidence. No date constitutes permission to defer existing access duties.

## Phase V · December 25, 2026

Use the [two-product manual review](../phase5/ACCESSIBILITY.md) and CSV for current coverage. Confirm applicability and amendments separately. The 70 Chromium axe executions cover overlapping states. No human acceptance or certification has been recorded.
