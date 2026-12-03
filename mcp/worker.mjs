import { createDocsHttpHandler } from './http.mjs';
import { createDocsServerFactory } from './tools.mjs';
import { createToolObserver } from './analytics.mjs';
import snapshot from '../output/mcp/snapshot.json';

const handler = createDocsHttpHandler(createDocsServerFactory(snapshot), snapshot.deploymentRevision);
export default {
  fetch(request, env, ctx) {
    return handler.fetch(request, createToolObserver(request, env, ctx));
  },
};
