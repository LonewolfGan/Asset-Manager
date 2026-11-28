import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { validateContactPayload, handleContactSubmission } from "./contact.js";
import { escapeHtml } from "../lib/mailer.js";

describe("Contact Form & Mailer Pipeline (TDD)", () => {
  describe("escapeHtml helper", () => {
    test("escapes HTML control characters completely", () => {
      const malicious = `<script>alert("XSS & Phishing 'test'")</script>`;
      const escaped = escapeHtml(malicious);
      assert.equal(
        escaped,
        "&lt;script&gt;alert(&quot;XSS &amp; Phishing &#039;test&#039;&quot;)&lt;/script&gt;"
      );
    });
  });

  describe("validateContactPayload", () => {
    test("accepts valid contact payload and sanitizes CRLF in subject", () => {
      const valid = {
        email: "user@example.com",
        topic: "general",
        subject: "Question\r\nBcc: victim@example.com",
        message: "Hello team, I love the tool! Could you support OCR?",
      };
      const result = validateContactPayload(valid);
      assert.equal(result.isValid, true);
      assert.equal(result.data?.email, "user@example.com");
      assert.equal(result.data?.topic, "general");
      assert.equal(result.data?.subject, "Question Bcc: victim@example.com");
    });

    test("rejects invalid or missing email", () => {
      const invalidEmail = {
        email: "not-an-email",
        topic: "general",
        message: "Hello, this is a test message.",
      };
      const result = validateContactPayload(invalidEmail);
      assert.equal(result.isValid, false);
      assert.equal(result.code, "INVALID_EMAIL");
    });

    test("rejects empty or excessively short message", () => {
      const shortMsg = {
        email: "user@example.com",
        topic: "bug",
        message: "Hi",
      };
      const result = validateContactPayload(shortMsg);
      assert.equal(result.isValid, false);
      assert.equal(result.code, "INVALID_MESSAGE");
    });

    test("detects bot honeypot submission with string", () => {
      const botPayload = {
        email: "bot@spammer.org",
        topic: "general",
        message: "Check out this spam link http://spam.com",
        _gotcha: "I am a bot filling hidden fields",
      };
      const result = validateContactPayload(botPayload);
      assert.equal(result.isBot, true);
      assert.equal(result.isValid, false);
    });

    test("detects bot honeypot submission with boolean or number", () => {
      const botBool = {
        email: "bot@spammer.org",
        topic: "general",
        message: "Check out this spam link http://spam.com",
        _gotcha: true,
      };
      assert.equal(validateContactPayload(botBool).isBot, true);

      const botNum = {
        email: "bot@spammer.org",
        topic: "general",
        message: "Check out this spam link http://spam.com",
        _gotcha: 1,
      };
      assert.equal(validateContactPayload(botNum).isBot, true);
    });
  });

  describe("handleContactSubmission", () => {
    test("dispatches email through mailer and returns 200 on success", async () => {
      let dispatchedMail: any = null;
      const mockSender = async (data: any) => {
        dispatchedMail = data;
        return { success: true, messageId: "<msg-12345@smtp.gmail.com>" };
      };

      const payload = {
        email: "test@domain.com",
        topic: "bug" as const,
        subject: "Bug in PDF compressor",
        message: "The compression timed out on a 15MB file.",
      };

      const response = await handleContactSubmission(payload, mockSender);
      assert.equal(response.status, 200);
      assert.equal(response.body.success, true);
      assert.equal(dispatchedMail.email, "test@domain.com");
      assert.equal(dispatchedMail.topic, "bug");
    });

    test("silently drops bot honeypot without invoking mailer", async () => {
      let mailerCalled = false;
      const mockSender = async () => {
        mailerCalled = true;
        return { success: true };
      };

      const botPayload = {
        email: "bot@domain.com",
        topic: "general" as const,
        message: "Spam message payload here",
        _gotcha: "auto-filled",
      };

      const response = await handleContactSubmission(botPayload, mockSender);
      assert.equal(response.status, 200);
      assert.equal(response.body.success, true);
      assert.equal(mailerCalled, false, "Mailer must NEVER be called on honeypot drop");
    });

    test("returns 503 with helpful error code when mailer fails", async () => {
      const failingSender = async () => {
        throw new Error("Invalid login: 535-5.7.8 Username and Password not accepted");
      };

      const payload = {
        email: "test@domain.com",
        topic: "general" as const,
        subject: "General question",
        message: "This should trigger a mailer failure test.",
      };

      const response = await handleContactSubmission(payload, failingSender);
      assert.equal(response.status, 503);
      assert.equal(response.body.success, false);
      assert.equal(response.body.code, "MAILER_UNAVAILABLE");
    });
  });
});
