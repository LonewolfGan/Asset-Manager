import nodemailer, { type Transporter } from "nodemailer";

export interface ContactMessage {
  email: string;
  topic: "general" | "bug" | "other";
  subject?: string;
  message: string;
}

export interface MailerResult {
  success: boolean;
  messageId?: string;
}

/**
 * Escapes characters with special meaning in HTML to prevent XSS and HTML injection.
 */
export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

let cachedTransporter: Transporter | null = null;

/**
 * Creates a configured Nodemailer transporter instance using environment variables.
 * Defaults to Google SMTP (smtp.gmail.com:465 with SSL).
 */
export function createMailTransporter(): Transporter {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT) || 465;
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === "true"
      : port === 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    throw new Error(
      "SMTP credentials not configured. Please set SMTP_USER and SMTP_PASS in apps/api-server/.env"
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
  });
}

/**
 * Returns a cached singleton transporter instance to avoid recreating connection pools.
 */
export function getMailTransporter(): Transporter {
  if (!cachedTransporter) {
    cachedTransporter = createMailTransporter();
  }
  return cachedTransporter;
}

/**
 * Clears the cached transporter instance (used for tests and config reload).
 */
export function resetMailTransporter(): void {
  cachedTransporter = null;
}

/**
 * Dispatches a contact form inquiry to the administrator inbox with replyTo set to the visitor.
 */
export async function sendContactEmail(
  data: ContactMessage,
  transporter?: Transporter
): Promise<MailerResult> {
  const activeTransporter = transporter ?? getMailTransporter();
  const recipient =
    process.env.CONTACT_RECEIVER_EMAIL || process.env.SMTP_USER;
  const senderAddress = process.env.SMTP_USER;

  if (!recipient || !senderAddress) {
    throw new Error(
      "Missing recipient or sender email in environment configuration."
    );
  }

  const topicLabels: Record<ContactMessage["topic"], string> = {
    general: "Question Générale",
    bug: "Signalement de Bug",
    other: "Partenariat / Autre",
  };

  const topicLabel = topicLabels[data.topic] || data.topic;
  const sanitizedSubject = (data.subject || "Demande de contact")
    .replace(/[\r\n]+/g, " ")
    .trim();
  const displaySubject = `[EverydayTools] ${topicLabel} — ${sanitizedSubject}`;

  const textContent = [
    `Nouveau message reçu depuis EverydayTools Hub`,
    `--------------------------------------------------`,
    `De : ${data.email}`,
    `Objet : ${topicLabel}`,
    `Sujet : ${sanitizedSubject}`,
    `--------------------------------------------------`,
    `Message :`,
    data.message,
    `--------------------------------------------------`,
    `Répondez directement à cet e-mail pour écrire à ${data.email}.`,
  ].join("\n");

  const escapedEmail = escapeHtml(data.email);
  const escapedTopic = escapeHtml(topicLabel);
  const escapedSubject = escapeHtml(sanitizedSubject);
  const escapedMessage = escapeHtml(data.message);

  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #111; line-height: 1.6; border: 1px solid #e5e5e5; border-radius: 8px;">
      <h2 style="margin-top: 0; color: #111; font-size: 20px; border-bottom: 2px solid #000; padding-bottom: 8px;">
        Nouveau message EverydayTools Hub
      </h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        <tr>
          <td style="padding: 6px 0; color: #666; width: 100px;"><strong>Expéditeur :</strong></td>
          <td style="padding: 6px 0;"><a href="mailto:${escapedEmail}" style="color: #0066cc;">${escapedEmail}</a></td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #666;"><strong>Catégorie :</strong></td>
          <td style="padding: 6px 0;">${escapedTopic}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #666;"><strong>Sujet :</strong></td>
          <td style="padding: 6px 0;">${escapedSubject}</td>
        </tr>
      </table>
      <div style="background-color: #f9f9f9; padding: 16px; border-radius: 6px; border-left: 4px solid #111; margin-bottom: 24px; white-space: pre-wrap; font-size: 15px;">
        ${escapedMessage}
      </div>
      <p style="font-size: 13px; color: #777; margin: 0; border-top: 1px solid #eee; padding-top: 12px;">
        Ce message a été envoyé depuis le formulaire de contact EverydayTools. En cliquant sur "Répondre", votre réponse sera directement envoyée à <strong>${escapedEmail}</strong>.
      </p>
    </div>
  `;

  const info = await activeTransporter.sendMail({
    from: `"EverydayTools Contact" <${senderAddress}>`,
    to: recipient,
    replyTo: data.email,
    subject: displaySubject,
    text: textContent,
    html: htmlContent,
  });

  return {
    success: true,
    messageId: info.messageId,
  };
}
