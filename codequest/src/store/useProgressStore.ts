import { create } from "zustand";
import { persist } from "zustand/middleware";
import { UserProgress, PathId } from "@/types";

interface ProgressState extends UserProgress {
  addXp: (amount: number) => void;
  completeLesson: (lessonId: string) => void;
  setPath: (path: PathId) => void;
  incrementStreak: () => void;
  resetProgress: () => void;
  hydrateFromCloud: (data: Partial<UserProgress>) => void;
  getSnapshot: () => UserProgress;
}

const initialState: UserProgress = {
  currentPath: null,
  xp: 0,
  level: 1,
  streak: 0,
  completedLessons: [],
  badges: [],
  lastActive: new Date().toISOString(),
};

async function syncToCloud(state: UserProgress) {
  try {
    const { isFirebaseConfigured } = await import("@/lib/firebase");
    if (!isFirebaseConfigured) return;
    const { getCurrentUser } = await import("@/lib/auth");
    const user = getCurrentUser();
    if (!user) return;
    const { saveUserProgress } = await import("@/lib/firestore");
    await saveUserProgress(user.uid, {
      currentPath: state.currentPath,
      xp: state.xp,
      level: state.level,
      streak: state.streak,
      completedLessons: state.completedLessons,
      badges: state.badges,
    });
  } catch {
    /* offline / not configured */
  }
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      ...initialState,

      addXp: (amount) => {
        const { xp, level } = get();
        const newXp = xp + amount;
        const newLevel = Math.floor(newXp / 500) + 1;
        set({ xp: newXp, level: newLevel });
        syncToCloud(get());
      },

      completeLesson: (lessonId) => {
        const { completedLessons } = get();
        if (!completedLessons.includes(lessonId)) {
          set({
            completedLessons: [...completedLessons, lessonId],
            lastActive: new Date().toISOString(),
          });
          syncToCloud(get());
        }
      },

      setPath: (path) => {
        set({ currentPath: path });
        syncToCloud(get());
      },

      incrementStreak: () => {
        const { streak } = get();
        set({ streak: streak + 1 });
        syncToCloud(get());
      },

      resetProgress: () => set(initialState),

      hydrateFromCloud: (data) => {
        set({
          currentPath: data.currentPath ?? get().currentPath,
          xp: data.xp ?? get().xp,
          level: data.level ?? get().level,
          streak: data.streak ?? get().streak,
          completedLessons: data.completedLessons ?? get().completedLessons,
          badges: data.badges ?? get().badges,
          lastActive: data.lastActive ?? get().lastActive,
        });
      },

      getSnapshot: () => {
        const s = get();
        return {
          currentPath: s.currentPath,
          xp: s.xp,
          level: s.level,
          streak: s.streak,
          completedLessons: s.completedLessons,
          badges: s.badges,
          lastActive: s.lastActive,
        };
      },
    }),
    {
      name: "codequest-progress",
    }
  )
);
