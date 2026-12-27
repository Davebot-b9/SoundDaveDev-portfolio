import { Hero } from "@/components/hero/hero";
import { About } from "@/components/sections/about";
import { CareerDeck } from "@/components/sections/career-deck";
import { Contact } from "@/components/sections/contact";
import { CurrentRole } from "@/components/sections/current-role";
import { Games } from "@/components/sections/games";
import { WebProjects } from "@/components/sections/web-projects";

export default function Home() {
  return (
    <>
      <Hero />
      <CurrentRole />
      <CareerDeck />
      <WebProjects />
      <Games />
      <About />
      <Contact />
    </>
  );
}
