"use client";

import { cn } from "@/lib/utils";

interface KodoProps {
  size?: number;
  className?: string;
  mood?: "happy" | "thinking" | "sad" | "excited";
}

/** كودو — روبوت مربع أسود بعينين ليمونيين متوهجتين (شكل المعاينة) */
export default function Kodo({ size = 80, className, mood = "happy" }: KodoProps) {
  const r = size * 0.22;
  const eye = size * 0.16;
  const eyeGap = size * 0.1;

  return (
    <div
      className={cn("relative inline-block select-none", className)}
      style={{ width: size, height: size }}
      aria-label="كودو"
    >
      {/* Antenna */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{ top: -size * 0.12, width: 2, height: size * 0.12 }}
      >
        <div className="w-full h-full bg-border rounded-full" />
        <div
          className="absolute -top-1 left-1/2 -translate-x-1/2 rounded-full bg-lemon"
          style={{
            width: size * 0.08,
            height: size * 0.08,
            boxShadow: "0 0 10px rgba(212,255,0,0.7)",
          }}
        />
      </div>

      {/* Body — dark elevated square with soft border */}
      <div
        className="absolute inset-0 bg-[#141414] border border-[#2a2a2a]"
        style={{
          borderRadius: r,
          boxShadow: "inset 0 0 0 1px rgba(212,255,0,0.04)",
        }}
      />

      {/* Face plate */}
      <div
        className="absolute left-1/2 -translate-x-1/2 bg-[#0c0c0c] border border-[#222]"
        style={{
          top: size * 0.18,
          width: size * 0.72,
          height: size * 0.52,
          borderRadius: size * 0.12,
        }}
      />

      {/* Eyes */}
      <div
        className="absolute flex"
        style={{
          top: size * 0.3,
          left: "50%",
          transform: "translateX(-50%)",
          gap: eyeGap,
        }}
      >
        <div
          className="kodo-eye rounded-[3px] bg-lemon"
          style={{
            width: eye,
            height: eye,
            boxShadow: "0 0 12px rgba(212,255,0,0.65), 0 0 24px rgba(212,255,0,0.25)",
          }}
        />
        <div
          className="kodo-eye rounded-[3px] bg-lemon"
          style={{
            width: eye,
            height: eye,
            boxShadow: "0 0 12px rgba(212,255,0,0.65), 0 0 24px rgba(212,255,0,0.25)",
            animationDelay: "0.15s",
          }}
        />
      </div>

      {/* Mouth */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{ top: size * 0.55 }}
      >
        {mood === "happy" || mood === "excited" ? (
          <div
            className="border-b-2 border-lemon rounded-full"
            style={{ width: size * 0.22, height: size * 0.1 }}
          />
        ) : mood === "thinking" ? (
          <div
            className="bg-lemon rounded-full"
            style={{ width: size * 0.1, height: size * 0.05 }}
          />
        ) : (
          <div
            className="border-t-2 border-error rounded-full"
            style={{ width: size * 0.22, height: size * 0.1 }}
          />
        )}
      </div>

      {/* Chest light */}
      <div
        className="absolute left-1/2 -translate-x-1/2 rounded-full bg-lemon/80"
        style={{
          bottom: size * 0.12,
          width: size * 0.08,
          height: size * 0.08,
          boxShadow: "0 0 8px rgba(212,255,0,0.5)",
          opacity: mood === "excited" ? 1 : 0.7,
        }}
      />
    </div>
  );
}
