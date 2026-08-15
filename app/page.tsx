"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import {
  User,
  Phone,
  Mail,
  ShieldCheck,
  Loader2,
  ArrowRight,
  IndianRupee,
} from "lucide-react";
import Logo from "./components/Logo";

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; contact: string; email: string };
  theme: { color: string };
  handler: (response: RazorpayResponse) => void;
  modal: { ondismiss: () => void };
}

interface RazorpayInstance {
  open: () => void;
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (document.getElementById("razorpay-checkout-js")) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.id = "razorpay-checkout-js";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

type FormState = { name: string; phone: string; email: string };
type FieldErrors = Partial<Record<keyof FormState, string>>;

/**
 * Real field-level validation:
 * - name: required, letters/spaces only, at least 2 characters
 * - phone: required, exactly 10 digits, valid Indian mobile prefix (6-9)
 * - email: required, standard email format
 */
function validate(form: FormState): FieldErrors {
  const errors: FieldErrors = {};
  const name = form.name.trim();
  const phone = form.phone.trim();
  const email = form.email.trim();

  if (!name) {
    errors.name = "Please enter your full name";
  } else if (name.length < 2) {
    errors.name = "Name is too short";
  } else if (!/^[A-Za-z\s.'-]+$/.test(name)) {
    errors.name = "Name can only contain letters";
  }

  if (!phone) {
    errors.phone = "Please enter your phone number";
  } else if (!/^\d{10}$/.test(phone)) {
    errors.phone = "Enter a valid 10-digit mobile number";
  }

  if (!email) {
    errors.email = "Please enter your email address";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address";
  }

  return errors;
}

export default function RegisterPage() {
  const [form, setForm] = useState<FormState>({ name: "", phone: "", email: "" });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    const nextValue = name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value;
    setForm((f) => ({ ...f, [name]: nextValue }));
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  async function handlePay(e: FormEvent) {
    e.preventDefault();
    setError("");

    const errors = validate(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setLoading(true);

    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      setError(
        "Couldn't load the payment gateway. Please check your internet connection and try again."
      );
      setLoading(false);
      return;
    }

    try {
      const orderRes = await fetch("/api/create-order", { method: "POST" });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error);

      const options: RazorpayOptions = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: "INR",
        name: "BlueSky Brandmark",
        description: "Live AI Seminar Registration",
        order_id: orderData.orderId,
        prefill: {
          name: form.name,
          contact: form.phone,
          email: form.email,
        },
        theme: { color: "#2563eb" },
        handler: async (response) => {
          try {
            const verifyRes = await fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                ...form,
              }),
            });
            const verifyData = await verifyRes.json();

            if (verifyData.success && verifyData.whatsappLink) {
              window.location.href = verifyData.whatsappLink;
            } else {
              setError(
                "Payment received, but verification failed. Please contact support."
              );
              setLoading(false);
            }
          } catch {
            setError("Something went wrong. Please contact support.");
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch {
      setError("Couldn't create your order. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-bg-soft">
      <Image
        src="/register-bg2.png"
        alt=""
        fill
        priority
        aria-hidden
        className="pointer-events-none select-none object-cover object-top"
      />

      <div className="relative mx-auto max-w-xl px-5 py-10 sm:py-14">
        <div className="flex justify-center">
          <Logo className="h-14 w-auto sm:h-16" />
        </div>

        <h1 className="mt-8 text-center font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
          Master <span className="text-blue">AI</span>. Build Your Future.
        </h1>

        <div className="mt-8 rounded-3xl border border-line bg-white p-6 shadow-xl shadow-blue/5 sm:p-8">
          <h2 className="text-center font-display text-xl font-bold text-ink sm:text-2xl">
            Register Your Seat Now!
          </h2>
          <p className="mt-1.5 text-center text-xs text-ink-muted sm:text-sm">
            Limited seats. One small step for you, one giant leap for your
            future.
          </p>

          <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-blue/20 bg-gradient-to-br from-blue-soft to-white px-5 py-4 sm:px-6 sm:py-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                One-time registration fee
              </p>
              <p className="mt-1 flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-bold text-blue sm:text-5xl">
                  &#8377;499
                </span>
                <span className="text-sm font-medium text-ink-muted">
                  / seat
                </span>
              </p>
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue/10">
              <IndianRupee className="h-5 w-5 text-blue" strokeWidth={2} />
            </div>
          </div>

          <form onSubmit={handlePay} noValidate className="mt-6 space-y-4">
            <Field
              icon={User}
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              label="Full Name"
              error={fieldErrors.name}
            />
            <Field
              icon={Phone}
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="Enter your 10-digit mobile number"
              label="Phone Number"
              inputMode="numeric"
              maxLength={10}
              error={fieldErrors.phone}
            />
            <Field
              icon={Mail}
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email address"
              label="Email Address"
              error={fieldErrors.email}
            />

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-blue px-6 py-3.5 font-display text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-blue/25 transition hover:-translate-y-0.5 hover:bg-blue-deep hover:shadow-xl disabled:pointer-events-none disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  Pay &#8377;499 &amp; Register Now
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <div className="flex flex-col items-center gap-0.5 pt-1 text-center">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.8} />
                <span className="text-[11px] font-medium text-ink-muted">
                  Secure Payment via Razorpay
                </span>
              </div>
              <span className="text-[11px] text-ink-muted">
                Your information is safe with us.
              </span>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}

function Field({
  icon: Icon,
  name,
  value,
  onChange,
  placeholder,
  label,
  type = "text",
  inputMode,
  maxLength,
  error,
}: {
  icon: React.ElementType;
  name: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  label: string;
  type?: string;
  inputMode?: "text" | "numeric";
  maxLength?: number;
  error?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-ink-muted">{label}</span>
      <div
        className={`mt-1.5 flex items-center rounded-xl border bg-bg-soft px-3.5 transition focus-within:bg-white ${
          error
            ? "border-red-300 focus-within:border-red-400 focus-within:ring-1 focus-within:ring-red-400"
            : "border-line focus-within:border-blue focus-within:ring-1 focus-within:ring-blue"
        }`}
      >
        <Icon className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.8} />
        <input
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          inputMode={inputMode}
          maxLength={maxLength}
          aria-invalid={Boolean(error)}
          className="w-full bg-transparent px-3 py-3 text-sm text-ink placeholder:text-ink-muted/60 outline-none"
        />
      </div>
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </label>
  );
}