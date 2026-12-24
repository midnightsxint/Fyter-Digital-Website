# Internal cost and pricing controls · FIN-01

Confidential planning only. No executed public contracts were retrieved. No figures below are market rates. Never copy this file to an agent export, public bundle or offer. Use [comparison worksheet](templates/comparables.csv) only with evidence class, source, date, included units and term. Separate quoted, awarded, amended, paid and renewal amounts. Normalize setup, recurring charges, taxes, usage caps, term and third-party fees before comparing. Decline to compute a per-page rate on mixed scope.

**Founder input for Del Norte** — $11,500 implementation plus $4,500 annual management for each of three years equals **$25,000**. This is an unapproved proposed fixed price. There is no verified award or five-year term. At the illustrative 35% target margin, a $25,000 offer supports at most $16,250 in loaded cost including contingency. With 15% contingency that is $14,130.43 in underlying cost over three years. Check implementation and annual budgets separately. Do not apply the samples to either prospect.

## Reproduce an estimate

Run `node scripts/procurement.mjs` from the root with Node 24 and frozen dependencies. Inputs are in [planning.json](templates/planning.json), output in [scenarios.json](scenarios.json). Use a private copy for real pursuits. USD, fixed nominal annual charge per term, no taxes or discounting. All sample rates, labor hours, growth and risk assumptions require finance validation.

- Hours = (pages × page hours + files × indexing hours) × migration complexity + PDF pages × remediation hours + department and account setup + connector engineering + design + project management + training + QA. Sample documents first. Indexing a PDF and repairing each page are different tasks.
- Direct setup = hours × loaded labor cost + contractor hours × rate + upfront licenses. Direct annual = 12 × (hosting + security + labor for monthly support and maintenance) + annual licenses. Add travel, specialist audits, content production, premium support and recurring vendor charges before approval. Price optional work separately.
- Price each cost block at cost × (1 + contingency) ÷ (1 − target gross margin), rounded up to dollars. Protect a fixed annual fee using the final year’s compounded cost, with growth applied to recurring options too. Customer base total = setup + years × annual fixed fee. Options never silently enter the base. Confirm escalators, termination, volume ceilings and excluded pass-through charges separately.

| Fictional scope | Setup | Annual fixed for 3 years | 3-year base / with options | Annual fixed for 5 years | 5-year base / with options |
|---|---:|---:|---:|---:|---:|
| 30 pages, 20 files, 10 PDF pages | $7,621 | $4,478 | $21,055 / $22,516 | $4,844 | $31,841 / $33,761 |
| 200 pages, 150 files, 100 PDF pages, three integrations | $35,962 | $12,515 | $73,507 / $74,968 | $13,537 | $103,647 / $105,567 |

Sensitivity review — rerun with double the PDF pages, a delayed approval cycle, supplier increases and peak support demand. Reject an uncapped fixed bid until quantity, acceptance, staff availability, payment timing and remedy for overruns are documented. Track signed contract value separately from probability-weighted opportunities, collections, deferred revenue and optional renewals. The $100,000 goal counts only signed commitments by March 31, 2027.

Phase IV applies separate private sensitivities in [CAPACITY.md](CAPACITY.md). Run `node scripts/qualification.mjs` for the updated supplied-date gates. Phase III planning templates remain blank historical examples.
