import nodemailer from "nodemailer";

const recipient = "faiz.surya99@gmail.com";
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

export async function POST(request: Request) {
  let payload: ContactPayload;
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return Response.json({ error: "Format permintaan tidak valid." }, { status: 400 });
    }
    payload = body as ContactPayload;
  } catch {
    return Response.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  // Honeypot fields silently accept bots without sending mail.
  if (textField(payload.website)) return Response.json({ ok: true });

  const name = textField(payload.name);
  const email = textField(payload.email);
  const subject = textField(payload.subject);
  const message = textField(payload.message);

  if (!name || name.length > 100) return Response.json({ error: "Nama wajib diisi (maksimal 100 karakter)." }, { status: 400 });
  if (!emailPattern.test(email) || email.length > 254) return Response.json({ error: "Alamat email pengirim tidak valid." }, { status: 400 });
  if (!subject || subject.length > 160) return Response.json({ error: "Subjek wajib diisi (maksimal 160 karakter)." }, { status: 400 });
  if (!message || message.length > 5000) return Response.json({ error: "Pesan wajib diisi (maksimal 5000 karakter)." }, { status: 400 });

  const gmailUser = process.env.GMAIL_USER;
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;
  if (!gmailUser || !gmailAppPassword) {
    return Response.json({ error: "Pengiriman langsung belum dikonfigurasi. Silakan gunakan opsi aplikasi email." }, { status: 503 });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: gmailUser,
        pass: gmailAppPassword,
      },
    });

    await transporter.sendMail({
      from: `"Portfolio Octiyana" <${gmailUser}>`,
      to: recipient,
      replyTo: email,
      subject: `[Portfolio] ${subject}`,
      text: `Pesan dari website portfolio Octiyana Fa'iz Surya Permana\n\nNama: ${name}\nEmail: ${email}\nSubjek: ${subject}\n\n${message}`,
    });

    return Response.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("Email delivery request failed:", error);
    return Response.json({ error: "Layanan email sedang tidak tersedia. Silakan coba lagi atau gunakan aplikasi email." }, { status: 502 });
  }
}