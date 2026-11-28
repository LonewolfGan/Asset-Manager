import { Router, type IRouter, type Request, type Response } from "express";
import { makeRateLimiter } from "../middlewares/rateLimit.js";
import { sendContactEmail, type ContactMessage, type MailerResult } from "../lib/mailer.js";
import { logger } from "../lib/logger.js";

export interface ContactValidationResult {
  isValid: boolean;
  isBot?: boolean;
  data?: ContactMessage;
  error?: string;
  code?: string;
}

export interface ContactResponseResult {
  status: number;
  body: {
    success: boolean;
    message?: string;
    error?: string;
    code?: string;
  };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_TOPICS = ["general", "bug", "other"] as const;

export function validateContactPayload(body: unknown): ContactValidationResult {
  if (!body || typeof body !== "object") {
    return {
      isValid: false,
      code: "INVALID_BODY",
      error: "Le corps de la requête est invalide.",
    };
  }

  const payload = body as Record<string, unknown>;

  // Anti-bot honeypot check: any truthy value (string, boolean, number) is flagged as bot
  if (
    payload._gotcha !== undefined &&
    payload._gotcha !== null &&
    String(payload._gotcha).trim() !== ""
  ) {
    return { isValid: false, isBot: true, code: "SPAM_DETECTED", error: "Spam detected." };
  }

  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  if (!email || !EMAIL_REGEX.test(email) || email.length > 254) {
    return {
      isValid: false,
      code: "INVALID_EMAIL",
      error: "Adresse email invalide ou manquante.",
    };
  }

  const topic = payload.topic as ContactMessage["topic"];
  if (!topic || !ALLOWED_TOPICS.includes(topic)) {
    return {
      isValid: false,
      code: "INVALID_TOPIC",
      error: "Catégorie de demande invalide.",
    };
  }

  // Strip CRLF to prevent SMTP header injection
  const subject =
    typeof payload.subject === "string"
      ? payload.subject.replace(/[\r\n]+/g, " ").trim().slice(0, 150)
      : "";

  const message = typeof payload.message === "string" ? payload.message.trim() : "";
  if (!message || message.length < 5 || message.length > 5000) {
    return {
      isValid: false,
      code: "INVALID_MESSAGE",
      error: "Le message doit comporter entre 5 et 5000 caractères.",
    };
  }

  return {
    isValid: true,
    data: {
      email,
      topic,
      subject,
      message,
    },
  };
}

export async function handleContactSubmission(
  payload: unknown,
  sender: (data: ContactMessage) => Promise<MailerResult> = sendContactEmail
): Promise<ContactResponseResult> {
  const validation = validateContactPayload(payload);

  if (validation.isBot) {
    logger.warn("Bot honeypot triggered on contact form.");
    // Return fake success to bots so they do not retry with different inputs
    return {
      status: 200,
      body: { success: true, message: "Message reçu." },
    };
  }

  if (!validation.isValid || !validation.data) {
    return {
      status: 400,
      body: {
        success: false,
        code: validation.code || "VALIDATION_ERROR",
        error: validation.error || "Données invalides.",
      },
    };
  }

  try {
    await sender(validation.data);
    return {
      status: 200,
      body: { success: true, message: "Votre message a été envoyé avec succès !" },
    };
  } catch (err: unknown) {
    logger.error({ err }, "Contact mailer error");
    return {
      status: 503,
      body: {
        success: false,
        code: "MAILER_UNAVAILABLE",
        error:
          "Le service de messagerie est temporairement indisponible. Veuillez réessayer plus tard ou nous écrire directement.",
      },
    };
  }
}

const contactLimiter = makeRateLimiter(5, 60_000); // 5 requêtes max par minute par IP
const router: IRouter = Router();

router.post("/contact", contactLimiter, async (req: Request, res: Response): Promise<void> => {
  const result = await handleContactSubmission(req.body);
  res.status(result.status).json(result.body);
});

export default router;
