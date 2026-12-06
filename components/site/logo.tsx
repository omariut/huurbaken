import { cn } from "@/lib/utils";

type LogoProps = {
  variant?: "dark" | "light";
  className?: string;
};

// Inline version of public/brand/huurbaken-logo*.svg. The wordmark is live
// text in Fraunces (loaded by next/font) so it stays sharp and selectable;
// the standalone SVG files use outlined paths instead.
export function Logo({ variant = "dark", className }: LogoProps) {
  const ink = variant === "light" ? "text-stone" : "text-navy";
  return (
    <span className={cn("inline-flex items-center gap-2.5", ink, className)}>
      <LogoIcon className="size-8 shrink-0" />
      <span className="font-heading text-2xl font-semibold leading-none tracking-tight">
        Huurbaken
      </span>
    </span>
  );
}

export function LogoIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 17 16 7 28 17" />
        <path d="M8 14v14M24 14v14M8 21h16" />
      </g>
      <circle cx="16" cy="3.5" r="2.5" className="fill-amber" />
    </svg>
  );
}
