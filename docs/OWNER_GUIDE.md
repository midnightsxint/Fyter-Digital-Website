# Founder decisions before launch

Start with the [Phase III decision register](PHASE_III.md#founder-decisions). Provider selection is open. The proprietary CRM remains unconnected.

Review [the private build](DEPLOYMENT.md) first. Approve each external step separately. The current site uses FYTER Digital LLC, Michael Bardsley, Greenville, South Carolina, https://fyterdigital.com, hello@fyterdigital.com and (864) 254-8706. No street or mailing address is asserted. Website, PDF and metadata checks cover consistency. Service ownership and reachability are still unverified.

## Decision order

1. Confirm the identity and service contacts below. Assign an operator and backup responsible for unresolved inquiries, outages, storage, privacy requests and recovery. Decide maximum acceptable downtime and data loss.
2. Approve a budget and region. The recommended single-host plan is estimated at $13–45 monthly before relay, messaging and labor. See [deployment and migration](DEPLOYMENT.md). Approve private infrastructure and restore tests before any live forms.
3. Request a sandbox contract from the partner CRM owner. Confirm five queue owners and backups, authentication, read-back references, suppression, transactional sender, controlled recipients, deletion and failure paths. Follow [the receiver checklist](INTEGRATIONS.md). Store secrets only in private managers. Verify the correct contact and opportunity, staff delivery and permitted acknowledgment for each route. Rehearse a partial failure without recreating the opportunity.
4. Approve the processor list, service terms, data rights contact, retention, backup expiry, privacy text, message copy and escalation. The suggested 24-hour escalation, 30-day post-resolution evidence window and 60-day replay barrier are proposals. Confirm the exact periods with the operator and legal reviewer. Keep optional analytics disabled. Before activation name the actual host, backups, relay, CRM operator and transactional mail processor on /privacy, describe data categories and purposes, storage regions/transfers and deletion process, and verify each vendor agreement. No marketing enrollment.
5. Have staff complete the [accessibility and real-device checks](ACCESSIBILITY.md), confirm the Capability Statement and procurement copy and sign off the [alerts and restore drill](OPERATIONS.md). Del Norte and Oxford are prospects. Keep both out of client references. Verify every registration and capability independently before a bid.
6. Authorize production cutover, the first controlled live receipt, indexing and any later merge as separate decisions. Keep a written rollback owner and change log. The optional [asset checklist](ASSET_REGISTER.md) and proposed prices can wait.

## Verify identity, mail and phone

- Confirm the legal name, founder, city and permitted use of domain and logo against company and registrar records. Confirm access to registrar, DNS host and email administrator with MFA. Inspect expiry, auto-renew and recovery contacts. Record evidence privately. Update [company configuration](../src/config/company.ts) only after approval, then run `npm run documents`, `npm run build` and `npm run check:http` with the rebuilt server. Manually inspect the PDF, open-graph PNG and contact links.
- Before changes, export the **whole zone**, including record names, data, TTLs, routing and proxy state. Compare the authoritative nameservers to that export. Record the mail provider's exact DKIM selectors and verification CNAMEs. A DNS lookup alone cannot enumerate the zone. These read-only commands are for the authorized domain administrator.

```sh
dig +short NS fyterdigital.com
dig +short A fyterdigital.com
dig +short AAAA fyterdigital.com
dig +short CNAME www.fyterdigital.com
dig +short MX fyterdigital.com
dig +short TXT fyterdigital.com
dig +short TXT _dmarc.fyterdigital.com
dig +short CAA fyterdigital.com
dig +short TXT "$SELECTOR._domainkey.fyterdigital.com"
dig +short CNAME "$SELECTOR._domainkey.fyterdigital.com"
```

- Confirm hello@fyterdigital.com accepts mail from an independent account, then reply and inspect both inboxes, junk, bounces, SPF, DKIM and DMARC alignment in received headers. Confirm ownership, forwarding, business hours and backup coverage. Test any CRM sender separately. Keep a dated redacted result.
- Call (864) 254-8706 from another line. Verify the recipient, greeting, missed-call handling and voicemail, return the call and test `tel:+18642548706` on iOS and Android. The browser test checks only the link.
- At approved cutover change only the web records provided by the selected host. Preserve MX, SPF, DKIM, DMARC, verification TXT, autodiscovery, mail CNAMEs and nameservers. Never add a second SPF record. Verify A and AAAA reach the same service and repeat all mail checks after propagation. Restore the recorded prior web values if verification fails.
- Validate redirects with `curl -IL http://fyterdigital.com/` and `curl -IL https://www.fyterdigital.com/`. Require the intended https://fyterdigital.com/ destination, valid chains for every served hostname, renewal and no mixed content. Inspect `openssl s_client -connect fyterdigital.com:443 -servername fyterdigital.com -verify_hostname fyterdigital.com -verify_return_error </dev/null` and repeat for www. Run [the external checks](OPERATIONS.md), include an unknown path and verify a real 404. Review HSTS scope before enabling it.

## Search Console after authorization

Open Google Search Console → Add property → Domain → fyterdigital.com with the owner’s organization account. With separate DNS authorization append the exact supplied TXT verification value at the specified name, preserving all existing TXT records. Wait for authoritative resolution, verify and retain the record. Restrict access to authorized staff. Only after the approved matching production build and runtime are live, fetch robots.txt and sitemap.xml, verify the 25 intended canonicals, demo/API exclusions, HTTPS social image and structured data, and inspect the homepage plus commercial, government, procurement and enterprise pages using URL Inspection. Submit https://fyterdigital.com/sitemap.xml under Sitemaps. Review indexing exclusions, Core Web Vitals and security notices weekly. Rerun mobile and desktop Lighthouse, including SEO, on the public origin. Never submit a preview.

## Private commercial planning

Discussion only. Essential $999, Growth $1,500, Advanced $2,000+ and Enterprise custom proposal. Before publishing approve currency, starting-price language, billing period, dependencies, scope, exclusions, maintenance, renewal and third-party costs in writing. Then update [pricing configuration](../src/config/pricing.ts) and the disclosure tests in the same review. Preserve “starting at” where applicable. Keep the current blank amounts and deliverables until approval.

Weekly, separate campaign inquiries, verified opportunities, consultations, proposals, signed contract value and cash collected. Measure the $100,000 goal by March 31, 2027 from signed agreements. Keep personal fields and notes out of analytics. No revenue result is inferred from this build.
