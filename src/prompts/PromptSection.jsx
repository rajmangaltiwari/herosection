"use client";

import { useState } from "react";

/** The section shown after each hero: what it is, plus the prompt that designs it. */
export default function PromptSection({ data, total = 10 }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(data.prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="relative w-full bg-[#f3f0ea] px-6 py-24 font-sans text-[#141414] md:px-12 md:py-32">
      <div className="mx-auto grid max-w-[1300px] gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        {/* about */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="font-mono text-[12px] tracking-[0.2em] text-[#8a847a]">
            HERO {data.number} / {String(total).padStart(2, "0")}
          </p>
          <h2 className="mt-5 text-[clamp(40px,5vw,68px)] font-semibold leading-[1] tracking-[-0.035em]">
            {data.title}
          </h2>
          <p className="mt-6 max-w-[460px] text-[17px] leading-[1.65] text-[#55504a]">{data.summary}</p>
          <ul className="mt-8 flex flex-wrap gap-2">
            {data.tags.map((t) => (
              <li
                key={t}
                className="rounded-full border border-[#141414]/12 bg-white/60 px-3.5 py-1.5 text-[12px] text-[#3a3630]"
              >
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* prompt */}
        <div className="overflow-hidden rounded-2xl border border-[#141414]/10 bg-[#141414] text-[#e9e5dd] shadow-[0_30px_80px_-30px_rgba(0,0,0,.35)]">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
            <div className="flex items-center gap-3">
              <span className="flex gap-1.5" aria-hidden>
                <i className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <i className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <i className="h-2.5 w-2.5 rounded-full bg-white/15" />
              </span>
              <span className="font-mono text-[12px] text-white/45">prompt-{data.number}.md</span>
            </div>
            <button
              onClick={copy}
              className="rounded-full bg-white/10 px-4 py-1.5 font-mono text-[12px] text-white/85 transition-colors hover:bg-white/20"
            >
              {copied ? "Copied ✓" : "Copy prompt"}
            </button>
          </div>
          <pre className="max-h-[640px] overflow-auto whitespace-pre-wrap px-6 py-6 font-mono text-[13px] leading-[1.75] text-[#d9d4ca] md:px-8">
            {data.prompt}
          </pre>
        </div>
      </div>
    </section>
  );
}
