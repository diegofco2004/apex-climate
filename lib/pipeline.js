// Turns a real request into the four stages of the "Behind the form" panel.
// States: idle, active, done, simulated, failed, skipped (not reached), unknown.

const stage = (state, badge, detail = null) => ({ state, badge, detail });

const WEBHOOK_STAGE = 2;

const IDLE = stage("idle", null);
const NOT_REACHED = stage("skipped", "Not reached");
const UNKNOWN = stage("unknown", "Not confirmed");
const RECEIVED = stage("done", "Done", "The request reached the server.");

const WEBHOOK_ERRORS = {
  timeout: ({ durationMs }) => `It timed out after ${durationMs} ms.`,
  http_error: ({ status }) => `It answered with HTTP ${status}.`,
  network_error: () => "The server could not connect to it.",
};

function rejectionReason({ httpStatus, fieldErrors }) {
  if (fieldErrors) return "Some fields need fixing, so it stopped here.";
  if (httpStatus === 429) return "Too many requests, so it stopped here.";
  return "The request was rejected, so it stopped here.";
}

function webhookStage(delivery) {
  if (!delivery.ok) return stage("failed", "Failed", WEBHOOK_ERRORS[delivery.error]?.(delivery));
  if (delivery.mode === "simulated") {
    return stage("simulated", "Simulated", "No webhook is connected, so nothing was sent.");
  }
  return stage(
    "done",
    "Delivered",
    `Accepted with HTTP ${delivery.status} in ${delivery.durationMs} ms.`,
  );
}

/**
 * activity is null, { phase: "sending" } or { phase: "done", response }, where response is what
 * the API returned plus httpStatus, which is missing if the server never answered.
 */
export function getStages(activity) {
  if (!activity) return [IDLE, IDLE, IDLE, IDLE];

  // The browser can't see when the server moves on to the webhook, so it doesn't guess.
  if (activity.phase === "sending") {
    return [
      stage("done", "Sent"),
      stage("active", "In progress", "Waiting for the server's response."),
      IDLE,
      IDLE,
    ];
  }

  const { delivery, httpStatus } = activity.response;
  if (delivery) {
    return [
      RECEIVED,
      stage("done", "Passed", "Every check passed. ID and timestamp added."),
      webhookStage(delivery),
      stage(
        "done",
        "Done",
        delivery.ok ? "The payload is in the Inspector." : "The failed attempt is in the Inspector.",
      ),
    ];
  }
  if (!httpStatus) {
    return [stage("failed", "Failed", "The server didn't answer."), UNKNOWN, UNKNOWN, UNKNOWN];
  }
  if (httpStatus >= 500) {
    return [RECEIVED, stage("failed", "Failed", "The server had an error."), UNKNOWN, UNKNOWN];
  }
  return [
    RECEIVED,
    stage("failed", "Failed", rejectionReason(activity.response)),
    NOT_REACHED,
    NOT_REACHED,
  ];
}

/** One sentence for screen readers: the stage that failed, or what happened at the webhook. */
export function getAnnouncement(activity) {
  if (activity?.phase !== "done") return "";
  const stages = getStages(activity);
  const failed = stages.findIndex(({ state }) => state === "failed");
  const index = failed === -1 ? WEBHOOK_STAGE : failed;
  return `Lead result, step ${index + 1} of ${stages.length}: ${stages[index].badge}. ${stages[index].detail}`;
}
