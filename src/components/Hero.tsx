import { ArrowDownIcon, ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FlickeringGrid } from "@/components/ui/flickering-grid";
import { Marquee } from "@/components/ui/marquee";
import { skills } from "@/data/site";
import DevWindow from "./DevWindow";

export default function Hero() {
  return (
    <section className="relative isolate -mt-[4.25rem] overflow-hidden pt-[4.25rem] sm:-mt-[4.5rem] sm:pt-[4.5rem]">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_75%_at_70%_35%,black,transparent)] motion-reduce:hidden"
      >
        <FlickeringGrid squareSize={3} gridGap={15} color="#39ff14" maxOpacity={0.35} flickerChance={0.15} />
      </div>

      <div className="shell grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
        <div>
          <h1 className="text-[2.75rem] leading-[1.02] font-semibold tracking-[-0.045em] sm:text-6xl xl:text-[4.25rem]">
            <span className="block whitespace-nowrap text-primary">Jibril Raji Qasim</span>{" "}
            builds backends, web platforms and smart contracts.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            Full-stack developer, Stellar developer and technical lead in
            Nigeria, working remotely. Open to contract and full-time roles.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild variant="neon" size="xl">
              <a href="#contact">
                Start a project
                <ArrowRightIcon className="transition-transform group-hover/button:translate-x-1" />
              </a>
            </Button>
            <Button asChild variant="outline" size="xl">
              <a href="#work">
                See my work
                <ArrowDownIcon className="transition-transform group-hover/button:translate-y-0.5" />
              </a>
            </Button>
          </div>
        </div>
        <DevWindow />
      </div>

      <div className="border-y bg-background/70">
        <Marquee
          pauseOnHover
          className="py-5 [--duration:100s] [--gap:3rem] [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
        >
          {skills.flatMap((group) => group.items).map((skill) => (
            <span key={skill} className="font-mono text-sm text-muted-foreground transition-colors hover:text-primary">
              {skill}
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
