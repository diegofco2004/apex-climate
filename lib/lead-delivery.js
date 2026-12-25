import "server-only";
import { estimatePrice } from "./pricing.js";

const WEBHOOK_TIMEOUT_MS = 8000;

/**
 * Completes a validated lead with its server-generated fields and sends it to the CRM webhook.
 * The form route and the AI agent both call this directly.
 *
 * delivery.error is null on success, or "timeout", "http_error" or "network_error".
 */
export async function deliverLead(validLead, source) {
  const lead = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    source,
    ...validLead,
    estimatedRange: estimatePrice(validLead),
  };

  const outcome = await sendToWebhook(lead);
  if (!outcome.ok) logFailure(lead.id, outcome);
  return { lead, delivery: { ...outcome, payload: lead } };
}

// Never add personal data or the webhook URL here. The ID is enough to match a log line to a lead.
function logFailure(leadId, { error, status, durationMs }) {
  console.error(`Webhook delivery failed: ${JSON.stringify({ leadId, error, status, durationMs })}`);
}

async function sendToWebhook(payload) {
  const url = process.env.CRM_WEBHOOK_URL;
  if (!url) {
    return { mode: "simulated", ok: true, status: null, durationMs: 0, error: null };
  }

  const startedAt = performance.now();
  const result = (ok, status, error) => ({
    mode: "live",
    ok,
    status,
    durationMs: Math.round(performance.now() - startedAt),
    error,
  });

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    });
    // Only the status matters. Make replies with plain text, so the body is never parsed.
    await response.body?.cancel();
    return result(response.ok, response.status, response.ok ? null : "http_error");
  } catch (error) {
    // The original error can contain the webhook URL, so it is neither logged nor returned.
    return result(false, null, error.name === "TimeoutError" ? "timeout" : "network_error");
  }
}
