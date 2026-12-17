"use client";

import { useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Kodo from "@/components/Kodo";
import { useProgressStore } from "@/store/useProgressStore";
import { paths, getPathById } from "@/data/lessons";
import { Flame, Star, Trophy, ChevronLeft, Lock, Check } from "lucide-react";

export default function DashboardPage() {
  const { xp, level, streak, completedLessons, currentPath, hydrateFromCloud } =
    useProgressStore();

  useEffect(() => {
    (async () => {
      try {
        const { isFirebaseConfigured } = await import("@/lib/firebase");
        if (!isFirebaseConfigured) return;
        const { getCurrentUser } = await import("@/lib/auth");
        const user = getCurrentUser();
        if (!user) return;
        const { loadUserProgress } = await import("@/lib/firestore");
        const cloud = await loadUserProgress(user.uid);
        if (cloud) {
          hydrateFromCloud({
            currentPath: cloud.currentPath,
            xp: cloud.xp,
            level: cloud.level,
            streak: cloud.streak,
            completedLessons: cloud.completedLessons || [],
            badges: cloud.badges || [],
          });
        }
      } catch {
        /* offline */
      }
    })();
  }, [hydrateFromCloud]);

  const path = currentPath ? getPathById(currentPath) : paths[0];
  const nextLesson = path?.lessons.find((l) => !completedLessons.includes(l.id));
  const totalDone = completedLessons.length;
  const totalAvailable = paths.reduce((s, p) => s + p.lessons.length, 0);

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* Header مثل المعاينة */}
        <div className="flex items-center gap-4 mb-8">
          <Kodo size={56} mood="happy" />
          <div>
            <h1 className="font-cairo text-2xl font-bold">أهلاً بيك! 👋</h1>
            <p className="text-text-secondary text-sm">
              أنجزت {totalDone} من {totalAvailable} مستوى
            </p>
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { icon: Star, value: xp, label: "نقطة XP" },
            { icon: Trophy, value: level, label: "المستوى" },
            { icon: Flame, value: streak, label: "يوم متتالي" },
          ].map((s) => (
            <div key={s.label} className="card text-center py-5 px-2">
              <s.icon className="text-lemon mx-auto mb-2" size={22} />
              <div className="font-cairo text-2xl font-bold text-lemon">{s.value}</div>
              <div className="text-text-secondary text-[11px] mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Path map */}
        {path && (
          <div className="card mb-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-cairo text-lg font-bold">مسار {path.name}</h2>
                <p className="text-xs text-text-secondary mt-0.5">
                  {path.lessons.filter((l) => completedLessons.includes(l.id)).length} /{" "}
                  {path.lessons.length} مكتمل
                </p>
              </div>
              <Link
                href={`/path/${path.id}`}
                className="text-sm text-lemon hover:underline flex items-center gap-1"
              >
                شوف الكل
                <ChevronLeft size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {path.lessons.map((lesson, i) => {
                const done = completedLessons.includes(lesson.id);
                const unlocked =
                  i === 0 || completedLessons.includes(path.lessons[i - 1]?.id);
                const isNext = unlocked && !done && nextLesson?.id === lesson.id;

                return (
                  <Link
                    key={lesson.id}
                    href={unlocked ? `/level/${lesson.id}` : "#"}
                    className={
                      done
                        ? "level-tile level-tile-done"
                        : isNext
                        ? "level-tile level-tile-current"
                        : unlocked
                        ? "level-tile level-tile-open"
                        : "level-tile level-tile-locked"
                    }
                    onClick={(e) => {
                      if (!unlocked) e.preventDefault();
                    }}
                  >
                    {done ? (
                      <Check size={18} />
                    ) : !unlocked ? (
                      <Lock size={14} />
                    ) : (
                      <span className="font-cairo font-bold">{i + 1}</span>
                    )}
                    <span className="text-[10px] mt-1 opacity-70 truncate max-w-[90%] px-0.5">
                      {lesson.concept}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Next lesson CTA */}
        {nextLesson && (
          <div className="card border-lemon/30 bg-lemon/[0.04]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs text-lemon mb-1">المستوى التالي</div>
                <h3 className="font-cairo font-bold text-lg">{nextLesson.title}</h3>
                <p className="text-text-secondary text-sm mt-0.5">
                  {nextLesson.concept} · {nextLesson.xpReward} XP
                </p>
              </div>
              <Link
                href={`/level/${nextLesson.id}`}
                className="btn btn-primary shrink-0"
              >
                يلا نكمل
              </Link>
            </div>
          </div>
        )}

        {/* Switch path */}
        <div className="mt-8">
          <h3 className="font-cairo font-bold text-sm text-text-secondary mb-3">
            غيّر المسار
          </h3>
          <div className="flex flex-wrap gap-2">
            {paths.map((p) => (
              <Link
                key={p.id}
                href={`/path/${p.id}`}
                className={`px-4 py-2 rounded-btn text-sm border transition-colors ${
                  path?.id === p.id
                    ? "border-lemon text-lemon bg-lemon/10"
                    : "border-border text-text-secondary hover:border-lemon/40"
                }`}
              >
                {p.name}
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
