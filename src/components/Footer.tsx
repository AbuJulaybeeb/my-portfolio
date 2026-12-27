import { ArrowUpIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { navLinks, site } from "@/data/site";
import { GitHubIcon, LinkedInIcon, TwitterXIcon } from "./SocialIcons";

const social = [
  { label: "GitHub", href: site.github, icon: GitHubIcon },
  { label: "LinkedIn", href: site.linkedin, icon: LinkedInIcon },
  { label: "X", href: site.x, icon: TwitterXIcon },
];

export default function Footer() {
  return (
    <footer className="overflow-hidden border-t bg-card">
      <div className="shell flex flex-wrap items-center justify-between gap-x-10 gap-y-6 py-10">
        <ul className="flex flex-wrap gap-x-6">
          {[...navLinks, { label: "Contact", href: "#contact" }].map((link) => (
            <li key={link.href}>
              <a href={link.href} className="block py-2 text-muted-foreground transition-colors hover:text-foreground">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <ul className="flex gap-2">
          {social.map(({ label, href, icon: Icon }) => (
            <li key={label}>
              <Button asChild variant="outline" className="size-11 rounded-full hover:border-primary hover:text-primary">
                <a href={href} aria-label={label}>
                  <Icon />
                </a>
              </Button>
            </li>
          ))}
          <li>
            <Button asChild variant="neon" className="size-11 rounded-full">
              <a href="#main" aria-label="Back to top">
                <ArrowUpIcon />
              </a>
            </Button>
          </li>
        </ul>
      </div>
      <p
        aria-hidden
        className="bg-linear-to-b from-primary to-primary/5 bg-clip-text text-center pb-[0.12em] text-[12.5vw] leading-[1.05] font-semibold tracking-[-0.06em] whitespace-nowrap text-transparent select-none"
      >
        Jibril Raji Qasim
      </p>
    </footer>
  );
}
