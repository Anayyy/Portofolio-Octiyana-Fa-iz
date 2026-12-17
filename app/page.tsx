"use client";

import Image from "next/image";
import { FormEvent, SyntheticEvent, useEffect, useState } from "react";
import { ArrowUpRight, BriefcaseBusiness, ChevronRight, ExternalLink, Layers3, Mail, MessageCircle, Music2, Play, RotateCw, Send, Trophy, X, Code2, ArrowRight } from "lucide-react";
import AmbientCanvas from "@/components/ambient-canvas";
import PortfolioMotion from "@/components/portfolio-motion";
import SiteHeader from "@/components/site-header";
import ContactEmailModal from "@/components/contact-email-modal";
import ContactEmailLink from "@/components/contact-email-link";
import ContactForm from "@/components/contact-form";
import ThreeScene from "@/app/three-scene";
import ScrollProgress from "@/components/scroll-progress";
import WildDrawDeck from "@/components/wild-draw-deck";
import { playCardSnap } from "@/components/audio-feedback";
import { supabase } from "@/lib/supabase";

type Project = { number: string; title: string; type: string; description: string; detail: string; tags: string[]; href?: string; color: string; image?: string };
type Certificate = { title: string; issuer: string; date: string; image: string; href?: string; color: string; alt: string };
type Comment = { id: number | string; name: string; message: string; color: string; created_at: string };
type CommentRow = Pick<Comment, "id" | "name" | "message" | "color" | "created_at">;

const commentColors = ["#F7C600", "#1D63ED", "#22A047", "#E52521"];
const commentEmailPattern = /\S/;

function formatCommentDate(createdAt: string) {
  return new Date(createdAt).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();
}

const projects: Project[] = [
  { number: "01", title: "Anayyy Resto", type: "INVENTORY · BOM · FINANCE", description: "Dashboard operasional restoran untuk mengelola stok bahan baku, penjualan berbasis BOM, waste, dan purchase order.", detail: "Anayyy Resto adalah dashboard inventory, BOM, dan finansial restoran. Master Stok memantau bahan baku, stok saat ini, batas minimum, harga per satuan, status, serta aksi + Restock. Modul lain mencakup Kasir berbasis Bill of Materials (BOM), Waste & Log untuk pencatatan bahan terbuang dan histori aktivitas, serta Purchase Order untuk alur pemesanan stok.", tags: ["Master Stok", "Kasir (BOM)", "Waste & Log", "Purchase Order"], color: "red", image: "/assets/preview%20anayresto.png" },
  { number: "02", title: "Schedule Manager", type: "PRODUCTIVITY APP", description: "Asisten akademik untuk mengelola jadwal kuliah, tugas, dan pengingat deadline.", detail: "Aplikasi personal yang menyimpan data semester di localStorage browser agar jadwal dan tugas tetap mudah diakses saat belajar.", tags: ["JavaScript", "LocalStorage", "Productivity"], href: "https://github.com/Anayyy/Schedule-Manager", color: "blue", image: "/assets/Screenshot%202026-11-01%20005005.png" },
  { number: "03", title: "OCTIYANA.PLAY", type: "2026 · INTERACTIVE PORTFOLIO", description: "Website portofolio interaktif bertema permainan kartu UNO yang menggabungkan kartu profil 3D interaktif, animasi scroll berbasis GSAP, serta sistem tema Light & Dark Mode.", detail: "OCTIYANA.PLAY adalah website portofolio interaktif bertema UNO dengan kartu profil 3D, animasi scroll berbasis GSAP, serta sistem tema Light & Dark Mode.", tags: ["React", "Next.js", "Tailwind CSS", "Three.js", "GSAP"], href: "https://github.com/Anayyy", color: "green", image: "/assets/octiyana.png" },
];
const projectDeckCount = String(projects.length).padStart(2, "0");
const projectPreviewSrc = encodeURI("/assets/octiyana.png");
const projectPreviewFallbackSrc = encodeURI("/assets/preview octiyanaplay.png");
const projectPreviewFallback = (event: SyntheticEvent<HTMLImageElement>) => {
  const image = event.currentTarget;
  if (image.dataset.fallback !== "true") {
    image.dataset.fallback = "true";
    image.src = projectPreviewFallbackSrc;
    return;
  }
  image.style.display = "none";
  image.parentElement?.querySelector<HTMLElement>(".project-image-fallback")?.style.setProperty("display", "grid");
};
const projectFallbackLabel = (project: Project) => project.title === "OCTIYANA.PLAY" ? "OP" : project.color === "red" ? "AR" : "SM";
const certificates: Certificate[] = [
  { title: "Python 101 for Data Science (PY0101EN)", issuer: "Cognitive Class · IBM Developer Skills Network", date: "December 1, 2026", image: "/assets/seritifikat%20IBM%20PY0101EN.jpg", href: "https://courses.cognitiveclass.ai/certificates/98b58c7abe6e4425bb1ed7223a5eb4eb", color: "blue", alt: "Sertifikat IBM Python 101 for Data Science PY0101EN atas nama Octiyana Fa'iz Surya Permana" },
  { title: "AI & Data Innovation", issuer: "Zenith Academy", date: "Desember 2025", image: "/assets/sertifikat-ai.jpg", color: "yellow", alt: "Sertifikat lokakarya AI dan Data Innovation" },
  { title: "Zenith Academy Workshop", issuer: "Zenith Academy", date: "Desember 2025", image: "/assets/sertifikat-ai-2.jpg", color: "green", alt: "Sertifikat lokakarya Zenith Academy" },
];

const skills = ["React", "TypeScript", "JavaScript", "PHP", "Laravel", "Node.js", "MySQL", "Git"];
const heroRoles = ["WEB DEVELOPER", "UI EXPLORER", "INFORMATICS STUDENT"];
type UnoActionCardProps = { color: "red" | "yellow" | "blue" | "green"; label: string; symbol: "plus4" | "plus2" | "reverse" | "skip" | "wild"; className?: string };
function UnoActionCard({ color, label, symbol, className = "" }: UnoActionCardProps) {
  const fills = { red: "#E52521", yellow: "#F7C600", blue: "#1D63ED", green: "#22A047" };
  const ink = color === "yellow" ? "#111111" : "#ffffff";
  return <div className={`uno-action-card uno-action-${color} ${className}`} aria-hidden="true"><svg viewBox="0 0 120 170" role="img"><rect x="3" y="3" width="114" height="164" rx="13" fill="#fffdf7" stroke="#111111" strokeWidth="5" /><rect x="12" y="12" width="96" height="146" rx="9" fill={fills[color]} stroke="#111111" strokeWidth="3" /><text x="22" y="32" fill={ink} fontSize="16" fontWeight="900" fontFamily="Arial, sans-serif">{label}</text><text x="98" y="149" textAnchor="end" fill={ink} fontSize="16" fontWeight="900" fontFamily="Arial, sans-serif" transform="rotate(180 98 149)">{label}</text>{symbol === "wild" ? <><circle cx="60" cy="85" r="30" fill="#111" stroke="#fff" strokeWidth="3" /><path d="M44 69h18v13H44z" fill="#E52521" /><path d="M62 69h14v13H62z" fill="#F7C600" /><path d="M44 83h18v16H44z" fill="#1D63ED" /><path d="M62 83h14v16H62z" fill="#22A047" /></> : symbol === "reverse" ? <><path d="M34 73c8-18 35-21 48-5" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" /><path d="m77 57 11 12-16 2" fill="#fff" /><path d="M86 97c-8 18-35 21-48 5" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" /><path d="m43 113-11-12 16-2" fill="#fff" /></> : symbol === "skip" ? <><circle cx="60" cy="85" r="30" fill="none" stroke={ink} strokeWidth="9" /><path d="M38 85h44" stroke={ink} strokeWidth="9" strokeLinecap="round" /></> : <><text x="60" y="102" textAnchor="middle" fill={ink} fontSize="57" fontWeight="900" fontFamily="Arial, sans-serif">{symbol === "plus4" ? "+4" : "+2"}</text><path d="M38 119h44" stroke={ink} strokeWidth="3" /></>}</svg></div>;
}
function UnoMark({ label = "UNO" }: { label?: string }) { return <span className="uno-mark"><span>{label}</span></span>; }
function UnoDeck({ label = "DECK 04" }: { label?: string }) {
  return <div className="uno-deck" aria-hidden="true"><span className="uno-deck-card uno-deck-back" /><span className="uno-deck-card uno-deck-mid" /><span className="uno-deck-card uno-deck-front"><b>UNO</b><small>{label}</small></span></div>;
}
function UnoSwatches() {
  return <div className="uno-swatches" aria-hidden="true"><i className="swatch-red" /><i className="swatch-yellow" /><i className="swatch-blue" /><i className="swatch-green" /></div>;
}
function UnoColorRail({ className = "" }: { className?: string }) {
  return <span className={`uno-color-rail ${className}`} aria-hidden="true"><i className="swatch-red" /><i className="swatch-yellow" /><i className="swatch-blue" /><i className="swatch-green" /></span>;
}
function UnoCrosshair({ className = "" }: { className?: string }) {
  return <span className={`uno-crosshair ${className}`} aria-hidden="true"><i /></span>;
}
function GithubIcon() { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" /><path d="M9 18c-4.51 2-5-2-7-2" /></svg>; }
function InstagramIcon() { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>; }
function TikTokIcon() { const [imageFailed, setImageFailed] = useState(false); return imageFailed ? <Code2 size={21} aria-hidden="true" /> : <Image src={encodeURI("/assets/tiktok.png")} alt="" width={21} height={21} onError={() => setImageFailed(true)} />; }


export default function Home() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentName, setCommentName] = useState("");
  const [commentMessage, setCommentMessage] = useState("");
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [roleText, setRoleText] = useState(heroRoles[0]);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let roleIndex = 0;
    let characterIndex = heroRoles[0].length;
    let deleting = true;
    let timer = 0;
    const stop = () => window.clearTimeout(timer);
    const tick = () => {
      const role = heroRoles[roleIndex];
      characterIndex += deleting ? -1 : 1;
      setRoleText(role.slice(0, characterIndex));
      let delay = deleting ? 42 : 78;
      if (deleting && characterIndex === 0) { deleting = false; roleIndex = (roleIndex + 1) % heroRoles.length; delay = 300; }
      else if (!deleting && characterIndex === role.length) { deleting = true; delay = 1400; }
      timer = window.setTimeout(tick, delay);
    };
    const syncMotionPreference = () => {
      stop();
      if (motionQuery.matches) {
        setRoleText(heroRoles[0]);
        return;
      }
      roleIndex = 0;
      characterIndex = heroRoles[0].length;
      deleting = true;
      timer = window.setTimeout(tick, 1400);
    };
    syncMotionPreference();
    motionQuery.addEventListener("change", syncMotionPreference);
    return () => {
      stop();
      setRoleText(heroRoles[0]);
      motionQuery.removeEventListener("change", syncMotionPreference);
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadComments() {
      const { data, error } = await supabase
        .from("comments")
        .select("id, name, message, color, created_at")
        .order("created_at", { ascending: false });
      if (!active) return;
      if (error) {
        setCommentError("Comments could not be loaded right now. Please try again later.");
      } else {
        setComments((data ?? []) as CommentRow[]);
      }
      setCommentsLoading(false);
    }
    void loadComments();
    return () => { active = false; };
  }, []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { setSelectedProject(null); setSelectedCertificate(null); setContactOpen(false); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function submitComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = commentName.trim();
    const message = commentMessage.trim();
    if (!commentEmailPattern.test(name) || !commentEmailPattern.test(message) || name.length > 100 || message.length > 1000) {
      setCommentError("Please enter a name and message within the character limits.");
      return;
    }
    setCommentSubmitting(true);
    setCommentError("");
    const color = commentColors[comments.length % commentColors.length];
    const { data, error } = await supabase
      .from("comments")
      .insert({ name, message, color })
      .select("id, name, message, color, created_at")
      .single();
    setCommentSubmitting(false);
    if (error || !data) {
      setCommentError("Your card could not be saved. Please try again.");
      return;
    }
    setComments((current) => [data as CommentRow, ...current]);
    setCommentName("");
    setCommentMessage("");
  }

  return (
    <PortfolioMotion>
      <a className="skip-link" href="#main">Langsung ke konten</a>
      <ScrollProgress />
      <AmbientCanvas />
      <SiteHeader />
      <main id="main" className="relative z-10">
        <section id="top" className="hero shell">
          <div className="hero-copy">
            <p className="hero-kicker" data-hero-item><span className="kicker-number">01</span><span className="role-typing" aria-live="polite">{roleText}<i aria-hidden="true" /></span></p>
            <h1 data-hero-item>Play your<br /><span>BEST CARD.</span></h1>
            <p className="hero-description" data-hero-item>Halo, saya <strong className="name-highlight">Octiyana Fa&apos;iz Surya Permana</strong> — mahasiswa Informatika Universitas Nasional yang senang mengubah ide menjadi pengalaman digital yang jelas, berani, dan berguna.</p>
          </div>
          <div className="hero-visual" data-hero-item>
            <div className="hero-ornaments" aria-hidden="true">
              <UnoActionCard color="red" label="+4" symbol="plus4" className="hero-card hero-card-red" />
              <UnoActionCard color="green" label="REV" symbol="reverse" className="hero-card hero-card-green" />
              <UnoActionCard color="blue" label="+2" symbol="plus2" className="hero-card hero-card-blue" />
              <UnoActionCard color="yellow" label="2" symbol="skip" className="hero-card hero-card-yellow" />
              <UnoActionCard color="blue" label="WILD" symbol="wild" className="hero-card hero-card-wild" />
              <UnoActionCard color="green" label="REV" symbol="reverse" className="hero-card hero-card-margin-green" />
              <UnoActionCard color="red" label="+2" symbol="plus2" className="hero-card hero-card-margin-red" />
              <UnoCrosshair className="hero-crosshair" />
              <UnoColorRail className="hero-color-rail" />
            </div>
            <div className="profile-card-stage"><ThreeScene /></div>
          </div>
        </section>

        <section className="metrics shell" aria-label="Statistik portofolio">
          <div className="metric-red"><strong>{String(projects.length).padStart(2, "0")}</strong><span>PROJECTS PLAYED</span><BriefcaseBusiness /></div><div className="metric-yellow"><strong>{String(certificates.length).padStart(2, "0")}</strong><span>CERTIFICATES</span><Trophy /></div><div className="metric-blue"><strong>∞</strong><span>IDEAS IN DECK</span><Layers3 /></div>
        </section>

        <section id="about" className="section shell" data-reveal><div className="section-label"><span>ABOUT THE PLAYER</span></div><div className="about-ornaments" aria-hidden="true"><UnoDeck label="ABOUT 01" /><UnoSwatches /><UnoColorRail className="about-color-rail" /><UnoCrosshair className="about-crosshair" /></div><div className="about-deck-slot"><WildDrawDeck /></div><div className="about-grid"><div><p className="eyebrow">NICE TO MEET YOU</p><h2>Every card has<br /><span>A PURPOSE.</span></h2><div className="about-stamp"><RotateCw size={22} /><span>UNAS<br /><b>INFORMATIKA</b></span></div></div><div className="about-copy"><p>Saya adalah mahasiswa Informatika di Universitas Nasional yang menikmati proses membuat sesuatu dari nol. Mulai dari memetakan masalah, merancang antarmuka, sampai menulis kode yang membuat solusi terasa sederhana.</p><p>Saya percaya produk digital yang baik tidak harus rumit. Ia perlu punya karakter, mudah dipahami, dan menyelesaikan kebutuhan nyata.</p><dl className="facts"><div><dt>EDUCATION</dt><dd><span className="fact-school"><span className="fact-school-logo"><Image src={encodeURI('/assets/LOGO UNAS.png')} alt="Logo Universitas Nasional" width={160} height={160} onError={(event) => { event.currentTarget.style.display = "none"; event.currentTarget.parentElement?.querySelector<HTMLElement>(".school-logo-fallback")?.style.setProperty("display", "grid"); }} /><span className="school-logo-fallback" aria-hidden="true">UNAS</span></span><span>Informatika<br />Universitas Nasional</span></span></dd></div><div><dt>BACKGROUND</dt><dd><span className="fact-school"><span className="fact-school-logo fact-school-logo-wide"><Image src={encodeURI('/assets/LOGO SMA.PNG')} alt="Logo SMA 1 Gunung Putri" width={180} height={140} onError={(event) => { event.currentTarget.style.display = "none"; event.currentTarget.parentElement?.querySelector<HTMLElement>(".school-logo-fallback")?.style.setProperty("display", "grid"); }} /><span className="school-logo-fallback" aria-hidden="true">SMA 1<br />GUNUNG PUTRI</span></span><span>SMA 1 GUNUNG PUTRI<br />Pendidikan menengah</span></span></dd></div><div><dt>ROLE</dt><dd>Student developer &amp; creative builder</dd></div><div><dt>LOCATION</dt><dd>Jakarta, Indonesia</dd></div></dl></div></div></section>

        <section id="work" className="section shell work-section" data-reveal><div className="section-label"><span>02 // MY PROJECT DECK</span></div><div className="work-level-pill">LEVEL 03 · INFORMATIKA</div><div className="section-heading"><div><p className="eyebrow">SELECTED WORKS</p><h2>My project<br /><span>deck.</span></h2></div></div><div className="work-ornaments" aria-hidden="true"><UnoActionCard color="red" label="+4" symbol="plus4" className="work-card work-card-left" /><UnoActionCard color="green" label="REV" symbol="reverse" className="work-card work-card-green" /><UnoActionCard color="blue" label="+2" symbol="plus2" className="work-card work-card-blue" /><UnoActionCard color="yellow" label="SKIP" symbol="skip" className="work-card work-card-yellow" /></div><div className="work-status-row"><span>CARDS IN DECK: {projectDeckCount}</span><div><span>PLAYABLE RELEASES</span><span>FULL-STACK REPOSITORIES</span></div></div><div className="project-grid">{projects.map((project) => <button className={`project-card project-${project.color} ${project.title === "OCTIYANA.PLAY" ? "project-octiyana" : ""}`} key={project.number} onClick={() => { playCardSnap(); setSelectedProject(project); }} type="button"><div className="project-art">{project.image ? <Image src={project.title === "OCTIYANA.PLAY" ? projectPreviewSrc : encodeURI(project.image)} alt={`Preview ${project.title}`} fill sizes="(max-width: 680px) 90vw, 500px" className={project.title === "OCTIYANA.PLAY" ? "octiyana-project-preview" : undefined} onError={project.title === "OCTIYANA.PLAY" ? projectPreviewFallback : (event) => { event.currentTarget.style.display = "none"; }} /> : null}<div className="project-image-fallback"><div className="project-symbol"><span>{projectFallbackLabel(project)}</span><small>{project.type}</small></div></div><span className="art-index">{project.number} — PROJECT CARD</span><span className="card-corner">{project.number}</span></div><div className="project-info"><div className="project-title"><div><p>{project.type}</p><h3>{project.title}</h3></div><ChevronRight size={19} /></div><p className="project-description">{project.description}</p><div className="tag-list">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></div></button>)}</div></section>

        <section id="music" className="section shell music-section" data-reveal><div className="section-label"><span>DAILY ROTATION</span></div><div className="music-ornaments" aria-hidden="true"><UnoActionCard color="yellow" label="7" symbol="skip" className="music-card music-card-yellow" /><UnoActionCard color="blue" label="REV" symbol="reverse" className="music-card music-card-blue" /><span className="music-orbit music-orbit-red" /><span className="music-orbit music-orbit-green" /><span className="music-note">SIDE A<br /><b>PLAY</b></span><UnoCrosshair className="music-crosshair" /><UnoColorRail className="music-color-rail" /></div><div className="spotify-card"><div className="spotify-copy"><p className="eyebrow"><Music2 size={14} /> NOW PLAYING</p><h2>Soundtrack<br /><span>for the next move.</span></h2><p>Musik yang menemani proses saya mengubah ide menjadi produk nyata. Putar playlist langsung di sini.</p><a className="button button-dark" href="https://open.spotify.com/playlist/4ub9I4ao7lmlT1lDk3uWUB?si=0d9357d0b60a4901" target="_blank" rel="noopener noreferrer"><Play size={14} fill="currentColor" /> Buka di Spotify <ArrowUpRight size={16} /></a></div><div className="spotify-embed-wrap"><iframe title="Spotify playlist Daily Rotation Octiyana" src="https://open.spotify.com/embed/playlist/4ub9I4ao7lmlT1lDk3uWUB?utm_source=generator" width="100%" height="352" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" /></div></div></section>

        <section id="skills" className="section shell skills-section" data-reveal><div className="section-label"><span>04 / THE HAND I PLAY</span></div><div className="skills-ornaments" aria-hidden="true"><UnoActionCard color="yellow" label="2" symbol="skip" className="skills-card skills-card-yellow" /><UnoActionCard color="blue" label="+2" symbol="plus2" className="skills-card skills-card-blue" /><UnoSwatches /><UnoColorRail className="skills-color-rail" /><UnoCrosshair className="skills-crosshair" /><span className="active-hand-pill">ACTIVE HAND</span></div><div className="skills-layout"><div><p className="eyebrow">TOOLS &amp; TECHNOLOGIES</p><h2>Built to be<br /><span>played well.</span></h2><p className="muted-copy">Stack yang saya gunakan untuk merancang, membangun, dan mengembangkan pengalaman digital.</p></div><div className="skill-grid">{skills.map((skill, i) => <div className="skill-card" key={skill}><b>{["R", "TS", "JS", "PHP", "L", "N", "MY", "GIT"][i]}</b><span>{skill}</span><small>0{i + 1}</small></div>)}</div></div></section>

        <section id="certificates" className="section shell certificates-section" data-reveal><div className="section-label"><span>03 / CERTIFICATES</span></div><div className="section-heading"><div><p className="eyebrow">CERTIFICATES &amp; GROWTH</p><h2>Keep drawing,<br /><span>keep learning.</span></h2><span className="section-pill pill-yellow">LEVEL 03 · ACQUIRED DECK</span></div></div><div className="certificate-ornaments" aria-hidden="true"><span className="cert-bracket cert-bracket-tl" /><span className="cert-bracket cert-bracket-br" /><span className="skills-verified">SKILLS VERIFIED</span><UnoActionCard color="red" label="+2" symbol="plus2" className="certificate-card-accent certificate-card-red" /><UnoActionCard color="blue" label="+2" symbol="plus2" className="certificate-card-accent certificate-card-blue" /><UnoActionCard color="red" label="REV" symbol="reverse" className="certificate-card-accent certificate-card-reverse" /><UnoActionCard color="blue" label="WILD" symbol="wild" className="certificate-card-accent certificate-card-wild" /><span className="completed-badge">3 / 3<small>COMPLETED</small></span><span className="certificate-total">TOTAL:<b>12</b><small>CERTIFICATES</small></span></div><div className="certificate-grid">{certificates.map((certificate, index) => <button className={`certificate-card certificate-${certificate.color}`} type="button" key={certificate.title} onClick={() => { playCardSnap(); setSelectedCertificate(certificate); }}><span className="certificate-card-index">0{index + 1} / VERIFIED SKILL</span><span className="certificate-image-wrap"><Image src={certificate.image} alt={certificate.alt} width={1200} height={850} onError={(event) => { event.currentTarget.style.display = "none"; event.currentTarget.parentElement?.querySelector<HTMLElement>(".certificate-image-fallback")?.style.setProperty("display", "grid"); }} /><span className="certificate-image-fallback"><Trophy size={32} /><b>{certificate.title}</b></span></span><span className="certificate-card-info"><strong>{certificate.title}</strong><span>{certificate.issuer}</span><small>{certificate.date}</small><span className="certificate-open">BUKA DETAIL <ArrowUpRight size={14} /></span></span></button>)}</div><div className="certificate-deck-bar">DECK COUNTER: {String(certificates.length).padStart(2, "0")} CERTIFICATES · TOTAL DRAW: 12 CARDS · OCTIYANA.PLAY</div></section>

        <section id="guestbook" className="section shell guestbook-section" data-reveal><div className="section-label"><span>GUESTBOOK</span></div><div className="guestbook-ornaments" aria-hidden="true"><UnoActionCard color="red" label="+4" symbol="plus4" className="guestbook-card guestbook-card-red" /><UnoActionCard color="green" label="REV" symbol="reverse" className="guestbook-card guestbook-card-green" /><span className="guestbook-bracket guestbook-bracket-tl" /><span className="guestbook-bracket guestbook-bracket-br" /><span className="guestbook-label">LEAVE<br /><b>CARD</b></span><UnoCrosshair className="guestbook-crosshair" /><UnoColorRail className="guestbook-color-rail" /></div><div className="guestbook-grid"><div><p className="eyebrow"><MessageCircle size={14} /> LEAVE A CARD</p><h2>Say hello<br /><span>to the player.</span></h2><p className="muted-copy">Tinggalkan pesan singkat. Komentar ini dibagikan kepada semua pengunjung di seluruh perangkat.</p><form className="comment-form" onSubmit={submitComment} aria-busy={commentSubmitting}><label>Nama<input value={commentName} onChange={(event) => setCommentName(event.target.value)} placeholder="Nama kamu" maxLength={100} required disabled={commentSubmitting} /></label><label>Pesan<textarea value={commentMessage} onChange={(event) => setCommentMessage(event.target.value)} placeholder="Tulis sesuatu yang baik..." rows={3} maxLength={1000} required disabled={commentSubmitting} /></label>{commentError ? <p className="comment-feedback comment-feedback-error" role="alert">{commentError}</p> : null}<button className="button button-primary comment-submit-button" type="submit" disabled={commentSubmitting}><span>{commentSubmitting ? "Menyimpan..." : "Kirim komentar"}</span><Send size={15} aria-hidden="true" /></button></form></div><div className="comment-list" aria-live="polite">{commentsLoading ? <p className="comment-feedback">Memuat komentar...</p> : comments.length === 0 ? <p className="comment-feedback">Belum ada kartu. Jadilah yang pertama.</p> : comments.map((comment) => <article className="comment-card" key={comment.id} style={{ backgroundColor: comment.color, color: comment.color === "#F7C600" ? "#111111" : "#ffffff" }}><div className="comment-avatar">{comment.name.slice(0, 1).toUpperCase()}</div><div><div className="comment-heading"><strong>{comment.name}</strong><time>{formatCommentDate(comment.created_at)}</time></div><p>{comment.message}</p></div></article>)}</div></div></section>
      </main>

      <footer id="contact" className="footer shell contact-section" data-reveal><div className="contact-ornaments" aria-hidden="true"><UnoActionCard color="yellow" label="+4" symbol="plus4" className="contact-ornament-card contact-card-plus4" /><UnoActionCard color="red" label="REV" symbol="reverse" className="contact-ornament-card contact-card-reverse" /><UnoActionCard color="green" label="+2" symbol="plus2" className="contact-ornament-card contact-card-green" /><UnoActionCard color="blue" label="WILD" symbol="wild" className="contact-ornament-card contact-card-wild" /><UnoActionCard color="red" label="+4" symbol="plus4" className="contact-ornament-card contact-card-extra-plus4" /><UnoActionCard color="blue" label="+2" symbol="plus2" className="contact-ornament-card contact-card-extra-plus2" /><UnoActionCard color="yellow" label="REV" symbol="reverse" className="contact-ornament-card contact-card-extra-reverse" /></div><div className="footer-top"><div><p className="eyebrow">05 // CONTACT</p><h2>Ready to play?<br /><span>LET&apos;S CONNECT.</span></h2></div><div className="footer-contact"><div className="contact-panel"><div className="contact-panel-heading"><span>CONTACT &amp; MESSAGING</span><Mail size={15} /></div><ContactEmailLink /><ContactForm /></div><p className="find-me-label">FIND ME</p><div className="contact-shortcuts" aria-label="Temukan saya di sosial media"><a className="social-card social-whatsapp" href="https://wa.me/6289686893688?text=Halo%20Octiyana!%20Saya%20baru%20cek%20portofolio%20kamu%20dan%20tertarik%20bahas%20ide%20proyek%20%2F%20kolaborasi%20web%20development.%20Boleh%20ngobrol%20sebentar%3F" target="_blank" rel="noopener noreferrer"><MessageCircle size={19} /><span><b>MESSAGE ON WHATSAPP</b><small>+62 896-8689-3688</small></span><ArrowRight size={16} /></a><a className="social-card social-instagram" href="https://www.instagram.com/faiizsrya/" target="_blank" rel="noopener noreferrer"><InstagramIcon /><span><b>INSTAGRAM</b><small>@faiizsrya</small></span><ArrowRight size={16} /></a><a className="social-card social-tiktok" href="https://www.tiktok.com/@anayyay" target="_blank" rel="noopener noreferrer"><TikTokIcon /><span><b>TIKTOK</b><small>@anayyay</small></span><ArrowRight size={16} /></a><a className="social-card social-github" href="https://github.com/Anayyy" target="_blank" rel="noopener noreferrer"><GithubIcon /><span><b>GITHUB</b><small>github.com/Anayyy</small></span><ArrowRight size={16} /></a></div><p>Saya terbuka untuk kolaborasi, kesempatan, atau sekadar ngobrol tentang teknologi dan ide baru.</p></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Octiyana Fa&apos;iz Surya Permana</span><div><a href="https://github.com/Anayyy" target="_blank" rel="noopener noreferrer"><GithubIcon /> GITHUB</a><a href="https://www.instagram.com/faiizsrya/" target="_blank" rel="noopener noreferrer"><InstagramIcon /> INSTAGRAM</a></div><span className="footer-signoff">DRAW YOUR OWN PATH.</span><div className="contact-edition"><span>CURRENT STATUS: READY TO CONNECT</span><span>PORTFOLIO EDITION // 2026</span></div></div></footer>

      {contactOpen ? <ContactEmailModal onClose={() => setContactOpen(false)} /> : null}
      {selectedCertificate ? <div className="modal-backdrop certificate-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedCertificate(null); }}><section className={`certificate-modal certificate-${selectedCertificate.color}`} role="dialog" aria-modal="true" aria-labelledby="certificate-modal-title"><button className="modal-close" type="button" onClick={() => setSelectedCertificate(null)} aria-label="Tutup detail sertifikat"><X size={20} /></button><p className="eyebrow"><Trophy size={15} /> CERTIFICATE CARD</p><h2 id="certificate-modal-title">{selectedCertificate.title}</h2><p><strong>Diterbitkan oleh:</strong> {selectedCertificate.issuer}</p><p><strong>Pemegang:</strong> Octiyana Fa&apos;iz Surya Permana</p><p><strong>Tanggal:</strong> {selectedCertificate.date}</p><Image className="certificate-modal-image" src={selectedCertificate.image} alt={selectedCertificate.alt} width={1200} height={850} onError={(event) => { event.currentTarget.style.display = "none"; }} />{selectedCertificate.href ? <a className="button button-primary" href={selectedCertificate.href} target="_blank" rel="noopener noreferrer">Verifikasi sertifikat <ExternalLink size={15} /></a> : null}</section></div> : null}
      {selectedProject ? <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedProject(null); }}><div className={`project-modal project-${selectedProject.color}`} role="dialog" aria-modal="true" aria-labelledby="project-title"><button className="modal-close" onClick={() => setSelectedProject(null)} aria-label="Tutup detail proyek"><X size={20} /></button><div className="modal-symbol"><span>{selectedProject.number}</span><UnoMark label="WILD" /></div><p className="eyebrow">{selectedProject.type}</p><h2 id="project-title">{selectedProject.title}</h2><p>{selectedProject.detail}</p><div className="tag-list">{selectedProject.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>{selectedProject.href ? <a className="button button-primary" href={selectedProject.href} target="_blank" rel="noopener noreferrer">Lihat repository <ArrowUpRight size={16} /></a> : null}</div></div> : null}
    </PortfolioMotion>
  );
}
