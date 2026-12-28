"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { MenuIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { navLinks, site } from "@/data/site";
import { GitHubIcon } from "./SocialIcons";

export default function Header() {
  const [open, setOpen] = useState(false);
  const chosen = useRef<string | null>(null);

  // Closing the menu normally returns focus to its button, which scrolls the
  // page back. After a link is chosen, go to that section instead.
  function goToChosen(event: Event) {
    if (!chosen.current) return;
    event.preventDefault();
    // On other pages the section is not here and the browser follows the link.
    document.getElementById(chosen.current.split("#")[1])?.scrollIntoView();
    chosen.current = null;
  }

  return (
    <header className="sticky top-3 z-40 px-3 sm:top-4 sm:px-6">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between rounded-full border bg-background/75 pr-2 pl-5 backdrop-blur-xl">
        <Link href="/#main" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span aria-hidden className="font-mono text-primary">{"</>"}</span>
          Jibril Raji Qasim
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="block rounded-full px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <Button asChild variant="ghost" size="icon-lg" className="hidden rounded-full sm:inline-flex">
            <a href={site.github} aria-label="GitHub profile">
              <GitHubIcon />
            </a>
          </Button>
          <Button asChild variant="neon" className="hidden h-10 rounded-full px-5 sm:inline-flex">
            <a href="#contact">Hire me</a>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" className="size-11 rounded-full md:hidden" aria-label="Open menu">
                <MenuIcon className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="top" className="px-5 pt-6 pb-8" onCloseAutoFocus={goToChosen}>
              <SheetTitle className="font-semibold">Menu</SheetTitle>
              <SheetDescription className="sr-only">Sections of this site</SheetDescription>
              <ul>
                {[...navLinks, { label: "Contact", href: "#contact" }].map((link) => (
                  <li key={link.href} className="border-b last:border-0">
                    <a
                      href={link.href}
                      onClick={() => {
                        chosen.current = link.href;
                        setOpen(false);
                      }}
                      className="block py-4 text-2xl font-semibold tracking-tight active:text-primary"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
