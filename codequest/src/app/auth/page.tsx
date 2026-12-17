"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Kodo from "@/components/Kodo";
import { useProgressStore } from "@/store/useProgressStore";
import { paths } from "@/data/lessons";
import { PathId } from "@/types";
import { isFirebaseConfigured } from "@/lib/firebase";
import { signIn, signUp, signInWithGoogle } from "@/lib/auth";
import { saveUserProgress, loadUserProgress } from "@/lib/firestore";

export default function AuthPage() {
  const [step, setStep] = useState<"form" | "path">("form");
  const [mode, setMode] = useState<"login" | "register">("register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { setPath, xp, level, streak, completedLessons, badges, currentPath } =
    useProgressStore();

  const goToPathOrDashboard = async (user?: { uid: string; displayName?: string | null; email?: string | null }) => {
    // لو Firebase شغال، حاول تحميل التقدم من السحابة
    if (user && isFirebaseConfigured) {
      try {
        const cloud = await loadUserProgress(user.uid);
        if (cloud?.currentPath) {
          setPath(cloud.currentPath);
          router.push("/dashboard");
          return;
        }
      } catch {
        /* ignore */
      }
    }
    setStep("path");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isFirebaseConfigured) {
        if (mode === "register") {
          const user = await signUp(email, password, name);
          await saveUserProgress(user.uid, {
            displayName: name || user.displayName || "",
            email: user.email || email,
            currentPath: null,
            xp: 0,
            level: 1,
            streak: 0,
            completedLessons: [],
            badges: [],
          });
          await goToPathOrDashboard(user);
        } else {
          const user = await signIn(email, password);
          await goToPathOrDashboard(user);
        }
      } else {
        // وضع تجريبي بدون Firebase
        await new Promise((r) => setTimeout(r, 400));
        setStep("path");
      }
    } catch (err: any) {
      const code = err?.code || err?.message || "";
      if (code === "FIREBASE_NOT_CONFIGURED") {
        setStep("path");
      } else if (String(code).includes("email-already-in-use")) {
        setError("الإيميل ده مستخدم قبل كده. جرّب تسجيل الدخول.");
      } else if (String(code).includes("wrong-password") || String(code).includes("invalid-credential")) {
        setError("الإيميل أو كلمة المرور غلط.");
      } else if (String(code).includes("weak-password")) {
        setError("كلمة المرور ضعيفة. استخدم 6 أحرف على الأقل.");
      } else if (String(code).includes("invalid-email")) {
        setError("صيغة الإيميل مش صحيحة.");
      } else {
        setError("حصل خطأ. حاول تاني.");
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setLoading(true);
    try {
      if (!isFirebaseConfigured) {
        setStep("path");
        return;
      }
      const user = await signInWithGoogle();
      const existing = await loadUserProgress(user.uid);
      if (!existing) {
        await saveUserProgress(user.uid, {
          displayName: user.displayName || "",
          email: user.email || "",
          currentPath: null,
          xp: 0,
          level: 1,
          streak: 0,
          completedLessons: [],
          badges: [],
        });
      }
      await goToPathOrDashboard(user);
    } catch (err: any) {
      if (err?.message === "FIREBASE_NOT_CONFIGURED") {
        setStep("path");
      } else {
        setError("مقدرناش ندخل بـ Google. تأكد إن Google Sign-In مفعّل في Firebase.");
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const choosePath = async (pathId: PathId) => {
    setPath(pathId);
    // احفظ المسار لو في مستخدم
    try {
      const { getCurrentUser } = await import("@/lib/auth");
      const user = getCurrentUser();
      if (user && isFirebaseConfigured) {
        await saveUserProgress(user.uid, {
          currentPath: pathId,
          xp,
          level,
          streak,
          completedLessons,
          badges,
        });
      }
    } catch {
      /* ignore */
    }
    router.push("/dashboard");
  };

  if (step === "path") {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center px-4">
        <div className="w-full max-w-lg">
          <div className="text-center mb-8">
            <Kodo size={64} mood="excited" className="mx-auto mb-4" />
            <h1 className="font-cairo text-2xl font-bold mb-2">
              اختار مسارك الأول
            </h1>
            <p className="text-text-secondary text-sm">
              تقدر تغيّره بعدين من لوحة التحكم
            </p>
          </div>

          <div className="space-y-3">
            {paths.map((p) => (
              <button
                key={p.id}
                onClick={() => choosePath(p.id)}
                className="card w-full text-right hover:border-lemon/50 transition-all duration-hover group"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-cairo font-bold group-hover:text-lemon transition-colors">
                      {p.name}
                    </h3>
                    <p className="text-text-secondary text-sm mt-0.5">
                      {p.description}
                    </p>
                    <p className="text-xs text-lemon mt-1">
                      {p.lessons.length} مستوى
                    </p>
                  </div>
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: p.color }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-lg bg-lemon flex items-center justify-center font-cairo font-bold text-black">
              CQ
            </div>
            <span className="font-cairo font-bold text-xl">CodeQuest</span>
          </Link>
          <div className="flex justify-center mb-4">
            <Kodo size={64} mood="happy" />
          </div>
          <h1 className="font-cairo text-2xl font-bold mb-2">
            {mode === "register" ? "إنشاء حساب" : "تسجيل الدخول"}
          </h1>
          <p className="text-text-secondary text-sm">
            {mode === "register"
              ? "ابدأ رحلتك في تعلم البرمجة"
              : "مرحباً بعودتك!"}
          </p>
          {!isFirebaseConfigured && (
            <p className="text-xs text-yellow-500/80 mt-2">
              وضع تجريبي — Firebase مش مضبوط. الدخول هيشتغل محلياً.
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-sm text-text-secondary mb-1.5">
                الاسم
              </label>
              <input
                type="text"
                className="input"
                placeholder="اسمك"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}
          <div>
            <label className="block text-sm text-text-secondary mb-1.5">
              البريد الإلكتروني
            </label>
            <input
              type="email"
              className="input"
              placeholder="email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              dir="ltr"
            />
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-1.5">
              كلمة المرور
            </label>
            <input
              type="password"
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              dir="ltr"
            />
          </div>

          {error && (
            <p className="text-sm text-error bg-error/10 rounded-field px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full disabled:opacity-50"
          >
            {loading ? "جاري..." : mode === "register" ? "إنشاء حساب" : "دخول"}
          </button>

          <div className="relative my-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-bg-card px-3 text-text-secondary">أو</span>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            className="btn btn-outline w-full flex items-center justify-center gap-2 disabled:opacity-50"
            onClick={handleGoogle}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            المتابعة بـ Google
          </button>
        </form>

        <p className="text-center text-sm text-text-secondary mt-6">
          {mode === "register" ? "عندك حساب؟" : "مش عندك حساب؟"}{" "}
          <button
            onClick={() => {
              setMode(mode === "register" ? "login" : "register");
              setError("");
            }}
            className="text-lemon hover:underline"
          >
            {mode === "register" ? "سجل دخول" : "أنشئ حساب"}
          </button>
        </p>
      </div>
    </div>
  );
}
