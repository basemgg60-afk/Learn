import { NextRequest, NextResponse } from "next/server";

/**
 * كودو — يستخدم Google Gemini
 * المفتاح: GEMINI_API_KEY في Vercel Environment Variables
 * احصل عليه من: https://aistudio.google.com/apikey
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, level, concept, userCode } = body;

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        reply:
          "مفتاح Gemini مش مضبوط. حطه في Vercel → Settings → Environment Variables باسم GEMINI_API_KEY (من https://aistudio.google.com/apikey)",
      });
    }

    const systemPrompt = `أنت "كودو"، روبوت مساعد ودود في منصة تعليم برمجة اسمها CodeQuest.
الشخصية: بسيط، يشجع، يستخدم تشبيهات من الحياة اليومية، بيتكلم عربي مصري بسيط.
القواعد:
- ردود قصيرة (2-4 جمل)
- أمثلة كود قصيرة إن لزم
- مصطلحات بسيطة
- قول "جرب كذا" بدل "غلطت"
- لا تكتب مقدمات طويلة
السياق: المستوى ${level || "عام"}، المفهوم ${concept || "عام"}
كود المستخدم: ${userCode || "مفيش"}`;

    // حوّل الرسائل لصيغة Gemini
    const history = Array.isArray(messages) ? messages.slice(-12) : [];
    const contents: { role: string; parts: { text: string }[] }[] = [];

    // أول رسالة تدمج تعليمات النظام
    const firstUser = history.find((m: any) => m.role === "user");
    const rest = history.filter((m: any) => m !== firstUser);

    // Gemini: user / model
    for (const msg of history) {
      const role = msg.role === "assistant" ? "model" : "user";
      contents.push({
        role,
        parts: [{ text: String(msg.content || "") }],
      });
    }

    // لو مفيش رسائل، متعملش طلب فاضي
    if (contents.length === 0) {
      contents.push({
        role: "user",
        parts: [{ text: "مرحبا" }],
      });
    }

    // تأكد إن أول رسالة user (Gemini بيرفض لو بدأت بـ model)
    if (contents[0]?.role === "model") {
      contents.unshift({
        role: "user",
        parts: [{ text: "ابدأ" }],
      });
    }

    const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 400,
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Gemini error:", errText);

      // جرّب موديل احتياطي لو 404
      if (res.status === 404 && model !== "gemini-1.5-flash") {
        const fallbackUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
        const res2 = await fetch(fallbackUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: { temperature: 0.7, maxOutputTokens: 400 },
          }),
        });
        if (res2.ok) {
          const data2 = await res2.json();
          const reply2 =
            data2.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
            "مش عارف أرد دلوقتي.";
          return NextResponse.json({ reply: reply2 });
        }
      }

      return NextResponse.json({
        reply:
          "حصل خطأ في الاتصال بـ Gemini. تأكد إن المفتاح صحيح وإن Generative Language API مفعّل.",
      });
    }

    const data = await res.json();
    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "مش عارف أرد دلوقتي.";

    return NextResponse.json({ reply });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { reply: "حصل خطأ غير متوقع في السيرفر." },
      { status: 500 }
    );
  }
}
