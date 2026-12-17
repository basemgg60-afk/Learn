"use client";

import { useState, useRef, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Kodo from "@/components/Kodo";
import { Send } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function AskKodoPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "أهلاً! أنا كودو 👋 اسألني أي حاجة عن البرمجة، أو ابعتلي كود عايزني أشرحهولك.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;

    const userContent = input.trim();
    setInput("");
    setMessages((m) => [...m, { role: "user", content: userContent }]);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            ...messages
              .filter((m) => m.role !== "assistant" || messages.indexOf(m) > 0)
              .map((m) => ({
                role: m.role === "assistant" ? "assistant" : "user",
                content: m.content,
              })),
            { role: "user", content: userContent },
          ],
        }),
      });

      const data = await res.json();
      setMessages((m) => [
        ...m,
        { role: "assistant", content: data.reply || "مش قادر أرد دلوقتي." },
      ]);
    } catch {
      // Fallback replies if API fails
      const fallbacks = [
        "سؤال حلو! جرب تفكر في الموضوع كأنه خطوات وصفة أكل.",
        "الكود ده شكله كويس. جرب تضيف print عشان تشوف القيم وهي بتتغير.",
        "مش فاهم كويس... ابعتلي جزء من الكود أو وضّح أكتر.",
        "الفكرة إنك تقسم المشكلة لأجزاء صغيرة. ابدأ بأصغر حاجة تشتغل.",
        "لو فيه خطأ، اقرأ الرسالة كويس — غالباً بتقول بالظبط فين المشكلة.",
      ];
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: fallbacks[Math.floor(Math.random() * fallbacks.length)],
        },
      ]);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6 flex flex-col">
        <div className="flex items-center gap-3 mb-6">
          <Kodo size={48} mood="happy" />
          <div>
            <h1 className="font-cairo text-xl font-bold">اسأل كودو</h1>
            <p className="text-text-secondary text-sm">
              مساعدك الذكي في البرمجة
            </p>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto mb-4 max-h-[60vh]">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex gap-3 ${
                msg.role === "user" ? "flex-row-reverse" : ""
              }`}
            >
              {msg.role === "assistant" && <Kodo size={32} />}
              <div
                className={`rounded-card px-4 py-3 text-sm max-w-[80%] leading-relaxed ${
                  msg.role === "user"
                    ? "bg-lemon text-black"
                    : "bg-bg-card border border-border"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3">
              <Kodo size={32} mood="thinking" />
              <div className="bg-bg-card border border-border rounded-card px-4 py-3 text-sm text-text-secondary">
                بفكر...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="flex gap-2">
          <input
            className="input flex-1"
            placeholder="اسأل كودو أي حاجة..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            className="btn btn-primary px-4 disabled:opacity-40"
          >
            <Send size={18} />
          </button>
        </div>

        <p className="text-xs text-text-secondary text-center mt-3 opacity-60">
          لو حطيت GEMINI_API_KEY في Vercel هيرد كودو بذكاء حقيقي (Gemini)
        </p>
      </main>
    </div>
  );
}
