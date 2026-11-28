import React, { useState } from "react";
import { useLocale } from "@/hooks/use-locale";
import { SITE_CONFIG } from "@/config/site.config";
import { apiUrl } from "@/lib/apiBase";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BorderBeam } from "@/components/ui/border-beam";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { toast } from "sonner";
import { CheckCircle2, Loader2 } from "lucide-react";
import { posthog } from "@/lib/posthog";

const ERROR_CODE_MAP: Record<string, { fr: string; en: string }> = {
  INVALID_EMAIL: {
    fr: "Veuillez renseigner une adresse email valide.",
    en: "Please provide a valid email address.",
  },
  INVALID_TOPIC: {
    fr: "Veuillez sélectionner un motif de contact valide.",
    en: "Please select a valid contact reason.",
  },
  INVALID_MESSAGE: {
    fr: "Votre message doit contenir au moins 5 caractères.",
    en: "Your message must be at least 5 characters.",
  },
  MAILER_UNAVAILABLE: {
    fr: "Le service d'envoi est momentanément indisponible. Veuillez réessayer plus tard ou nous écrire directement.",
    en: "The mail service is temporarily unavailable. Please try again later or reach out directly.",
  },
};

export function ContactConsole() {
  const { isFr } = useLocale();

  const [topic, setTopic] = useState<"general" | "bug" | "other">("general");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [gotcha, setGotcha] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const topics = [
    { id: "general", label: isFr ? "Question générale" : "General Inquiry" },
    { id: "bug", label: isFr ? "Signaler un bug" : "Report a Bug" },
    { id: "other", label: isFr ? "Partenariat / Autre" : "Partnership / Other" },
  ] as const;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !message.trim()) {
      toast.error(
        isFr
          ? "Veuillez renseigner votre email et votre message."
          : "Please provide both your email and a message."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(apiUrl("/api/contact"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          topic,
          subject: subject.trim(),
          message: message.trim(),
          _gotcha: gotcha,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.success) {
        const mapped = data?.code ? ERROR_CODE_MAP[data.code] : null;
        const errorMsg =
          (mapped ? (isFr ? mapped.fr : mapped.en) : null) ||
          data?.error ||
          (isFr
            ? "Une erreur est survenue lors de l'envoi. Veuillez réessayer ou nous contacter par email direct."
            : "An error occurred while dispatching. Please try again or reach out via direct email.");
        toast.error(errorMsg);
        return;
      }

      posthog?.capture("contact_form_submitted", { topic });
      setSubmitted(true);
      toast.success(
        isFr
          ? "Votre message a été envoyé avec succès !"
          : "Your message has been sent successfully!"
      );
    } catch {
      toast.error(
        isFr
          ? "Impossible de joindre le serveur. Vérifiez votre connexion ou écrivez-nous directement."
          : "Unable to reach the server. Please check your connection or contact us directly."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative w-full rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] p-6 sm:p-8 shadow-[var(--shadow-card)] overflow-hidden">
      {/* Magic UI BorderBeam accent on container edge */}
      <BorderBeam
        size={120}
        duration={8}
        colorFrom="var(--accent)"
        colorTo="var(--text-secondary)"
        borderWidth={1.5}
      />

      <div className="flex flex-col gap-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground mb-1.5">
            {isFr ? "Formulaire de message direct" : "Direct Message Console"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isFr
              ? "Remplissez ce formulaire pour nous envoyer directement votre message sans ouvrir de messagerie."
              : "Complete the fields below to dispatch your inquiry directly."}
          </p>
        </div>

        {submitted ? (
          <div className="py-12 flex flex-col items-center text-center gap-3">
            <div className="size-12 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="size-6" />
            </div>
            <h3 className="text-lg font-medium text-foreground">
              {isFr ? "Message envoyé avec succès !" : "Message Sent Successfully!"}
            </h3>
            <p className="max-w-sm text-sm text-muted-foreground">
              {isFr
                ? `Merci ! Nous avons bien reçu votre demande et nous vous répondrons prochainement à l'adresse ${email}.`
                : `Thank you! We received your message and will get back to you shortly at ${email}.`}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              {isFr ? "Une urgence ? Écrivez-nous directement à " : "Urgent? You can also email "}
              <a
                href={`mailto:${SITE_CONFIG.emails.contact}`}
                className="underline font-mono text-foreground hover:text-[var(--accent)]"
              >
                {SITE_CONFIG.emails.contact}
              </a>
              .
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setMessage("");
                setSubject("");
                setGotcha("");
              }}
              className="mt-4 text-xs font-medium text-[var(--accent)] hover:underline"
            >
              {isFr ? "Envoyer un autre message" : "Send another message"}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Anti-bot honeypot */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="contact-gotcha">Website</label>
              <input
                id="contact-gotcha"
                type="text"
                name="_gotcha"
                tabIndex={-1}
                autoComplete="off"
                value={gotcha}
                onChange={(e) => setGotcha(e.target.value)}
              />
            </div>

            {/* Topic selector */}
            <div className="flex flex-col gap-2">
              <Label className="text-xs text-muted-foreground font-medium">
                {isFr ? "Objet de votre démarche" : "Reason for contact"}
              </Label>
              <div
                role="group"
                aria-label={isFr ? "Objet de votre démarche" : "Reason for contact"}
                className="grid grid-cols-1 sm:grid-cols-3 gap-2"
              >
                {topics.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isSubmitting}
                    aria-pressed={topic === item.id}
                    onClick={() => setTopic(item.id)}
                    className={`h-9 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer select-none text-center ${
                      topic === item.id
                        ? "bg-foreground text-background border-foreground shadow-xs"
                        : "bg-muted/50 text-muted-foreground border-border hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Email input */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="contact-email">
                {isFr ? "Votre adresse email" : "Your email address"}
              </Label>
              <Input
                id="contact-email"
                type="email"
                autoComplete="email"
                disabled={isSubmitting}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nom@exemple.com"
                required
                className="h-10 text-sm font-sans"
              />
            </div>

            {/* Subject input */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="contact-subject">
                {isFr ? "Sujet ou outil concerné" : "Subject or related tool"}
              </Label>
              <Input
                id="contact-subject"
                type="text"
                disabled={isSubmitting}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={
                  isFr
                    ? "ex: Problème avec PDF Compress, suggestion..."
                    : "e.g. Issue with PDF Compress, feature idea..."
                }
                className="h-10 text-sm font-sans"
              />
            </div>

            {/* Message input */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="contact-message">
                {isFr ? "Votre message" : "Your message"}
              </Label>
              <Textarea
                id="contact-message"
                disabled={isSubmitting}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                placeholder={
                  isFr
                    ? "Expliquez précisément votre demande ou votre problème..."
                    : "Explain clearly your question or report..."
                }
                required
                className="min-h-28 text-sm font-sans resize-y"
              />
            </div>

            {/* Actions */}
            <div className="pt-2 flex items-center justify-end">
              <InteractiveHoverButton
                type="submit"
                disabled={isSubmitting}
                className="disabled:opacity-50 disabled:pointer-events-none"
              >
                {isSubmitting ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="size-4 animate-spin" />
                    {isFr ? "Envoi en cours..." : "Sending..."}
                  </span>
                ) : (
                  (isFr ? "Envoyer le message" : "Send message")
                )}
              </InteractiveHoverButton>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
