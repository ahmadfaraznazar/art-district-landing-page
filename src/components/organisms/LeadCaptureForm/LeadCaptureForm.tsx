"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/atoms/Card";
import { Button } from "@/components/atoms/Button";
import { PhoneInput } from "@/components/atoms/PhoneInput";
import { H3, Text } from "@/components/atoms/Typography";
import { FormField } from "@/components/molecules/FormField";

export interface LeadPayload {
  name: string;
  email: string;
  phone: string;
}

export interface LeadCaptureFormProps {
  title?: string;
  subtitle?: string;
  submitLabel?: string;
  thankYouTitle?: string;
  thankYouMessage?: string;
  onSubmit: (payload: LeadPayload) => Promise<void>;
}

/**
 * Lead generation form card reusing FormField, PhoneInput, Card, and Button.
 */
export function LeadCaptureForm({
  title = "Register Your Interest",
  subtitle = "Receive floor plans, pricing & exclusive launch offers.",
  submitLabel = "Register Now",
  thankYouTitle = "Thank You!",
  thankYouMessage = "Your submission has been received. Our property specialist will contact you shortly.",
  onSubmit,
}: LeadCaptureFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+971 ");
  const [errors, setErrors] = useState<Partial<Record<keyof LeadPayload, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof LeadPayload, string>> = {};
    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = "Please enter your full name.";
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
    <Card className="border-white/15 bg-white text-ink shadow-2xl">
      <CardContent className="p-6 sm:p-8">
        {submitted ? (
          <div className="motion-safe:animate-scaleIn flex flex-col items-center py-8 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-bg text-green">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <H3 className="font-display text-2xl font-bold text-ink">
              {thankYouTitle}
            </H3>
            <Text className="mt-2 max-w-xs text-slate">
              {thankYouMessage}
            </Text>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1">
              <H3 className="font-display text-xl font-bold text-ink sm:text-2xl">
                {title}
              </H3>
              <Text className="text-slate">
                {subtitle}
              </Text>
            </div>

            <FormField
              id="lead-name"
              label="Name"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={errors.name}
              required
              disabled={submitting}
            />

            <FormField
              id="lead-email"
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              required
              disabled={submitting}
            />

            <FormField
              id="lead-phone"
              label="Phone"
              error={errors.phone}
              required
            >
              <PhoneInput
                aria-label="Phone"
                value={phone}
                onChange={setPhone}
                error={!!errors.phone}
                disabled={submitting}
              />
            </FormField>

            {serverError && (
              <p className="text-xs font-medium text-red" role="alert">
                {serverError}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={submitting}
              className="mt-2 w-full cursor-pointer bg-[#161616] text-white transition-transform duration-150 ease-[var(--ease-out)] hover:bg-[#2c2c2c] active:scale-[0.985]"
            >
              {submitLabel}
            </Button>

            <p className="pt-1 text-center text-[11px] text-slate">
              Direct developer inquiry • Floor plans &amp; pricing sent on request
            </p>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
