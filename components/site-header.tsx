"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, Moon, Sun, Volume2, VolumeX, X } from "lucide-react";
import { setSoundEnabled } from "@/components/audio-feedback";

const navItems = [
  { href: "#about", label: "About" },
  { href: "#work", label: "Projects" },
  { href: "#music", label: "Rotation" },
  { href: "#guestbook", label: "Guestbook" },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("octiyana-play-theme");
    const theme = savedTheme === "light" || savedTheme === "dark"
      ? savedTheme
      : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    const timer = window.setTimeout(() => setIsDark(theme === "dark"), 0);
    const syncSound = (event: Event) => setSoundOn(Boolean((event as CustomEvent<boolean>).detail));
    window.addEventListener("octiyana-sound-change", syncSound);
    return () => { window.clearTimeout(timer); window.removeEventListener("octiyana-sound-change", syncSound); };
  }, []);

  function toggleTheme() {
    const theme = isDark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    window.localStorage.setItem("octiyana-play-theme", theme);
    setIsDark(theme === "dark");
  }

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const themeButton = (compact = false) => <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${isDark ? "light" : "dark"} mode`} aria-pressed={isDark} title={`Switch to ${isDark ? "light" : "dark"} mode`}>{isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}{compact ? null : <span>{isDark ? "LIGHT" : "DARK"}</span>}</button>;
  const soundButton = (compact = false) => <button type="button" className="sound-toggle" onClick={() => setSoundEnabled(!soundOn)} aria-label={soundOn ? "Sound On" : "Sound Off"} aria-pressed={soundOn} title={soundOn ? "Sound On" : "Sound Off"}>{soundOn ? <Volume2 size={17} aria-hidden="true" /> : <VolumeX size={17} aria-hidden="true" />}{compact ? null : <span>{soundOn ? "SOUND ON" : "SOUND OFF"}</span>}</button>;

  return <header className="site-header"><div className="shell site-header-inner"><a href="#top" className="brand" aria-label="Octiyana Fa'iz, kembali ke atas"><span className="brand-mark">OF</span><span>OCTIYANA<span className="brand-dot">.PLAY</span></span></a><nav className="desktop-nav" aria-label="Navigasi utama">{navItems.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}<a className="nav-cta" href="#contact">Let&apos;s play <ArrowUpRight size={14} /></a>{themeButton()}{soundButton()}</nav><div className="mobile-actions"><a className="nav-cta" href="#contact">Contact</a>{themeButton(true)}{soundButton(true)}<button type="button" className="menu-button" onClick={() => setOpen((value) => !value)} aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"} aria-expanded={open}>{open ? <X size={19} /> : <Menu size={19} />}</button></div></div>{open ? <nav className="mobile-nav" aria-label="Navigasi mobile">{navItems.map((item) => <a key={item.href} href={item.href} onClick={() => setOpen(false)}>{item.label}</a>)}<a href="#contact" onClick={() => setOpen(false)}>Let&apos;s play <ArrowUpRight size={15} /></a></nav> : null}</header>;
}
