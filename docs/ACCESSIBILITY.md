# Accessibility

[Phase III procedures](intelligence/ACCESSIBILITY_OPERATIONS.md) include legal verification gates and manual review. [Site scans](evidence/phase3-site.json) and [municipal workflow scans](evidence/phase3-municipal.json) cover 21 automated states.

## Phase II verification

[Results](evidence/phase2-site.json) cover 320, 390, 844, 1024, 1280, 1440 and 1680 CSS pixels. Focus entered, stayed within and returned from preferences, Capability Statement and checklist dialogs. Nine pages × Obsidian and Civic Paper yielded zero violations under the selected axe rules. [Hosted Playwright](evidence/phase2-gzip-ci.txt) exercised reduced-motion mobile viewports in Chromium, Firefox and WebKit, Escape on navigation and procurement, location selection, industry content and validation summaries on all three forms. Chromium separately exercised dashboard keyboard interaction, phone links, preferences, downloads and print. The [gallery](PHASE_II.md#screenshots) supports visual review.

Before signoff, log the real device, OS, browser, assistive technology, page, steps, expected behavior, observed behavior and retest result. Include VoiceOver on iPhone/Safari, TalkBack on Android/Chrome and NVDA on Windows. Confirm focus indicators stay visible under sticky controls, keyboard order, labels, live validation and confirmation, 200% and 400% zoom, forced colors, reduced motion, target size and spacing and PDF tag order. Inspect 24 CSS pixel minimum targets or applicable WCAG exceptions and prefer 44-pixel actions. Record legal applicability separately from engineering conformance. Automated coverage cannot certify either.

## Standards and prior checks

Internal engineering target is WCAG 2.2 AA. The US Department of Justice Title II web rule generally specifies WCAG 2.1 AA for covered state and local content. Consult current [DOJ guidance](https://www.ada.gov/resources/2024-03-08-web-rule/) for applicability, deadlines and exceptions before procurement or publication. No legal review or certification was performed.

The baseline home preview had insufficient contrast. Lower opacity was removed. Additional Civic Paper conflicts affected the process tiles, simulation label and enterprise text alternative. Keyboard tests now exercise focus entry, backward cycling, Escape and trigger restoration for the three requested dialogs, plus mobile menu dismissal. An explicit replay action replaces the automatic intro. Interface preferences gate theme and checklist persistence. Browser checks include 320px and a short landscape viewport. Tests use keyboard automation and review of images and markup. This is not an independent manual accessibility audit.

Before launch, check Tab and Shift+Tab for every menu, form, player, disclosure and overlay. Verify screen-reader announcements with NVDA and VoiceOver, keyboard-only operation, 200% and 400% real zoom, text spacing, forced colors, touch targets, focus obscuration and real phones. Review tagged PDF reading order and links manually. HTML is the reflow alternative. Confirm captions and content rights before relying on third-party video. Record defects and retest fixes. Accessibility feedback goes to the public contacts on /accessibility.
