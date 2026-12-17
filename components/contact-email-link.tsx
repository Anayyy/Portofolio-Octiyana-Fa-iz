"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { isSoundEnabled, playCardTap } from "@/components/audio-feedback";

const recipient = "faiz.surya99@gmail.com";

type CopyStatus = "idle" | "copied" | "unavailable";

async function copyText(text: string) {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Continue to the older DOM fallback when clipboard permission is blocked.
    }
  }

  if (typeof document === "undefined") return false;

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    textarea.remove();
  }
}

export default function ContactEmailLink() {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const resetTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
  }, []);

  function handleClick() {
    if (isSoundEnabled()) playCardTap();
    void copyText(recipient).then((copied) => {
      setStatus(copied ? "copied" : "unavailable");
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => setStatus("idle"), 2600);
    });
  }

  return (
    <>
      <a className="contact-message-link contact-email-link" href={`mailto:${recipient}`} onClick={handleClick}>
        <Mail size={19} />
        <span><b>EMAIL OCTIYANA</b><small>{recipient}</small></span>
        <ArrowRight size={15} />
      </a>
      <span className={`contact-email-status ${status === "idle" ? "" : "contact-email-status-visible"}`} role="status" aria-live="polite">
        {status === "copied" ? "Email copied" : status === "unavailable" ? "Email ready" : "\u00a0"}
      </span>
    </>
  );
}
