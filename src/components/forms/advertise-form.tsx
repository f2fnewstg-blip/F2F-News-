"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { advertisingSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Field, FormStatus, Honeypot } from "@/components/forms/form-parts";
import { useFormSubmit } from "@/components/forms/use-form-submit";

const AD_TYPES = [
  "Website banner advertising",
  "Sponsored article",
  "Video / YouTube promotion",
  "Social media promotion",
  "Other",
];

const BUDGETS = [
  "Under ₹10,000",
  "₹10,000 - ₹50,000",
  "₹50,000 - ₹1,00,000",
  "Above ₹1,00,000",
  "Not decided yet",
];

export function AdvertiseForm() {
  const [adType, setAdType] = useState("");
  const [budget, setBudget] = useState("");

  const { onSubmit, errors, status, message, submitting } = useFormSubmit({
    endpoint: "/api/advertise",
    schema: advertisingSchema,
    extra: () => ({ advertisingtype: adType, budgetrange: budget }),
    onSuccess: () => {
      setAdType("");
      setBudget("");
    },
    successMessage: "Thank you! Our team will contact you about your advertising enquiry.",
  });

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="ad-company" label="Company / brand name" required error={errors.companyname}>
          <Input
            id="ad-company"
            name="companyname"
            autoComplete="organization"
            placeholder="Your brand name"
            aria-invalid={!!errors.companyname}
          />
        </Field>
        <Field id="ad-person" label="Contact person" required error={errors.contactperson}>
          <Input
            id="ad-person"
            name="contactperson"
            autoComplete="name"
            placeholder="Full name"
            aria-invalid={!!errors.contactperson}
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="ad-email" label="Email address" required error={errors.email}>
          <Input
            id="ad-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            aria-invalid={!!errors.email}
          />
        </Field>
        <Field id="ad-phone" label="Phone number" error={errors.phone}>
          <Input
            id="ad-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+91 …"
            aria-invalid={!!errors.phone}
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="ad-type" label="Advertising type" required error={errors.advertisingtype}>
          <Select value={adType} onValueChange={setAdType}>
            <SelectTrigger id="ad-type" aria-invalid={!!errors.advertisingtype}>
              <SelectValue placeholder="Select a type" />
            </SelectTrigger>
            <SelectContent>
              {AD_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field id="ad-budget" label="Budget range" error={errors.budgetrange}>
          <Select value={budget} onValueChange={setBudget}>
            <SelectTrigger id="ad-budget">
              <SelectValue placeholder="Select a range" />
            </SelectTrigger>
            <SelectContent>
              {BUDGETS.map((b) => (
                <SelectItem key={b} value={b}>
                  {b}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <Field id="ad-message" label="Campaign requirement" required error={errors.message}>
        <Textarea
          id="ad-message"
          name="message"
          rows={6}
          placeholder="Describe your goals, timeline and preferred placements…"
          aria-invalid={!!errors.message}
        />
      </Field>
      <Honeypot />
      <FormStatus status={status} message={message} />
      <Button type="submit" variant="brand" size="lg" className="min-w-44" disabled={submitting}>
        {submitting ? <Loader2 className="animate-spin" /> : <Send />}
        {submitting ? "Sending…" : "Send enquiry"}
      </Button>
    </form>
  );
}
