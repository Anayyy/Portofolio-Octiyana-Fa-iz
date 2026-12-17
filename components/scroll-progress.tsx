"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function ScrollProgress() {
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fill = fillRef.current;
    if (!fill) return;
    gsap.registerPlugin(ScrollTrigger);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const setProgress = reducedMotion ? (value: number) => gsap.set(fill, { scaleX: value }) : gsap.quickTo(fill, "scaleX", { duration: 0.18, ease: "power2.out" });
    const trigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: "top top",
      end: "max",
      onUpdate: (self) => setProgress(self.progress),
    });
    setProgress(ScrollTrigger.maxScroll(window) ? window.scrollY / ScrollTrigger.maxScroll(window) : 0);
    return () => {
      trigger.kill();
      gsap.killTweensOf(fill);
    };
  }, []);

  return <div className="scroll-progress" aria-hidden="true"><div ref={fillRef} className="scroll-progress-fill"><i /><i /><i /><i /></div></div>;
}
