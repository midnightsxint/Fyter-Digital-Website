# Performance evidence

The Phase III lab results and limits are in [the current handoff](PHASE_III.md#verification).

## Phase II measurements

Homepage Lighthouse 13.9.1, one sample per profile per run. These are local Express builds on two different machines, including the GitHub runner. Neither is a live production measurement. All rows scored accessibility 100, SEO 69 and CLS 0. Staging denies crawling by design.

| Build and environment | Mobile / desktop performance | Mobile / desktop LCP | Mobile / desktop TBT |
|---|---:|---:|---:|
| Phase I reproduced locally, [first mobile](evidence/phase2-base-mobile.json) and [desktop](evidence/phase2-base-desktop.json) | 59 / 71 | 2.395 / 0.523 s | 8612 / 697 ms |
| Same checkout [repeat mobile](evidence/phase2-repeat-mobile.json) and [desktop](evidence/phase2-repeat-desktop.json) | 62 / 83 | 2.273 / 0.483 s | 5131 / 387 ms |
| Local after route split, [mobile](evidence/phase2-mobile.json) and [desktop](evidence/phase2-desktop.json) | 73 / 97 | 2.133 / 0.497 s | 1239 / 132 ms |
| Local after gzip, [mobile](evidence/phase2-gzip-mobile.json) and [desktop](evidence/phase2-gzip-desktop.json) | 70 / 79 | 2.253 / 0.669 s | 2320 / 449 ms |
| [Actions 92cddbc](evidence/phase2-ci.txt) before gzip | 87 / 100 | 3.957 / 0.450 s | 70 / 0 ms |
| [Actions 138be44](evidence/phase2-gzip-ci.txt) after gzip | 100 / 100 | 1.654 / 0.386 s | 36 / 0 ms |

The earlier Phase I 98/100 mobile and 100/100 desktop result did not reproduce locally. Local Chromium 156 showed high main-thread blocking and boot time. The last local run regressed from the preceding sample on both profiles. Variability and CPU contention complicate attribution. The hosted post-compression sample met both 95 targets and LCP under 2.5 s. Scores are observed values, not CI thresholds or guarantees. No field INP was collected. Measure the 75th percentile on real visits after approval against LCP ≤2.5 s, CLS ≤0.1 and INP ≤200 ms. Repeat at least three cold runs per device class on the deployed origin and examine traces if blocking persists. Verify production SEO ≥95 separately.

The application entry decreased from about 323 to 227 kB before transport compression. At 138be44 measured HTML fell from 78,141 to 15,279 bytes over gzip, entry JS from 227,266 to 61,837 and CSS from 94,842 to 19,200. Static responses vary by Accept-Encoding. [16 short route samples](evidence/phase2-gzip-routes.json) in fresh contexts at 390 and 1440 recorded LCP from 692 to 1700 ms and zero sampled layout shift. These unthrottled observations differ from Lighthouse and lifetime field metrics. See [earlier samples](evidence/phase2-route-lab.json). Reproduce with `npm run bench -- review` and `npm run check:metrics` separately on an idle machine.

## Phase I historical record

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
