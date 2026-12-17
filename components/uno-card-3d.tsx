"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { isSoundEnabled, playCardSnap } from "@/components/audio-feedback";

const originalSrc = encodeURI("/assets/profile uno.png");
const nagatoSrc = encodeURI("/assets/nagato uno.png");
type Motion = { blend: number; nx: number; ny: number; rx: number; ry: number; flip: number };
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export default function UnoCard3D({ className = "" }: { className?: string }) {
  const card = useRef<HTMLDivElement>(null);
  const original = useRef<HTMLImageElement>(null);
  const nagato = useRef<HTMLImageElement>(null);
  const sound = useRef(isSoundEnabled());
  useEffect(() => {
    const sync = (e: Event) => { sound.current = Boolean((e as CustomEvent<boolean>).detail); };
    window.addEventListener("octiyana-sound-change", sync);
    return () => window.removeEventListener("octiyana-sound-change", sync);
  }, []);

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const state: Motion = { blend: 0, nx: 0, ny: 0, rx: 0, ry: 0, flip: 0 };
    let reduced = media.matches, hovered = false, flipped = false, sounded = false;
    let start: { x: number; y: number } | null = null, dragged = false;
    let idleTween: gsap.core.Tween | null = null;
    const startIdleMotion = () => {
      idleTween?.kill();
      if (reduced) {
        gsap.set(el, { y: 0, rotation: 0 });
        return;
      }
      idleTween = gsap.to(el, {
        y: -16,
        rotation: 2,
        duration: 3.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    };
    const paint = () => {
      const x = state.nx * 6, y = state.ny * 6, angle = state.nx * -1 + state.ny * 0.45;
      if (original.current) {
        original.current.style.opacity = `${1 - state.blend}`;
        original.current.style.transform = `translate3d(${-x}px,${-y}px,0) rotate(${angle}deg) scale(1.015)`;
      }
      if (nagato.current) {
        nagato.current.style.opacity = `${state.blend}`;
        nagato.current.style.transform = `translate3d(${x}px,${y}px,0) rotate(${angle}deg) scale(1.015)`;
      }
      el.style.setProperty("--rx", `${state.rx}deg`);
      el.style.setProperty("--ry", `${state.ry}deg`);
      el.style.setProperty("--flip", `${state.flip}deg`);
    };
    const reset = () => {
      hovered = sounded = false; start = null; dragged = false;
      if (reduced) { gsap.killTweensOf(state); state.blend = state.nx = state.ny = state.rx = state.ry = 0; paint(); }
      else gsap.to(state, { blend: 0, nx: 0, ny: 0, rx: 0, ry: 0, duration: 0.22, ease: "power2.out", overwrite: true, onUpdate: paint });
    };
    const enter = () => {
      if (hovered) return;
      hovered = true;
      if (sound.current && !sounded) { sounded = true; playCardSnap(); }
      if (reduced) { state.blend = 1; paint(); }
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1);
      const ny = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1);
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) dragged = true;
      if (reduced) return;
      gsap.to(state, { blend: clamp(0.5 + nx * 0.38 - ny * 0.12, 0, 1), nx, ny, rx: -ny * 6, ry: nx * 8, duration: 0.2, ease: "power2.out", overwrite: true, onUpdate: paint });
    };
    const down = (e: PointerEvent) => { start = { x: e.clientX, y: e.clientY }; dragged = false; };
    const up = (e: PointerEvent) => {
      if (!start) return;
      const distance = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      start = null;
      if (dragged || distance >= 8) return;
      flipped = !flipped;
      if (reduced) { state.flip = flipped ? 180 : 0; paint(); }
      else gsap.to(state, { flip: flipped ? 180 : 0, duration: 0.72, ease: "power3.inOut", overwrite: true, onUpdate: paint });
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault(); flipped = !flipped;
      if (reduced) { state.flip = flipped ? 180 : 0; paint(); }
      else gsap.to(state, { flip: flipped ? 180 : 0, duration: 0.72, ease: "power3.inOut", overwrite: true, onUpdate: paint });
    };
    const motionChange = () => {
      reduced = media.matches;
      if (reduced) {
        idleTween?.kill();
        idleTween = null;
        gsap.set(el, { y: 0, rotation: 0 });
        reset();
      } else {
        startIdleMotion();
      }
    };
    const listeners: [string, EventListenerObject, boolean?][] = [
      ["pointerenter", { handleEvent: enter }],
      ["pointermove", { handleEvent: move }],
      ["pointerdown", { handleEvent: down }],
      ["pointerup", { handleEvent: up }],
      ["pointerleave", { handleEvent: reset }],
      ["pointercancel", { handleEvent: reset }],
      ["mouseleave", { handleEvent: reset }],
      ["blur", { handleEvent: reset }, true],
      ["keydown", { handleEvent: key }],
    ];
    listeners.forEach(([type, fn, capture]) => el.addEventListener(type, fn, capture));
    window.addEventListener("blur", reset, false);
    media.addEventListener("change", motionChange);
    paint();
    startIdleMotion();
    return () => {
      listeners.forEach(([type, fn, capture]) => el.removeEventListener(type, fn, capture));
      window.removeEventListener("blur", reset, false);
      media.removeEventListener("change", motionChange);
      idleTween?.kill();
      gsap.killTweensOf(state);
      gsap.set(el, { y: 0, rotation: 0 });
    };
  }, []);

  return <div ref={card} className={`uno-profile-card relative isolate h-[480px] w-[270px] max-w-full cursor-pointer select-none sm:h-[540px] sm:w-[304px] ${className}`} tabIndex={0} role="button" aria-label="Kartu profil UNO 3D. Tekan Enter atau Spasi untuk membalik kartu."><div className="uno-card-flipper absolute inset-0 pointer-events-none" aria-hidden="true"><div className="uno-card-face absolute inset-0 overflow-hidden rounded-[24px] border-[5px] border-[#111] bg-[#E52521] shadow-[8px_8px_0_#111]"><Image ref={original} src={originalSrc} alt="" fill priority unoptimized draggable={false} className="uno-card-art absolute inset-0 h-full w-full object-cover" /><Image ref={nagato} src={nagatoSrc} alt="" fill priority unoptimized draggable={false} className="uno-card-art absolute inset-0 h-full w-full object-cover" /></div><div className="uno-card-back absolute inset-0 overflow-hidden rounded-[24px] border-[5px] border-[#111] bg-[#E52521] shadow-[8px_8px_0_#111]"><Image src={encodeURI("/assets/uno belakang.jpg")} alt="" fill unoptimized draggable={false} className="h-full w-full object-cover" /></div></div></div>;
}
