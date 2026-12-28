import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { services } from "@/data/site";

export function ServiceLinks({ except }: { except?: string }) {
  return (
    <ul className="border-t">
      {services
        .filter((service) => service.slug !== except)
        .map((service) => (
          <li key={service.slug} className="border-b">
            <Link
              href={`/hire/${service.slug}`}
              className="group/service grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-6 transition-colors hover:bg-accent/40 md:grid-cols-[1fr_1fr_auto] md:px-4"
            >
              <span className="text-2xl font-semibold tracking-tight transition-colors group-hover/service:text-primary">
                {service.name}
              </span>
              <span className="col-start-1 text-muted-foreground md:col-start-auto">{service.summary}</span>
              <ArrowRightIcon className="col-start-2 row-span-2 row-start-1 size-5 text-primary transition-transform group-hover/service:translate-x-1 md:col-start-auto md:row-span-1 md:row-start-auto" />
            </Link>
          </li>
        ))}
    </ul>
  );
}

export default function Services() {
  return (
    <section id="services" className="pb-20 sm:pb-28">
      <div className="shell">
        <h2 className="mb-10 text-4xl font-semibold tracking-[-0.035em] sm:text-6xl">
          What you can hire me for
        </h2>
        <ServiceLinks />
      </div>
    </section>
  );
}
