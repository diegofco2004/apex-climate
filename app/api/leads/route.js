import { deliverLead } from "@/lib/lead-delivery";
import { validateLead } from "@/lib/lead-validation";
import { rateLimit } from "@/lib/rate-limit";
import { readJsonBody } from "@/lib/request-body";

const MAX_BODY_BYTES = 10_000;

export async function POST(request) {
  const limited = rateLimit(request);
  if (limited) return limited;

  const body = await readJsonBody(request, MAX_BODY_BYTES);
  if (body.error) {
    return Response.json({ error: body.error }, { status: body.status });
  }

  // Honeypot: people never see this field, so a value means a bot filled it in.
  if (body.data.companyWebsite) {
    return Response.json({ error: "The request was rejected." }, { status: 400 });
  }

  const { ok, lead: validLead, errors } = validateLead(body.data);
  if (!ok) {
    return Response.json(
      { error: "Please check the highlighted fields.", fieldErrors: errors },
      { status: 422 },
    );
  }

  const { lead, delivery } = await deliverLead(validLead, "web_form");
  if (!delivery.ok) {
    const timedOut = delivery.error === "timeout";
    return Response.json(
      {
        error: timedOut
          ? "Our system took too long to respond. Your details are still here, so please try again."
          : "We couldn't deliver your request. Your details are still here, so please try again.",
        lead,
        delivery,
      },
      { status: timedOut ? 504 : 502 },
    );
  }

  return Response.json({ lead, delivery });
}
