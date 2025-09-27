import HomeHero from "@/components/ui/HomeHero";
import About from "../components/About";
import Features from "@/components/ui/Features";
import Benchmark from "@/components/benchmark";
import ElevenLabs from "@/components/Sponsors/ElevenLabs";

export default function Home() {
  return (
    <>
      <HomeHero />
      {/* <Affilation /> */}
      <Features />
      <About />
      <Benchmark />
      <ElevenLabs />
      <br />
      {/* <FounderMessage /> */}
      {/* <MeetOurTeam /> */}
    </>
  );
}
