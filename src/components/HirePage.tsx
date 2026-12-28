import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRightIcon, ArrowUpRightIcon, CheckIcon, GitMergeIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { featured, mergedPrCount, moreWork, openSource, services, site, skills } from "@/data/site";
import { servicePage } from "@/lib/structured-data";
import Contact from "./Contact";
import Footer from "./Footer";
import Header from "./Header";
import JsonLd from "./JsonLd";
import { ServiceLinks } from "./Services";

function find(slug: string) {
  const service = services.find((item) => item.slug === slug);
  if (!service) throw new Error(`No service called ${slug} in src/data/site.ts`);
  return service;
}

export function hireMetadata(slug: string): Metadata {
  const service = find(slug);
  const url = `/hire/${slug}`;
  return {
    title: service.metaTitle,
    description: service.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title: service.metaTitle,
      description: service.metaDescription,
      siteName: site.name,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: site.title }],
    },
  };
}

export default function HirePage({ slug }: { slug: string }) {
  const service = find(slug);
  const all = [...featured, ...moreWork];
  const projects = service.projects.flatMap((name) => all.find((item) => item.name === name) ?? []);
  const repos = openSource.filter((item) => service.repos.includes(item.repo));
  const areas = skills.filter((group) => service.skillAreas.includes(group.area));

  return (
    <>
      <JsonLd data={servicePage(service)} />
      <Header />
      <main id="main" className="scroll-mt-24">
        <section className="shell grid items-start gap-12 py-16 sm:py-24 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
          <div>
            <h1 className="text-[2.5rem] leading-[1.05] font-semibold tracking-[-0.04em] sm:text-6xl">
              {service.heading}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">{service.intro}</p>
            <Button asChild variant="neon" size="xl" className="mt-9">
              <a href="#contact">
                Tell me about it
                <ArrowRightIcon className="transition-transform group-hover/button:translate-x-1" />
              </a>
            </Button>
          </div>
          <aside className="rounded-2xl border bg-card p-6 sm:p-8">
            <div className="flex items-center gap-4">
              <Image
                src="/images/jibril-raji-qasim.jpg"
                alt={site.name}
                width={72}
                height={72}
                className="size-[4.5rem] rounded-full border-2 border-primary object-cover"
              />
              <div>
                <p className="text-lg font-semibold">{site.name}</p>
                <p className="text-sm text-muted-foreground">Nigeria, working remotely</p>
              </div>
            </div>
            <ul className="mt-6 space-y-3">
              {service.offers.map((offer) => (
                <li key={offer} className="flex gap-3">
                  <CheckIcon className="mt-1 size-4 shrink-0 text-primary" />
                  {offer}
                </li>
              ))}
            </ul>
            <a
              href={site.mergedPrs}
              className="mt-6 flex items-center gap-2 border-t pt-5 text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              <GitMergeIcon className="size-4 text-primary" />
              {mergedPrCount} merged pull requests on GitHub
            </a>
          </aside>
        </section>

        <section className="border-y bg-card py-16 sm:py-24">
          <div className="shell">
            <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">Related work</h2>
            <ul className="mt-10 border-t">
              {projects.map((project) => (
                <li
                  key={project.name}
                  className="grid items-center gap-x-8 gap-y-3 border-b py-6 md:grid-cols-[14rem_1fr_7rem]"
                >
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight">{project.name}</h3>
                    <p className="text-sm text-primary">{project.role}</p>
                  </div>
                  <div>
                    <p className="leading-relaxed">{project.summary}</p>
                    <p className="mt-1 font-mono text-xs text-muted-foreground">{project.tech.join(", ")}</p>
                  </div>
                  {(project.live ?? project.code) && (
                    <Button asChild variant="outline" className="h-10 w-fit rounded-full px-4 md:justify-self-end">
                      <a href={project.live ?? project.code}>
                        {project.live ? "Visit" : "Code"}
                        <span className="sr-only"> {project.name}</span>
                        <ArrowUpRightIcon />
                      </a>
                    </Button>
                  )}
                </li>
              ))}
              {repos.map((item) => (
                <li
                  key={item.repo}
                  className="grid items-center gap-x-8 gap-y-3 border-b py-6 md:grid-cols-[14rem_1fr_7rem]"
                >
                  <div>
                    <h3 className="font-mono font-medium [overflow-wrap:anywhere]">{item.repo}</h3>
                    <p className="text-sm text-primary">Open-source contributor</p>
                  </div>
                  <div>
                    <p className="leading-relaxed">{item.about}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{item.work}.</p>
                  </div>
                  <Button asChild variant="outline" className="h-10 w-fit rounded-full px-4 md:justify-self-end">
                    <a href={item.href}>
                      PRs<span className="sr-only"> merged into {item.repo}</span>
                      <ArrowUpRightIcon />
                    </a>
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="shell grid gap-16 py-16 sm:py-24 lg:grid-cols-2 lg:gap-24">
          <div>
            <h2 className="text-3xl font-semibold tracking-[-0.03em]">Tools I use for this</h2>
            <dl className="mt-8 space-y-6">
              {areas.map((group) => (
                <div key={group.area}>
                  <dt className="font-semibold">{group.area}</dt>
                  <dd className="mt-2.5 flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <Badge key={item} variant="outline" className="h-8 px-3 font-mono text-[0.8125rem] font-normal">
                        {item}
                      </Badge>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="mb-8 text-3xl font-semibold tracking-[-0.03em]">Also available as</h2>
            <ServiceLinks except={service.slug} />
          </div>
        </section>

        <Contact />
      </main>
      <Footer />
    </>
  );
}
