# Private GitHub Transfer & Deployment Guide

This project is designed as a single source of truth with zero runtime dependency on the AI Studio preview environment.

## 1. Transfer to Private Company GitHub Repository

1. Export or download this project directory (confirm `.env` and any local secrets are ignored by `.gitignore`).
2. Create a **private** repository under the FYTER Digital GitHub organization.
3. Initialize git and push:
   ```bash
   git init -b main
   git add .
   git commit -m "Initial FYTER Digital website build"
   git remote add origin git@github.com:<org>/<private-repo>.git
   git push -u origin main
   ```
4. Enable branch protection on `main` requiring pull-request review and passing CI checks (`npm run lint`, `npm test`, `npm run build`).

## 2. Environment Separation (Vercel or Node Host)

### Preview Environment (default)
- Access-restrict previews using platform authentication (e.g., Vercel Deployment Protection / Password).
- Keep `FYTER_ALLOW_INDEXING=false` and leave `FYTER_PUBLIC_ORIGIN` blank.
- Keep `FYTER_INTAKE_ENABLED=false` unless testing against a dedicated non-production sandbox relay.

### Production Environment (explicit approval required)
Configure the following **only** after owner signoff, verified intake relay testing and legal/privacy retention confirmation:
- `NODE_ENV=production`
- `FYTER_ALLOW_INDEXING=true`
- `FYTER_PUBLIC_ORIGIN=https://<approved-domain>`
- `FYTER_ALLOWED_ORIGINS=https://<approved-domain>`
- `FYTER_INTAKE_ENABLED=true`
- `FYTER_INTAKE_ENDPOINT_URL=https://<approved-relay-endpoint>`
- `FYTER_INTAKE_AUTH_TOKEN=<secret-stored-in-host-env>`
- Division routing keys (`FYTER_ROUTE_COMMERCIAL`, `FYTER_ROUTE_GOVERNMENT`, `FYTER_ROUTE_ENTERPRISE`, `FYTER_ROUTE_GENERAL`, `FYTER_ROUTE_AUDIT`)

## 3. Custom Domain, TLS & Search Console

1. Attach the approved production domain in the host dashboard and verify DNS records without disturbing existing email (`MX`, `SPF`, `DKIM`, `DMARC`) records.
2. Confirm HTTPS/TLS certificate issuance and HTTP → HTTPS redirect.
3. Confirm `curl -I https://<approved-domain>/` returns `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy` and does **not** send `X-Robots-Tag: noindex`.
4. Confirm `/demo/service` and `/demo/municipal` **do** still send `X-Robots-Tag: noindex, nofollow, noarchive`.
5. Confirm `/sitemap.xml` lists only approved public routes and excludes `/demo/*`, `/api/*`, query variants and `404`.
6. Submit the verified property in Google Search Console using DNS TXT verification.

## 4. Rollback Plan

- Keep previous production deployments immutable in the host platform.
- On a failed release or form-delivery regression, promote the prior verified deployment immediately and re-test one real inquiry receipt through the intake relay.
- Record every production rollback and post-check result in the internal change log.
