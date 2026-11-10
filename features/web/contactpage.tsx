"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Mail, MapPin, Send } from "lucide-react";
import {
    useForm,
    type FieldErrors,
    type Resolver,
} from "react-hook-form";
import {
    contactFormSchema,
    type ContactFormValues,
} from "@/schemas/contact";

const heroImages = [
    "/images/contactbg-1.webp",
    "/images/contactbg-2.webp",
    "/images/contactbg-3.webp",
];

const socials = [
    { name: "WhatsApp", icon: "/icons/ccl-whatsapp.png", description: "Let’s talk" },
    { name: "Instagram", icon: "/icons/ccl-instagram.png", description: "Stays & stories" },
    { name: "Facebook", icon: "/icons/ccl-facebook.png", description: "Our community" },
];

const contactItems = [
    {
        icon: Mail,
        title: "Email Us",
        value: "requests@techbedkifaru.be",
    },
    {
        icon: MapPin,
        title: "Concierge & On-Site Support",
        value: "Available per location",
    },
];

const contactFormResolver: Resolver<ContactFormValues> = async (values) => {
    const result = contactFormSchema.safeParse(values);

    if (result.success) {
        return {
            values: result.data,
            errors: {},
        };
    }

    const errors: FieldErrors<ContactFormValues> = {};

    for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof ContactFormValues | undefined;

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

export default function ContactPage() {
    const [currentImage, setCurrentImage] = useState(0);
    const [status, setStatus] = useState<{
        tone: "error" | "success";
        message: string;
    } | null>(null);
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ContactFormValues>({
        resolver: contactFormResolver,
        defaultValues: {
            name: "",
            email: "",
            phone: "",
            message: "",
        },
    });

    useEffect(() => {
        const interval = window.setInterval(() => {
            setCurrentImage((index) => (index + 1) % heroImages.length);
        }, 5000);

        return () => window.clearInterval(interval);
    }, []);

    function onSubmit(values: ContactFormValues) {
        void values;
        setStatus({
            tone: "success",
            message: "Message sent. We will get back to you within 24 hours.",
        });
        reset();
    }

    function onInvalid() {
        setStatus({
            tone: "error",
            message: "Please review the highlighted fields.",
        });
    }

    return (
        <main className="min-h-screen bg-background">
            <section className="relative h-[60vh] overflow-hidden">
                    <div className="absolute inset-0 z-0">
                      <AnimatePresence>
                        {heroImages.map((img, index) =>
                          currentImage === index ? (
                            <motion.div
                              key={index}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 1 }}
                              className="absolute inset-0"
                            >
                              <Image
                                src={img}
                                alt=""
                                fill
                                sizes="100vw"
                                priority={index === 0}
                                className="object-cover"
                              />
                            </motion.div>
                          ) : null,
                        )}
                      </AnimatePresence>
                      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/50 to-background" />
                    </div>

                    <div className="relative z-10 h-full flex items-center justify-center px-4">
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="flex flex-col items-center gap-6 text-center"
                      >
                        <h1 className="text-4xl! md:text-5xl! font-bold! tracking-wide! text-white drop-shadow-lg">
                          Contact Us
                        </h1>
                        <p className="text-lg! md:text-2xl! font-light! text-white/90 max-w-2xl mx-auto drop-shadow">
                          Get in touch with us to start planning your luxury getaway
                        </p>
                      </motion.div>
                    </div>

                    {/* Image Indicators */}
                    <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 flex gap-2">
                      {heroImages.map((_, index) => (
                        <button
                          key={index}
                          type="button"
                          aria-pressed={currentImage === index}
                          onClick={() => setCurrentImage(index)}
                          className={`h-2 rounded-full transition-all duration-300 ${
                            currentImage === index
                              ? "bg-white w-8"
                              : "bg-white/50 w-2 hover:bg-white/80"
                          }`}
                          aria-label={`View contact image ${index + 1}`}
                        />
                      ))}
                    </div>
                  </section>

            <section className="mx-auto grid max-w-6xl gap-10 bg-background px-4 pb-16 pt-10 md:pb-24 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14 lg:pt-16">
                <div className="space-y-8">
                    <div className="space-y-5">
                        <h2 className="font-serif text-4xl font-bold leading-tight tracking-wide text-[var(--kifaru-primary)] max-sm:text-3xl">
                            Let&apos;s Plan Your Stay
                        </h2>
                        <p className="max-w-xl text-lg leading-8 text-[var(--kifaru-body)]">
                            Whether you are traveling solo, with family, or with a
                            purpose-driven team, we are here to design your ideal Kifaru
                            experience.
                        </p>
                    </div>

                    <div className="divide-y divide-black/10 border-y border-black/10">
                        {contactItems.map((item) => (
                            <div
                                key={item.title}
                                className="flex items-start gap-4 py-6 transition-transform duration-300 hover:translate-x-1"
                            >
                                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-[var(--kifaru-primary)] text-white">
                                    <item.icon className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="mb-1 text-sm font-medium text-[var(--kifaru-body)]">
                                        {item.title}
                                    </p>
                                    <p className="text-lg font-semibold text-[var(--kifaru-primary)]">
                                        {item.value}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <section
                        aria-labelledby="contact-social-heading"
                        className="relative overflow-hidden rounded-2xl border border-accent/25 bg-card/70 p-5 sm:p-6"
                    >
                        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-accent/10 blur-2xl" />
                        <div className="relative flex flex-col gap-3">
                            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--kifaru-nature)]">
                                Stay connected
                            </span>
                        </div>
                        <div className="relative mt-6 grid gap-3 min-[400px]:grid-cols-3">
                            {socials.map((social) => (
                                <button
                                    key={social.name}
                                    type="button"
                                    aria-label={social.name}
                                    className="group flex items-center gap-3 rounded-xl border border-border/70 bg-card p-4 text-left transition duration-300 hover:-translate-y-1 hover:border-accent/60 hover:shadow-lg hover:shadow-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transform-none min-[400px]:flex-col min-[400px]:items-start"
                                >
                                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-background transition-colors group-hover:bg-accent/15">
                                        <Image
                                            src={social.icon}
                                            alt=""
                                            width={24}
                                            height={24}
                                            className="h-6 w-6 object-contain"
                                        />
                                    </span>
                                    <span className="flex flex-1 flex-col gap-1">
                                        <span className="text-sm font-semibold text-foreground">{social.name}</span>
                                        <span className="text-[11px] leading-relaxed text-muted-foreground">{social.description}</span>
                                    </span>
                                    <ArrowUpRight aria-hidden="true" className="ml-auto h-4 w-4 text-muted-foreground transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground min-[400px]:hidden" />
                                </button>
                            ))}
                        </div>
                    </section>
                </div>

                <div className="mt-2 lg:mt-4">
                    <div
                        id="contact-form"
                        className="rounded-lg border border-white/70 bg-white p-5 shadow-2xl shadow-black/15 md:p-8"
                    >
                        <div className="mb-7 border-b border-black/10 pb-6">
                            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--kifaru-accent)]">
                                Enquiry Form
                            </p>
                            <h3 className="font-serif text-3xl font-bold text-[var(--kifaru-primary)] max-sm:text-2xl">
                                Send us a Message
                            </h3>
                        </div>
                        <form className="space-y-5" onSubmit={handleSubmit(onSubmit, onInvalid)}>
                            <div className="grid gap-5 sm:grid-cols-2">
                                <label className="space-y-2">
                                    <span className="text-sm font-medium text-[var(--kifaru-primary)]">
                                        Full Name *
                                    </span>
                                    <input
                                        type="text"
                                        {...register("name")}
                                        aria-invalid={Boolean(errors.name)}
                                        className="h-12 w-full rounded-md border border-black/15 bg-[var(--kifaru-surface)] px-4 text-[var(--kifaru-primary)] outline-none transition placeholder:text-[var(--kifaru-body)]/70 focus:border-[var(--kifaru-accent)] focus:bg-white focus:ring-4 focus:ring-[var(--kifaru-accent)]/15"
                                        placeholder="Your Name"
                                    />
                                    {errors.name?.message ? (
                                        <p className="text-sm font-medium text-[var(--kifaru-danger)]">
                                            {errors.name.message}
                                        </p>
                                    ) : null}
                                </label>
                                <label className="space-y-2">
                                    <span className="text-sm font-medium text-[var(--kifaru-primary)]">
                                        Email Address *
                                    </span>
                                    <input
                                        type="email"
                                        {...register("email")}
                                        aria-invalid={Boolean(errors.email)}
                                        className="h-12 w-full rounded-md border border-black/15 bg-[var(--kifaru-surface)] px-4 text-[var(--kifaru-primary)] outline-none transition placeholder:text-[var(--kifaru-body)]/70 focus:border-[var(--kifaru-accent)] focus:bg-white focus:ring-4 focus:ring-[var(--kifaru-accent)]/15"
                                        placeholder="Your Email"
                                    />
                                    {errors.email?.message ? (
                                        <p className="text-sm font-medium text-[var(--kifaru-danger)]">
                                            {errors.email.message}
                                        </p>
                                    ) : null}
                                </label>
                            </div>

                            <label className="block space-y-2">
                                <span className="text-sm font-medium text-[var(--kifaru-primary)]">
                                    Phone Number
                                </span>
                                <input
                                    type="tel"
                                    {...register("phone")}
                                    aria-invalid={Boolean(errors.phone)}
                                    className="h-12 w-full rounded-md border border-black/15 bg-[var(--kifaru-surface)] px-4 text-[var(--kifaru-primary)] outline-none transition placeholder:text-[var(--kifaru-body)]/70 focus:border-[var(--kifaru-accent)] focus:bg-white focus:ring-4 focus:ring-[var(--kifaru-accent)]/15"
                                    placeholder="+254 700 000 000"
                                />
                                {errors.phone?.message ? (
                                    <p className="text-sm font-medium text-[var(--kifaru-danger)]">
                                        {errors.phone.message}
                                    </p>
                                ) : null}
                            </label>

                            <label className="block space-y-2">
                                <span className="text-sm font-medium text-[var(--kifaru-primary)]">
                                    Message *
                                </span>
                                <textarea
                                    {...register("message")}
                                    aria-invalid={Boolean(errors.message)}
                                    className="min-h-36 w-full resize-y rounded-md border border-black/15 bg-[var(--kifaru-surface)] px-4 py-3 text-[var(--kifaru-primary)] outline-none transition placeholder:text-[var(--kifaru-body)]/70 focus:border-[var(--kifaru-accent)] focus:bg-white focus:ring-4 focus:ring-[var(--kifaru-accent)]/15"
                                    placeholder="Tell us about your property needs..."
                                />
                                {errors.message?.message ? (
                                    <p className="text-sm font-medium text-[var(--kifaru-danger)]">
                                        {errors.message.message}
                                    </p>
                                ) : null}
                            </label>

                            {status ? (
                                <p
                                    className={[
                                        "rounded-md border px-4 py-3 text-sm font-medium",
                                        status.tone === "success"
                                            ? "border-[var(--kifaru-accent)]/30 bg-[var(--kifaru-chip)] text-[var(--kifaru-primary)]"
                                            : "border-[var(--kifaru-danger)]/20 bg-red-50 text-[var(--kifaru-danger)]",
                                    ].join(" ")}
                                >
                                    {status.message}
                                </p>
                            ) : null}

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-md bg-[var(--kifaru-primary)] px-5 text-base font-semibold text-white transition-colors hover:bg-[color:color-mix(in_srgb,var(--kifaru-primary)_84%,var(--kifaru-accent))] focus:outline-none focus:ring-4 focus:ring-[var(--kifaru-primary)]/15"
                            >
                                <Send size={19} />
                                {isSubmitting ? "Sending..." : "Send Message"}
                            </button>
                        </form>
                    </div>
                </div>
            </section>
        </main>
    );
}
