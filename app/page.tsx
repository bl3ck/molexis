import About from "@/components/sections/about";
import Features from "@/components/sections/features";
import Hero from "@/components/sections/hero";
import UseCases from "@/components/sections/use-cases";

export default function Home() {
  return (
    <div>
      <Hero />
      <About />
      <UseCases />
    </div>
  );
}
