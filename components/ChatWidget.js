"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { MAX_USER_CHARS } from "@/lib/agent-conversation";
import { readApiResponse } from "@/lib/api-response";
import { labelFor, SERVICES } from "@/lib/site";
import DeliveryBadge from "./DeliveryBadge";
import InspectorButton from "./InspectorButton";
import { useLead } from "./LeadProvider";

const STARTERS = [
  { text: "My AC is blowing warm air", lang: "en" },
  { text: "How much is a new system?", lang: "en" },
  { text: "Mi aire acondicionado no enfría", lang: "es" },
];

const SAFETY_TITLES = { en: "Safety notice", es: "Aviso de seguridad" };

async function postChat(messages) {
  try {
    const response = await fetch("/api/agent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: messages.map(({ role, text }) => ({ role, text })),
        leadSubmitted: messages.some((message) => message.delivery?.ok),
      }),
    });
    return await readApiResponse(response);
  } catch {
    return { error: "We couldn't reach the server. Check your connection or use the quote form." };
  }
}

export default function ChatWidget() {
  const { chatOpen: open, setChatOpen: setOpen, recordChatDelivery } = useLead();
  // Each message is { role, text }, plus safety ("en" or "es"), lead and delivery on some replies.
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const launcherRef = useRef(null);
  const inputRef = useRef(null);
  const logRef = useRef(null);
  const contentRef = useRef(null);
  const atBottomRef = useRef(true);

  useEffect(() => {
    if (open) inputRef.current.focus();
  }, [open]);

  function scrollToNewest() {
    logRef.current.scrollTop = logRef.current.scrollHeight;
  }

  // Show the newest message whenever the conversation changes.
  useEffect(() => {
    if (open) scrollToNewest();
  }, [open, messages, sending, error]);

  // Keep it in view when the panel or its content changes size, for example when a phone keyboard
  // opens. Someone who scrolled up to read is left where they are.
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      if (atBottomRef.current) scrollToNewest();
    });
    observer.observe(logRef.current);
    observer.observe(contentRef.current);
    return () => observer.disconnect();
  }, []);

  function trackPosition({ currentTarget: log }) {
    atBottomRef.current = log.scrollHeight - log.clientHeight - log.scrollTop < 8;
  }

  function close() {
    // Phones hide the launcher while the chat is open, so show it before focusing it.
    flushSync(() => setOpen(false));
    launcherRef.current.focus();
  }

  async function requestReply(history) {
    setError(null);
    setSending(true);
    const { reply, error: failure, safety, lead, delivery } = await postChat(history);
    if (delivery) recordChatDelivery(delivery);
    if (reply) setMessages([...history, { role: "model", text: reply, safety, lead, delivery }]);
    else setError(failure);
    setSending(false);
  }

  function send(text) {
    if (sending || !text.trim()) return;
    const history = [...messages, { role: "user", text: text.trim() }];
    setMessages(history);
    setDraft("");
    inputRef.current.focus();
    requestReply(history);
  }

  function retry() {
    inputRef.current.focus();
    requestReply(messages);
  }

  function startOver() {
    if (sending) return;
    setMessages([]);
    setError(null);
    inputRef.current.focus();
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6">
      <button
        ref={launcherRef}
        type="button"
        aria-expanded={open}
        aria-controls="chat-panel"
        onClick={() => (open ? close() : setOpen(true))}
        className={`on-dark btn border-2 border-paper bg-navy text-base text-white shadow-lg hover:bg-teal ${open ? "max-sm:invisible [@media(max-height:40rem)]:invisible" : ""}`}
      >
        {open ? "Close chat" : "Ask the AI assistant"}
      </button>

      <section
        id="chat-panel"
        role="dialog"
        aria-labelledby="chat-title"
        hidden={!open}
        onKeyDown={(event) => event.key === "Escape" && close()}
        // From the sm breakpoint up, the height leaves room for the top bar, which wraps below lg.
        // On short windows the panel takes the launcher's place, so the conversation keeps its space.
        className="chat-panel fixed inset-x-2 bottom-2 top-16 flex flex-col rounded-lg border-2 border-navy bg-paper shadow-2xl [--chat-bottom:6rem] [--top-bar:6.5rem] [&[hidden]]:hidden sm:inset-x-auto sm:bottom-(--chat-bottom) sm:right-6 sm:top-auto sm:h-[min(38rem,calc(100dvh-var(--chat-bottom)-var(--top-bar)))] sm:w-96 lg:[--top-bar:4rem] [@media(max-height:40rem)]:[--chat-bottom:1rem]"
      >
        <div className="on-dark rounded-t-md bg-navy px-4 py-3 text-paper">
          <div className="flex items-center justify-between gap-3">
            <h2 id="chat-title" className="text-lg font-bold">
              AI assistant
            </h2>
            <div className="flex gap-4 text-base">
              {messages.length > 0 && (
                <button
                  type="button"
                  aria-disabled={sending}
                  onClick={startOver}
                  className="min-h-9 text-link hover:text-amber"
                >
                  New chat
                </button>
              )}
              <button
                type="button"
                onClick={close}
                className="min-h-9 text-link hover:text-amber"
              >
                Close
              </button>
            </div>
          </div>
          <p className="mt-1 text-sm leading-snug">
            AI demo for adults 18+, powered by Google Gemini. Google may review and use messages to
            improve its products, so don&apos;t enter real personal data.
          </p>
        </div>

        <div
          ref={logRef}
          role="log"
          aria-label="Conversation"
          tabIndex={0}
          onScroll={trackPosition}
          className="grow overflow-y-auto overscroll-contain text-base leading-normal"
        >
          <div ref={contentRef} className="space-y-3 p-4">
            <p>Hi, I&apos;m an AI assistant. Tell me what&apos;s going on, in English or Spanish.</p>
            {messages.map((message, index) => (
              <Message key={index} message={message} />
            ))}
            {sending && (
              <p className="text-slate">
                Writing a reply
                <span aria-hidden="true" className="typing">
                  <span>.</span>
                  <span>.</span>
                  <span>.</span>
                </span>
              </p>
            )}
            {error && (
              <div className="rounded-md border-2 border-rust bg-white p-3">
                <p className="font-semibold">{error}</p>
                <div className="mt-2 flex flex-wrap gap-x-5">
                  <a
                    href="#quote"
                    onClick={() => setOpen(false)}
                    className="py-1 font-bold text-rust text-link hover:text-rust-dark"
                  >
                    Go to the quote form
                  </a>
                  <button
                    type="button"
                    onClick={retry}
                    className="py-1 font-bold text-link"
                  >
                    Try again
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {messages.length === 0 && (
          <ul aria-label="Suggested messages" className="flex flex-wrap gap-2 px-4 pb-3">
            {STARTERS.map(({ text, lang }) => (
              <li key={text}>
                <button
                  type="button"
                  lang={lang}
                  onClick={() => send(text)}
                  className="min-h-9 rounded-md border border-slate bg-white px-3 py-1 text-left text-base hover:border-navy hover:bg-sand active:bg-line"
                >
                  {text}
                </button>
              </li>
            ))}
          </ul>
        )}

        <form
          onSubmit={(event) => {
            event.preventDefault();
            send(draft);
          }}
          className="flex gap-2 border-t border-line p-3"
        >
          <label htmlFor="chat-input" className="sr-only">
            Your message
          </label>
          <input
            ref={inputRef}
            id="chat-input"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={MAX_USER_CHARS}
            autoComplete="off"
            placeholder="Type a message"
            className="field min-w-0 text-base placeholder:text-slate"
          />
          <button type="submit" aria-disabled={sending} className="btn-primary px-4 text-base">
            Send
          </button>
        </form>
      </section>
    </div>
  );
}

function Message({ message }) {
  const { role, text, safety, lead, delivery } = message;

  if (role === "user") {
    return (
      <p className="ml-8 whitespace-pre-wrap rounded-md bg-navy px-3 py-2 text-white wrap-anywhere">
        <span className="sr-only">You: </span>
        {text}
      </p>
    );
  }

  return (
    <div
      className={`mr-4 rounded-md border bg-white px-3 py-2 ${safety ? "border-2 border-rust" : "border-line"}`}
    >
      {safety && (
        <p lang={safety} className="font-bold text-rust">
          {SAFETY_TITLES[safety]}
        </p>
      )}
      <p lang={safety} className="whitespace-pre-wrap wrap-anywhere">
        <span lang="en" className="sr-only">
          Assistant:{" "}
        </span>
        {text}
      </p>
      {delivery && (
        <div className="mt-3 border-t border-line pt-3">
          <DeliveryBadge delivery={delivery} />
          <p className="mt-1 font-semibold">
            {labelFor(SERVICES, lead.serviceType)}, ZIP {lead.zipCode}
          </p>
          <InspectorButton
            leadId={lead.id}
            className="mt-1 py-1 font-bold text-rust text-link hover:text-rust-dark"
          >
            View payload
          </InspectorButton>
        </div>
      )}
    </div>
  );
}
