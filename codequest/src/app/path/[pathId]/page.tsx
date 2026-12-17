"use client";

import { use } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { getPathById } from "@/data/lessons";
import { useProgressStore } from "@/store/useProgressStore";
import { Lock, CheckCircle2, Circle } from "lucide-react";

export default function PathPage({
  params,
}: {
  params: Promise<{ pathId: string }>;
}) {
  const { pathId } = use(params);
  const path = getPathById(pathId);
  const { completedLessons } = useProgressStore();

  if (!path) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <p className="text-text-secondary">المسار غير موجود</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 py-10">
        <div className="mb-8">
          <Link
            href="/dashboard"
            className="text-sm text-text-secondary hover:text-lemon transition-colors"
          >
            ← رجوع للوحة التحكم
          </Link>
          <h1 className="font-cairo text-3xl font-bold mt-3">{path.name}</h1>
          <p className="text-text-secondary mt-1">{path.description}</p>
          <p className="text-sm text-lemon mt-2">
            {path.lessons.length} مستوى متاح حالياً من أصل {path.totalLevels}
          </p>
        </div>

        {/* Zigzag level map */}
        <div className="space-y-4">
          {path.lessons.map((lesson, i) => {
            const done = completedLessons.includes(lesson.id);
            const unlocked =
              i === 0 || completedLessons.includes(path.lessons[i - 1]?.id);

            return (
              <div
                key={lesson.id}
                className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}
              >
                <Link
                  href={unlocked ? `/level/${lesson.id}` : "#"}
                  className={`
                    card w-full max-w-sm flex items-center gap-4 transition-all duration-hover
                    ${
                      done
                        ? "border-lemon/50 bg-lemon/5"
                        : unlocked
                        ? "hover:border-lemon/40"
                        : "opacity-50 cursor-not-allowed"
                    }
                  `}
                >
                  <div
                    className={`
                      w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0
                      ${
                        done
                          ? "bg-lemon text-black"
                          : unlocked
                          ? "bg-bg-elevated border border-border text-lemon"
                          : "bg-locked text-text-secondary"
                      }
                    `}
                  >
                    {done ? (
                      <CheckCircle2 size={22} />
                    ) : unlocked ? (
                      <span className="font-cairo font-bold">{i + 1}</span>
                    ) : (
                      <Lock size={18} />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="font-cairo font-semibold truncate">
                      {lesson.title}
                    </div>
                    <div className="text-xs text-text-secondary mt-0.5">
                      {lesson.concept} · {lesson.xpReward} XP · صعوبة{" "}
                      {"★".repeat(lesson.difficulty)}
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}

          {/* Locked future levels */}
          {Array.from({ length: path.totalLevels - path.lessons.length }).map(
            (_, i) => (
              <div
                key={`locked-${i}`}
                className={`flex ${
                  (path.lessons.length + i) % 2 === 0
                    ? "justify-start"
                    : "justify-end"
                }`}
              >
                <div className="card w-full max-w-sm flex items-center gap-4 opacity-40">
                  <div className="w-12 h-12 rounded-full bg-locked flex items-center justify-center">
                    <Lock size={18} className="text-text-secondary" />
                  </div>
                  <div>
                    <div className="font-cairo font-semibold text-text-secondary">
                      مستوى {path.lessons.length + i + 1}
                    </div>
                    <div className="text-xs text-text-secondary">قريباً</div>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </main>
    </div>
  );
}
