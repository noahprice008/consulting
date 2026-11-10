/**
 * Central webhook configuration for ELEVEX.
 * All outbound integrations route through n8n.elevex.digital.
 * Each endpoint has a test and production variant; both are fired in parallel
 * so submissions are captured regardless of which n8n environment is active.
 */

export const formSubmissionTestWebhook =
  "https://n8n.elevex.digital/webhook-test/e9250990-13c1-4343-a4de-21f009dbfec8";

export const formSubmissionProductionWebhook =
  "https://n8n.elevex.digital/webhook/e9250990-13c1-4343-a4de-21f009dbfec8";

export const approveLeadTestWebhook =
  "https://n8n.elevex.digital/webhook-test/approve-lead";

export const approveLeadProductionWebhook =
  "https://n8n.elevex.digital/webhook/approve-lead";

export const rejectLeadTestWebhook =
  "https://n8n.elevex.digital/webhook-test/reject-lead";

export const rejectLeadProductionWebhook =
  "https://n8n.elevex.digital/webhook/reject-lead";

export const chatbotContactTestWebhook =
  "https://n8n.elevex.digital/webhook-test/chatbot-contact-request";

export const chatbotContactProductionWebhook =
  "https://n8n.elevex.digital/webhook/chatbot-contact-request";

/**
 * Send a JSON payload to n8n.
 *
 * Production sends to the production URL ONLY. It used to fire the test URL as
 * well, which is the likeliest cause of the duplicate-record bug: whenever the
 * n8n editor was listening for a test event, one submit produced two runs and
 * two Airtable records.
 *
 * In development both are fired, so "Listen for test event" still works while
 * building. Failures are swallowed by default so the UI never blocks on our
 * own plumbing.
 */
export async function sendToBothEndpoints(
  testUrl: string,
  productionUrl: string,
  payload: Record<string, unknown>,
  options: { swallowErrors?: boolean } = {},
): Promise<Response[]> {
  const { swallowErrors = true } = options;
  const body = JSON.stringify(payload);
  const headers = { "Content-Type": "application/json" };

  const isDev = typeof import.meta !== "undefined" && Boolean(import.meta.env?.DEV);

  const targets = isDev
    ? Array.from(new Set([testUrl, productionUrl]))
    : [productionUrl || testUrl];

  try {
    return await Promise.all(
      targets.map((url) => fetch(url, { method: "POST", headers, body })),
    );
  } catch (error) {
    if (swallowErrors) {
      console.error("[Webhook] Submission failed:", error);
      return [];
    }
    throw error;
  }
}
