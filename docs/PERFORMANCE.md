# Performance evidence
Same machine, local Express production server, Chromium 156 headless, Lighthouse 13.9.1. One simulated mobile and one desktop homepage run per version. No CDN, real devices or field traffic. Results fluctuate. The post-change homepage run preceded a form-only status layout correction and runtime dependency pruning. See evidence/{before,after}-{mobile,desktop}.json.

| Homepage | Performance | Accessibility | SEO | LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|---:|
| Mobile baseline |94|100|66|2.111 s|0|228 ms|
| Mobile refinement |98|100|69|2.127 s|0|65 ms|
| Desktop baseline |99|100|66|0.470 s|0|68 ms|
| Desktop refinement |100|100|69|0.454 s|0|34 ms|

Mobile LCP increased slightly while blocking time fell. The 95 SEO target was missed. Both runs deliberately disallow crawling and the crawlability audit failed. Recheck on the authorized production origin after launch. No field INP was measured. TBT is not INP.

The original 659 kB entry became about 323 kB of application code plus about 218 kB of React and a small runtime, with a separate 125 kB inquiry bundle and lazy demos. A 1.04 MiB logo is now a 14 KiB WebP derivative and the two optional background JPEGs have smaller WebP versions. The PDF is about 100 KiB. Hashed JS and CSS use immutable caching. Enable compression at ingress. Remaining opportunities include unused CSS and the render-blocking stylesheet.

Run npm run bench -- after with Chromium and the server on port 3001. npm run check:metrics captures a fresh browser context per route and width, sampling 1.2 seconds after theme initialization. These unthrottled local observations are separate from Lighthouse. Early layout shift sums reached 0.118 on proposal and 0.120 on contact at 390px when intake status appeared. A stable contact panel reduced all 16 observed sums to zero. See evidence/pre-banner-fix.json and evidence/route-lab.json. The latter covers home, commercial, government, enterprise, work, proposal, contact and audit at 390 and 1440. Local LCP ranged from 212 to 556 ms. Short samples do not measure lifetime CLS.
