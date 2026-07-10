import { Hero } from "@/components/landing/Hero";
import { PainPoint } from "@/components/landing/PainPoint";
import { AppFeatures } from "@/components/landing/AppFeatures";
import { Playlists } from "@/components/landing/Playlists";
import { MoodGraph } from "@/components/landing/MoodGraph";
import { Signup } from "@/components/landing/Signup";
import { Footer } from "@/components/landing/Footer";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white text-black">
      <Hero />
      <PainPoint />
      <AppFeatures />
      <Playlists />
      <MoodGraph />
      {/* Shared flower background spanning signup + footer */}
      <div className="relative hidden md:block">
        <img
          src="/footer-flowers.png"
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none opacity-70"
        />
        <Signup />
        <Footer />
      </div>
      {/* Mobile: no image */}
      <div className="md:hidden">
        <Signup />
        <Footer />
      </div>
    </main>
  );
}
