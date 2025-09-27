import HomeHero from "@/components/ui/HomeHero";
// import Affilation from "../components/Affilation";
// import MeetOurTeam from "../components/MeetOurTeam";
import About from "../components/About";
import Features from "@/components/ui/Features";
// import FounderMessage from "@/components/FounderMessage";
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
      <br/>
      {/* <FounderMessage /> */}
      {/* <MeetOurTeam /> */}
    </>
  );
}
