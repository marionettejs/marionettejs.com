# @mnjs/formkit 0.1.0: benchmark notes

These results compare paired implementations of three public examples, not the private RoundingWell form. The tested Marionette FormKit tarball was byte-for-byte identical to the published 0.1.0 tarball.

| Example | Vue / Marionette cold-ready (ms) | Vue / Marionette post-workflow live JS heap (MB) | Vue / Marionette raw JS (kB) | Vue / Marionette gzip (kB) | Vue / Marionette Brotli (kB) | Vue / Marionette authored nonblank lines |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Synced list | 147.1 / 137.4 | 4.07 / 3.19 | 160.4 / 242.7 | 56.2 / 76.2 | 50.5 / 67.1 | 50 / 109 |
| Carbon | 196.4 / 179.4 | 6.26 / 4.50 | 165.6 / 243.2 | 57.9 / 77.0 | 52.0 / 67.6 | 190 / 396 |
| Kitchen Sink | 572.6 / 486.6 | 32.81 / 20.43 | 184.0 / 258.8 | 60.6 / 78.6 | 54.1 / 68.9 | 70 / 158 |

Authored line counts above are implementation-specific; the pairs additionally share 24, 83, and 21 nonblank lines, respectively. These are descriptive size measurements, not maintenance scores. kB and MB are decimal.

- **Environment:** Chromium 156.0.8078.79, Node 24.22.3, Playwright 1.65.1, Vue 3.5.45, FormKit 2.10.0, Marionette 5.2.0, @mnjs/html 1.0.0. Synced also used @mnjs/data 5.2.0. Both Kitchen Sink implementations used the same 19 local SVG assets.
- **Sampling:** For each example, 40 paired latency runs and 40 separate paired heap runs, with fresh browser processes, two balanced sessions and seeded run order. Eight exploratory runs were excluded. The same serial runner drove both versions. Separate behavior checks verified the paired workflows and submit payloads.
- **Cold-ready:** Local cold navigation to the workload's ready condition with a two-animation-frame paint proxy. No forced GC in timed runs. This does not measure downloads over a consumer network.
- **Heap:** Live JavaScript heap after the workflow, with GC and a baseline adjustment. This is not total browser memory and does not establish a leak or a difference in DOM memory.
- **Selected interaction results:** Synced list move 42.8 / 28.3 ms, with the paired interval spanning zero. Carbon rejected submit plus focus 45.4 / 29.8 ms; corrected submit was close. Routine warm edits were generally close. All pairs on this page are Vue first.
- **Release artifact:** SHA-256 `9e5053bb37b46abc22e9510ba7636d21d95ebe9012220777ddc4f2dd8ee513a6`. [Package on npm](https://www.npmjs.com/package/@mnjs/formkit/v/0.1.0).
