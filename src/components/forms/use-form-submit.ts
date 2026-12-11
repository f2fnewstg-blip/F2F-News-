"use client";

import { useState, type FormEvent } from "react";
import type { z } from "zod";

type Status = "idle" | "submitting" | "success" | "error";

type Options<T extends z.ZodType> = {
  endpoint: string;
  schema: T;
  /** Build the payload from the raw form values (defaults to all form fields). */
  extra?: () => Record<string, string>;
  successMessage: string;
  onSuccess?: () => void;
};

/**
 * Shared submit logic for the public forms: validate with the same zod schema
 * the API uses, POST JSON, surface field + server errors, reset on success.
 */
export function useFormSubmit<T extends z.ZodType>({
  endpoint,
  schema,
  extra,
  successMessage,
  onSuccess,
}: Options<T>) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    const form = event.currentTarget;
    const values = {
      ...Object.fromEntries(
        [...new FormData(form).entries()].filter(([, v]) => typeof v === "string"),
      ),
      ...(extra?.() ?? {}),
    };

    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        fieldErrors[key] ??= issue.message;
      }
      setErrors(fieldErrors);
      setStatus("error");
      setMessage("Please fix the highlighted fields.");
      return;
    }

    setErrors({});
    setStatus("submitting");
    setMessage("");

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json().catch(() => ({}))) as {
        message?: string;
        error?: string;
        fields?: Record<string, string[] | string>;
      };

      if (!res.ok) {
        if (data.fields) {
          const fieldErrors: Record<string, string> = {};
          for (const [key, value] of Object.entries(data.fields)) {
            fieldErrors[key] = Array.isArray(value) ? value[0] : value;
          }
          setErrors(fieldErrors);
        }
        setStatus("error");
        setMessage(
          res.status === 429
            ? "Too many requests. Please try again in a little while."
            : data.error || data.message || "Something went wrong. Please try again.",
        );
        return;
      }

      form.reset();
      onSuccess?.();
      setStatus("success");
      setMessage(data.message || successMessage);
    } catch {
      setStatus("error");
      setMessage("Network error. Please check your connection and try again.");
    }
  }

  return { status, message, errors, onSubmit, submitting: status === "submitting" };
}
