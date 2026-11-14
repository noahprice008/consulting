import { useEffect, useRef, useState } from "react";
import { MessageSquare, Send, X } from "lucide-react";
import { useChat } from "@/components/chat-provider";
import { useLocalizedPrice } from "@/hooks/use-currency";
import {
  chatbotContactTestWebhook,
  chatbotContactProductionWebhook,
  sendToBothEndpoints,
} from "@/lib/webhooks";

type Msg = { role: "bot" | "user"; text: string; link?: { label: string; href: string } | undefined };

type Entry = { keys: string[]; answer: string; link?: { label: string; href: string } };

const KB: Entry[] = [
  {
    keys: ["what is elevex", "about", "who are you", "company", "elevex do", "tagline"],
    answer:
      "ELEVEX builds websites, automations and AI for small businesses — then hosts them, looks after them and explains everything in plain English. You see a free preview of your homepage before you pay anything.",
    link: { label: "See what we do →", href: "/#solutions" },
  },
  {
    keys: ["service", "what do you offer", "solutions", "website", "automation", "ai", "lead generation", "integration"],
    answer:
      "Websites that win you work, automations that take admin off your desk, AI assistants that answer customers day and night, and connections between the tools you already use.",
    link: { label: "Explore solutions →", href: "/#solutions" },
  },
  {
    keys: ["who do you work with", "industry", "industries", "tradesmen", "tradesman", "consultant", "clients", "property", "clinic", "security"],
    answer:
      "Mostly tradespeople, consultants, security and facilities firms, wellness studios and clinics, and property managers — but any small business with too much admin is a good fit.",
    link: { label: "Who we work with →", href: "/#solutions" },
  },
  {
    keys: ["how it works", "process", "steps", "deliver", "timeline", "how long", "how fast"],
    answer:
      "1) A few simple questions, and your price appears on the page. 2) We build you a free preview. 3) A short video call, where we put it on the screen and walk through it together, and confirm the price. 4) You pay the build fee, which includes your first month, and we build. 5) 30-day settle-in with unlimited small changes.",
    link: { label: "How it works →", href: "/how-it-works" },
  },
  {
    keys: ["guarantee", "risk", "refund", "money back", "trial", "free"],
    answer:
      "The preview and the call are both free. We show you the preview on the call, you decide afterwards. If what we launch doesn't do what we agreed in writing, and we can't fix it within 14 days, we refund your build fee.",
    link: { label: "Start a free preview →", href: "/#consultation" },
  },
  {
    keys: ["cancel", "contract", "minimum", "leave", "export", "own", "ownership"],
    answer:
      "There is no contract. Once your first month is paid you can stop whenever you like and you will not be charged again. Your domain, content and data are always yours, and we hand you a copy of everything. Founding clients pay their first 3 months up front instead of a build fee, so they stay for those three months.",
  },
  {
    keys: ["price", "pricing", "cost", "how much", "plan", "monthly", "fee", "package"],
    answer:
      "Apps: Simple £390 / $490 to build + £65 / $79 a month. Standard £1,030 / $1,290 + £119 / $149 a month. Complete £1,990 / $2,490 + £239 / $299 a month. Social media: Basic £150 / $190 + £159 / $199 a month. Plus £230 / $290 + £279 / $349 a month. Full £390 / $490 + £439 / $549 a month. Websites: Launch £395 / $495 + £119 / $149 a month. Grow £995 / $1,245 + £279 / $349 a month. Scale £1,950 / $2,450 + £549 / $690 a month. Every build fee includes your first month. Prices exclude any applicable taxes.",
    link: { label: "See pricing →", href: "/pricing" },
  },
  {
    keys: ["contact", "email", "phone", "call", "reach", "sales", "support"],
    answer:
      "Sales: sales@elevex.digital • Info: info@elevex.digital • Support: support@elevex.digital",
    link: { label: "Start a free preview →", href: "/#consultation" },
  },
  {
    keys: ["form", "intake", "demo", "preview", "get started", "sign up", "book"],
    answer:
      "Start with the short form — it takes about a minute and there's no sales pressure. You'll see your price as you answer. Then we build your free preview and email you to book a short video call, where we show it to you.",
    link: { label: "Open the form →", href: "/#consultation" },
  },
];

const FALLBACK =
  "I can only help with questions about ELEVEX — want me to connect you with our sales team instead?";

const GREETING: Msg = {
  role: "bot",
  text: "Hi, I'm the ELEVEX assistant. Ask me about our services, pricing, timelines or our guarantee.",
};

const SUGGESTIONS = ["What does ELEVEX do?", "How much does it cost?", "What's the guarantee?"];

function findAnswer(input: string): Msg {
  const q = input.toLowerCase();
  let best: { entry: Entry; score: number } | null = null;
  for (const entry of KB) {
    let score = 0;
    for (const key of entry.keys) if (q.includes(key)) score = Math.max(score, key.length);
    if (score && (!best || score > best.score)) best = { entry, score };
  }
  if (!best) return { role: "bot", text: FALLBACK };
  return { role: "bot", text: best.entry.answer, link: best.entry.link };
}

export function AiChatWidget() {
  const { open, setOpen } = useChat();
  const { text } = useLocalizedPrice();
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"chat" | "lead">("chat");
  const [lead, setLead] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);
  const [leadError, setLeadError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open, mode]);

  const send = (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text }, findAnswer(text)]);
  };

  const submitLead = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!lead.name.trim() || /^\S+@\S+\.\S+$/.test(lead.email)) {
      setLeadError("Please add your name and a valid email.");
      return;
    }
    setLeadError("");
    setSending(true);
    try {
      const payload = {
        name: lead.name,
        email: lead.email,
        message: lead.message,
        pageContext: typeof window !== "undefined" ? window.location.href : "",
      };
      const [testResponse, productionResponse] = await sendToBothEndpoints(
        chatbotContactTestWebhook,
        chatbotContactProductionWebhook,
        payload,
        { swallowErrors: false },
      );
      const primaryResponse = productionResponse ?? testResponse;
      let confirmation = "Thanks! Our sales team will reach out shortly.";
      if (primaryResponse) {
        try {
          const data = (await primaryResponse.clone().json()) as { message?: string; reply?: string };
          confirmation = data.message || data.reply || confirmation;
        } catch {
          const text = (await primaryResponse.text()).trim();
          if (text && text.length < 300) confirmation = text;
        }
      }
      setMode("chat");
      setLead({ name: "", email: "", message: "" });
      setMessages((prev) => [...prev, { role: "bot", text: confirmation }]);
    } catch {
      setLeadError("Something went wrong. Please email sales@elevex.digital.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {open && (
        <div className="fixed bottom-4 right-4 z-[60] flex h-[min(560px,75vh)] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-xl border border-electric/25 bg-navy shadow-2xl">
          <div className="flex items-center gap-3 border-b border-cloud/10 bg-navy px-4 py-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-electric/10">
              <MessageSquare className="h-4 w-4 text-electric" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-extrabold text-cloud">
                ELEV<span className="text-electric">EX</span> Assistant
              </p>
              <p className="text-xs font-semibold text-cloud/50">Answers about ELEVEX only</p>
            </div>
            <button type="button" aria-label="Close chat" onClick={() => setOpen(false)} className="rounded-md p-1.5 text-cloud/60 transition-colors hover:bg-cloud/10 hover:text-electric">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((msg, index) => (
              <div key={index} className={msg.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div className={`max-w-[85%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${msg.role === "user" ? "bg-electric font-semibold text-navy" : "bg-cloud/8 text-cloud/85 ring-1 ring-cloud/10"}`}>
                  <p>{text(msg.text)}</p>
                  {msg.link && (
                    <a href={msg.link.href} onClick={() => setOpen(false)} className="mt-2 inline-block text-xs font-extrabold text-electric hover:underline">
                      {msg.link.label}
                    </a>
                  )}
                </div>
              </div>
            ))}

            {mode === "chat" && messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((suggestion) => (
                  <button key={suggestion} type="button" onClick={() => send(suggestion)} className="rounded-full border border-cloud/15 px-3 py-1.5 text-xs font-semibold text-cloud/70 transition-colors hover:border-electric hover:text-electric">
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            {mode === "lead" && (
              <form onSubmit={submitLead} className="rounded-lg border border-electric/25 bg-cloud/5 p-3.5">
                <p className="text-xs font-extrabold uppercase tracking-wide text-electric">Request a call from sales</p>
                <input value={lead.name} onChange={(e) => setLead({ ...lead, name: e.target.value })} placeholder="Your name" className="mt-3 w-full rounded-md border border-cloud/15 bg-navy px-3 py-2 text-sm text-cloud placeholder:text-cloud/40 focus:border-electric focus:outline-none" />
                <input value={lead.email} onChange={(e) => setLead({ ...lead, email: e.target.value })} placeholder="Email address" className="mt-2 w-full rounded-md border border-cloud/15 bg-navy px-3 py-2 text-sm text-cloud placeholder:text-cloud/40 focus:border-electric focus:outline-none" />
                <textarea value={lead.message} onChange={(e) => setLead({ ...lead, message: e.target.value })} rows={3} placeholder="What would you like to discuss?" className="mt-2 w-full rounded-md border border-cloud/15 bg-navy px-3 py-2 text-sm text-cloud placeholder:text-cloud/40 focus:border-electric focus:outline-none" />
                {leadError && <p className="mt-2 text-xs font-semibold text-red-400">{leadError}</p>}
                <div className="mt-3 flex gap-2">
                  <button type="submit" disabled={sending} className="rounded-md bg-electric px-3 py-2 text-xs font-extrabold text-navy transition-opacity hover:opacity-90 disabled:opacity-60">
                    {sending ? "Sending…" : "Send request"}
                  </button>
                  <button type="button" onClick={() => setMode("chat")} className="rounded-md px-3 py-2 text-xs font-bold text-cloud/60 hover:text-cloud">
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="border-t border-cloud/10 px-4 py-3">
            {mode === "chat" && (
              <button type="button" onClick={() => setMode("lead")} className="mb-2 text-xs font-extrabold text-electric hover:underline">
                Request a call from sales →
              </button>
            )}
            <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-center gap-2">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about ELEVEX…" aria-label="Message" className="flex-1 rounded-md border border-cloud/15 bg-cloud/5 px-3 py-2 text-sm text-cloud placeholder:text-cloud/40 focus:border-electric focus:outline-none" />
              <button type="submit" aria-label="Send message" className="rounded-md bg-electric p-2 text-navy transition-opacity hover:opacity-90">
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
