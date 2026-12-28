"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { FileCodeIcon, ImageIcon, RotateCcwIcon, TerminalIcon } from "lucide-react";
import { mergedPrCount } from "@/data/site";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

type Token = [text: string, colour?: string];

const key = "text-primary";
const type = "text-[#b8f5a6]";
const name = "text-white";
const dim = "text-muted-foreground";

const code: Token[][] = [
  [["#[contractimpl]", dim]],
  [["impl ", key], ["Escrow", type], [" {"]],
  [["  pub fn ", key], ["release", name], ["(env: "], ["Env", type], [", id: "], ["u32", type], [") {"]],
  [["    let ", key], ["deal = "], ["read_deal", name], ["(&env, id);"]],
  [["    deal.client."], ["require_auth", name], ["();"]],
  [[""]],
  [["    token::"], ["Client", type], ["::"], ["new", name], ["(&env, &deal.token)"]],
  [["      ."], ["transfer", name], ["("]],
  [["        &env."], ["current_contract_address", name], ["(),"]],
  [["        &deal.worker,"]],
  [["        &deal.amount,"]],
  [["      );"]],
  [["  }"]],
  [["}"]],
];

// Real merged pull requests, not sample output.
const terminal: Token[][] = [
  [["$ ", key], ["gh search prs --author=@me --merged", name]],
  [["✓ ", key], ["Sorokit/core "], ["#437", dim]],
  [["✓ ", key], ["accensa/x402-facilitator-stellar "], ["#249", dim]],
  [["✓ ", key], ["Tollcraft/soroban-cost-linter "], ["#568", dim]],
  [[`${mergedPrCount} merged`, key]],
];

const lengthOf = (lines: Token[][]) =>
  lines.reduce((sum, line) => sum + line.reduce((n, [text]) => n + text.length, 1), 0);
const codeLength = lengthOf(code);
const total = codeLength + lengthOf(terminal);

/** Untyped text is laid out but invisible, so the window never changes size. */
function Lines({ lines, shown, numbered }: { lines: Token[][]; shown: number; numbered?: boolean }) {
  const starts = lines.map((_, index) => lengthOf(lines.slice(0, index)));
  return lines.map((line, row) => {
    const start = starts[row];
    const length = lengthOf([line]);
    const typing = shown >= start && shown < start + length;
    let position = start;
    return (
      <div key={row} className="flex min-h-[1.7em]">
        {numbered && (
          <span className="mr-4 hidden w-5 shrink-0 text-right text-muted-foreground/60 sm:block">
            {row + 1}
          </span>
        )}
        <span className="whitespace-pre">
          {line.map(([text, colour], index) => {
            const visible = Math.min(text.length, Math.max(0, shown - position));
            position += text.length;
            const atCaret = typing && shown <= position && shown > position - text.length;
            return (
              <span key={index} className={colour}>
                {text.slice(0, visible)}
                {atCaret && <span className="absolute h-[1.4em] w-[0.55em] bg-primary" />}
                <span className="opacity-0">{text.slice(visible)}</span>
              </span>
            );
          })}
        </span>
      </div>
    );
  });
}

function Tab({ icon: Icon, children }: { icon: typeof FileCodeIcon; children: string }) {
  return (
    <div className="flex h-9 items-center gap-2 border-b px-4 text-xs text-muted-foreground">
      <Icon className="size-3.5 text-primary" />
      {children}
    </div>
  );
}

export default function DevWindow() {
  const reduced = useReducedMotion();
  const [typed, setTyped] = useState(0);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const started = performance.now();
    const timer = setInterval(() => {
      const next = Math.min(total, Math.floor((performance.now() - started) / 14));
      setTyped(next);
      if (next === total) clearInterval(timer);
    }, 40);
    return () => clearInterval(timer);
  }, [reduced, run]);

  const shown = reduced ? total : typed;
  const done = shown >= total;

  return (
    <div className="relative overflow-hidden rounded-2xl border bg-card font-mono shadow-[0_0_100px_-45px_var(--primary)]">
      <div className="grid sm:grid-cols-[13.5rem_1fr]">
        <div className="flex flex-col border-b sm:border-r sm:border-b-0">
          <Tab icon={ImageIcon}>jibril.jpg</Tab>
          <div className="grid grow place-items-center p-6 sm:p-4">
            <Image
              src="/images/jibril-raji-qasim.jpg"
              alt="Portrait of Jibril Raji Qasim"
              width={1080}
              height={1080}
              loading="eager"
              fetchPriority="high"
              sizes="12rem"
              className="size-48 rounded-full object-cover shadow-[0_0_44px_-10px_var(--primary)] ring-2 ring-primary ring-offset-4 ring-offset-card sm:size-40"
            />
          </div>
        </div>

        <div className="min-w-0">
          <div aria-hidden>
            <Tab icon={FileCodeIcon}>escrow.rs</Tab>
            <div className="p-4 text-[0.6875rem] leading-[1.7] text-foreground/85 sm:text-[0.8125rem]">
              <Lines lines={code} shown={shown} numbered />
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t bg-background/60">
        <div aria-hidden>
          <Tab icon={TerminalIcon}>terminal</Tab>
          <div className="p-4 text-[0.6875rem] leading-[1.7] text-foreground/85 sm:text-[0.8125rem]">
            <Lines lines={terminal} shown={shown - codeLength} />
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setTyped(0);
            setRun(run + 1);
          }}
          aria-label="Replay the typing animation"
          className={cn(
            "absolute top-0 right-1 grid size-9 place-items-center rounded-md text-muted-foreground transition-opacity hover:text-primary",
            (!done || reduced) && "invisible opacity-0",
          )}
        >
          <RotateCcwIcon className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
