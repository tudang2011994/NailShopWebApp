'use client';
import { useState, useRef, useEffect } from "react";
import { FLOW, START, nextStep, designRequest, pinterestButton, AFTER_DESIGN, AFTER_ANSWER } from "@/lib/chatFlow";

// A bot message for a step of the clickable menu
function stepMessage(id) {
  return { role: "model", text: FLOW[id].text, options: FLOW[id].options, step: id };
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([stepMessage(START)]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  // What the customer picked so far in the design finder (service, shape, color...)
  const [choices, setChoices] = useState({});
  // Earlier steps, so "Back" can return to them: [{ step, choices }]
  const [trail, setTrail] = useState([]);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to the newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const last = messages[messages.length - 1];

  // Ask the AI. `text` appears as the customer's message, `followUp` are the buttons under the answer.
  async function askAI(text, followUp) {
    if (loading) return;
    // Skip the greeting, and send only role + text (images and buttons stay in the browser)
    const history = messages.slice(1).map(({ role, text }) => ({ role, text }));
    setMessages((prev) => [...prev, { role: "user", text }]);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ history, message: text }),
      });
      const data = await res.json();
      const reply = res.ok ? data.reply : "Sorry, something went wrong. Please call the salon at (619) 463-1064.";
      const images = res.ok ? data.images || [] : [];
      setMessages((prev) => [...prev, { role: "model", text: reply, images, options: followUp }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "model", text: "Connection error. Please try again.", options: AFTER_ANSWER },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function sendMessage(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    askAI(text, AFTER_ANSWER);
  }

  // Customer tapped a menu button
  function pick(option) {
    if (loading) return;
    const updated = option.set ? { ...choices, ...option.set } : choices;
    if (last.step) setTrail((t) => [...t, { step: last.step, choices }]);
    setChoices(updated);

    if (option.search) {
      askAI(designRequest(updated), [...AFTER_DESIGN, pinterestButton(updated)]);
      return;
    }
    const id = nextStep(option, updated);
    if (id === START) {
      startOver();
      return;
    }
    setMessages((prev) => [...prev, { role: "user", text: option.label }, stepMessage(id)]);
  }

  function goBack() {
    const prev = trail[trail.length - 1];
    if (!prev || loading) return;
    setTrail((t) => t.slice(0, -1));
    setChoices(prev.choices);
    setMessages((m) => [...m, { role: "user", text: "⬅ Back" }, stepMessage(prev.step)]);
  }

  function startOver() {
    if (loading) return;
    setTrail([]);
    setChoices({});
    setMessages((m) => [...m, { role: "user", text: "🏠 Start over" }, stepMessage(START)]);
  }

  const chipClass =
    "px-3 py-1.5 rounded-full border border-pink-400 text-pink-600 text-xs bg-white hover:bg-pink-50 text-left";

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open && (
        <div className="mb-3 w-[22rem] max-w-[calc(100vw-2rem)] h-[32rem] max-h-[calc(100vh-6rem)] bg-white rounded-xl shadow-2xl flex flex-col overflow-hidden border">
          <div className="bg-pink-500 text-white px-4 py-3 flex justify-between items-center">
            <span className="font-semibold">Bee You Assistant</span>
            <button onClick={() => setOpen(false)} aria-label="Close chat">✕</button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {messages.map((m, i) => (
              <div key={i} className="space-y-2">
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-lg text-sm whitespace-pre-wrap ${
                    m.role === "user" ? "ml-auto w-fit bg-pink-500 text-white" : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {m.text}
                </div>

                {/* Gallery photos under the bot's message. Tap to open full size. */}
                {m.images?.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 max-w-[90%]">
                    {m.images.map((src) => (
                      <a key={src} href={src} target="_blank" rel="noopener noreferrer">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt="Nail design idea"
                          loading="lazy"
                          onLoad={() => bottomRef.current?.scrollIntoView({ behavior: "smooth" })}
                          className="w-full h-28 object-cover rounded-lg border"
                        />
                      </a>
                    ))}
                  </div>
                )}

                {/* Buttons: only under the newest message, so old ones can't be tapped */}
                {i === messages.length - 1 && !loading && (
                  <div className="flex flex-wrap gap-1.5">
                    {m.options?.map((o) =>
                      o.link ? (
                        <a
                          key={o.label}
                          href={o.link}
                          target={/^(\/|tel:|sms:)/.test(o.link) ? undefined : "_blank"}
                          rel="noopener noreferrer"
                          className={chipClass}
                        >
                          {o.label}
                        </a>
                      ) : (
                        <button key={o.label} onClick={() => pick(o)} className={chipClass}>
                          {o.label}
                        </button>
                      )
                    )}
                    {trail.length > 0 && m.step && (
                      <button onClick={goBack} className={`${chipClass} border-gray-300 text-gray-500`}>
                        ⬅ Back
                      </button>
                    )}
                    {m.step !== START && (
                      <button onClick={startOver} className={`${chipClass} border-gray-300 text-gray-500`}>
                        🏠 Start over
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
            {loading && <div className="text-sm text-gray-400">Typing...</div>}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={sendMessage} className="border-t p-2 flex gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tap a button or type a question..."
              maxLength={1000}
              className="flex-1 border rounded-lg px-3 py-2 text-sm outline-none focus:border-pink-500"
            />
            <button disabled={loading} className="bg-pink-500 text-white px-3 rounded-lg text-sm disabled:opacity-50">
              Send
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen(!open)}
        className="ml-auto block w-14 h-14 rounded-full bg-pink-500 text-white text-2xl shadow-lg"
        aria-label="Open chat"
      >
        💬
      </button>
    </div>
  );
}
