"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, Phone, User } from "lucide-react";
import { useMemo, useState } from "react";
import {
  useForm,
  useWatch,
  type FieldErrors,
  type Resolver,
} from "react-hook-form";
import { signupSchema, type SignupFormValues } from "@/schemas/signup";

const inputClass =
  "w-full rounded-md border border-black/10 bg-[var(--kifaru-surface)] px-4 py-3.5 text-sm text-[var(--kifaru-primary)] outline-none transition placeholder:text-[var(--kifaru-body)] focus:border-[var(--kifaru-accent)] focus:bg-white focus:ring-4 focus:ring-[var(--kifaru-accent)]/15";

const iconInputClass = `${inputClass} pl-11`;

const signupResolver: Resolver<SignupFormValues> = async (values) => {
  const result = signupSchema.safeParse(values);

  if (result.success) {
    return {
      values: result.data,
      errors: {},
    };
  }

  const errors: FieldErrors<SignupFormValues> = {};

  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof SignupFormValues | undefined;

    if (field && !errors[field]) {
      errors[field] = {
        type: issue.code,
        message: issue.message,
      };
    }
  }

  return {
    values: {},
    errors,
  };
};

function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <p className="text-[12.5px] font-medium text-[var(--kifaru-danger)]">
      {message}
    </p>
  );
}

function PasswordChecklist({ password }: { password: string }) {
  const rules = useMemo(
    () => [
      {
        label: "At least 6 characters",
        valid: password.length >= 6,
      },
      {
        label: "At most 24 characters",
        valid: password.length > 0 && password.length <= 24,
      },
      {
        label: "No spaces",
        valid: password.length > 0 && !/\s/.test(password),
      },
      {
        label: "Includes one number",
        valid: /[0-9]/.test(password),
      },
      {
        label: "Includes one uppercase letter",
        valid: /[A-Z]/.test(password),
      },
    ],
    [password],
  );

  if (!password) return null;

  return (
    <ul className="grid gap-1.5 rounded-md border border-black/10 bg-[var(--kifaru-surface)] px-3 py-2">
      {rules.map((rule) => (
        <li
          key={rule.label}
          className={
            "text-[12px] " +
            (rule.valid
              ? "text-[var(--kifaru-nature)]"
              : "text-[var(--kifaru-danger)]")
          }
        >
          {rule.label}
        </li>
      ))}
    </ul>
  );
}

export default function SignupPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [status, setStatus] = useState<{
    tone: "error" | "success";
    message: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: signupResolver,
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      phone_number: "",
      whatsapp_number: "",
      password: "",
      password_confirm: "",
    },
  });

  const password = useWatch({
    control,
    name: "password",
  });

  async function onSubmit(values: SignupFormValues) {
    window.localStorage.setItem(
      "kifaru_pending_signup",
      JSON.stringify({
        first_name: values.first_name,
        last_name: values.last_name,
        email: values.email,
        phone_number: values.phone_number,
        whatsapp_number: values.whatsapp_number || values.phone_number,
        created_at: new Date().toISOString(),
      }),
    );

    setStatus({
      tone: "success",
      message: "Account created. Redirecting you to login...",
    });

    window.setTimeout(() => {
      router.replace("/login");
    }, 1200);
  }

  function onInvalid() {
    setStatus({
      tone: "error",
      message: "Please review the highlighted fields.",
    });
  }

  return (
    <main className="relative grid min-h-screen overflow-hidden bg-[var(--kifaru-surface)] px-4 py-10 text-[var(--kifaru-primary)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(184,155,94,0.18),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(63,74,60,0.12),transparent_36%)]" />

      <section className="relative z-10 mx-auto grid w-full max-w-[1160px] grid-cols-[minmax(0,0.88fr)_minmax(520px,0.75fr)] items-center gap-10 max-md:grid-cols-1">
        <div className="relative overflow-hidden rounded-lg border border-black/10 bg-white/70 p-8 shadow-sm backdrop-blur max-sm:p-6">
          <div className="absolute inset-x-0 top-0 h-1 bg-[var(--kifaru-accent)]" />
          <Link href="/" className="mb-8 inline-flex">
            <Image
              src="/icons/kifaru.png"
              alt="Kifaru Logo"
              width={88}
              height={88}
              className="h-22 w-22 object-contain"
              priority
            />
          </Link>

          <p className="mb-3 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">
            Kifaru guest access
          </p>
          <h1 className="m-0 max-w-xl font-serif text-5xl font-medium text-[var(--kifaru-primary)] max-sm:text-4xl">
            Create your Kifaru guest account
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-[var(--kifaru-body)]">
            Register once to manage booking requests, profile details, payments,
            and future stays with Kifaru.
          </p>

          <div className="mt-8 grid max-w-xl grid-cols-3 gap-3 max-sm:grid-cols-1">
            {[
              {
                title: "Guest profile",
                body: "Your preferences in one place",
              },
              {
                title: "Booking care",
                body: "Clear follow-up for each stay",
              },
              {
                title: "Secure access",
                body: "Protected dashboard entry",
              },
            ].map((item) => (
              <div
                className="rounded-md border border-black/10 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-[var(--kifaru-accent)]/40 hover:shadow-md"
                key={item.title}
              >
                <p className="m-0 text-sm font-bold text-[var(--kifaru-primary)]">
                  {item.title}
                </p>
                <p className="mt-1 text-xs text-[var(--kifaru-body)]">
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 overflow-hidden rounded-md border border-black/10">
            <div className="relative h-44">
              <Image
                src="/images/contactbg-1.webp"
                alt="Kifaru coastal stay"
                fill
                sizes="(min-width: 768px) 540px, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
              <p className="absolute bottom-4 left-4 right-4 text-sm font-medium leading-6 text-white">
                Purposeful stays, coordinated with care from inquiry to arrival.
              </p>
            </div>
          </div>
        </div>

        <form
          className="w-full max-w-[620px] justify-self-end rounded-lg border border-white/70 bg-white p-8 shadow-2xl shadow-black/10 max-md:mx-auto max-md:justify-self-stretch max-sm:p-6"
          onSubmit={handleSubmit(onSubmit, onInvalid)}
        >
          <div className="mb-7 border-b border-black/10 pb-6">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--kifaru-accent)]">
              New Account
            </p>
            <h2 className="mb-2 font-serif text-3xl font-medium text-[var(--kifaru-primary)]">
              Sign Up
            </h2>
            <p className="max-w-[420px] text-sm leading-6 text-[var(--kifaru-body)]">
              Use your personal details to create a Kifaru profile.
            </p>
          </div>

          {status ? (
            <p
              className={
                "mb-5 rounded-lg border px-3 py-2 text-center text-[12.5px] " +
                (status.tone === "success"
                  ? "border-[var(--kifaru-accent)]/30 bg-[var(--kifaru-chip)] text-[var(--kifaru-primary)]"
                  : "border-[color:color-mix(in_srgb,var(--kifaru-danger)_30%,transparent)] bg-[color:color-mix(in_srgb,var(--kifaru-danger)_8%,transparent)] text-[var(--kifaru-danger)]")
              }
            >
              {status.message}
            </p>
          ) : null}

          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
              <label className="grid gap-2">
                <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">
                  First Name
                </span>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--kifaru-body)]" />
                  <input
                    className={iconInputClass}
                    autoComplete="given-name"
                    placeholder="John"
                    {...register("first_name")}
                  />
                </div>
                <FieldError message={errors.first_name?.message} />
              </label>

              <label className="grid gap-2">
                <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">
                  Last Name
                </span>
                <input
                  className={inputClass}
                  autoComplete="family-name"
                  placeholder="Doe"
                  {...register("last_name")}
                />
                <FieldError message={errors.last_name?.message} />
              </label>
            </div>

            <label className="grid gap-2">
              <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">
                Email
              </span>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--kifaru-body)]" />
                <input
                  className={iconInputClass}
                  type="email"
                  autoComplete="email"
                  placeholder="john@example.com"
                  {...register("email")}
                />
              </div>
              <FieldError message={errors.email?.message} />
            </label>

            <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
              <label className="grid gap-2">
                <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">
                  Phone Number
                </span>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--kifaru-body)]" />
                  <input
                    className={iconInputClass}
                    type="tel"
                    autoComplete="tel"
                    placeholder="+254745678900"
                    {...register("phone_number")}
                  />
                </div>
                <FieldError message={errors.phone_number?.message} />
              </label>

              <label className="grid gap-2">
                <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">
                  WhatsApp Number
                </span>
                <input
                  className={inputClass}
                  type="tel"
                  autoComplete="tel"
                  placeholder="Optional"
                  {...register("whatsapp_number")}
                />
                <FieldError message={errors.whatsapp_number?.message} />
              </label>
            </div>

            <label className="grid gap-2">
              <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">
                Password
              </span>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--kifaru-body)]" />
                <input
                  className={`${iconInputClass} pr-12`}
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Enter password"
                  {...register("password")}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-md text-[var(--kifaru-body)] transition-colors hover:bg-[var(--kifaru-surface)] hover:text-[var(--kifaru-primary)]"
                  onClick={() => setShowPassword((current) => !current)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <FieldError message={errors.password?.message} />
              <PasswordChecklist password={password} />
            </label>

            <label className="grid gap-2">
              <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">
                Confirm Password
              </span>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--kifaru-body)]" />
                <input
                  className={`${iconInputClass} pr-12`}
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Confirm password"
                  {...register("password_confirm")}
                />
                <button
                  type="button"
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-md text-[var(--kifaru-body)] transition-colors hover:bg-[var(--kifaru-surface)] hover:text-[var(--kifaru-primary)]"
                  onClick={() =>
                    setShowConfirmPassword((current) => !current)
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
              <FieldError message={errors.password_confirm?.message} />
            </label>

            <button
              className="mt-2 rounded-lg border-0 bg-[var(--kifaru-primary)] px-4 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[color:color-mix(in_srgb,var(--kifaru-primary)_84%,var(--kifaru-accent))] disabled:cursor-not-allowed disabled:opacity-60"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating account..." : "Create Account"}
            </button>
          </div>

          <div className="mt-5 border-t border-black/10 pt-5 text-center text-sm text-[var(--kifaru-body)]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-[var(--kifaru-primary)] hover:underline"
            >
              Sign in
            </Link>
          </div>
        </form>
      </section>
    </main>
  );
}
