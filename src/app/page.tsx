import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { StatsPanel } from "@/components/StatsPanel";
import { LiveFeedPanel } from "@/components/LiveFeedPanel";
import { StarField } from "@/components/StarField";
import { Sun } from "@/components/Sun";
import { Earth } from "@/components/Earth";
import { SolarFlare } from "@/components/SolarFlare";
import { GlowingBeam } from "@/components/GlowingBeam";
import { Satellite } from "@/components/Satellite";
import { SolarFlareDashboard } from "@/components/SolarFlareDashboard";
import SolarFlarePredictor from "@/components/SolarFlarePredictor";

export default function Home() {
  return (
    <>
      <main
        id="overview"
        className="relative min-h-[100svh] w-full scroll-mt-8 overflow-hidden bg-space-dark text-white"
      >
        {/* Layer 1: Space Background */}
        <StarField />

        {/* Layer 2: Celestial Bodies & Effects */}
        <Sun />
        <Earth />
        <SolarFlare />
        <GlowingBeam />

        {/* Satellites */}
        <Satellite
          name="Aditya L1"
          top="60%"
          left="62%"
          floatDuration={5}
          floatDelay={0}
          size={1.1}
        />

        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[8] h-48 bg-gradient-to-b from-transparent via-space-dark/45 to-space-dark"
          aria-hidden="true"
        />

        {/* Layer 3: UI Components */}
        <div className="relative z-40 pointer-events-none w-full h-full min-h-screen">
          <Navbar />
          <Hero />
          <StatsPanel />
          <LiveFeedPanel />

          {/* Scroll Indicator */}

          <a
            href="#dashboard"
            className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-gray-500 text-xs font-semibold tracking-widest uppercase pointer-events-auto cursor-pointer hover:text-gray-300 transition-colors sm:flex"
          >
            <span className="w-4 h-4 border-b-2 border-r-2 border-gray-500 rotate-45 animate-bounce"></span>
          </a>
        </div>
      </main>

      {/* SolarFlareDashboard and SolarFlarePredictor already define their own
          id="dashboard" / id="predict" on their root <section> — do not wrap
          them again here, that creates duplicate ids in the DOM. */}
      <SolarFlareDashboard />
      <SolarFlarePredictor />
    </>
  );
}