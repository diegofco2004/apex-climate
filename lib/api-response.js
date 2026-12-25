/**
 * Reads the body of an API response. A firewall or crash page can answer in place of the app, so the
 * body may not be JSON and its error may not be text. The returned error is always text or undefined.
 */
export async function readApiResponse(response) {
  const body = await response.json().catch(() => null);
  const data = body !== null && typeof body === "object" && !Array.isArray(body) ? body : null;
  if (response.ok && data) return { ...data, error: undefined };

  let error = "Something went wrong on the server. Please try again.";
  if (response.status === 429) error = "Too many requests. Please wait a few minutes and try again.";
  if (typeof data?.error === "string" && data.error) error = data.error;
  return { ...data, error };
}
