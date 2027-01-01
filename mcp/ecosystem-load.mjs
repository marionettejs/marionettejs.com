import { catalogJson } from '../content/ecosystem.mjs';
import { ecosystemDetailMarkdown } from '../content/ecosystem-details.mjs';
import { createEcosystemSnapshot } from './ecosystem-integrity.mjs';
export { createEcosystemSnapshot } from './ecosystem-integrity.mjs';
export function loadEcosystemSnapshot() {
  return createEcosystemSnapshot(catalogJson,ecosystemDetailMarkdown);
}
