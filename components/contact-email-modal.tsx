"use client";

import { FormEvent, useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { CheckCircle2, LoaderCircle, Mail, Send, ShieldAlert, X } from "lucide-react";

type ContactEmailModalProps = { onClose: () => void };
type DeliveryStatus = "idle" | "sending" | "success" | "error";
const recipient = "faiz.surya99@gmail.com";
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactEmailModal({ onClose }: ContactEmailModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<DeliveryStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [fields, setFields] = useState({ name: "", email: "", subject: "", message: "", website: "" });

  const mailtoHref = useMemo(() => {
    const subject = fields.subject.trim() || "Pesan dari website portfolio";
    const body = [`Nama: ${fields.name.trim() || "(belum diisi)"}`, `Email: ${fields.email.trim() || "(belum diisi)"}`, "", fields.message.trim() || "Silakan tulis pesan Anda di sini."].join("\n");
    return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, [fields]);

  useLayoutEffect(() => {
    const card = cardRef.current;
    const backdrop = backdropRef.current;
    if (!card || !backdrop) return;
    const context = gsap.context(() => {
      gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: "power2.out" });
      gsap.fromTo(card, { opacity: 0, y: 32, rotate: 2, scale: 0.94 }, { opacity: 1, y: 0, rotate: 0, scale: 1, duration: 0.42, ease: "back.out(1.5)" });
    }, card);
    return () => context.revert();
  }, []);

  function closeWithAnimation() {
    const card = cardRef.current;
    const backdrop = backdropRef.current;
    if (!card || !backdrop) { onClose(); return; }
    gsap.timeline({ onComplete: onClose }).to(card, { opacity: 0, y: 20, rotate: -2, scale: 0.96, duration: 0.2, ease: "power2.in" }).to(backdrop, { opacity: 0, duration: 0.15, ease: "power1.in" }, "<");
  }

  function validateFields() {
    if (!fields.name.trim()) return "Nama pengirim wajib diisi.";
    if (!emailPattern.test(fields.email.trim())) return "Masukkan alamat email pengirim yang valid.";
    if (!fields.subject.trim()) return "Subjek atau topik wajib diisi.";
    if (!fields.message.trim()) return "Pesan wajib diisi.";
    return "";
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const validationError = validateFields();
    if (validationError) {
      setStatus("error");
      setErrorMessage(validationError);
      return;
    }
    setStatus("sending");
    setErrorMessage("");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: fields.name.trim(), email: fields.email.trim(), subject: fields.subject.trim(), message: fields.message.trim(), website: fields.website }) });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Email belum berhasil dikirim. Silakan coba lagi.");
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kendala saat mengirim email. Gunakan opsi email cadangan.");
    }
  }

  return (
    <div ref={backdropRef} className="contact-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && status !== "sending") closeWithAnimation(); }}>
      <section ref={cardRef} className="contact-card" role="dialog" aria-modal="true" aria-labelledby="contact-modal-title" aria-describedby="contact-modal-description">
        <div className="contact-card-stripe" aria-hidden="true"><i /><i /><i /><i /></div>
        <button className="contact-close" type="button" onClick={closeWithAnimation} aria-label="Tutup formulir kontak" disabled={status === "sending"}><X size={19} /></button>
        <div className="contact-card-head"><span className="contact-card-kicker"><Mail size={15} /> YOUR NEXT MOVE</span><span className="contact-card-wild">+4</span></div>
        <h2 id="contact-modal-title">SEND A<br /><span>MESSAGE.</span></h2>
        <p id="contact-modal-description" className="contact-intro">Pesan akan dikirim ke <strong>{recipient}</strong>. Isi detail di bawah untuk mengirim langsung atau gunakan aplikasi email.</p>
        {status === "success" ? (
          <div className="contact-result contact-result-success" role="status"><CheckCircle2 size={28} /><div><strong>Pesan berhasil dikirim!</strong><p>Terima kasih sudah menghubungi Octiyana. Pesanmu sudah masuk ke inbox.</p></div><button className="button button-primary" type="button" onClick={closeWithAnimation}>Selesai</button></div>
        ) : (
          <>
            <form className="contact-form" onSubmit={submit}>
              <label>Nama Pengirim<input autoComplete="name" name="name" value={fields.name} onChange={(event) => setFields((current) => ({ ...current, name: event.target.value }))} maxLength={100} placeholder="Nama lengkap" required /></label>
              <label>Email Pengirim<input autoComplete="email" name="email" type="email" value={fields.email} onChange={(event) => setFields((current) => ({ ...current, email: event.target.value }))} maxLength={254} placeholder="nama@email.com" required /></label>
              <label className="contact-field-wide">Subjek / Topik<input name="subject" value={fields.subject} onChange={(event) => setFields((current) => ({ ...current, subject: event.target.value }))} maxLength={160} placeholder="Kolaborasi, kesempatan, atau sekadar menyapa" required /></label>
              <label className="contact-field-wide">Pesan<textarea name="message" value={fields.message} onChange={(event) => setFields((current) => ({ ...current, message: event.target.value }))} maxLength={5000} rows={4} placeholder="Ceritakan hal yang ingin kamu diskusikan..." required /></label>
              <label className="contact-honeypot" aria-hidden="true">Jangan isi<input tabIndex={-1} autoComplete="off" name="website" value={fields.website} onChange={(event) => setFields((current) => ({ ...current, website: event.target.value }))} /></label>
              {status === "error" ? <div className="contact-error" role="alert"><ShieldAlert size={16} /><span>{errorMessage}</span><a href={mailtoHref}><Mail size={14} /> Gunakan email cadangan</a></div> : null}
              <div className="contact-actions contact-field-wide">
                <button className="button button-primary" type="submit" disabled={status === "sending"}>{status === "sending" ? <><LoaderCircle className="contact-spinner" size={16} /> Mengirim...</> : <>Kirim langsung <Send size={15} /></>}</button>
                <a className="button button-dark" href={mailtoHref}><Mail size={15} /> Buka aplikasi email</a>
              </div>
            </form>
            <p className="contact-footnote">Email cadangan akan membuka aplikasi email perangkat dengan subjek dan pesan terisi otomatis.</p>
          </>
        )}
      </section>
    </div>
  );
}

