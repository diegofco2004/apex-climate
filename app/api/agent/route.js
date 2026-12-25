import { runAgent } from "@/lib/agent";
import { parseMessages } from "@/lib/agent-conversation";
import { rateLimit } from "@/lib/rate-limit";
import { readJsonBody } from "@/lib/request-body";

const MAX_BODY_BYTES = 100_000;

export async function POST(request) {
  const limited = rateLimit(request);
  if (limited) return limited;

  const body = await readJsonBody(request, MAX_BODY_BYTES);
  if (body.error) {
    return Response.json({ error: body.error }, { status: body.status });
  }

  const messages = parseMessages(body.data.messages);
  if (!messages) {
    return Response.json(
      { error: "This conversation can't be continued. Please start a new chat." },
      { status: 400 },
    );
  }

  // The server keeps no chat state, so this flag comes from the browser. It prevents accidental
  // duplicates, not deliberate ones, which could be sent to /api/leads anyway.
  const { reply, ...result } = await runAgent({
    messages,
    leadSubmitted: body.data.leadSubmitted === true,
  });
  if (!reply) {
    return Response.json(
      {
        error: "The AI assistant is unavailable right now. You can still use the quote form.",
        meta: result.meta,
      },
      { status: 503 },
    );
  }

  return Response.json({ reply, ...result });
}
