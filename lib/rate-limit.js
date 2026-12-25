// Best-effort limiter. Its counts live in the memory of one server instance, so they reset on a
// cold start and are not shared between instances. The Vercel WAF rule is the main protection.
const MAX_REQUESTS = 20;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_TRACKED_IPS = 5000;

const windows = new Map();

// Vercel overwrites x-forwarded-for, so visitors can't spoof it there.
function clientIp(request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}

function removeExpired(now) {
  for (const [ip, window] of windows) {
    if (window.resetAt <= now) windows.delete(ip);
  }
}

/** Counts a request. Returns a 429 response once the IP is over the limit, otherwise null. */
export function rateLimit(request, now = Date.now()) {
  if (windows.size >= MAX_TRACKED_IPS) removeExpired(now);

  const ip = clientIp(request);
  let window = windows.get(ip);
  if (!window || window.resetAt <= now) {
    window = { count: 0, resetAt: now + WINDOW_MS };
    windows.set(ip, window);
  }

  window.count += 1;
  if (window.count <= MAX_REQUESTS) return null;

  const retryAfter = Math.ceil((window.resetAt - now) / 1000);
  const minutes = Math.ceil(retryAfter / 60);
  return Response.json(
    {
      error: `Too many requests. Please try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`,
    },
    { status: 429, headers: { "Retry-After": String(retryAfter) } },
  );
}
