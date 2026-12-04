"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";

const INQUIRY_TOPICS = [
  "Sponsorship / Brand Partner",
  "Episode Guest",
  "Collaboration",
  "General Question",
];

interface ContactFormProps {
  fallbackEmail: string;
}

export function ContactForm({ fallbackEmail }: ContactFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [inquiryType, setInquiryType] = useState(INQUIRY_TOPICS[0]);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          company,
          inquiryType,
          message,
          website,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        setError(
          payload.error ||
            `Could not submit your inquiry right now. Please email ${fallbackEmail} directly.`,
        );
        return;
      }

      setSent(true);
      setName("");
      setEmail("");
      setCompany("");
      setMessage("");
    } catch {
      setError(`Network error. You can always reach out directly at ${fallbackEmail}.`);
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="mbm-card rounded-2xl p-8 sm:p-10 text-center">
        <div className="w-12 h-12 rounded-full bg-gold-soft border border-gold/40 flex items-center justify-center mx-auto mb-5 text-gold">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <p className="mbm-m text-gold mb-2">Inquiry Logged</p>
        <h2 className="text-2xl font-medium text-ink">
          Message delivered to the studio.
        </h2>
        <p className="mt-3 text-sm sm:text-base text-ink-secondary max-w-md mx-auto leading-relaxed">
          Thank you for writing in. Channu reviews incoming partner, guest, and build inquiries directly.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-7 mbm-btn bg-elevated border border-rule-strong text-ink hover:border-gold/70"
        >
          Send Another Note
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mbm-card rounded-2xl p-7 sm:p-9 space-y-6">
      {/* Honeypot field hidden from assistive & sighted users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div>
        <p className="mbm-m text-ink-muted mb-3">Inquiry Topic</p>
        <div className="flex flex-wrap gap-2">
          {INQUIRY_TOPICS.map((topic) => {
            const active = inquiryType === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => setInquiryType(topic)}
                className={`min-h-[40px] px-4 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? "bg-gold text-obsidian border-gold font-semibold"
                    : "bg-deep text-ink-secondary border-rule hover:border-rule-strong hover:text-ink"
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="contact-name" className="block mbm-m text-ink-muted mb-2">
            Your Name *
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Rivera"
            className="w-full min-h-[46px] rounded-xl bg-deep border border-rule px-4 text-sm text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none transition-colors"
          />
        </div>

        <div>
          <label htmlFor="contact-email" className="block mbm-m text-ink-muted mb-2">
            Email Address *
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@company.com"
            className="w-full min-h-[46px] rounded-xl bg-deep border border-rule px-4 text-sm text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none transition-colors"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-company" className="block mbm-m text-ink-muted mb-2">
          Brand / Team (Optional)
        </label>
        <input
          id="contact-company"
          type="text"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Studio, startup, or independent"
          className="w-full min-h-[46px] rounded-xl bg-deep border border-rule px-4 text-sm text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none transition-colors"
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="block mbm-m text-ink-muted mb-2">
          Brief / Message *
        </label>
        <textarea
          id="contact-message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share what you are building, partnership scope, or guest topic..."
          className="w-full rounded-xl bg-deep border border-rule p-4 text-sm text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none transition-colors resize-y"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <p className="text-xs text-ink-muted">
          Or email directly:{" "}
          <a href={`mailto:${fallbackEmail}`} className="text-ink-secondary hover:text-gold">
            {fallbackEmail}
          </a>
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="mbm-btn bg-gold text-obsidian font-semibold hover:bg-gold-bright disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Sending...</span>
            </>
          ) : (
            <>
              <span>Send Message</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
