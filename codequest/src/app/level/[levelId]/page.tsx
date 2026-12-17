"use client";

import { use, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import Kodo from "@/components/Kodo";
import { getLessonById, getPathForLesson } from "@/data/lessons";
import { useProgressStore } from "@/store/useProgressStore";
import { Play, Check, Lightbulb, ArrowRight, RotateCcw } from "lucide-react";
import confetti from "canvas-confetti";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="h-64 bg-bg-elevated rounded-card animate-pulse" />
  ),
});

type Phase = "explain" | "play" | "success";

export default function LevelPage({
  params,
}: {
  params: Promise<{ levelId: string }>;
}) {
  const { levelId } = use(params);
  const lesson = getLessonById(levelId);
  const path = getPathForLesson(levelId);
  const { completeLesson, addXp, completedLessons } = useProgressStore();

  const [phase, setPhase] = useState<Phase>("explain");
  const [explainStep, setExplainStep] = useState(0);
  const [code, setCode] = useState("");
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);
  const [hintIndex, setHintIndex] = useState(-1);
  const [pyodide, setPyodide] = useState<any>(null);
  const [pyodideLoading, setPyodideLoading] = useState(false);

  const isPython = levelId.startsWith("python");
  const isJs = levelId.startsWith("js");
  const isCpp = levelId.startsWith("cpp");
  // Java lessons are under cpp path with higher ids / contain System.out
  const isJava = isCpp && (levelId >= "cpp-08" || levelId.includes("java"));
  const editorLang = isJs ? "javascript" : isJava ? "java" : isCpp ? "cpp" : "python";
  const alreadyDone = completedLessons.includes(levelId);

  useEffect(() => {
    if (lesson) setCode(lesson.starterCode);
  }, [lesson]);

  const loadPyodide = useCallback(async () => {
    if (pyodide) return pyodide;
    setPyodideLoading(true);
    try {
      // @ts-ignore
      const mod = await import(
        /* webpackIgnore: true */ "https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.mjs"
      );
      const py = await mod.loadPyodide({
        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.2/full/",
      });
      setPyodide(py);
      setPyodideLoading(false);
      return py;
    } catch (err) {
      console.error(err);
      setPyodideLoading(false);
      return null;
    }
  }, [pyodide]);

  const runPython = async (codeToRun: string): Promise<string> => {
    const py = await loadPyodide();
    if (!py) return "خطأ في تحميل محرك Python. حاول تاني.";
    py.runPython(`
import sys
from io import StringIO
sys.stdout = StringIO()
`);
    try {
      py.runPython(codeToRun);
      return (py.runPython("sys.stdout.getvalue()") as string) || "(مفيش إخراج)";
    } catch (err: any) {
      return `خطأ: ${err.message || err}`;
    }
  };

  const runJs = (codeToRun: string): string => {
    try {
      const logs: string[] = [];
      const fakeConsole = {
        log: (...args: any[]) => logs.push(args.map(String).join(" ")),
        error: (...args: any[]) => logs.push(args.map(String).join(" ")),
        warn: (...args: any[]) => logs.push(args.map(String).join(" ")),
      };
      // eslint-disable-next-line no-new-func
      const fn = new Function("console", codeToRun);
      fn(fakeConsole);
      return logs.length ? logs.join("\n") : "(مفيش إخراج)";
    } catch (err: any) {
      return `خطأ: ${err.message || err}`;
    }
  };

  // C++/Java: lightweight browser simulation (Judge0 later)
  const runCpp = (codeToRun: string, expected: string): string => {
    const isJavaCode = codeToRun.includes("System.out") || codeToRun.includes("public class");
    const hasMain = codeToRun.includes("main");
    const hasOutput = isJavaCode
      ? codeToRun.includes("System.out")
      : codeToRun.includes("cout");
    const hasExpected =
      codeToRun.includes(`"${expected}"`) ||
      expected.split("\n").every((line) => !line || codeToRun.includes(`"${line}"`));

    if (!hasMain) {
      return isJavaCode
        ? "تأكد من وجود public static void main"
        : "تأكد إنك كاتب دالة main";
    }
    if (!isJavaCode && !codeToRun.includes("iostream")) {
      return "تأكد من #include <iostream>";
    }
    if (!hasOutput) {
      return isJavaCode
        ? "استخدم System.out.println للطباعة"
        : "استخدم std::cout عشان تطبع";
    }
    if (hasExpected) {
      return expected;
    }
    const lang = isJavaCode ? "Java" : "C++";
    return `(محاكاة ${lang})\nتأكد إنك بتطبع بالظبط: ${expected}\n\nملاحظة: التشغيل الحقيقي يحتاج Judge0 API.`;
  };

  const execute = async (codeToRun: string): Promise<string> => {
    if (isPython) return runPython(codeToRun);
    if (isJs) return runJs(codeToRun);
    if (isCpp) return runCpp(codeToRun, lesson?.expectedOutput || "");
    return "لغة غير مدعومة حالياً";
  };

  const runCode = async () => {
    if (!lesson) return;
    setRunning(true);
    setOutput("");
    const result = await execute(code);
    setOutput(result);
    setRunning(false);
  };

  const checkCode = async () => {
    if (!lesson) return;
    setRunning(true);
    setOutput("");

    const result = await execute(code);
    const cleaned = result.trim();
    const expected = lesson.expectedOutput.trim();

    setOutput(cleaned);

    // Success if output matches expected, or for C++ if simulation returned expected
    if (cleaned === expected || (isCpp && cleaned === expected)) {
      setPhase("success");
      if (!alreadyDone) {
        completeLesson(lesson.id);
        addXp(lesson.xpReward);
      }
      confetti({
        particleCount: 140,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#D4FF00", "#A8CC00", "#F5F5F5", "#ffffff"],
      });
    } else if (!cleaned.startsWith("خطأ") && !cleaned.startsWith("تأكد") && !cleaned.startsWith("(محاكاة")) {
      setOutput(cleaned + `\n\n───\nالمتوقع:\n${expected}`);
    } else if (isCpp && cleaned !== expected) {
      setOutput(cleaned + `\n\n───\nالمتوقع:\n${expected}`);
    }

    setRunning(false);
  };

  if (!lesson) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <p className="text-text-secondary">المستوى غير موجود</p>
      </div>
    );
  }

  const explainParts = [
    { title: "الجملة الواحدة", content: lesson.explanation.definition },
    {
      title: "المثال",
      content: null as string | null,
      code: lesson.explanation.example.code,
      output: lesson.explanation.example.output,
    },
    { title: "التشبيه", content: lesson.explanation.analogy },
    ...(lesson.explanation.warning
      ? [{ title: "تحذير", content: lesson.explanation.warning }]
      : []),
  ];

  if (phase === "explain") {
    return (
      <div className="min-h-screen bg-bg-primary">
        <Navbar />
        <main className="max-w-2xl mx-auto px-4 py-10">
          <div className="flex items-center gap-3 mb-8">
            <Kodo size={56} mood="thinking" />
            <div>
              <div className="text-xs text-text-secondary">
                {path?.name} · {lesson.concept}
              </div>
              <h1 className="font-cairo text-xl font-bold">{lesson.title}</h1>
            </div>
          </div>

          <div className="card mb-6 min-h-[160px]">
            <div className="text-xs text-lemon mb-2 font-medium">
              {explainParts[explainStep].title}
            </div>
            {explainParts[explainStep].content && (
              <p className="text-lg leading-relaxed">
                {explainParts[explainStep].content}
              </p>
            )}
            {explainParts[explainStep].code && (
              <div className="mt-2">
                <pre className="bg-bg-elevated rounded-field p-4 font-mono text-sm overflow-x-auto text-left" dir="ltr">
                  <code>{explainParts[explainStep].code}</code>
                </pre>
                <div className="mt-2 text-sm text-text-secondary">
                  النتيجة:{" "}
                  <span className="text-lemon font-mono">
                    {explainParts[explainStep].output}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-center gap-2 mb-6">
            {explainParts.map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-colors ${
                  i === explainStep ? "bg-lemon" : "bg-border"
                }`}
              />
            ))}
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setExplainStep(Math.max(0, explainStep - 1))}
              disabled={explainStep === 0}
              className="btn btn-ghost disabled:opacity-30"
            >
              السابق
            </button>
            {explainStep < explainParts.length - 1 ? (
              <button
                onClick={() => setExplainStep(explainStep + 1)}
                className="btn btn-primary"
              >
                التالي
              </button>
            ) : (
              <button
                onClick={() => setPhase("play")}
                className="btn btn-primary flex items-center gap-2"
              >
                يلا نلعب
                <ArrowRight size={18} />
              </button>
            )}
          </div>
        </main>
      </div>
    );
  }

  if (phase === "success") {
    const nextLesson = path?.lessons.find(
      (l) => !completedLessons.includes(l.id) && l.id !== lesson.id
    );
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <Kodo size={100} mood="excited" className="mx-auto mb-6" />
          <h1 className="font-cairo text-3xl font-bold text-lemon mb-2">
            برافو! 🎉
          </h1>
          <p className="text-text-secondary mb-1">حليت المستوى بنجاح</p>
          <p className="text-lemon font-cairo font-bold text-xl mb-8">
            +{lesson.xpReward} XP
          </p>
          <div className="flex flex-col gap-3">
            {nextLesson && (
              <Link href={`/level/${nextLesson.id}`} className="btn btn-primary">
                المستوى التالي ←
              </Link>
            )}
            <Link href="/dashboard" className="btn btn-outline">
              رجوع للوحة التحكم
            </Link>
            <button
              onClick={() => {
                setPhase("play");
                setCode(lesson.starterCode);
                setOutput("");
                setHintIndex(-1);
              }}
              className="btn btn-ghost text-sm"
            >
              أعد المحاولة
            </button>
          </div>
        </div>
      </div>
    );
  }

  // PLAY
  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      <Navbar />

      <div className="border-b border-border bg-bg-secondary px-4 py-2">
        <div className="max-w-5xl mx-auto flex items-center justify-between text-sm">
          <div className="flex items-center gap-3">
            <span className="text-text-secondary">{lesson.concept}</span>
            <span className="text-border">|</span>
            <span className="text-lemon">{lesson.xpReward} XP</span>
            {isJs && (
              <>
                <span className="text-border">|</span>
                <span className="text-xs text-yellow-400">JavaScript</span>
              </>
            )}
            {isCpp && !isJava && (
              <>
                <span className="text-border">|</span>
                <span className="text-xs text-blue-400">C++</span>
              </>
            )}
            {isJava && (
              <>
                <span className="text-border">|</span>
                <span className="text-xs text-orange-400">Java</span>
              </>
            )}
          </div>
          <Link
            href="/dashboard"
            className="text-text-secondary hover:text-lemon transition-colors"
          >
            خروج
          </Link>
        </div>
      </div>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6 grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="card">
            <div className="flex items-start gap-3 mb-3">
              <Kodo size={48} mood="happy" />
              <div>
                <div className="text-xs text-lemon mb-1">المهمة</div>
                <p className="text-sm leading-relaxed">{lesson.story}</p>
              </div>
            </div>
            <div className="bg-bg-elevated rounded-field p-3 text-sm">
              <span className="text-text-secondary">الهدف: </span>
              {lesson.goal}
            </div>
            {isCpp && (
              <p className="text-xs text-text-secondary mt-3 opacity-70">
                ملاحظة: تشغيل C++ حالياً محاكاة (بدون compiler حقيقي). اكتب الكود الصح وهيتقبل.
              </p>
            )}
          </div>

          <div className="card">
            <button
              onClick={() =>
                setHintIndex((h) => Math.min(h + 1, lesson.hints.length - 1))
              }
              disabled={hintIndex >= lesson.hints.length - 1}
              className="btn btn-ghost w-full flex items-center justify-center gap-2 text-sm disabled:opacity-40"
            >
              <Lightbulb size={16} />
              {hintIndex < 0
                ? "عايز تلميح؟"
                : hintIndex < lesson.hints.length - 1
                ? "تلميح تاني"
                : "آخر تلميح"}
            </button>
            {hintIndex >= 0 && (
              <div className="mt-3 p-3 bg-lemon/10 border border-lemon/20 rounded-field text-sm">
                {lesson.hints[hintIndex]}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-3 space-y-4">
          <div className="card p-0 overflow-hidden">
            <div className="px-4 py-2 border-b border-border flex items-center justify-between">
              <span className="text-xs text-text-secondary font-mono">
                {isJs ? "script.js" : isJava ? "Main.java" : isCpp ? "main.cpp" : "main.py"}
              </span>
              <button
                onClick={() => {
                  setCode(lesson.starterCode);
                  setOutput("");
                }}
                className="text-text-secondary hover:text-lemon transition-colors"
                title="إعادة تعيين"
              >
                <RotateCcw size={14} />
              </button>
            </div>
            <MonacoEditor
              height="280px"
              language={editorLang}
              theme="vs-dark"
              value={code}
              onChange={(v) => setCode(v || "")}
              options={{
                fontSize: 14,
                fontFamily: "JetBrains Mono, monospace",
                minimap: { enabled: false },
                padding: { top: 12 },
                scrollBeyondLastLine: false,
                lineNumbers: "on",
                renderLineHighlight: "none",
                overviewRulerLanes: 0,
                hideCursorInOverviewRuler: true,
                overviewRulerBorder: false,
                scrollbar: {
                  verticalScrollbarSize: 6,
                  horizontalScrollbarSize: 6,
                },
              }}
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={runCode}
              disabled={running || (isPython && pyodideLoading)}
              className="btn btn-outline flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Play size={16} />
              {isPython && pyodideLoading ? "تحميل Python..." : "تشغيل"}
            </button>
            <button
              onClick={checkCode}
              disabled={running || (isPython && pyodideLoading)}
              className="btn btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Check size={16} />
              تحقق
            </button>
          </div>

          <div className="card">
            <div className="text-xs text-text-secondary mb-2">الإخراج</div>
            <pre
              className="font-mono text-sm whitespace-pre-wrap text-left min-h-[60px]"
              dir="ltr"
              style={{
                color:
                  output.startsWith("خطأ") || output.startsWith("تأكد")
                    ? "#FF4D4D"
                    : "#D4FF00",
              }}
            >
              {output || "اضغط تشغيل عشان تشوف النتيجة..."}
            </pre>
          </div>
        </div>
      </main>
    </div>
  );
}
