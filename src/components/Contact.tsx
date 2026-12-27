"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { ArrowRightIcon, CheckIcon, CopyIcon, Loader2Icon } from "lucide-react";
import { sendMessage, type ContactState } from "@/app/actions/contact";
import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { site } from "@/data/site";

const initialState: ContactState = { status: "idle" };
export default function Contact() {
  const [state, action, pending] = useActionState(sendMessage, initialState);
  const [copied, setCopied] = useState(false);
  const status = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status !== "idle") status.current?.focus();
  }, [state]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard access can be blocked. The address is on screen either way.
    }
  }

  const values = state.values;
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(
    `Message from ${values?.name || "your website"}`,
  )}&body=${encodeURIComponent(values?.message ?? "")}`;

  return (
    <section id="contact" className="border-t py-20 sm:py-28">
      <div className="shell grid gap-12 lg:grid-cols-2 lg:gap-24">
        <div>
          <h2 className="text-4xl font-semibold tracking-[-0.035em] sm:text-6xl">
            Tell me what you are building
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            A project, a bug nobody can find, or a job description. If you
            prefer email, write to me directly.
          </p>
          <div className="mt-8 flex max-w-md items-center justify-between gap-2 rounded-full border bg-card py-1.5 pr-1.5 pl-5">
            <a
              href={`mailto:${site.email}`}
              className="min-w-0 truncate py-2 font-mono text-sm hover:text-primary"
            >
              {site.email}
            </a>
            <Button type="button" variant="secondary" onClick={copyEmail} className="h-10 rounded-full px-4">
              {copied ? <CheckIcon className="text-primary" /> : <CopyIcon />}
              <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
              <span className="sr-only"> email address</span>
            </Button>
          </div>
        </div>

        <div className="relative rounded-2xl border bg-card p-5 sm:p-8">
          <BorderBeam size={140} duration={9} colorFrom="#39ff14" colorTo="#1a7a0a" />
          <div ref={status} tabIndex={-1} role="status" className="outline-none">
            {state.status === "sent" && (
              <p className="flex items-start gap-3 text-lg leading-relaxed">
                <CheckIcon className="mt-1 shrink-0 text-primary" />
                Message sent. I will reply to {state.sentTo}.
              </p>
            )}
            {state.status === "failed" && (
              <p className="mb-6 rounded-lg border border-destructive/50 bg-destructive/10 p-4 leading-relaxed">
                Your message was not sent.{" "}
                <a href={mailto} className="font-semibold underline underline-offset-4">
                  Send it from your email app
                </a>{" "}
                instead. What you wrote is already filled in.
              </p>
            )}
            {state.status === "invalid" && (
              <p className="mb-6 rounded-lg border border-destructive/50 bg-destructive/10 p-4">
                Check the highlighted fields and send again.
              </p>
            )}
          </div>

          {state.status !== "sent" && (
            <form action={action} className="space-y-6">
              <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={100}
                  defaultValue={values?.name}
                  aria-invalid={Boolean(state.errors?.name)}
                  aria-describedby={state.errors?.name ? "name-error" : undefined}
                  className="h-12 px-4 md:text-base"
                />
                {state.errors?.name && (
                  <p id="name-error" className="text-sm text-destructive">{state.errors.name}</p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={200}
                  defaultValue={values?.email}
                  aria-invalid={Boolean(state.errors?.email)}
                  aria-describedby={state.errors?.email ? "email-error" : undefined}
                  className="h-12 px-4 md:text-base"
                />
                {state.errors?.email && (
                  <p id="email-error" className="text-sm text-destructive">{state.errors.email}</p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  name="message"
                  rows={6}
                  required
                  maxLength={5000}
                  defaultValue={values?.message}
                  aria-invalid={Boolean(state.errors?.message)}
                  aria-describedby={state.errors?.message ? "message-error" : undefined}
                  className="min-h-36 px-4 py-3 md:text-base"
                />
                {state.errors?.message && (
                  <p id="message-error" className="text-sm text-destructive">{state.errors.message}</p>
                )}
              </div>
              {/* Hidden from people; bots tend to fill it in. */}
              <div hidden>
                <label htmlFor="company_site">Leave this empty</label>
                <input id="company_site" name="company_site" tabIndex={-1} autoComplete="off" />
              </div>
              <Button type="submit" variant="neon" size="xl" disabled={pending} className="w-full">
                {pending ? "Sending…" : "Send message"}
                {pending ? (
                  <Loader2Icon className="animate-spin" />
                ) : (
                  <ArrowRightIcon className="transition-transform group-hover/button:translate-x-1" />
                )}
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
