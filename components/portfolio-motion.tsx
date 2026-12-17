"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const scrambleGlyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const scrambleSelector = ".section-label span, .work-level-pill, .section-pill";

export default function PortfolioMotion({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    if (!root) return;

    // Preserve authored copy before GSAP or React can replace any rendered text.
    const textTargets = Array.from(root.querySelectorAll<HTMLElement>(scrambleSelector));
    textTargets.forEach((element) => {
      if (!element.hasAttribute("data-text")) element.setAttribute("data-text", element.textContent ?? "");
    });
    const restoreText = () => textTargets.forEach((element) => {
      element.textContent = element.getAttribute("data-text") ?? "";
    });

    let refreshFrame = 0;
    const refresh = () => {
      window.cancelAnimationFrame(refreshFrame);
      refreshFrame = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    };

    const media = gsap.matchMedia();
    const ctx = gsap.context(() => {
      media.add("(prefers-reduced-motion: reduce)", () => {
        restoreText();
        gsap.set("[data-hero-item], [data-reveal], .project-card, .certificate-card, .skill-card, .social-card, .contact-panel, .uno-action-card, .section-label span, .work-level-pill, .section-pill, .hero-description, .about-copy, .spotify-copy > p, .guestbook-grid > div > .muted-copy", {
          autoAlpha: 1,
          x: 0,
          y: 0,
          scale: 1,
        });
      });
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo("[data-hero-item]", { y: 18, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: 0.65, stagger: 0.08, ease: "power3.out", clearProps: "transform,opacity,visibility",
        });

        root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((section) => {
          const content = Array.from(section.children).filter((child) => !child.classList.contains("contact-ornaments"));
          if (content.length) {
            gsap.fromTo(content, { y: 18, autoAlpha: 0 }, {
              y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.07, ease: "power3.out", clearProps: "transform,opacity,visibility",
              scrollTrigger: { trigger: section, start: "top 85%", once: true },
            });
          }
        });

        root.querySelectorAll<HTMLElement>(".project-card, .certificate-card, .skill-card, .social-card, .contact-panel, .spotify-card, .comment-card").forEach((card) => {
          gsap.fromTo(card, { y: 20, autoAlpha: 0, scale: 0.97 }, {
            y: 0, autoAlpha: 1, scale: 1, duration: 0.55, ease: "power3.out", clearProps: "transform,opacity,visibility",
            scrollTrigger: { trigger: card, start: "top 91%", once: true },
          });
        });

        root.querySelectorAll<HTMLElement>(".fact-school-logo img, .project-art img, .certificate-image-wrap img").forEach((image) => {
          gsap.fromTo(image, { autoAlpha: 0, scale: 0.96 }, {
            autoAlpha: 1, scale: 1, duration: 0.65, ease: "power3.out", clearProps: "transform,opacity,visibility",
            scrollTrigger: { trigger: image, start: "top 93%", once: true },
          });
        });

        root.querySelectorAll<HTMLElement>(".hero-ornaments, .work-ornaments, .certificate-ornaments, .contact-ornaments, .music-ornaments, .guestbook-ornaments").forEach((ornamentGroup) => {
          const cards = Array.from(ornamentGroup.querySelectorAll<HTMLElement>(".uno-action-card"));
          if (cards.length) {
            const restingRotations = cards.map((card) => Number(gsap.getProperty(card, "rotation")) || 0);
            gsap.fromTo(cards, { y: -18, x: 8, rotation: -14, scale: 0.85, autoAlpha: 0 }, {
              y: 0, x: 0, rotation: (index) => restingRotations[index] ?? 0,
              scale: 1, autoAlpha: 1, duration: 0.68, stagger: 0.085, ease: "back.out(1.4)", clearProps: "opacity,visibility",
              scrollTrigger: { trigger: ornamentGroup, start: "top 88%", once: true },
            });
            cards.forEach((card, index) => {
              const duration = 3.4 + (index % 4) * 0.55;
              gsap.to(card, { y: index % 2 ? -6 : 6, rotation: `+=${index % 2 ? -2 : 2}`, duration, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 0.8 + index * 0.12 });
              gsap.to(card, { x: index % 2 ? -7 : 7, ease: "none", scrollTrigger: { trigger: ornamentGroup, start: "top bottom", end: "bottom top", scrub: 0.6 } });
            });
          }
        });

        root.querySelectorAll<HTMLElement>(".about-ornaments, .skills-ornaments").forEach((ornamentGroup) => {
          const pieces = ornamentGroup.querySelectorAll<HTMLElement>(".uno-deck, .uno-swatches, .active-hand-pill");
          gsap.fromTo(pieces, { y: 12, scale: 0.9, autoAlpha: 0 }, {
            y: 0, scale: 1, autoAlpha: 1, duration: 0.55, stagger: 0.08, ease: "back.out(1.2)", clearProps: "transform,opacity,visibility",
            scrollTrigger: { trigger: ornamentGroup, start: "top 90%", once: true },
          });
        });

        textTargets.forEach((target) => {
          const originalText = target.getAttribute("data-text") ?? "";
          target.textContent = originalText;
          const finalText = originalText;
          const proxy = { progress: 0 };
          gsap.to(proxy, {
            progress: 1, duration: 0.62, ease: "power2.out",
            onUpdate: () => {
              const settledCount = Math.floor(proxy.progress * finalText.length);
              target.textContent = finalText.split("").map((character, index) => {
                if (/\s/.test(character) || index < settledCount) return character;
                return scrambleGlyphs[Math.floor(Math.random() * scrambleGlyphs.length)];
              }).join("");
            },
            onComplete: () => { target.textContent = finalText; },
            scrollTrigger: { trigger: target, start: "top 88%", once: true },
          });
        });

        root.querySelectorAll<HTMLElement>(".hero-description, .about-copy, .spotify-copy > p, .guestbook-grid > div > .muted-copy").forEach((copy) => {
          gsap.fromTo(copy, { y: 12, autoAlpha: 0 }, {
            y: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out", clearProps: "transform,opacity,visibility",
            scrollTrigger: { trigger: copy, start: "top 90%", once: true },
          });
        });

        refresh();
      });
    }, root);

    const observer = new MutationObserver(refresh);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    root.addEventListener("load", refresh, true);
    void document.fonts?.ready.then(refresh);
    refresh();

    return () => {
      window.cancelAnimationFrame(refreshFrame);
      observer.disconnect();
      root.removeEventListener("load", refresh, true);
      restoreText();
      media.revert();
      ctx.revert();
    };
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
