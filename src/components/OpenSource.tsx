import { ArrowUpRightIcon, GitMergeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NumberTicker } from "@/components/ui/number-ticker";
import { mergedPrCount, openSource, site } from "@/data/site";

export default function OpenSource() {
  return (
    <section id="open-source" className="border-y bg-card py-20 sm:py-28">
      <div className="shell grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2>
            <span className="sr-only">{mergedPrCount} merged pull requests</span>
            <span aria-hidden className="block">
              <NumberTicker
                value={mergedPrCount}
                startValue={400}
                className="text-[7rem] leading-none font-semibold tracking-[-0.06em] text-primary drop-shadow-[0_0_36px_rgb(57_255_20/0.35)] sm:text-[11rem] dark:text-primary"
              />
              <span className="mt-2 block text-3xl font-semibold tracking-tight sm:text-4xl">
                merged pull requests
              </span>
            </span>
          </h2>
          <p className="mt-5 max-w-md leading-relaxed text-muted-foreground">
            All since February 2026, most of them in the Stellar and Soroban
            ecosystem.
          </p>
          <Button asChild variant="outline" size="xl" className="mt-8">
            <a href={site.mergedPrs}>
              See them on GitHub
              <ArrowUpRightIcon />
            </a>
          </Button>
        </div>

        <ul className="border-t">
          {openSource.map((item) => (
            <li key={item.repo} className="reveal border-b">
              <a href={item.href} className="group/pr flex gap-4 py-6">
                <GitMergeIcon className="mt-1 size-5 shrink-0 text-primary" />
                <span className="min-w-0 grow">
                  <span className="block font-mono font-medium [overflow-wrap:anywhere] transition-colors group-hover/pr:text-primary">
                    {item.repo}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">{item.about}</span>
                  <span className="mt-2 block leading-relaxed">{item.work}.</span>
                </span>
                <ArrowUpRightIcon className="mt-1 size-5 shrink-0 text-muted-foreground transition group-hover/pr:translate-x-0.5 group-hover/pr:-translate-y-0.5 group-hover/pr:text-primary" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
