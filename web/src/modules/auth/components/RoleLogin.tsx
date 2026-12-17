"use client";

import { ArrowLeft, ArrowRight, BookOpen, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuthStore } from "@/modules/auth/store/auth-store";
import {
  validateIdentifier,
  validateLoginPassword,
} from "@/modules/auth/validation";
import { toast } from "sonner";

export function RoleLogin() {
  const router = useRouter();
  const signIn = useAuthStore((state) => state.signIn);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");
    const validationError =
      validateIdentifier(identifier) ?? validateLoginPassword(password);
    if (validationError) {
      setError(validationError);
      toast.error(validationError);
      setIsSubmitting(false);
      return;
    }
    try {
      const result = await signIn({
        identifier,
        password,
      });
      toast.success("Signed in successfully. Opening your workspace...");
      router.push(
        result.user.mustChangePassword ? "/auth/change-password" : "/dashboard",
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "We could not sign you in with those details. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-dvh flex-col bg-background px-4 text-ink sm:px-8">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 border-b border-line py-4">
        <Link href="/" className="inline-flex items-center gap-2.5 rounded font-semibold">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-navy text-white"><BookOpen size={20} aria-hidden /></span>
          Pathivara Vidhya Mandir
        </Link>
        <Link href="/" className="inline-flex shrink-0 items-center gap-1.5 rounded text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft size={15} aria-hidden /> School website
        </Link>
      </header>
      <section className="mx-auto my-auto w-full max-w-md py-8 sm:py-14">
        <div className="rounded-2xl border border-line bg-panel px-5 py-7 shadow-sm sm:p-9">
          <h1 className="text-3xl font-bold tracking-tight">Portal sign-in</h1>
          <p className="mb-7 mt-2 text-sm leading-6 text-muted">Use the email or phone number and password provided by your school.</p>
          <form className="grid gap-[18px]" onSubmit={handleSubmit}>
            <label className="block text-sm font-semibold text-ink">
              Email or phone number
              <input
                className="mt-2 box-border block w-full rounded-lg border border-muted/50 bg-panel p-[13px_12px] text-base font-normal text-ink focus:border-teal"
                autoComplete="username"
                onChange={(event) => setIdentifier(event.target.value)}
                maxLength={254}
                placeholder="you@pathivara.example or +977 98..."
                required
                type="text"
                value={identifier}
              />
            </label>
            <label className="block text-sm font-semibold text-ink">
              Password
              <div className="relative mt-2">
                <input
                  className="box-border block w-full rounded-lg border border-muted/50 bg-panel py-[13px] pl-3 pr-12 text-base font-normal text-ink focus:border-teal"
                  autoComplete="current-password"
                  maxLength={128}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                />
                <button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-lg text-muted hover:text-ink"
                  onClick={() => setShowPassword((current) => !current)}
                  type="button"
                >
                  {showPassword ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
                </button>
              </div>
            </label>
            <Link href="/auth/forgot-password" className="w-fit rounded text-sm font-semibold text-teal underline underline-offset-4">
              Forgot password?
            </Link>
            {error && (
              <p
                className="rounded-lg border border-coral/40 bg-coral/5 p-3 text-sm text-ink"
                role="alert"
              >
                {error}
              </p>
            )}
            <button
              className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-navy px-5 text-sm font-semibold text-white hover:bg-navy/90 disabled:cursor-wait disabled:opacity-65"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Connecting..." : "Continue to portal"}{" "}
              <ArrowRight size={16} aria-hidden />
            </button>
          </form>
          <p className="mt-6 border-t border-line pt-4 text-xs leading-5 text-muted">
            By continuing, you agree to Pathivara&apos;s portal terms and privacy policy.
          </p>
        </div>
      </section>
    </main>
  );
}
