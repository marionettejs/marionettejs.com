# Working on the Marionette website

This repository publishes the Marionette website and documentation MCP. Keep it
independent of the library's working directory.

## Choose the source of truth

- **Demo and workshop runtime:** use the exact published packages in
  `package-lock.json`. Verify their versions and source revisions against vendor
  provenance. Rebuild core with `npm run vendor:build`, then the consumer bundle
  with `npm run vendor:demos`. Do not substitute a moving local build.
- **Library documentation:** use the separately pinned reading copy identified by
  `content/library-docs/manifest.json`. Follow the import procedure in
  [README.md](README.md), not a local library checkout.

## Preview and publish

Merging to `main` publishes and verifies the site and documentation MCP in the
same workflow. Merge and deployment require explicit authorization. Approval in
PR review alone is not permission to merge or deploy. Follow the deployment
section of [README.md](README.md); do not publish out of band.

`www.marionettejs.com` and `v5.marionettejs.com` also work; the v5 mirror has a
`noindex` directive. Preserve old documentation links through the
`v4.marionettejs.com` archive while those releases have consumers. Keep historical
RC evidence in case studies, benchmarks, and Git history, not in current
publication instructions.

## Work on demos and workshops

The personal-app brief is `site/agent-prompt.md`. Its executable starter is authored
in `site/workshop/app.js` and `style.css`; `npm run build` generates the runtime
strings and keeps the sources available through the editor and workshop read tools. Runtime version and revision are
derived from vendor provenance. Edit those sources, not generated
`site/assets/workshop-starter.js`. Verify the full browser suite and
`node test/browser/personal-preview.mjs` after changing this path. Fresh-agent
evaluation requires the declared profile in `test/personal-app-evaluation.md`;
reference-solution success is not agent-effectiveness evidence.

The flagship demo is `site/demos/prompt-desk/`, with its recorded agent change in
`content/prompt-desk/`. Read “Prompt Desk and the stage” in [README.md](README.md)
before editing either: preserve the agent's original work, identify
later edits separately and verify the displayed patch against both downloads.

Use `npm run dev` for the loopback-only preview and `npm run check` for build and tests.
Run `npm ci` with Node 24 before the first build. Static pages remain readable without JavaScript.
The demo must use real Marionette Views/Regions and public lifecycle APIs.

Plans and original assets live in ../marionettejs-branding. No fabricated benchmarks,
endorsements, release readiness, or testimonials. Keep public-facing copy candid,
lightly humorous, and precise about what has actually been demonstrated.
Lead with what Marionette is, what builders can make, and a clear next step.
Lead with the chosen agent-led workflow: the user directs the application and
can follow the code. Support that promise with concrete running applications,
accurate code, and the documentation and tooling an agent can use. Keep the voice
positive and precise. Put concrete limits beside the choices they affect; avoid
repeating hypothetical caveats after each benefit.

## Consumer documentation

Teach readers how to build with Marionette. Keep PR numbers, review history,
deployment bookkeeping, and archive-preservation notes out of instructional prose.
Put provenance in structured publication metadata and release details in PRs or
deployment reports. Mention versions in a guide when they affect installation,
API behavior, or compatibility.

Before adding prose, ask whether it helps the reader choose, implement, or verify
something, and whether it belongs without knowledge of our development process.
Tests should protect useful reader-facing behavior, not require internal process
narration to appear in a guide.

Inspect rendered documentation at desktop and narrow widths after presentation
changes. Check spacing between tables, paragraphs, headings, lists, and code blocks,
as well as wrapping and horizontal overflow. Fix shared presentation in docs CSS,
not with blank lines or HTML spacers in Markdown. Record what was actually checked.

Marketing, support links, and imported library docs share this repository and one build.
Deploy the complete artifact; do not deploy from the historical marionettejs.com
checkouts. Update the docs snapshot with `npm run docs:import` rather than replacing
marketing files with copies from those checkouts.
