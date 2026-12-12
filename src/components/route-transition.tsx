"use client";

import { BrandMark } from "@/components/brand-mark";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { usePrefersReducedMotion } from "@/components/motion";

type Phase = "idle" | "covering" | "navigating" | "revealing";

export function RouteTransition({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const reducedMotion = usePrefersReducedMotion();
  const [phase, setPhase] = useState<Phase>("idle");
  const [pending, startTransition] = useTransition();
  const busy = useRef(false);
  const destination = useRef<string | null>(null);
  const covering = phase === "covering" || phase === "navigating";

  // React's navigation transition stays pending until the destination commits.
  // Keep the screen covered until then, and give the committed tree a paint
  // before starting the reveal. A pathname change alone is not a ready signal.
  useEffect(() => {
    if (phase !== "navigating" || pending) return;
    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => setPhase("revealing"));
    });
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, [phase, pending]);

  useEffect(() => {
    if (reducedMotion) return;
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target : null;
      const anchor = target?.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download") || anchor.dataset.noTransition === "true") return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname.startsWith("/api/")) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      event.preventDefault();
      if (busy.current) return;
      busy.current = true;
      destination.current = `${url.pathname}${url.search}${url.hash}`;
      setPhase("covering");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [reducedMotion]);

  function onWipeComplete() {
    if (phase === "covering" && destination.current) {
      const href = destination.current;
      destination.current = null;
      setPhase("navigating");
      startTransition(() => router.push(href));
    } else if (phase === "revealing") {
      busy.current = false;
      setPhase("idle");
    }
  }

  return (
    <>
      {children}
      {!reducedMotion ? (
        <motion.div
          className="page-wipe route-transition-overlay"
          initial={false}
          animate={{ scaleY: covering ? 1 : 0 }}
          onAnimationComplete={onWipeComplete}
          transition={{ duration: covering ? 0.38 : 0.68, ease: [0.76, 0, 0.24, 1] }}
          style={{ transformOrigin: covering ? "50% 100%" : "50% 0%", pointerEvents: phase !== "idle" ? "auto" : "none" }}
          aria-hidden="true"
        >
          <motion.div className="route-transition-mark" animate={{ opacity: covering ? 1 : 0, scale: covering ? 1 : 0.92 }} transition={{ duration: covering ? 0.2 : 0.12, delay: covering ? 0.2 : 0 }}>
            <span><BrandMark /></span><strong>RASHI / PLAY</strong><small>NEW PAGE, SAME GOOD ENERGY</small>
          </motion.div>
        </motion.div>
      ) : null}
    </>
  );
}
