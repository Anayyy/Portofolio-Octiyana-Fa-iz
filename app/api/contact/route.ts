import nodemailer from "nodemailer";

const fallbackRecipient = "faiz.surya99@gmail.com";
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ContactPayload = {
  name?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
  website?: unknown;
};

function textField(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[character] ?? character);
}

export async function POST(request: Request) {
  let payload: ContactPayload;
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return Response.json({ error: "Please submit a valid contact form." }, { status: 400 });
    }
    payload = body as ContactPayload;
  } catch {
    return Response.json({ error: "Please submit a valid JSON request." }, { status: 400 });
  }

  // Silently accept honeypot submissions without sending email.
  if (textField(payload.website)) return Response.json({ ok: true });

  const name = textField(payload.name);
  const email = textField(payload.email);
  const subject = textField(payload.subject);
  const message = textField(payload.message);

  if (!name || name.length > 100) return Response.json({ error: "Name is required (100 characters maximum)." }, { status: 400 });
  if (!email || email.length > 254 || !emailPattern.test(email)) return Response.json({ error: "Enter a valid email address (254 characters maximum)." }, { status: 400 });
  if (subject.length > 160) return Response.json({ error: "Subject must be 160 characters or fewer." }, { status: 400 });
  if (!message || message.length > 5000) return Response.json({ error: "Message is required (5,000 characters maximum)." }, { status: 400 });

  const gmailUser = process.env.GMAIL_USER;
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;
  if (!gmailUser || !gmailAppPassword) {
    return Response.json({ error: "Email delivery is not configured. Please copy the email address below and contact me directly." }, { status: 500 });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: gmailUser, pass: gmailAppPassword },
    });
    const escapedName = escapeHtml(name);
    const escapedEmail = escapeHtml(email);
    const escapedMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");
    const escapedSubject = escapeHtml(subject || "New portfolio contact message");

    await transporter.sendMail({
      from: `"OCTIYANA.PLAY Contact" <${gmailUser}>`,
      to: process.env.GMAIL_USER || fallbackRecipient,
      replyTo: email,
      subject: `[OCTIYANA.PLAY] ${subject || "New contact message"}`,
      text: `New message from OCTIYANA.PLAY\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject || "(not provided)"}\n\n${message}`,
      html: `<div style="font-family:Arial,sans-serif;color:#111;line-height:1.6"><h2 style="margin:0 0 16px">New OCTIYANA.PLAY contact message</h2><p><strong>Name:</strong> ${escapedName}</p><p><strong>Email:</strong> ${escapedEmail}</p><p><strong>Subject:</strong> ${escapedSubject}</p><hr style="border:0;border-top:2px solid #111;margin:20px 0"><p>${escapedMessage}</p></div>`,
    });

    return Response.json({ ok: true }, { status: 200 });
  } catch {
    return Response.json({ error: "Message delivery failed. Please try again or copy the email address below to contact me directly." }, { status: 500 });
  }
}