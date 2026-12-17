"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2, LoaderCircle, Mail, Send } from "lucide-react";
import { isSoundEnabled, playCardTap } from "@/components/audio-feedback";

const recipient = "faiz.surya99@gmail.com";
type FormStatus = "idle" | "sending" | "success" | "error";

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(recipient);
    return true;
  } catch {
    const input = document.createElement("textarea");
    input.value = recipient;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    const copied = document.execCommand("copy");
    input.remove();
    return copied;
  }
}

export default function ContactForm() {
  const [fields, setFields] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<FormStatus>("idle");
  const [feedback, setFeedback] = useState("");
  const [copied, setCopied] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    if (isSoundEnabled()) playCardTap();
    setStatus("sending");
    setFeedback("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Unable to send your message. Please try again.");
      setFields({ name: "", email: "", message: "" });
      setStatus("success");
      setFeedback("Message sent!");
    } catch (error) {
      setStatus("error");
      setFeedback(error instanceof Error ? error.message : "Unable to send your message. Please try again.");
    }
  }

  async function handleCopy() {
    if (isSoundEnabled()) playCardTap();
    try {
      const successful = await copyEmail();
      setCopied(successful);
      if (!successful) setFeedback(`Copy unavailable. Email me at ${recipient}.`);
    } catch {
      setCopied(false);
      setFeedback(`Copy unavailable. Email me at ${recipient}.`);
    }
  }

  return (
    <form className="direct-contact-form" onSubmit={submit} aria-label="Send an email message">
      <label htmlFor="contact-name">Name</label>
      <input id="contact-name" name="name" autoComplete="name" value={fields.name} onChange={(event) => setFields({ ...fields, name: event.target.value })} maxLength={100} required disabled={status === "sending"} />
      <label htmlFor="contact-email">Email</label>
      <input id="contact-email" name="email" type="email" autoComplete="email" value={fields.email} onChange={(event) => setFields({ ...fields, email: event.target.value })} maxLength={254} required disabled={status === "sending"} />
      <label htmlFor="contact-message">Message</label>
      <textarea id="contact-message" name="message" value={fields.message} onChange={(event) => setFields({ ...fields, message: event.target.value })} maxLength={5000} rows={4} required disabled={status === "sending"} />
      <button className="direct-contact-submit" type="submit" disabled={status === "sending"}>
        {status === "sending" ? <><LoaderCircle className="contact-spinner" size={16} /> Sending...</> : <>Send Message <Send size={15} /></>}
      </button>
      <p className={`direct-contact-status direct-contact-status-${status}`} role={status === "error" ? "alert" : "status"} aria-live="polite">
        {status === "success" ? <CheckCircle2 size={16} /> : null}{feedback || "\u00a0"}
      </p>
      {status === "error" ? <button className="direct-contact-copy" type="button" onClick={() => void handleCopy()}><Mail size={14} /> {copied ? "Email copied" : `Copy ${recipient}`}</button> : null}
    </form>
  );
}
