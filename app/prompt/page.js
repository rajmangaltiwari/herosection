import Link from "next/link";
import PromptSection from "@/src/prompts/PromptSection";
import { PROMPTS } from "@/src/prompts/prompts";

export const metadata = {
  title: "Prompts — Hero Collection",
  description: "The design prompt behind every hero section in the collection.",
};

export default function PromptPage() {
  const list = Object.values(PROMPTS);

  return (
    <main className="flex flex-col bg-[#f3f0ea] font-sans text-[#141414]">
      <header className="mx-auto w-full max-w-[1300px] px-6 pt-10 md:px-12">
        <Link href="/" className="text-[13px] text-[#6b655d] transition-colors hover:text-[#141414]">
          ← Back to the heroes
        </Link>
        <h1 className="mt-16 text-[clamp(48px,8vw,112px)] font-semibold leading-[0.95] tracking-[-0.045em]">
          The prompts.
        </h1>
        <p className="mt-6 max-w-[560px] text-[17px] leading-[1.65] text-[#55504a]">
          Every hero in the collection started as one prompt. Here they are, in order: copy one and build it
          yourself.
        </p>
        <nav className="mt-10 flex flex-wrap gap-2 border-b border-[#141414]/10 pb-10">
          {list.map((p) => (
            <a
              key={p.number}
              href={`#hero-${p.number}`}
              className="rounded-full border border-[#141414]/12 bg-white/60 px-4 py-2 text-[13px] transition-colors hover:bg-white"
            >
              <span className="mr-2 font-mono text-[#8a847a]">{p.number}</span>
              {p.title}
            </a>
          ))}
        </nav>
      </header>

      {list.map((p, i) => (
        <div key={p.number} id={`hero-${p.number}`} className={i > 0 ? "border-t border-[#141414]/10" : ""}>
          <PromptSection data={p} />
        </div>
      ))}
    </main>
  );
}
