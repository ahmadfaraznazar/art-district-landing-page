"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { Input } from "@/components/atoms/Input";
import { PhoneInput } from "@/components/atoms/PhoneInput";
import { H3, Text } from "@/components/atoms/Typography";

export interface LeadPayload {
  name: string;
  email: string;
  phone: string;
  iAmA: string;
  preferredTimeline: string;
  message: string;
}

export interface LeadCaptureFormProps {
  eyebrow?: string;
  title?: string;
  submitLabel?: string;
  thankYouTitle?: string;
  thankYouMessage?: string;
  onSubmit: (payload: LeadPayload) => Promise<void>;
}

const ROLE_OPTIONS = ["Potential Buyer", "Investor", "Agent / Broker"] as const;
const TIMELINE_OPTIONS = [
  "Immediately",
  "Within 30 Days",
  "Within 45 Days",
  "Not decided Yet",
] as const;

/**
 * Lead capture form matching the exact layout, fields, and sharp styling
 * of the reference registration form.
 */
export function LeadCaptureForm({
  eyebrow = "AL ROWAIYAH FIRST, DUBAI",
  title = "REGISTER YOUR INTEREST",
  submitLabel = "SUBMIT",
  thankYouTitle = "Thank You!",
  thankYouMessage = "Your submission has been received.",
  onSubmit,
}: LeadCaptureFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+971 ");
  const [iAmA, setIAmA] = useState<string>(ROLE_OPTIONS[0]);
  const [preferredTimeline, setPreferredTimeline] = useState<string>(TIMELINE_OPTIONS[0]);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof LeadPayload, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof LeadPayload, string>> = {};
    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = "Please enter your name.";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    const digits = phone.replace(/\D/g, "");
    if (!digits || digits.length < 7) {
      nextErrors.phone = "Please enter a valid phone number.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        iAmA,
        preferredTimeline,
        message: message.trim(),
      });
      setSubmitted(true);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Unable to submit right now. Please try again.";
      setServerError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-[3px] border border-black/10 bg-white p-6 shadow-2xl sm:p-8">
      {submitted ? (
        <div className="motion-safe:animate-scaleIn flex flex-col items-center py-10 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-bg text-green">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <H3 className="font-display text-2xl font-semibold uppercase tracking-wider text-[#141414]">
            {thankYouTitle}
          </H3>
          <Text className="mt-2 max-w-xs text-xs text-[#555555]">
            {thankYouMessage}
          </Text>
        </div>
      ) : (
        <>
          <div className="mb-6 text-center">
            {eyebrow && (
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#37465a]">
                {eyebrow}
              </span>
            )}
            <h2 className="font-display text-2xl font-semibold uppercase tracking-wider text-[#141414] sm:text-3xl">
              {title}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="lead-name" className="mb-1 block text-xs text-[#333333]">
                  Name
                </label>
                <Input
                  id="lead-name"
                  variant="sharp"
                  type="text"
                  required
                  placeholder="Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  error={!!errors.name}
                  disabled={submitting}
                />
                {errors.name && (
                  <p className="mt-1 text-[11px] text-red" role="alert">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="lead-email" className="mb-1 block text-xs text-[#333333]">
                  Email
                </label>
                <Input
                  id="lead-email"
                  variant="sharp"
                  type="email"
                  required
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={!!errors.email}
                  disabled={submitting}
                />
                {errors.email && (
                  <p className="mt-1 text-[11px] text-red" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="lead-phone" className="mb-1 block text-xs text-[#333333]">
                  Phone
                </label>
                <PhoneInput
                  variant="sharp"
                  aria-label="Phone"
                  placeholder="Phone"
                  value={phone}
                  onChange={setPhone}
                  error={!!errors.phone}
                  disabled={submitting}
                />
                {errors.phone && (
                  <p className="mt-1 text-[11px] text-red" role="alert">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="lead-role" className="mb-1 block text-xs text-[#333333]">
                  I Am A
                </label>
                <select
                  id="lead-role"
                  value={iAmA}
                  onChange={(e) => setIAmA(e.target.value)}
                  disabled={submitting}
                  className="h-10 w-full cursor-pointer rounded-[2px] border border-[#D4D4D4] bg-white px-3 text-base text-[#141414] transition-colors focus:border-[#141414] focus:outline-none sm:text-xs"
                >
                  {ROLE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="lead-timeline" className="mb-1 block text-xs text-[#333333]">
                Preferred Investment Timeline
              </label>
              <select
                id="lead-timeline"
                value={preferredTimeline}
                onChange={(e) => setPreferredTimeline(e.target.value)}
                disabled={submitting}
                className="h-10 w-full cursor-pointer rounded-[2px] border border-[#D4D4D4] bg-white px-3 text-base text-[#141414] transition-colors focus:border-[#141414] focus:outline-none sm:text-xs"
              >
                {TIMELINE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="lead-message" className="mb-1 block text-xs text-[#333333]">
                Message
              </label>
              <textarea
                id="lead-message"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                disabled={submitting}
                placeholder="Something specific in mind? Tell us here."
                className="w-full resize-none rounded-[2px] border border-[#D4D4D4] bg-white p-3 text-base text-[#141414] placeholder-[#8A8A8A] transition-colors focus:border-[#141414] focus:outline-none sm:text-xs"
              />
            </div>

            {serverError && (
              <p className="text-xs font-medium text-red" role="alert">
                {serverError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[2px] bg-[#141414] text-xs font-semibold uppercase tracking-widest text-white transition-all hover:bg-[#2a2a2a] active:scale-[0.99] active:bg-black disabled:cursor-not-allowed disabled:opacity-70"
            >
              <span>{submitting ? "SUBMITTING..." : submitLabel}</span>
            </button>
          </form>
        </>
      )}
    </div>
  );
}
