"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Field,
  inputClass,
  primaryClass,
} from "@/components/ui/WorkspaceFields";
import { requestPasswordReset, resetPassword } from "../services/auth-service";

export function PasswordRecovery({ mode }: { mode: "request" | "reset" }) {
  const requesting = mode === "request";
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError("");
    setBusy(true);
    try {
      if (requesting) {
        await requestPasswordReset(String(data.get("email")).trim());
        setSent(true);
      } else {
        const token = window.location.hash.slice(1);
        if (!/^[A-Za-z0-9_-]{43}$/.test(token))
          throw new Error("This link is incomplete. Request a new reset link.");
        const password = String(data.get("password"));
        if (password !== data.get("confirm"))
          throw new Error("The passwords do not match.");
        await resetPassword(token, password);
        toast.success("Password updated. Sign in with your new password.");
        router.replace("/auth");
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to complete your request.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-background px-5 text-ink">
      <section className="w-full max-w-md space-y-5 rounded-2xl border border-line bg-panel p-8">
        <h1 className="text-2xl font-bold tracking-tight">
          {requesting ? "Forgot password?" : "Choose a new password"}
        </h1>
        {sent ? (
          <p role="status">
            If this email belongs to an eligible account, you’ll receive a reset
            link. Check your inbox and spam folder.
          </p>
        ) : (
          <form className="grid gap-4" onSubmit={submit}>
            {requesting ? (
              <Field label="Account email">
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  className={inputClass}
                />
              </Field>
            ) : (
              <>
                <Field label="New password (at least 10 characters)">
                  <input
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={10}
                    maxLength={128}
                    required
                    className={inputClass}
                  />
                </Field>
                <Field label="Confirm new password">
                  <input
                    name="confirm"
                    type="password"
                    autoComplete="new-password"
                    required
                    maxLength={128}
                    className={inputClass}
                  />
                </Field>
              </>
            )}
            {error && (
              <p role="alert" className="text-coral">
                {error}
              </p>
            )}
            <button className={primaryClass} disabled={busy}>
              {busy
                ? "Please wait…"
                : requesting
                  ? "Send reset link"
                  : "Save new password"}
            </button>
          </form>
        )}
        <p className="text-sm">
          If you haven’t verified your email or can’t access your inbox, contact
          the school office.
        </p>
        <div className="flex flex-wrap gap-4 text-sm font-semibold text-teal underline underline-offset-4">
          <Link href="/auth">Back to sign in</Link>
          {!requesting && (
            <Link href="/auth/forgot-password">Request a new link</Link>
          )}
        </div>
      </section>
    </main>
  );
}
