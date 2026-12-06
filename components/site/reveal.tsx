"use client";

import { useEffect, useRef } from "react";
import { inView } from "motion";
import { animate } from "motion/mini";

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  /** Render as the list item itself so <ul>/<ol>/<dl> stay valid HTML. */
  as?: "div" | "li";
};

// Fades content up once as it scrolls into view, using Motion's tiny
// vanilla API (inView + WAAPI animate) instead of the React components,
// which hydrated noticeably slower on mobile.
//
// The server renders content fully visible. Only after hydration, and
// only for elements still below the fold, is it hidden and then revealed,
// so there's no invisible content without JS and no effect on LCP.
// With "reduce motion" enabled in the OS, nothing animates.
export function Reveal({ children, className, delay = 0, as: Tag = "div" }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // already visible

    el.style.opacity = "0";
    el.style.transform = "translateY(24px)";
    return inView(
      el,
      () => {
        animate(
          el,
          { opacity: 1, transform: "translateY(0)" },
          { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
        );
      },
      { margin: "0px 0px -60px 0px" },
    );
  }, [delay]);

  return (
    <Tag ref={ref as React.Ref<never>} className={className}>
      {children}
    </Tag>
  );
}
