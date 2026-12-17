"use client";

import Navbar from "@/components/Navbar";
import { useProgressStore } from "@/store/useProgressStore";
import { Trophy, Star, Flame, Code2, Zap, Target, Cpu, Braces } from "lucide-react";

const allBadges = [
  {
    id: "first-lesson",
    name: "أول خطوة",
    desc: "أكمل أول مستوى",
    icon: Star,
    condition: (s: any) => s.completedLessons.length >= 1,
  },
  {
    id: "five-lessons",
    name: "مستمر",
    desc: "أكمل 5 مستويات",
    icon: Target,
    condition: (s: any) => s.completedLessons.length >= 5,
  },
  {
    id: "ten-lessons",
    name: "مجتهد",
    desc: "أكمل 10 مستويات",
    icon: Zap,
    condition: (s: any) => s.completedLessons.length >= 10,
  },
  {
    id: "python-half",
    name: "منتصف Python",
    desc: "أكمل 9 مستويات Python",
    icon: Code2,
    condition: (s: any) =>
      s.completedLessons.filter((l: string) => l.startsWith("python")).length >= 9,
  },
  {
    id: "python-master",
    name: "متمرس Python",
    desc: "أكمل مسار Python كاملاً",
    icon: Code2,
    condition: (s: any) =>
      s.completedLessons.filter((l: string) => l.startsWith("python")).length >= 18,
  },
  {
    id: "js-starter",
    name: "بداية JS",
    desc: "أكمل 5 مستويات JavaScript",
    icon: Braces,
    condition: (s: any) =>
      s.completedLessons.filter((l: string) => l.startsWith("js")).length >= 5,
  },
  {
    id: "js-master",
    name: "متمرس JS",
    desc: "أكمل مسار JavaScript",
    icon: Braces,
    condition: (s: any) =>
      s.completedLessons.filter((l: string) => l.startsWith("js")).length >= 15,
  },
  {
    id: "cpp-starter",
    name: "بداية C++/Java",
    desc: "أكمل 3 مستويات من المسار المتقدم",
    icon: Cpu,
    condition: (s: any) =>
      s.completedLessons.filter((l: string) => l.startsWith("cpp")).length >= 3,
  },
  {
    id: "cpp-master",
    name: "متمرس C++/Java",
    desc: "أكمل مسار C++ + Java كاملاً",
    icon: Cpu,
    condition: (s: any) =>
      s.completedLessons.filter((l: string) => l.startsWith("cpp")).length >= 15,
  },
  {
    id: "all-paths",
    name: "أسطورة CodeQuest",
    desc: "أكمل كل المسارات (48 مستوى)",
    icon: Trophy,
    condition: (s: any) => s.completedLessons.length >= 48,
  },
  {
    id: "streak-3",
    name: "نار 🔥",
    desc: "3 أيام متتالية",
    icon: Flame,
    condition: (s: any) => s.streak >= 3,
  },
  {
    id: "xp-500",
    name: "جامع نقاط",
    desc: "وصل لـ 500 XP",
    icon: Zap,
    condition: (s: any) => s.xp >= 500,
  },
  {
    id: "xp-2000",
    name: "أسطورة XP",
    desc: "وصل لـ 2000 XP",
    icon: Trophy,
    condition: (s: any) => s.xp >= 2000,
  },
  {
    id: "level-5",
    name: "مستوى 5",
    desc: "وصل للمستوى 5",
    icon: Trophy,
    condition: (s: any) => s.level >= 5,
  },
];

export default function AchievementsPage() {
  const state = useProgressStore();
  const unlockedCount = allBadges.filter((b) => b.condition(state)).length;

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="font-cairo text-3xl font-bold mb-2">الإنجازات</h1>
        <p className="text-text-secondary mb-8">
          {unlockedCount} من {allBadges.length} شارة مفتوحة
        </p>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {allBadges.map((badge) => {
            const unlocked = badge.condition(state);
            const Icon = badge.icon;
            return (
              <div
                key={badge.id}
                className={`card text-center transition-all ${
                  unlocked ? "border-lemon/40 bg-lemon/5" : "opacity-50"
                }`}
              >
                <div
                  className={`w-14 h-14 rounded-full mx-auto mb-3 flex items-center justify-center ${
                    unlocked
                      ? "bg-lemon text-black"
                      : "bg-bg-elevated text-text-secondary"
                  }`}
                >
                  <Icon size={24} />
                </div>
                <h3 className="font-cairo font-bold text-sm mb-1">{badge.name}</h3>
                <p className="text-xs text-text-secondary">{badge.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="card mt-10">
          <h2 className="font-cairo text-lg font-bold mb-4">لوحة المتصدرين</h2>
          <p className="text-text-secondary text-sm">
            هتتفعل بعد ربط Firebase. حالياً التقدم محفوظ محلياً على جهازك.
          </p>
        </div>
      </main>
    </div>
  );
}
