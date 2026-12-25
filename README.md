# Apex Climate Systems

A portfolio demo that turns a homeowner's request, from a form or an AI chat, into a clean lead for a heating and cooling company.

## What problem this solves

A homeowner gets a price range right away and asks for help through a form or an AI chat. The business receives a clean, structured lead, with no manual data entry.

The company is fictional. Please use made-up details.

## Live demo

**[apex-climate-seven.vercel.app](https://apex-climate-seven.vercel.app)**

The demo is connected to a real Make scenario that adds each lead to a Google Sheet.

![Home page of the Apex Climate Systems demo, with an illustrated house and a button to send a sample lead](docs/home.jpg)

**The AI assistant takes a request in Spanish**

![AI chat confirming in Spanish that a heating repair request was delivered, with a Live badge](docs/ai-chat.jpg)

**The business receives it as structured data, with the problem summarized in English**

![Integration Inspector showing the same lead as JSON, delivered with HTTP status 200](docs/inspector.jpg)

## Try it in 60 seconds

1. Click **Send a sample lead** at the top of the page.
2. Watch **Behind the form** show what happened at each step.
3. Click **View payload** to see the exact JSON the server built.
4. Open **Ask the AI assistant** and write "My AC is blowing warm air" or "Mi aire acondicionado no enfría".

A **Live** badge means the lead was posted to a real webhook. **Simulated** means no webhook is connected, so nothing was sent.

## Architecture

```mermaid
flowchart LR
  Form[Quote form] --> Leads["/api/leads"]
  Chat[AI chat] --> Agent["/api/agent"]
  Agent --> Safety{Gas or CO danger?}
  Safety -->|Yes| Notice[Fixed safety notice]
  Safety -->|No| Gemini[Google Gemini]
  Gemini -->|Text reply| Chat
  Gemini -->|submit_lead| Validate
  Leads --> Validate[Shared validation]
  Validate -->|From the chat| Confirm{Exact details confirmed?}
  Confirm -->|No| Summary[Server-written summary]
  Confirm -->|Yes| Deliver
  Validate -->|From the form| Deliver[Add ID, time and price range]
  Deliver --> Webhook[Webhook, such as Make]
  Webhook --> Sheets[Google Sheets]
  Deliver --> Inspector[Inspector in the browser tab]
```

Built with Next.js 16, React 19 and Tailwind CSS 4. There is no AI SDK and no database.

## Key decisions and trade-offs

| Decision | Why | Trade-off |
|---|---|---|
| The form and the chat share validation and delivery code | Both produce the same kind of lead | The chat has to fit the form's fields |
| The server calculates every price in a lead | A browser or the AI model can't set the amount | Ranges come from a simple, made-up price table |
| Leads go straight to a webhook | It works with common automation tools at no cost | A lead that can't be delivered isn't stored |
| Simulated mode when no webhook is set | The demo works without any accounts | You need a webhook to see a real delivery |
| The Inspector's log stays in the browser tab | The server never exposes other visitors' leads | It disappears when the tab closes |
| `noindex` on every page | A fictional business shouldn't appear in search results | No search traffic |

## How the AI agent is kept under control

**Enforced in code**
- **Safety first:** Messages that suggest a gas leak or carbon monoxide get a fixed notice before the model is called. The model has the same instructions as a second layer.
- **One tool:** The model can only call `submit_lead`. It can't browse, book visits or read other leads.
- **Same checks as the form:** The model's input goes through the same validation.
- **Confirmed details only:** The server writes the summary. A lead is sent only if its name, contact details, ZIP code, service, timing and home size match that summary. Any change brings up a new one. Retrying a failed delivery doesn't ask again.
- **Honest results:** The server, not the model, writes the message that says whether the lead was delivered.
- **Limited size:** Messages, conversations and replies all have maximum lengths.

**Guided by the prompt only**
- Staying on topic, quoting chat prices from the table and never claiming a visit is booked. Code doesn't check ordinary replies for these.
- Deciding whether the visitor's answer to the summary was a yes.
- The short description of the problem. The model writes it, and it isn't part of the summary.

## API reference

Both endpoints accept a JSON object by `POST`. Together they allow 20 requests per IP address every 10 minutes on each server instance. Errors from the app have a text `error` field.

### `POST /api/leads`

```bash
curl -X POST http://localhost:3000/api/leads \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jordan Sample",
    "email": "jordan.sample@example.com",
    "zipCode": "78704",
    "serviceType": "ac_repair",
    "urgency": "soon",
    "homeSize": "medium",
    "message": "The fan does not spin."
  }'
```

| Field | Required | Values |
|---|---|---|
| `name` | Yes | 2 to 80 characters |
| `email`, `phone` | At least one | Email address, 10-digit US phone number |
| `zipCode` | Yes | `78704` or `78704-1234` |
| `serviceType` | Yes | `ac_repair`, `heating_repair`, `system_replacement`, `maintenance`, `duct_service`, `air_quality` |
| `urgency` | Yes | `flexible`, `soon`, `emergency` |
| `homeSize` | No | `small`, `medium`, `large`, `xlarge`. Without it there is no price range. |
| `message` | No | Up to 1,000 characters |
| `preferredLanguage` | No | `en` (default) or `es` |

The response contains the `lead` and the `delivery` result. `delivery.payload` is the same lead object that goes to the webhook:

```json
{
  "id": "d8259fa2-b1f6-49a3-a4f4-8661c56dc3bb",
  "createdAt": "2026-12-25T10:33:49.240Z",
  "source": "web_form",
  "name": "Jordan Sample",
  "email": "jordan.sample@example.com",
  "phone": null,
  "zipCode": "78704",
  "serviceType": "ac_repair",
  "urgency": "soon",
  "homeSize": "medium",
  "message": "The fan does not spin.",
  "preferredLanguage": "en",
  "estimatedRange": { "min": 220, "max": 780 }
}
```

The rest of `delivery` describes the attempt. In simulated mode it is:

```json
{ "mode": "simulated", "ok": true, "status": null, "durationMs": 0, "error": null }
```

| Status | Meaning |
|---|---|
| `200` | Delivered, or simulated |
| `400`, `413` | Invalid or rejected request, or a body over 10 KB |
| `422` | Some fields are invalid. See `fieldErrors`. |
| `429` | Too many requests. See the `Retry-After` header. |
| `502`, `504` | The webhook failed, or took longer than 8 seconds |

### `POST /api/agent`

The server keeps no chat history, so send the whole conversation each time. The last message must come from the user.

```bash
curl -X POST http://localhost:3000/api/agent \
  -H "Content-Type: application/json" \
  -d '{ "messages": [{ "role": "user", "text": "I smell gas" }], "leadSubmitted": false }'
```

```json
{
  "reply": "Please leave your home immediately. [...]",
  "safety": "en",
  "meta": { "mode": "live", "model": "gemini-3.5-flash-lite" }
}
```

- `role` is `user` or `model`. A conversation can have up to 40 messages, and each user message up to 1,000 characters.
- `safety` appears only with the safety notice. `lead` and `delivery` appear after a delivery attempt, even a failed one.
- Set `leadSubmitted` to `true` once a lead from this conversation was sent.
- Errors are `400`, `413` (over 100 KB), `429`, and `503` when the AI is unavailable.

## Local setup

You need Node.js 22.15 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Every variable is optional:

| Variable | Without it |
|---|---|
| `CRM_WEBHOOK_URL` | Deliveries are simulated |
| `GEMINI_API_KEY` | The chat still gives the safety notice, but otherwise points to the form |
| `GEMINI_MODEL` | Uses `gemini-3.5-flash-lite` |

Before sharing changes, run `npm run lint`, `npm test` and `npm run build`. The tests fake every network request, so they never call Gemini or a webhook.

## Make setup: webhook to Google Sheets

1. In Google Sheets, create a sheet with a header row, such as ID, Created, Source, Name, Email, Phone, ZIP, Service, Urgency, Home size, Message, Language, Min and Max.
2. In Make, create a scenario that starts with **Webhooks > Custom webhook**, and copy its URL.
3. Set `CRM_WEBHOOK_URL` to that URL and restart the app.
4. Have Make listen for data, then click **Send a sample lead** so it learns the fields.
5. Add **Google Sheets > Add a Row** and map the fields. The price range is in `estimatedRange.min` and `estimatedRange.max`.
6. In that module's advanced settings, set **Value input option** to **Raw**. Visitors write the text in a lead, and Raw stops Google Sheets from running it as a formula.
7. Turn the scenario on.

Treat the webhook URL as a secret, because anyone who has it can send data to the scenario.

Zapier accepts the same payload, but its webhook trigger needs a paid plan.

## Deploy to Vercel

1. Import the repository in Vercel. It detects Next.js without extra settings.
2. Add the environment variables you need, then deploy. Redeploy after changing them.
3. In the project's **Firewall**, add one rate limit rule:

| Setting | Value |
|---|---|
| If | Request path starts with `/api/` |
| Key | IP address |
| Limit | 20 requests per 10 minutes |
| Then | Too Many Requests (429) |

Vercel's free Hobby plan [includes one rate limit rule](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting), with a window of up to 10 minutes. It counts requests separately in each region. The limiter inside the app is only a backup, because its counts reset when a server restarts and aren't shared between servers.

## Known limitations

- **Leads can be lost or duplicated.** They aren't stored before delivery, and a retry after a timeout can create a second row.
- **"Delivered" means the webhook accepted the lead.** It doesn't prove that later steps, such as adding the row, worked.
- **There is no AI spending limit** in the app, and no bot check beyond a hidden form field.
- **The safety check matches known phrases** in English and Spanish. It can miss unusual wording, and it doesn't cover the quote form.
- **The AI can make mistakes.** See what only the prompt controls above.
- **Chat messages go to Google Gemini.** On its free tier, Google may use them to improve its products.
- **Only the chat supports Spanish.** The site and the form are in English.
- **ZIP codes are checked for format only,** not against a service area.

## What's next

See [IDEAS.md](IDEAS.md) for the roadmap and when each idea would be worth doing.

## How it was built

This project was built with AI-assisted development using Claude Code.
