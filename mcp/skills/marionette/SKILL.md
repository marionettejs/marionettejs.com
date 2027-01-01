---
name: marionette
description: Build, debug, review, or test Marionette applications against the contracts of the installed version.
---

# Work with Marionette

1. Identify the package the feature imports. `marionette` is v5; `backbone.marionette` is legacy. Read the installed package version, its `docs-manifest.json` if present, and the configured renderer, data provider, and router. Do not upgrade or change the stack just to apply this guidance.
2. Prefer the installed package's Markdown. Before using hosted Docs MCP, read `marionette://catalog`. Its package version and source revision must exactly match the installed package version and the revision in its docs manifest. The installed docs manifest and the catalog must both explicitly report `sourceDirty: false`. If any check fails or cannot be verified, keep using the installed Markdown. Pass the exact `version` and `sourceRevision` to the server's package-document tools. Check separately installed companion packages against their own versions.
3. Use `search_sections` and `get_sections` for focused contracts. Check `omitted` and read related lifecycle and ownership sections; use `get_doc` and follow `nextOffset` for a whole document. Use `get_symbol` for exact core signatures and `get_diagnostic` for MN error codes. For forms, search for `@mnjs/formkit` and check that package’s installed `guide.md` for `attachFormKit` and `updateField()` and `readme.md` for pending edits.
4. For ecosystem discovery, use the [compact integration index](https://marionettejs.com/ecosystem/index.md) or `marionette://ecosystem` if available. `search_ecosystem` and `get_ecosystem_guide` take no package version and can be used even when package identity differs. Use the returned corpus digest for subsequent pages or guide reads and the exact guide ID. Keep website example evidence distinct from guide/installed package contracts; verify installed and upstream APIs. If unavailable, keep using installed docs and report the discovery limitation.
5. Let Views own their templates, Regions own displayed child Views, and CollectionView own data-driven child lists when appropriate. Use Application for coordinated readiness and lifetime, not just because a URL or request exists. Preserve the application's existing conventions where compatible.

Verify the changed interaction and cleanup in the application. Distinguish tests you ran from contracts or examples you only read. See the [Marionette agent workflow](https://marionettejs.com/docs/agents/) for the full task index and optional installed helper.
