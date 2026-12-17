import Link from "next/link";
import Navbar from "@/components/Navbar";
import Kodo from "@/components/Kodo";
import { paths } from "@/data/lessons";
import { Zap, Gamepad2, Bot, BarChart3 } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />

      {/* Hero — مطابق لهوية المعاينة */}
      <section className="max-w-6xl mx-auto px-4 pt-16 pb-20 md:pt-24 md:pb-28">
        <div className="flex flex-col-reverse lg:flex-row items-center gap-10 lg:gap-16">
          {/* Text */}
          <div className="flex-1 text-center lg:text-right w-full">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-lemon/30 bg-lemon/10 text-lemon text-sm mb-6">
              <Zap size={14} />
              <span>تعلم باللعب — مش بالحفظ</span>
            </div>

            <h1 className="font-cairo text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.15] mb-5 tracking-tight">
              اتعلم البرمجة
              <br />
              <span className="text-lemon">بطريقة ممتعة</span>
            </h1>

            <p className="text-text-secondary text-base sm:text-lg max-w-md mx-auto lg:mx-0 mb-8 leading-relaxed">
              48 مستوى، 3 مسارات، وشخصية ذكية بتشرحلك وتصحح أخطائك.
              ابدأ من الصفر ووصل للمستوى المتقدم.
            </p>

            <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
              <Link href="/auth" className="btn btn-primary text-base px-8 py-3.5">
                ابدأ مجاناً
              </Link>
              <Link href="#paths" className="btn btn-outline text-base px-8 py-3.5">
                شوف المسارات
              </Link>
            </div>

            <div className="flex gap-10 mt-12 justify-center lg:justify-start">
              {[
                { n: "48", l: "مستوى" },
                { n: "3", l: "مسارات" },
                { n: "AI", l: "مساعد ذكي" },
              ].map((s) => (
                <div key={s.l}>
                  <div className="font-cairo text-2xl sm:text-3xl font-bold text-lemon">
                    {s.n}
                  </div>
                  <div className="text-text-secondary text-sm mt-0.5">{s.l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Kodo showcase — دائرة توهج مثل المعاينة */}
          <div className="flex-shrink-0 relative">
            <div className="w-56 h-56 sm:w-64 sm:h-64 md:w-72 md:h-72 rounded-full bg-lemon/[0.06] border border-lemon/20 flex items-center justify-center lemon-glow">
              <Kodo size={150} mood="excited" />
            </div>
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-bg-card border border-border rounded-card px-4 py-2 text-sm text-text-secondary whitespace-nowrap shadow-lg">
              أهلاً! أنا <span className="text-lemon font-semibold">كودو</span> 👋
            </div>
          </div>
        </div>
      </section>

      {/* Paths */}
      <section id="paths" className="max-w-6xl mx-auto px-4 py-16 border-t border-border/60">
        <h2 className="font-cairo text-3xl font-bold text-center mb-3">
          اختار مسارك
        </h2>
        <p className="text-text-secondary text-center mb-10 max-w-md mx-auto text-sm">
          كل مسار ياخدك من المبتدئ للمحترف خطوة بخطوة
        </p>

        <div className="grid md:grid-cols-3 gap-5">
          {paths.map((path, i) => (
            <Link
              key={path.id}
              href={`/path/${path.id}`}
              className="card hover:border-lemon/50 transition-all duration-hover group relative overflow-hidden block"
            >
              <div
                className="absolute top-0 inset-x-0 h-[2px] opacity-70"
                style={{ backgroundColor: path.color }}
              />
              <div className="text-xs text-text-secondary mb-2">المسار {i + 1}</div>
              <h3 className="font-cairo text-xl font-bold mb-2 group-hover:text-lemon transition-colors">
                {path.name}
              </h3>
              <p className="text-text-secondary text-sm mb-5 leading-relaxed min-h-[40px]">
                {path.description}
              </p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-text-secondary">
                  {path.lessons.length} مستوى
                </span>
                <span className="text-sm text-lemon group-hover:underline">ابدأ ←</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-16 border-t border-border/60">
        <h2 className="font-cairo text-3xl font-bold text-center mb-10">
          ليه CodeQuest؟
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: <Gamepad2 className="text-lemon" size={26} />,
              title: "تعلم باللعب",
              desc: "كل مستوى تحدي صغير — مش محاضرة طويلة.",
            },
            {
              icon: <Bot className="text-lemon" size={26} />,
              title: "كودو معاك",
              desc: "يشرح بالمصري، يدّيك تلميحات، ويشجعك.",
            },
            {
              icon: <BarChart3 className="text-lemon" size={26} />,
              title: "تقدم واضح",
              desc: "XP ومستويات وشارات تشوف تقدمك كل يوم.",
            },
          ].map((f) => (
            <div key={f.title} className="card text-center">
              <div className="w-12 h-12 rounded-card bg-lemon/10 border border-lemon/20 flex items-center justify-center mx-auto mb-4">
                {f.icon}
              </div>
              <h3 className="font-cairo font-bold mb-2">{f.title}</h3>
              <p className="text-text-secondary text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="card border-lemon/30 bg-gradient-to-b from-lemon/5 to-transparent py-12">
          <Kodo size={64} mood="excited" className="mx-auto mb-4" />
          <h2 className="font-cairo text-2xl font-bold mb-3">جاهز تبدأ؟</h2>
          <p className="text-text-secondary text-sm mb-6">
            أول مستوى بياخد أقل من دقيقتين.
          </p>
          <Link href="/auth" className="btn btn-primary px-10">
            ابدأ مجاناً دلوقتي
          </Link>
        </div>
      </section>

      <footer className="border-t border-border py-8 text-center text-text-secondary text-sm">
        CodeQuest 🍋 — اتعلم البرمجة بطريقة ممتعة
      </footer>
    </div>
  );
}
