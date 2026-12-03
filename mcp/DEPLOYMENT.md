# Documentation MCP deployment

Source: `marionettejs/marionettejs.com`. Worker: `marionette-docs-mcp`.
Endpoint: `https://mcp.marionettejs.com/mcp`.
Pages project: `marionette-v5`, production branch `main`.

## Architecture and Free limits

`load.mjs` verifies archived Markdown, lookup assets, and recipe hashes against
the pinned package manifest. Website reading-copy edits and supplements do not
enter the MCP corpus. It prepares the lexical
index and recipe hashes once. `tools.mjs` registers the shared tools and catalog.
`server.mjs` serves stdio; `worker.mjs` uses the official SDK
`createMcpHandler` from `@modelcontextprotocol/server` through `http.mjs`, with a
fresh server per HTTP request. The local adapter retains Host/Origin allowlists,
CORS, body limits, sanitized failures and immediate legacy reverse-request
rejection. `npm run build` creates the website and its separately verified package-specific Worker snapshot. No runtime filesystem, outbound
fetch, AI, database, Durable Object, persistent session, or secret binding exists.

The SDK's stateless adapter also accepts the 2025 initialization protocol,
which the official SDK client uses by default. Keep it while supported clients
need it. It is not a persistent session transport. The 2026-07-28 protocol is
verified separately. No npm artifact is published by this repository.

The account must remain on Workers Free: 100,000 requests/day (account-wide),
10 ms CPU/request, 128 MB memory. Do not upgrade, add paid bindings, or rely on
occasional CPU-limit flexibility. Request bodies are capped at 16 KiB; search
queries at 200 characters, search results at 10, snippets at 600 characters,
and document/example chunks at 12,000 UTF-16 characters. Pagination preserves
complete content. There is no per-user quota or guaranteed availability. Native
MCP clients need no authentication; browser Origins are explicitly restricted.

## Prepare, review, then deploy

Use Node 24 and the lockfile. Follow the normal feature-branch PR and required
`verify` check. Never push directly to main or bypass protections. Merging to main
runs the
shared Pages and Worker deployment workflow; do not publish out of band.

```sh
npm ci
npm run check
node scripts/check-agent-site.mjs --local --report output/agent-retrieval.json
npm run test:browser
node scripts/benchmark-mcp.mjs
npx --no-install wrangler deploy --dry-run --outdir output/worker
```

The benchmark runs the actual Worker entrypoint in local workerd, including the
official SDK handler and bounded request-body wrapper. It covers legacy initialization,
modern discovery,
catalog, tool listing, document/example retrieval, and bounded search cases across
both supported wire protocols. Run `node scripts/benchmark-mcp.mjs <label>` before
and after a change. It saves per-operation DevTools `.cpuprofile` files and a JSON
report under `output/`. Profiles include warmup; loopback elapsed percentiles
exclude the first 20 of 120 requests per case. These times include local I/O and
are not CPU billing metrics. Inspector sampling identifies candidate hot frames;
small differences are not proof of improvement. Module startup is not profiled.

Record hardware/runtime and results. `node scripts/sample-mcp.mjs <endpoint>`
generates a bounded 240-request search-only window. Check deployed CPU percentiles
and errors in Cloudflare Workers Metrics for that exact window and version; keep
full verification traffic outside the sample window. Do not attribute a mixed
traffic tail percentile to search or claim local timings establish Free compliance.

Confirm the active account with `wrangler whoami`, Workers Free in the dashboard,
and the previous Pages deployment ID. Wrangler may warn that the authorization
omits unrelated services; do not grant those scopes simply to silence the warning.
Store deployment credentials outside the repository. The runtime requires none.

After the reviewed PR merges, `.github/workflows/deploy.yml` builds and tests
the merged source, publishes and verifies Pages, then deploys and verifies the
Worker. Both services use the same checkout. The production environment token
requires Pages Edit for the account and Individual Workers Editor access
scoped to `marionette-docs-mcp`. The existing custom domain does not need a new grant; changing it requires Workers Routes
Edit for the `marionettejs.com` zone. The Worker version message records the
source commit. The verifier checks the response revision header against that
commit in addition to content parity. A failed verification fails the workflow.

To recover a failed publication, fix the cause and rerun the workflow on main.
Uploads are not atomic: a Worker failure can leave Pages ahead until recovery.
For local verification of the deployed artifact, run:

```sh
node scripts/verify-mcp.mjs https://mcp.marionettejs.com/mcp
node scripts/check-agent-site.mjs --base https://marionettejs.com --report output/agent-live.json
```

Wrangler's custom domain configuration creates the MCP subdomain and certificate.
It does not alter the apex website. The Pages upload must contain the complete
`dist/` artifact. Check the live rendered MCP guide, agent guide, skill setup,
canonical hostname, immutable package Markdown, and actual workshop interaction.
Compare public corpus and tool provenance with the tested artifact. Record the
Worker version ID, Pages deployment ID, source commit, hashes, CPU metrics, and
any verification gaps. Do not claim that local checks establish edge CPU cost.

## Rollback

For an existing Worker version, record its ID before deploying. Roll back only
to a known tested version using `wrangler rollback <version-id>`. For the initial
launch there is no prior Worker version; disable its custom-domain route if the
endpoint must be withdrawn, and retain the source/evidence for diagnosis.

For Pages, use the dashboard rollback to the previously recorded production
deployment. Before this work, that deployment was
`30210f62-ced2-4189-ba6c-9488d92eee43`. Confirm it is still the immediate prior
production version at deployment time. There are no data migrations or sessions
to roll back. Never roll the library package or npm dist-tags as part of this task.

The local handler and Worker/stdio verification use the lockfile's official SDK
client and server 2.4.0. Reference documentation:
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/workers/configuration/routing/custom-domains/
- https://ts.sdk.modelcontextprotocol.io/v2/serving/web-standard.html
- https://ts.sdk.modelcontextprotocol.io/v2/serving/legacy-clients.html

The Miniflare-only `sharp` override pins 0.35.4 for GHSA-rgj7-g3m4-5g8c.
Remove the override once Wrangler/Miniflare pins a patched version upstream.
It is local development tooling and is not included in the deployed Worker.

## Optional PostHog MCP pilot

Telemetry is off unless the Worker has both `MCP_ANALYTICS_PROJECT_TOKEN`
(the EU project's **ingestion** token, not a personal API key) and
`MCP_ANALYTICS_MODE` set to `on` or `test`. Keep these out of source control;
no telemetry settings are committed to the deployment configuration. Shipping
this code does not activate collection; unset, `off` or any mode other than
`on` or `test` (including `false`) sends no outbound request.

Use `test` only in a controlled synthetic preview: it tags every event
`analytics_test: true`. Confirm a tagged capture can be read back with just
the allowlisted fields, and that normal dashboards exclude it. Verify the
approved public privacy wording and working endpoint before separately
enabling `on` for live traffic. Remove the mode (or set it to `off`) to
disable collection. The exporter uses one best-effort EU capture per
executed tool callback, with a short timeout, no retries and no dependency
on its success for a tool response. SDK-level request rejections, resource
reads, handshakes, and the local stdio process are not instrumented.

Use tool-call counts, success/errors and empty searches for product analysis;
successful `get_doc` calls carry a verified corpus ID. The duration is tool
time from Worker request arrival to the tool result, not client round-trip
latency. PostHog requires distinct and session IDs; both carry the same
fresh per-event UUID, never reused or derived from a caller. Do not use unique
users, person counts, or sessions as adoption measures.
