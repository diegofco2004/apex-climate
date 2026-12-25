# Ideas and roadmap

The feature set of this demo is frozen. These are reasonable next steps that a $0 portfolio demo doesn't need yet. Each one says when it would become worth the effort.

## Do these before real customers use it

### API spend caps and alerts
- **Problem:** Nothing in this project limits or reports what the AI provider charges.
- **Approach:** Set a budget and alerts in the provider's console, and track token use per day.
- **When:** Before enabling billing on the Gemini key.

### A global daily AI limit
- **Problem:** The rate limit is per visitor. Total AI use across all visitors has no ceiling.
- **Approach:** Keep a shared daily counter in a small data store such as Redis. Once it is reached, show the quote form instead of the chat.
- **When:** With billing enabled, or if real traffic uses up the free quota.

### Bot protection
- **Problem:** A hidden form field stops only simple bots, and the API doesn't check that a request came from this site.
- **Approach:** Add Cloudflare Turnstile to the form and the first chat message, verify it on the server, and check the request's origin.
- **When:** When spam leads show up, or before the form feeds a real sales team.

### Store leads before delivering them
- **Problem:** Leads are sent straight to the webhook. If delivery fails and the visitor leaves, the lead is gone.
- **Approach:** Save each lead in a database first, then deliver it from a queue that retries on its own. This also needs a retention and deletion policy.
- **When:** As soon as a lost lead costs money.

### Idempotent retries
- **Problem:** Every attempt gets a new lead ID. If the webhook accepted a lead but answered too late, a retry can create a duplicate row.
- **Approach:** Create one ID per request, keep it across retries, and have the receiving automation skip IDs it already has.
- **When:** Together with stored leads, or once duplicates waste someone's time.

### Repeat requests from the same person
- **Problem:** Someone can send the same request twice, and each one becomes a separate lead with its own ID. The sample lead button does this on purpose, because it always uses the same made-up details.
- **Approach:** Look for a recent lead with the same contact details and service. Flag it as a possible duplicate or link the two, but don't reject it, because a second request can be a real one.
- **When:** Together with stored leads, or once the sales team starts calling the same person twice.

## Safety and control

### Check AI replies before showing them
- **Problem:** Ordinary chat replies follow the prompt's rules on prices and bookings, but code doesn't check them.
- **Approach:** Compare dollar amounts with the price table, look for booking claims, and replace a reply that fails.
- **When:** Before a real company relies on the chat.

### Handle replies that were cut off
- **Problem:** If a reply reaches the output limit, it appears as if it were complete.
- **Approach:** Read the model's finish reason, then retry or show an error.
- **When:** If logs or testing show cut-off replies.

### Keep chat history on the server
- **Problem:** The browser holds the conversation, so the server can't verify earlier turns.
- **Approach:** Store sessions on the server, or sign each turn.
- **When:** If the chat gains abilities that matter more than sending a lead, which the public form already allows.

### Safety warning in the quote form
- **Problem:** Only the chat checks messages for gas leaks and carbon monoxide. The form relies on a note in the FAQ.
- **Approach:** Run the same check on the form's message field and show the notice before sending.
- **When:** Before real homeowners use the form.

### Security headers
- **Problem:** The site sets no Content Security Policy and doesn't restrict being framed by other sites.
- **Approach:** Add both in the Next.js configuration and test them against its inline scripts.
- **When:** Before adding accounts, payments or third-party scripts.

### Shared rate limiting
- **Problem:** The in-app limiter keeps its counts in one server's memory and has no hard cap on how many addresses it tracks.
- **Approach:** Move the counts to a shared store with automatic expiry.
- **When:** If the firewall rule in the README is no longer enough.

## Reliability and quality

### Monitoring
- **Problem:** Webhook and AI failures appear only in the server logs.
- **Approach:** Send errors to a monitoring service and alert on repeated failures, still without personal data.
- **When:** When someone is responsible for responding.

### Browser and API route tests
- **Problem:** Tests cover the logic, webhook delivery and the agent, but not the HTTP routes or the interface.
- **Approach:** Add route tests, plus a few Playwright tests for the form, chat and Inspector.
- **When:** Before regular feature work resumes.

### Performance budget
- **Problem:** The page loads about 190 KB of compressed JavaScript and 104 KB of fonts, with nothing to catch growth.
- **Approach:** Run Lighthouse in CI, load the chat when it is first opened, and review the three font families.
- **When:** If mobile visits matter to the business.

## User experience

### Mark Spanish replies for screen readers
- **Problem:** Only the safety notice is marked as Spanish. A screen reader may read other Spanish replies with English pronunciation.
- **Approach:** Have the server return each reply's language and set it on the message.
- **When:** First on this list. It is small and helps Spanish-speaking visitors directly.

### Protect a half-finished form
- **Problem:** "Send a sample lead" replaces anything already typed in the quote form.
- **Approach:** Keep the sample's values apart from the visitor's own.
- **When:** If the sample button stays on a site with real visitors.

### Check the service area
- **Problem:** Any five digits pass as a ZIP code, including ones that don't exist or are far from Austin.
- **Approach:** Compare the ZIP code with a list of areas served.
- **When:** When a real company defines its service area.
