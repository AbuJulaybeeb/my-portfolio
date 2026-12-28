import { Badge } from "@/components/ui/badge";
import { experience, skills } from "@/data/site";

export default function About() {
  return (
    <section id="about" className="py-20 sm:py-28">
      <div className="shell grid gap-16 lg:grid-cols-2 lg:gap-24">
        <div>
          <h2 className="text-4xl font-semibold tracking-[-0.035em] sm:text-6xl">About</h2>
          <div className="mt-8 space-y-5 text-lg leading-relaxed text-muted-foreground">
            <p className="text-foreground">
              I have been building software for more than three years, the last
              two with a focus on smart contracts and payments.
            </p>
            <p>
              Much of my work is for organisations close to home: a newsroom, a
              broadcaster, a training centre. The rest is open source, mostly
              payment and developer tools for Web3.
            </p>
          </div>
          <dl className="mt-10 space-y-6">
            {skills.map((skill) => (
              <div key={skill.area}>
                <dt className="font-semibold">{skill.area}</dt>
                <dd className="mt-2.5 flex flex-wrap gap-2">
                  {skill.items.map((item) => (
                    <Badge
                      key={item}
                      variant="outline"
                      className="h-8 px-3 font-mono text-[0.8125rem] font-normal transition-colors hover:border-primary hover:text-primary"
                    >
                      {item}
                    </Badge>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Experience</h2>
          <div className="relative mt-8 pl-8">
            <div aria-hidden className="absolute top-2 bottom-2 left-[5px] w-0.5 bg-border">
              <div className="draw-line h-full bg-primary" />
            </div>
            <ol className="space-y-9">
              {experience.map((job) => (
                <li key={job.org} className="relative">
                  <span
                    aria-hidden
                    className="absolute top-1.5 -left-8 size-3 rounded-full border-2 border-primary bg-background"
                  />
                  <p className="text-xl leading-tight font-semibold tracking-tight">{job.org}</p>
                  <p className="mt-1">{job.role}</p>
                  <p className="mt-1 font-mono text-sm text-muted-foreground">{job.period}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
