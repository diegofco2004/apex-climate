import "server-only";

/**
 * Reads a JSON request body without buffering more than maxBytes.
 * Returns { data } on success, or { status, error } for the caller to send back.
 */
export async function readJsonBody(request, maxBytes) {
  const chunks = [];
  let size = 0;

  // Count the bytes actually received, because Content-Length can be missing or wrong.
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength;
    if (size > maxBytes) return { status: 413, error: "The request is too large." };
    chunks.push(chunk);
  }

  try {
    const data = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (data === null || typeof data !== "object" || Array.isArray(data)) throw new Error();
    return { data };
  } catch {
    return { status: 400, error: "The request body must be a JSON object." };
  }
}
