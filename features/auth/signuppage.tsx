"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  useForm,
  useWatch,
  type FieldErrors,
  type Resolver,
} from "react-hook-form";
import { signupSchema, type SignupFormValues } from "@/schemas/signup";

const inputClass =
  "w-full rounded-md border border-black/10 bg-[var(--kifaru-surface)] px-4 py-2.5 text-sm text-[var(--kifaru-primary)] outline-none transition placeholder:text-[var(--kifaru-body)] focus:border-[var(--kifaru-accent)] focus:bg-white focus:ring-4 focus:ring-[var(--kifaru-accent)]/15";

const iconInputClass = `${inputClass} pl-11`;

const signupCarouselImages = [
  {
    src: "/images/nyali.webp",
    title: "Ocean Kifaru",
    location: "Nyali, Kenya",
    mood: "Coastal calm",
  },
  {
    src: "/images/msabweni.webp",
    title: "Msambweni Kifaru",
    location: "Msambweni, Kenya",
    mood: "Private retreat",
  },
  {
    src: "/images/kifaru-about.webp",
    title: "Kifaru Tech & Bed",
    location: "Mombasa, Kenya",
    mood: "Work and rest",
  },
  {
    src: "/amenities/coastal.webp",
    title: "Kifaru Coast House",
    location: "Watamu, Kenya",
    mood: "Ocean access",
  },
];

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
    <p className="text-[11.5px] font-medium leading-4 text-[var(--kifaru-danger)]">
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
    <ul className="grid grid-cols-2 gap-x-3 gap-y-1 rounded-md border border-black/10 bg-[var(--kifaru-surface)] px-3 py-2 max-sm:grid-cols-1">
      {rules.map((rule) => (
        <li
          key={rule.label}
          className={
            "text-[11px] leading-4 " +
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

function SignupImageCarousel() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { align: "start", loop: true },
    [Autoplay({ delay: 5200, stopOnInteraction: false })],
  );

  const updateSelectedImage = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;

    emblaApi.on("select", updateSelectedImage);
    emblaApi.on("reInit", updateSelectedImage);

    return () => {
      emblaApi.off("select", updateSelectedImage);
      emblaApi.off("reInit", updateSelectedImage);
    };
  }, [emblaApi, updateSelectedImage]);

  const selectedImage = signupCarouselImages[selectedIndex];

  return (
    <aside className="relative h-screen overflow-hidden bg-[var(--kifaru-primary)] max-lg:h-[42vh] max-lg:min-h-[340px]">
      <div className="h-full overflow-hidden" ref={emblaRef}>
        <div className="flex h-full touch-pan-y">
          {signupCarouselImages.map((item, index) => (
            <div
              key={item.src}
              className="relative min-w-0 flex-[0_0_100%]"
            >
              <Image
                src={item.src}
                alt={item.title}
                fill
                priority={index === 0}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/30 to-black/5" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/10 to-transparent" />
            </div>
          ))}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-px bg-white/18" />
      <div className="pointer-events-none absolute inset-y-0 right-10 z-10 hidden w-px bg-white/12 lg:block" />
      <div className="pointer-events-none absolute left-8 right-10 top-1/2 z-10 hidden h-px bg-white/12 lg:block" />

      <Link href="/" className="absolute left-8 top-7 z-20 inline-flex">
        <Image
          src="/icons/kifaru.png"
          alt="Kifaru Logo"
          width={78}
          height={78}
          className="h-[78px] w-[78px] object-contain drop-shadow-xl"
          priority
        />
      </Link>

      <div className="absolute right-6 top-7 z-20 hidden flex-col items-end gap-2 text-white lg:flex">
        <span className="font-serif text-4xl leading-none">
          {String(selectedIndex + 1).padStart(2, "0")}
        </span>
        <span className="h-10 w-px bg-[var(--kifaru-accent)]" />
        <span className="text-xs font-semibold text-white/60">
          {String(signupCarouselImages.length).padStart(2, "0")}
        </span>
      </div>

      <div className="absolute bottom-7 left-8 right-8 z-20 text-white lg:right-20">
        <div className="mb-5 flex items-center gap-3">
          <span className="h-px w-12 bg-[var(--kifaru-accent)]" />
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--kifaru-accent)]">
            {selectedImage.mood}
          </p>
        </div>
        <h1 className="max-w-xl font-serif text-4xl font-semibold leading-tight md:text-5xl">
          {selectedImage.title}
        </h1>
        <p className="mt-3 max-w-sm text-sm font-semibold uppercase tracking-[0.16em] text-white/72">
          {selectedImage.location}
        </p>

        <div className="mt-6 grid max-w-xl grid-cols-4 gap-2">
          {signupCarouselImages.map((item, index) => (
            <button
              key={item.src}
              type="button"
              aria-label={`Show ${item.title}`}
              onClick={() => emblaApi?.scrollTo(index)}
              className={[
                "group relative h-14 overflow-hidden rounded-sm border text-left transition",
                selectedIndex === index
                  ? "border-[var(--kifaru-accent)]"
                  : "border-white/20 hover:border-white/55",
              ].join(" ")}
            >
              <Image
                src={item.src}
                alt=""
                fill
                sizes="120px"
                className={[
                  "object-cover transition duration-500 group-hover:scale-105",
                  selectedIndex === index ? "opacity-100" : "opacity-55",
                ].join(" ")}
              />
              <span className="absolute inset-0 bg-black/20" />
              <span className="absolute bottom-1.5 left-2 text-[10px] font-semibold text-white">
                {String(index + 1).padStart(2, "0")}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-0 right-0 z-10 hidden h-[42vh] w-[34%] border-l border-t border-white/14 bg-white/[0.04] backdrop-blur-[1px] lg:block" />
    </aside>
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
    <main className="grid min-h-screen overflow-x-hidden bg-[var(--kifaru-surface)] text-[var(--kifaru-primary)] lg:h-screen lg:grid-cols-[minmax(0,1fr)_minmax(500px,0.9fr)] lg:overflow-hidden">
      <SignupImageCarousel />
      <section className="grid min-h-screen place-items-center overflow-hidden px-4 py-4 max-lg:min-h-0 max-lg:overflow-visible">
        <form
          className="w-full max-w-[560px] rounded-lg border border-white/70 bg-white p-5 shadow-2xl shadow-black/10 lg:max-h-[calc(100vh-2rem)] lg:[@media(max-height:760px)]:p-4 max-sm:p-4"
          onSubmit={handleSubmit(onSubmit, onInvalid)}
        >
          <div className="mb-4 border-b border-black/10 pb-3 lg:[@media(max-height:760px)]:mb-3 lg:[@media(max-height:760px)]:pb-2">
            <p className="mb-1.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--kifaru-accent)]">
              New Account
            </p>
            <h2 className="mb-1 font-serif text-2xl font-medium text-[var(--kifaru-primary)] lg:[@media(max-height:760px)]:text-[1.35rem]">
              Sign Up
            </h2>
            <p className="max-w-[420px] text-xs leading-5 text-[var(--kifaru-body)]">
              Use your personal details to create a Kifaru profile.
            </p>
          </div>

          {status ? (
            <p
              className={
                "mb-3 rounded-lg border px-3 py-1.5 text-center text-[12px] " +
                (status.tone === "success"
                  ? "border-[var(--kifaru-accent)]/30 bg-[var(--kifaru-chip)] text-[var(--kifaru-primary)]"
                  : "border-[color:color-mix(in_srgb,var(--kifaru-danger)_30%,transparent)] bg-[color:color-mix(in_srgb,var(--kifaru-danger)_8%,transparent)] text-[var(--kifaru-danger)]")
              }
            >
              {status.message}
            </p>
          ) : null}

          <div className="grid gap-3 lg:[@media(max-height:760px)]:gap-2.5">
            <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
              <label className="grid gap-1.5">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">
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

              <label className="grid gap-1.5">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">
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

            <label className="grid gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">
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
            <label className="grid gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">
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

            <label className="grid gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">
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
              className="mt-1 rounded-lg border-0 bg-[var(--kifaru-primary)] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[color:color-mix(in_srgb,var(--kifaru-primary)_84%,var(--kifaru-accent))] disabled:cursor-not-allowed disabled:opacity-60"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating account..." : "Create Account"}
            </button>
          </div>

          <div className="mt-3 border-t border-black/10 pt-3 text-center text-sm text-[var(--kifaru-body)]">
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
