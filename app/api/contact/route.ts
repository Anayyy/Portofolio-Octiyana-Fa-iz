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

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) {
    return Response.json({ error: "Pengiriman langsung belum dikonfigurasi. Silakan gunakan opsi aplikasi email." }, { status: 503 });
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [recipient],
        reply_to: email,
        subject: `[Portfolio] ${subject}`,
        text: `Pesan dari website portfolio Octiyana Fa'iz Surya Permana\n\nNama: ${name}\nEmail: ${email}\nSubjek: ${subject}\n\n${message}`,
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      console.error("Resend email delivery failed:", response.status, await response.text());
      return Response.json({ error: "Layanan email menolak pesan ini. Silakan coba lagi atau gunakan aplikasi email." }, { status: 502 });
    }

    return Response.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("Email delivery request failed:", error);
    return Response.json({ error: "Layanan email sedang tidak tersedia. Silakan coba lagi atau gunakan aplikasi email." }, { status: 502 });
  }
}
