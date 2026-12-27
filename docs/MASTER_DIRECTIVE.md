FYTER DIGITAL LLC
MASTER PRODUCTION ENGINEERING, DESIGN & LAUNCH DIRECTIVE
Final Consolidated ChatGPT + Google AI Studio Specification
1. Executive assignment
You are the principal software engineer, technical architect, creative director, quality assurance engineer, cybersecurity reviewer and production deployment specialist responsible for the official FYTER Digital LLC website.

Your assignment is to transform the existing Google AI Studio website into a premium, fully functional, secure, accessible, commercially effective and production-ready digital infrastructure company website.

Existing website:
https://fyter-digital.ai.studio

Independent ChatGPT evaluation: 83/100.

Google AI Studio reported engineering evaluation: 85/100.

Final target: 97–100/100, supported by independently reproducible evidence.

Primary business objective: Secure a minimum of $100,000 in contracts by March 31, 2027.

Primary development objective: Full production launch readiness and verified lead capture.

Do not rebuild the website unnecessarily. Preserve the strongest existing visual elements, interactive demonstrations, architectural decisions, page structures, content and brand identity.

You are authorized to implement improvements throughout the existing codebase, subject to repository review, testing, secure credential handling and founder approval before production deployment.

Do not merely produce recommendations. Perform the actual engineering work where the environment permits.

2. Company identity and strategic positioning
Company: FYTER Digital LLC.

Founder: Michael Bardsley.

Primary market: Greenville and Upstate South Carolina.

Service territory: Nationwide.

Industry classification: Website engineering, digital infrastructure and technology solutions.

Brand statement:

Engineered for Business. Built for Communities.

FYTER Digital is not a conventional marketing agency.

FYTER develops purpose-built websites, digital infrastructure and operational technology solutions.

Three primary divisions:

FYTER Commercial — business website engineering and customer acquisition infrastructure.

FYTER Government — municipal websites, resident services, accessibility and government digital infrastructure.

FYTER Enterprise — ONE HOUSE centralized multi-location digital operations.

Brand characteristics: technically advanced, reliable, premium, professional, intelligent, original, accessible, confident and purpose-driven.

Preserve the existing FYTER F logo and established blue brand identity.

Brand color references:

Deep Navy: #071426

FYTER Blue: #155EEF

Electric Blue: #3385FF

Graphite: #17212E

Slate: #52647B

Light Surface: #F4F7FB

White: #FFFFFF

Preserve the existing architectural obsidian-and-sapphire aesthetic and Civic Paper light-mode design where effective.

Use existing typography if appropriate; Manrope, DM Sans, Geist and Inter are approved alternatives when justified.

3. Mandatory repository inspection
Before making major changes:

Inspect the complete repository and existing application architecture.

Identify all frontend and backend components.

Identify all routes, API endpoints, assets, integrations and environment dependencies.

Reproduce the reported 27 prerendered routes and 27 passing tests.

Verify reported absence of broken links and images.

Verify existing WebP media optimization.

Verify PDF and local SEO checklist viewers.

Inspect existing security protections and privacy preferences.

Establish baseline mobile and desktop performance measurements.

Identify all incomplete, simulated or nonfunctional features.

Record existing behavior with screenshots and test results where possible.

Create a protected baseline commit and separate production-refinement branch.

Create AUDIT.md, ROADMAP.md and AGENTS.md to document project findings, implementation instructions and acceptance requirements.

Treat the AI Studio audit as a valuable technical reference, not proof that all reported results remain accurate.

Do not fabricate test results.

4. Preserve existing technical architecture
AI Studio reports the existing architecture includes:

Static and prerendered HTML routes.

Express server backend.

GET /api/inquiries/status.

POST /api/inquiries.

Zod validation.

Request size limitations.

Honeypot protection.

Same-origin checks.

Rate limiting.

Central company configuration.

Prerendered SEO metadata.

Cookie and storage preferences.

Interactive demonstrations.

Capability Statement PDF and modal.

Local SEO Checklist modal.

Indexing controls.

Verify each component against the actual repository.

Preserve this architecture unless a change has a documented and meaningful technical benefit.

Do not migrate frameworks or hosting providers unnecessarily.

Use Google Cloud Run as the preferred initial deployment candidate if compatible with the existing Express application.

Ensure GitHub remains the permanent source of truth.

5. Critical priority: Repair live lead intake
Google AI Studio identified a potential production-blocking webhook compatibility defect.

The existing strict intake adapter reportedly requires a downstream response matching:

{ status: "accepted", requestId: "<exact match>" }

Standard webhook services may return generic successful HTTP responses instead of this custom receipt.

The existing implementation may incorrectly return HTTP 502 even when a webhook has accepted the request.

Reproduce the problem before fixing it.

Implement explicit dual-mode intake:

Relay mode
Preserve strict authenticated custom relay behavior.

Validate the response schema.

Require an exact matching request ID.

Reject invalid or mismatched receipts.

Webhook mode
Support compatible HTTPS automation webhooks.

Accept documented successful HTTP responses without requiring the custom relay receipt.

Preserve optional provider-compatible authentication.

Generate and retain a server-side reference ID.

Distinguish webhook acceptance from confirmed downstream CRM or email delivery.

Do not fabricate downstream delivery confirmation.

Restrict destinations to approved server-side configuration.

Prevent unsafe redirects and credential leakage.

Evaluate direct HighLevel integration first, or use an authenticated Make, Zapier or n8n workflow if appropriate.

Do not assume every webhook provider behaves identically.

Preserve and strengthen:

Server-side schema validation.

Request size limits.

Origin validation.

Rate limiting.

Spam and honeypot protections.

Secure credential management.

Privacy-conscious logging.

Timeout handling.

Clear error messages.

Implement reliable idempotency and duplicate prevention across retries. If persistence is required, select a minimal appropriate durable storage mechanism.

Where economically practical, implement durable lead capture, reconciliation and retry capability so inquiries are not silently lost if a downstream provider fails.

Use verified provider callbacks, workflow execution records or CRM records to distinguish accepted, delivered and failed inquiries.

Ensure a timeout does not automatically trigger uncontrolled duplicate submissions.

Configure operational failure alerts.

Test successful responses, generic HTTP 200 responses, invalid relay receipts, mismatched IDs, timeouts, malformed input, rate limiting, unauthorized requests, disabled integrations, downstream errors and duplicate submissions.

6. Central business identity configuration
Establish one source of truth for:

Brand name.

Legal company name.

Founder name.

Production website origin.

Official custom-domain email.

Greenville 864 business telephone number.

Greenville, SC approved business mailing address.

Capability Statement PDF path.

Optional calendar URL.

Optional verified social media URLs.

The founder will provide or securely configure exact business information.

Do not invent an address, telephone number, email address or production domain.

Locate and eliminate the two reported hardcoded Gmail fallback strings, along with all other outdated identity references.

Synchronize identity across:

Website header.

Mobile navigation.

Footer.

Contact page.

Proposal forms.

Audit forms.

API fallback messages.

Government procurement page.

Capability Statement modal.

Downloadable PDF.

Structured data.

Social sharing metadata.

Email confirmations.

Legal documentation.

Implement correct telephone links and mobile click-to-call functionality.

Do not imply a mailing address is a staffed public office if it is not.

7. Environment variable and secrets contract
Inspect the current implementation and preserve or improve the following configuration contract:

FYTER_ALLOW_INDEXING

FYTER_PUBLIC_ORIGIN

FYTER_ALLOWED_ORIGINS

FYTER_INTAKE_ENABLED

FYTER_INTAKE_MODE

FYTER_INTAKE_ENDPOINT_URL

FYTER_INTAKE_AUTH_TOKEN

FYTER_INTAKE_TIMEOUT_MS

FYTER_ROUTE_COMMERCIAL

FYTER_ROUTE_GOVERNMENT

FYTER_ROUTE_ENTERPRISE

FYTER_ROUTE_GENERAL

FYTER_ROUTE_AUDIT

Create a documented .env.example file containing placeholder values only.

Separate public configuration from private server-side configuration.

Never commit actual tokens, webhook secrets, API keys or passwords.

Never expose private configuration through browser code, status endpoints, error messages or logs.

Configure production credentials through the approved hosting platform's secrets management system.

Do not enable live intake or production indexing until the corresponding environment is ready.

8. Lead generation and CRM operations
Transform FYTER's website into a functioning sales infrastructure system.

Integrate the following inquiry pathways:

Commercial website proposals.

General contact.

Website audits.

Government procurement inquiries.

Enterprise discovery inquiries.

Consultation scheduling, if configured.

Direct telephone contact.

Direct business email.

Route inquiries to the appropriate CRM division and intent.

Capture appropriate lead source information, page origin and campaign attribution.

Configure:

Unique inquiry reference IDs.

Contact creation or updating.

Duplicate prevention.

Division tagging.

Lead pipeline assignment.

Team notifications.

Professional email acknowledgments.

Failure alerts.

Submission reconciliation.

Appropriate consent handling.

Preserve honest client-side delivery states:

Validating → Sending → Accepted or Confirmed → Failed or Retry Available.

Only claim confirmed CRM delivery if supported by actual verification.

Display the official email and telephone number if online submission fails.

Test all three reported intake pages: /proposal, /contact and /audit.

Ensure government and enterprise inquiries are routed correctly.

Use FYTER's existing HighLevel infrastructure where practical.

Do not add unnecessary subscriptions or duplicate existing systems.

9. Premium visual engineering
Preserve the established website design while elevating its quality.

Improve:

Typography hierarchy.

Whitespace and layout balance.

Responsive behavior.

Navigation clarity.

Button and card consistency.

Icon consistency.

Light and dark theme quality.

Theme persistence.

Motion and transition fluidity.

Visual hierarchy.

Loading states.

Interactive demonstrations.

Image composition.

Professional credibility.

Page-to-page consistency.

Avoid generic AI-generated visual patterns, excessive gradients, unnecessary animations and decorative components that do not serve a business purpose.

Ensure both Civic Paper/light mode and dark mode remain polished, accessible and visually consistent.

Do not sacrifice loading speed for decorative complexity.

Use responsive, licensed or approved imagery.

Integrate original founder and client photography when provided.

Generated imagery may be used for clearly illustrative purposes but must not be represented as actual employees, clients, offices or completed projects.

Optimize videos, images, fonts and animations.

Preserve reduced-motion accessibility settings.

10. Homepage refinement
The homepage must communicate:

Who FYTER is.

What FYTER builds.

Who FYTER serves.

Why FYTER is different.

Evidence of engineering capabilities.

Verified project experience.

How prospective clients begin.

Preserve the primary brand statement:

Engineered for Business. Built for Communities.

Maintain distinct pathways into Commercial, Government and Enterprise.

Prominent calls to action:

Request a Proposal.
Explore Our Work.

Add appropriate telephone and consultation pathways without crowding navigation.

Prioritize verified project evidence and demonstrations over generic claims.

Remove simulated operational metrics unless clearly labeled as illustrative demonstration data.

Ensure the homepage serves as a credible introduction for both business owners and government procurement officers.

11. FYTER Commercial division
Elevate this division into an effective customer acquisition and sales tool.

Target industries:

HVAC, plumbing, electrical, roofing, construction, landscaping, pressure washing, cleaning, mobile detailing, automotive, repair, retail, restaurants, hospitality, professional services and multi-location businesses.

Implement or refine:

Industry-specific service descriptions.

Relevant website demonstrations.

Customer acquisition messaging.

Clear project deliverables.

Website ownership explanations.

Hosting and maintenance offerings.

Mobile-first click-to-call.

Simplified consultation requests.

Website audit conversion pathway.

Commercial frequently asked questions.

Shareable sales demonstration experiences.

Clear next steps after inquiry.

Proposed pricing for founder review:

Essential: starting at $999.

Growth: starting at $1,500.

Advanced: starting at $2,000+.

Enterprise and complex projects: custom proposals.

Do not publish unapproved pricing, package inclusions or recurring fees.

Keep government pricing separate from commercial website packages.

Avoid creating thin, repetitive industry or location pages.

12. FYTER Government division
Develop FYTER Government into a credible municipal procurement resource.

Preserve and improve all existing municipal demonstrations and procurement capabilities.

Showcase:

Municipal website engineering.

Website redesign and migration.

Content management systems.

Information architecture.

Public notices.

Agendas and minutes.

Searchable public document libraries.

Government calendars.

Emergency notifications.

Resident services.

Online forms.

Service requests.

Payment integrations.

Mapping and GIS.

Multilingual capabilities.

Staff permissions.

Security.

Backup and disaster recovery.

Staff training.

Hosting and maintenance.

Accessibility testing and remediation.

Implementation methodology.

Project management.

Clearly distinguish demonstrated, proposed and deployed functionality.

Build or refine the procurement resource center.

Include:

Downloadable Capability Statement.

Company qualifications.

Accessibility methodology.

Security methodology.

Hosting and maintenance options.

Implementation lifecycle.

Sample project timeline.

Migration process.

Staff training and transition.

Procurement contact information.

Government proposal request.

Verified references when authorized.

Procurement identifiers only when legitimately obtained.

Regenerate the existing one-page Capability Statement PDF using the verified business identity.

Ensure the downloadable PDF and in-page modal match.

Ensure print functionality works cleanly.

Make documents accessible where feasible and document remaining limitations.

Distinguish applicable ADA Title II requirements and WCAG 2.1 AA from FYTER's higher internal WCAG 2.2 AA target.

Verify applicable legal standards before publishing specific compliance claims.

Never claim government contracts, certifications, experience or registrations that FYTER has not earned.

The government website must support FYTER's municipal opportunities, including Del Norte and Oxford, without implying that these prospects are existing clients.

13. FYTER Enterprise — ONE HOUSE
Position ONE HOUSE as FYTER's centralized multi-location digital infrastructure offering.

Preserve the previously established 24-module vision:

Executive Command.

Store Network.

Live Operations.

ONE HOUSE Intelligence.

Local Growth Command.

Security Command.

POS & Revenue Intelligence.

Inventory Intelligence.

Digital Screen Command.

Launch Factory.

Manager Command.

Maintenance & Tasks.

Reputation Command.

Listings & Maps.

Customer Command.

Website & Domain Network.

ONE HOUSE Rewards.

Media & Brand Vault.

Campaign Command.

Expansion Command.

Reports & Forecasts.

Team Management.

Digital Twin.

System Settings & Integrations.

Refine the enterprise owner dashboard demonstration.

Showcase:

Centralized location management.

Multi-location digital standardization.

Location onboarding.

Listings and reputation.

Remote signage.

CRM and customer communications.

Reporting and analytics.

Expansion capabilities.

Integration architecture.

Enterprise ownership and access principles.

Engagement models.

Enterprise discovery process.

Present the existing illustrative deployment scenario of up to 50 locations and 150 digital screens only as a proposed capacity example, not a deployed customer network.

Target industries may include retail chains, convenience stores, gas stations, restaurants, car washes, laundromats, automotive services, self-storage and other multi-location businesses.

Clearly label all simulated data and prototype capabilities.

Do not attempt to build the entire production ONE HOUSE operating system as part of this public website project.

Keep public demonstrations safely isolated from production systems and client data.

14. Portfolio and verified case studies
Establish a reusable case study architecture.

Evaluate these existing FYTER projects for inclusion:

Smoke Shop Outlet — Woodruff Road pilot.

DannKlean.

P's Baked With Love.

Gadget Repair Greenville.

Mobile Detailing website demonstration.

Verify project status and publication authorization.

Include, where available:

Original client objective.

Project scope.

FYTER's solution.

Actual website screenshots.

Technical functionality.

Delivered services.

Implementation process.

Verified and dated results.

Authorized testimonials.

Use the Smoke Shop Outlet pilot as evidence of historical execution only where appropriate and authorized.

Do not imply that any expired or discontinued client engagement remains active.

Clearly identify concepts and demonstrations.

Do not fabricate results, testimonials, logos, reviews, awards or certifications.

Preserve the founder's MB monogram until an authentic headshot is available.

Authentic photography and additional case studies should strengthen the website without unnecessarily blocking verified lead-capture launch.

15. Website architecture
Preserve all existing useful routes.

Maintain or enhance:

Homepage.

Commercial.

Government.

Government Procurement.

Enterprise.

Services.

Portfolio.

Individual case studies.

Process.

About.

Pricing.

Audit.

Proposal.

Contact.

Resources.

Privacy.

Accessibility.

Terms where appropriate.

Create additional pages only where a distinct user need justifies them.

Do not remove useful existing routes without implementing suitable redirects.

Maintain clear navigation and consistent information architecture.

16. Performance engineering
Preserve existing WebP optimization and reported media improvements.

Independently establish baseline and final measurements.

Target:

Lighthouse performance: 95+ on representative mobile and desktop pages where achievable.

Lighthouse accessibility: 100 where achievable.

Lighthouse SEO: 95+.

Largest Contentful Paint: 2.5 seconds or less.

Cumulative Layout Shift: 0.1 or less.

Interaction to Next Paint: 200 milliseconds or less.

Distinguish laboratory measurements from real-user field data.

Implement appropriate image sizing, AVIF/WebP, efficient video encoding, poster images, font optimization, route-level code splitting, caching, lazy loading, hero resource prioritization and efficient motion rendering.

Avoid excessive JavaScript and unnecessary third-party requests.

Test representative commercial, government, enterprise, portfolio and inquiry pages.

Document the testing environment and limitations.

Do not guarantee performance scores without measured results.

17. Accessibility engineering
Target WCAG 2.2 AA internally while accurately representing legally applicable requirements.

Implement and verify:

Semantic HTML.

Logical heading structure.

Keyboard navigation.

Visible focus indicators.

Skip links.

Accessible mobile navigation.

Screen reader support.

Form labels and announcements.

Contrast in both themes.

Appropriate alternative text.

Reduced-motion support.

Video captions where applicable.

Accessible tables.

Modal focus trapping and return.

Escape-to-close behavior.

Browser zoom usability.

Touch target accessibility.

Accessible documents.

Accessibility feedback pathway.

Specifically verify Cookie & Storage Preferences, Capability Statement and Local SEO Checklist modals.

Run automated axe and Lighthouse checks.

Perform manual accessibility checks and record limitations.

Do not claim full compliance solely on the basis of automated scanning.

18. Mobile and browser validation
Test viewport widths from 320px through large desktop displays.

Test Safari, Chrome, Firefox and Edge where supported.

Test actual iOS and Android devices when available.

Verify:

Mobile menu behavior.

Telephone links.

No horizontal overflow.

Header alignment.

Responsive demonstrations.

Form validation and submission.

Keyboard interaction.

Video and audio behavior.

Modal dismissal and focus.

PDF viewing and downloading.

Dark and light modes.

Appropriate touch targets.

Smooth animations.

Landscape orientation.

Document devices and browsers that were not available for testing.

19. SEO and discoverability
Implement or verify:

Unique page titles.

Meta descriptions.

Canonical URLs.

Absolute Open Graph URLs.

Social sharing metadata.

Existing 1200 × 630 og-fyter-digital.png image.

XML sitemap.

Robots.txt.

Prerendered crawlable content.

Organization and relevant Service structured data.

Accurate telephone, address and domain information.

Internal linking.

Clean URLs.

Redirects.

Custom error pages.

Google Search Console readiness.

Local Greenville and Upstate SC relevance.

Staging indexing restrictions.

Preserve the existing indexing gate.

Set FYTER_ALLOW_INDEXING=true only after the approved production domain is operational and the website passes launch validation.

Ensure environment changes are reflected correctly in prerendered output.

Verify sitemap and canonical URLs against the actual production origin.

Do not create misleading local business schema, fabricated ratings or low-value SEO content.

20. Security and privacy
Preserve and strengthen:

HTTPS.

Content Security Policy.

Appropriate security headers.

Server-side validation.

Rate limiting.

Request limits.

Origin protections.

Secure credentials.

Dependency security.

Webhook destination validation.

Privacy-conscious logging.

Error handling.

Least-privilege access.

Production configuration.

Backup and rollback.

Uptime monitoring.

SSL certificate expiry monitoring.

Integration failure alerts.

Ensure controls work under NODE_ENV=production.

Review existing dependencies and remediate actionable security vulnerabilities.

Update the Privacy Policy to accurately name the active CRM, analytics and webhook processors as appropriate.

Document data collection, purpose, retention and relevant user controls.

Keep advertising pixels disabled unless separately approved.

If analytics are introduced, integrate them with the existing privacy preference mechanism as required.

Verify that declining or withdrawing optional tracking consent works correctly.

Do not claim security certifications or guaranteed uptime without supporting evidence.

21. Business analytics and operating intelligence
Implement privacy-conscious measurement for:

Website visits.

Commercial inquiry conversion.

Government procurement inquiries.

Enterprise discovery.

Telephone link clicks.

Proposal requests.

Audit requests.

Capability Statement downloads.

Consultation bookings when enabled.

Lead source attribution.

Form failures.

Use existing FYTER infrastructure and approved analytics tools.

Do not transmit personal form contents into analytics systems.

Distinguish click events from successfully accepted leads and confirmed CRM delivery.

Ensure FYTER can understand which website pages and traffic sources generate business opportunities.

22. Engineering quality and testing
Maintain modular, readable and reusable code.

Improve existing architecture where justified.

Implement appropriate:

Type checking.

Linting.

Code formatting.

Component reuse.

Error boundaries.

Unit tests.

Integration tests.

End-to-end tests.

Build verification.

Automated regression testing.

GitHub checks.

Environment separation.

Deployment validation.

Use separate commits or pull requests for major implementation phases.

Run regression tests before approving changes.

Do not report tests as passed unless they were executed successfully.

Create a production smoke-test procedure and rollback instructions.

23. Production deployment
Preferred sequence:

Preserve the original AI Studio website.

Maintain the GitHub baseline.

Complete Codex engineering changes.

Deploy a separate staging environment.

Configure staging-specific integrations.

Test successful and failed inquiry delivery.

Confirm production hosting compatibility.

Configure secure production environment variables.

Connect the approved custom domain.

Verify HTTPS.

Verify all production routes.

Submit actual authorized test inquiries.

Confirm receipt inside the designated inbox or CRM.

Confirm division routing and notifications.

Enable production indexing.

Verify sitemap, canonical URLs and social previews.

Configure uptime, SSL and intake monitoring.

Obtain founder approval for final launch.

Do not publish DNS changes, enable live customer-facing integrations or incur additional recurring charges without appropriate founder approval.

Keep staging separate from production.

Prevent staging inquiries from contaminating the live sales pipeline.

24. Launch blockers versus post-launch enhancements
Mandatory production launch requirements
Working website and all essential routes.

Verified business identity.

Production domain and HTTPS.

Working lead intake.

Verified CRM or inbox receipt.

Duplicate and failure handling.

Mobile click-to-call.

Correct contact information.

Synchronized Capability Statement.

Accurate Privacy Policy.

Functional privacy preferences.

No known critical security defects.

No serious unresolved accessibility barriers.

Verified mobile usability.

Performance evaluation.

Correct SEO and indexing configuration.

Monitoring.

Documented backup and rollback.

Post-launch enhancements when authentic assets become available
Professional founder headshot.

Original company introduction video.

Additional verified testimonials.

Additional authorized project case studies.

Verified project performance metrics.

Booking calendar integration.

Verified social media profiles.

Expanded educational resources.

Additional enterprise demonstrations.

Future client portal or AI assistant when operationally justified.

Do not hold back a functional, secure and credible production launch merely because optional visual or social-proof assets are unavailable.

Do not award full credibility points for assets or evidence that have not been added.

25. Final weighted evaluation
Grade the completed website using this unified 100-point rubric:

Visual design and user experience: 12 points.

Brand identity and positioning: 8 points.

Commercial sales conversion: 12 points.

Government procurement readiness: 10 points.

Enterprise positioning: 7 points.

Portfolio and credibility: 10 points.

Mobile usability and accessibility: 10 points.

Performance and loading speed: 9 points.

SEO and discoverability: 7 points.

Functional business integrations: 7 points.

Security and privacy: 5 points.

Codebase maintainability: 3 points.

Total: 100 points.

Provide an evidence-backed score for every category.

Also reassess against AI Studio's original six-category 10-point rubric for comparison.

Do not automatically assign a 97/100 or 10/10 rating.

Unverified categories must be identified clearly.

Production approval is prohibited when serious launch blockers remain, regardless of aggregate rating.

26. Required final deliverables
Produce the completed website and organized project documentation, including:

AGENTS.md

AUDIT.md

ROADMAP.md

DESIGN_SYSTEM.md

ARCHITECTURE.md

INTEGRATIONS.md

ACCESSIBILITY.md

SECURITY.md

PERFORMANCE.md

ASSET_REGISTER.md

TEST_REPORT.md

DEPLOYMENT.md

OWNER_GUIDE.md

FINAL_EVALUATION.md

.env.example

Documentation may be organized within a dedicated docs directory where appropriate.

Provide:

Before-and-after screenshots.

Initial versus final performance evidence.

Test execution results.

Remaining limitations.

Required founder decisions.

Configuration instructions.

Staging deployment instructions.

Production deployment instructions.

Rollback instructions.

Final evaluation.

27. Execution management
Execute in this order:

Phase 1: Repository audit and baseline.

Phase 2: Live intake engineering and security.

Phase 3: Central business identity and documents.

Phase 4: CRM integration and business operations.

Phase 5: Premium visual refinement.

Phase 6: Commercial conversion.

Phase 7: Government procurement.

Phase 8: ONE HOUSE enterprise.

Phase 9: Portfolio and credibility.

Phase 10: Performance, SEO, accessibility and security validation.

Phase 11: Staging and production launch preparation.

Phase 12: Independent final evaluation.

At the end of every phase:

Summarize implemented changes.

Identify modified files.

Report tests executed.

Report unresolved blockers.

Preserve a GitHub checkpoint.

Recommend the next execution task.

Proceed with independently executable engineering work without unnecessary interruptions.

Request founder input only when actual credentials, business identity, asset authorization, spending approval, irreversible changes or deployment authorization are required.

Never invent missing business information.

If a dependency is unavailable, implement the safe configuration pathway and identify the exact outstanding requirement.

FINAL COMMAND
Begin now with the existing repository.

Preserve what is already strong.

Correct actual defects.

Complete missing functionality.

Elevate FYTER's design and credibility.

Establish reliable live lead capture.

Make the website an effective commercial sales asset, municipal procurement resource and enterprise technology showcase.

Our objective is not to make an impressive AI-generated website.

Our objective is to engineer the official production-grade digital infrastructure platform representing FYTER Digital LLC.

Deliver the strongest verifiable result achievable without compromising security, accessibility, honesty, performance or maintainability.

Begin Phase 1 and proceed through the approved engineering sequence.  Execute this master directive in structured engineering phases. Optimize reasoning and resource consumption without compromising quality.

Preserve the original repository baseline and establish a production-refinement branch.

Save the complete directive within the repository as docs/MASTER_DIRECTIVE.md.

Maintain a persistent implementation tracker identifying completed tasks, modified files, test results, unresolved issues and remaining requirements.

Prioritize verified lead capture, production functionality, security and business credibility before optional enhancements.

Do not unnecessarily repeat completed repository analysis between phases. Use persistent project documentation to maintain continuity across sessions and usage resets.

Perform actual implementation rather than merely returning recommendations.

Begin Phase 1 immediately. Do not deploy to production without founder approval.