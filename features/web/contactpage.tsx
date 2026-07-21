"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Mail, MapPin, Send } from "lucide-react";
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
    { name: "WhatsApp", icon: "/icons/cl-whatsapp.png" },
    { name: "Instagram", icon: "/icons/cl-instagram.png" },
    { name: "Facebook", icon: "/icons/cl-facebook.png" },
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
        <main className="min-h-screen bg-[var(--kifaru-surface)]">
            <section className="relative min-h-[64vh] overflow-hidden">
                {heroImages.map((image, index) => (
                    <Image
                        key={image}
                        src={image}
                        alt=""
                        fill
                        sizes="100vw"
                        priority={index === 0}
                        className={[
                            "object-cover transition-opacity duration-1000",
                            currentImage === index ? "opacity-100" : "opacity-0",
                        ].join(" ")}
                    />
                ))}
                <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/10" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[var(--kifaru-surface)]" />

                <div className="relative z-10 mx-auto flex min-h-[64vh] max-w-6xl items-center px-4 py-16">
                    <div className="max-w-2xl space-y-6">
                        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--kifaru-accent)]">
                            Kifaru Stays
                        </p>
                        <h1 className="font-serif text-6xl font-bold leading-[1.02] tracking-wide text-white drop-shadow-lg max-md:text-5xl max-sm:text-4xl">
                            Contact Us
                        </h1>
                        <p className="max-w-xl text-lg font-light leading-8 text-white/90 drop-shadow md:text-2xl">
                            Get in touch with us to start planning your luxury getaway
                        </p>
                        <a
                            href="#contact-form"
                            className="inline-flex rounded-md bg-[var(--kifaru-accent)] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-black/20 transition-colors hover:bg-[color:color-mix(in_srgb,var(--kifaru-accent)_86%,black)]"
                        >
                            Start Planning
                        </a>
                    </div>
                </div>

                <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 gap-2">
                    {heroImages.map((image, index) => (
                        <button
                            key={image}
                            type="button"
                            aria-label={`View contact image ${index + 1}`}
                            onClick={() => setCurrentImage(index)}
                            className={[
                                "h-2 rounded-full transition-all duration-300",
                                currentImage === index
                                    ? "w-8 bg-white"
                                    : "w-2 bg-white/50 hover:bg-white/80",
                            ].join(" ")}
                        />
                    ))}
                </div>
            </section>

            <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-10 md:pb-24 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14 lg:pt-16">
                <div className="space-y-8">
                    <div className="space-y-5">
                        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--kifaru-accent)]">
                            Reservations & Concierge
                        </p>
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

                    <div className="space-y-5">
                        <h3 className="font-serif text-xl font-bold text-[var(--kifaru-primary)]">
                            Reach us Through Our Social Links
                        </h3>
                        <div className="flex gap-3">
                            {socials.map((social) => (
                                <button
                                    key={social.name}
                                    type="button"
                                    aria-label={social.name}
                                    className="grid h-12 w-12 place-items-center rounded-md border border-black/10 bg-white/70 transition duration-300 hover:-translate-y-0.5 hover:border-[var(--kifaru-accent)] hover:bg-white"
                                >
                                    <Image
                                        src={social.icon}
                                        alt=""
                                        width={30}
                                        height={30}
                                        className="h-7 w-7 object-contain"
                                    />
                                </button>
                            ))}
                        </div>
                    </div>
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
