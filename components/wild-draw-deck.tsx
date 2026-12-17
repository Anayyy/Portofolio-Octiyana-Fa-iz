"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ArrowRight, Sparkles } from "lucide-react";
import { playCardSnap } from "@/components/audio-feedback";

type DrawCard = { color: "red" | "yellow" | "blue" | "green"; label: string; title: string; copy: string };

const drawCards: DrawCard[] = [
  { color: "red", label: "01", title: "Mahasiswa Informatika", copy: "Menjalani hari kuliah di Universitas Nasional sambil terus mengasah rasa ingin tahu." },
  { color: "yellow", label: "02", title: "Full-stack builder", copy: "Membangun web app full-stack dan pengalaman 3D interaktif yang terasa hidup." },
  { color: "blue", label: "03", title: "UI & Motion Craft", copy: "Merakit antarmuka interaktif, transisi presisi, dan detail visual yang terasa hidup tanpa kehilangan keterbacaan." },
  { color: "green", label: "04", title: "Matchaholic", copy: "Penggemar minuman matcha—teman setia di sela ngoding, eksperimen UI, dan sesi lembur." },
  { color: "red", label: "05", title: "AI coding agents", copy: "Menjelajahi AI coding agents dan developer tools untuk bekerja lebih tajam, bukan lebih ramai." },
];

export default function WildDrawDeck() {
  const [cardIndex, setCardIndex] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const reducedMotionRef = useRef(false);
  const currentCard = drawCards[cardIndex];

  useEffect(() => () => {
    timelineRef.current?.kill();
    timelineRef.current = null;
  }, []);

  function drawCard() {
    if (busyRef.current) return;
    const card = cardRef.current;
    const nextIndex = (cardIndex + 1) % drawCards.length;
    playCardSnap();
    reducedMotionRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!card || reducedMotionRef.current) {
      setCardIndex(nextIndex);
      return;
    }

    busyRef.current = true;
    timelineRef.current?.kill();
    timelineRef.current = gsap.timeline({
      onComplete: () => {
        busyRef.current = false;
        timelineRef.current = null;
      },
    })
      .to(card, { rotateY: 90, x: 18, duration: 0.24, ease: "power2.in" })
      .call(() => setCardIndex(nextIndex))
      .set(card, { x: -18 })
      .to(card, { rotateY: 0, x: 0, duration: 0.3, ease: "back.out(1.5)" });
  }

  return <div className="wild-draw-widget" data-reveal>
    <div className="wild-draw-heading"><div><p className="wild-draw-kicker"><Sparkles size={14} /> WILD DRAW</p><h3>One card.<br /><span>One angle.</span></h3></div><span className="wild-draw-counter">CARD {currentCard.label} / 05</span></div>
    <div className="wild-draw-layout">
      <button type="button" className="wild-draw-deck" onClick={drawCard} aria-label="Ambil kartu Wild Draw berikutnya"><span className="wild-draw-deck-back" /><span className="wild-draw-deck-mid" /><span className="wild-draw-deck-face"><b>WILD</b><strong>DRAW</strong><i><em /><em /><em /><em /></i></span></button>
      <div className={`wild-draw-card wild-draw-${currentCard.color}`} ref={cardRef} aria-live="polite" data-card-index={cardIndex}><div className="wild-draw-card-inner"><span className="wild-draw-card-number">{currentCard.label}</span><span className="wild-draw-card-symbol"><i /><i /><i /><i /></span><p>{currentCard.title}</p><strong>{currentCard.copy}</strong><span className="wild-draw-card-mark">OCTIYANA.PLAY</span></div></div>
      <button type="button" className="wild-draw-next" onClick={drawCard} aria-label="Ambil kartu Wild Draw berikutnya"><span>DRAW NEXT</span><ArrowRight size={16} /></button>
    </div>
  </div>;
}
