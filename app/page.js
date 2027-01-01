import SilkHero from "@/src/silkpage/SilkHero";
import FlashlightHero from "@/src/flashlight/FlashlightHero";
import PourHero from "@/src/pourScroll/PourHero";
import PondHero from "@/src/pondRipple/PondHero";
import PhotoTrail from "@/src/photoTrail/PhotoTrail";
import SunsetHero from "@/src/sunsetScroll/SunsetHero";
import FollowText from "@/src/followText/FollowText";
import BookFlip from "@/src/bookFlip/BookFlip";
import LiquidGlass from "@/src/liquidGlass/LiquidGlass";
import GlassShatter from "@/src/glassShatter/GlassShatter";

export default function Home() {
  return (
    <main className="flex flex-col">
      {/* 01 — Silk page */}
      <SilkHero />

      {/* 02 — Flashlight */}
      <FlashlightHero />

      {/* 03 — Pour scroll */}
      <PourHero />

      {/* 04 — Pond ripple */}
      <PondHero />

      {/* 05 — Photo trail */}
      <PhotoTrail />

      {/* 06 — Sunset scroll */}
      <SunsetHero />

      {/* 07 — Follow text */}
      <FollowText />

      {/* 08 — Book flip */}
      <BookFlip />

      {/* 09 — Liquid glass */}
      <LiquidGlass />

      {/* 10 — Glass shatter */}
      <GlassShatter />
    </main>
  );
}
