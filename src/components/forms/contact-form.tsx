"use client";

import { Loader2, Send } from "lucide-react";
import { contactSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FormStatus, Honeypot } from "@/components/forms/form-parts";
import { useFormSubmit } from "@/components/forms/use-form-submit";

export function ContactForm() {
  const { onSubmit, errors, status, message, submitting } = useFormSubmit({
    endpoint: "/api/contact",
    schema: contactSchema,
    successMessage: "Thank you! Your message has been sent. We will get back to you soon.",
  });

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="contact-name" label="Full name" required error={errors.name}>
          <Input
            id="contact-name"
            name="name"
            autoComplete="name"
            placeholder="Your name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
          />
        </Field>
        <Field id="contact-email" label="Email address" required error={errors.email}>
          <Input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="contact-phone" label="Phone number" error={errors.phone}>
          <Input
            id="contact-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+91 …"
            aria-invalid={!!errors.phone}
          />
        </Field>
        <Field id="contact-subject" label="Subject" required error={errors.subject}>
          <Input
            id="contact-subject"
            name="subject"
            placeholder="How can we help?"
            aria-invalid={!!errors.subject}
            aria-describedby={errors.subject ? "contact-subject-error" : undefined}
          />
        </Field>
      </div>
      <Field id="contact-message" label="Message" required error={errors.message}>
        <Textarea
          id="contact-message"
          name="message"
          rows={6}
          placeholder="Share your news tip, feedback or enquiry…"
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
        />
      </Field>
      <Honeypot />
      <FormStatus status={status} message={message} />
      <Button type="submit" variant="brand" size="lg" className="min-w-44" disabled={submitting}>
        {submitting ? <Loader2 className="animate-spin" /> : <Send />}
        {submitting ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
