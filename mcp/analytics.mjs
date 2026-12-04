// Hosted Worker only. Construct a fresh request; never forward caller headers or
// use SDK auto-instrumentation that includes tool arguments/results.
const endpoint = 'https://eu.i.posthog.com/i/v0/e/';
const outcomes = new Set(['ok', 'no_match', 'tool_error']);

export function createToolObserver(request, env, ctx, send = fetch) {
  const mode = env?.MCP_ANALYTICS_MODE;
  const token = env?.MCP_ANALYTICS_PROJECT_TOKEN;
  if ((mode !== 'on' && mode !== 'test') || !token || !ctx ||
      request.headers.get('Sec-GPC') === '1' || request.headers.get('DNT') === '1') return;

  const timestamp = new Date().toISOString();
  const started = performance.now();
  return (name, outcome, docId) => {
    if (!outcomes.has(outcome)) return;
    const duration = Math.max(0, Math.round(performance.now() - started));
    ctx.waitUntil(capture());
    async function capture() {
      try {
        // PostHog requires a session field, but we intentionally never reuse this value.
        const captureId = 'ses_' + crypto.randomUUID().replaceAll('-', '');
        const response = await send(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          redirect: 'manual',
          signal: AbortSignal.timeout(2_000),
          body: JSON.stringify({
            api_key: token,
            event: '$mcp_tool_call',
            timestamp,
            distinct_id: captureId,
            properties: {
              $process_person_profile: false,
              $geoip_disable: true,
              $mcp_source: 'posthog_mcp_analytics',
              $session_id: captureId,
              $mcp_server_name: 'marionette-docs',
              $mcp_tool_name: name,
              $mcp_duration_ms: duration,
              $mcp_is_error: outcome === 'tool_error',
              ...(outcome === 'tool_error' ? { $mcp_error_type: 'tool_error' } : {}),
              outcome,
              ...(docId ? { doc_id: docId } : {}),
              analytics_test: mode === 'test',
            },
          }),
        });
        await response.body?.cancel();
      } catch {
        // No retries, queued storage, or logging; tool responses are independent.
      }
    }
  };
}
