import Image from "next/image";
import { ArrowUpRightIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MagicCard } from "@/components/ui/magic-card";
import { featured, moreWork, type Project } from "@/data/site";
import { cn } from "@/lib/utils";
import { GitHubIcon } from "./SocialIcons";

function ProjectLinks({ project }: { project: Project }) {
  if (!project.live && !project.code) return null;
  return (
    <div className="flex shrink-0 gap-2">
      {project.live && (
        <Button asChild variant="outline" className="h-10 rounded-full px-4">
          <a href={project.live}>
            Visit<span className="sr-only"> {project.name}</span>
            <ArrowUpRightIcon />
          </a>
        </Button>
      )}
      {project.code && (
        <Button asChild variant="outline" className="size-10 rounded-full">
          <a href={project.code} aria-label={`${project.name} source code`}>
            <GitHubIcon />
          </a>
        </Button>
      )}
    </div>
  );
}

export default function Work() {
  return (
    <section id="work" className="py-20 sm:py-28">
      <div className="shell">
        <h2 className="text-4xl font-semibold tracking-[-0.035em] sm:text-6xl">
          Work that is live
        </h2>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-6">
          {featured.map((project, index) => (
            <article
              key={project.name}
              className={cn(
                "reveal rounded-2xl",
                index < 2 ? "lg:col-span-3" : "lg:col-span-2",
                index === featured.length - 1 && "md:max-lg:col-span-2",
              )}
            >
              <MagicCard
                className="h-full [&>div:last-child]:h-full"
                gradientFrom="#39ff14"
                gradientTo="#1a7a0a"
                gradientColor="#14240f"
                gradientSize={320}
              >
                <div className="flex h-full flex-col">
                  {project.image && (
                    <div className="overflow-hidden border-b">
                      <Image
                        src={project.image}
                        alt={`${project.name} home page`}
                        width={1280}
                        height={800}
                        sizes={
                          index < 2
                            ? "(min-width: 80rem) 38rem, (min-width: 48rem) 48vw, 92vw"
                            : "(min-width: 80rem) 25rem, (min-width: 64rem) 32vw, (min-width: 48rem) 48vw, 92vw"
                        }
                        className="h-auto w-full brightness-90 transition duration-500 group-hover:scale-[1.03] group-hover:brightness-100"
                      />
                    </div>
                  )}
                  <div className="flex grow flex-col p-5 sm:p-6">
                    <h3 className="text-2xl font-semibold tracking-tight">{project.name}</h3>
                    <p className="mt-1 text-sm text-primary">{project.role}</p>
                    <p className="mt-3 mb-5 leading-relaxed text-muted-foreground">{project.summary}</p>
                    <div className="mt-auto space-y-5">
                      <ul className="flex flex-wrap gap-1.5">
                        {project.tech.map((tech) => (
                          <li key={tech}>
                            <Badge variant="secondary" className="font-mono font-normal">{tech}</Badge>
                          </li>
                        ))}
                      </ul>
                      <ProjectLinks project={project} />
                    </div>
                  </div>
                </div>
              </MagicCard>
            </article>
          ))}
        </div>

        <h3 className="mt-20 text-2xl font-semibold tracking-tight">More projects</h3>
        <ul className="mt-6 border-t">
          {moreWork.map((project) => (
            <li
              key={project.name}
              className="group/row grid items-center gap-x-8 gap-y-3 border-b py-5 transition-colors hover:bg-accent/40 md:min-h-24 md:grid-cols-[14rem_1fr_auto] md:px-4"
            >
              <div>
                <h4 className="text-lg font-semibold transition-colors group-hover/row:text-primary">
                  {project.name}
                </h4>
                <p className="text-sm text-muted-foreground">{project.role}</p>
              </div>
              <div>
                <p>{project.summary}</p>
                <p className="mt-1 font-mono text-xs text-muted-foreground">{project.tech.join(", ")}</p>
              </div>
              <ProjectLinks project={project} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
