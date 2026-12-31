"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronRight, Home, ShoppingBag, ArrowRight } from "lucide-react";

import { Link } from "@/src/i18n/navigation";
import { CheckoutForm } from "@/src/features/checkout/components/checkout-form";
import { CheckoutSummary } from "@/src/features/checkout/components/checkout-summary";
import { useCartStore } from "@/src/store/use-cart-store";
import { RevealOnView } from "@/src/components/reveal-on-view";

function CheckoutContent() {
  const { items } = useCartStore();
  const t = useTranslations("CheckoutPage.empty");
  const navT = useTranslations("Navigation");
  const cartT = useTranslations("CartPage");
  const formT = useTranslations("CheckoutPage.form");

  const [discountEuro, setDiscountEuro] = useState(0);

  if (items.length === 0) {
    return (
      <div className="flex min-h-[75vh] flex-col justify-center bg-white">
        <RevealOnView className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
          <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl border border-[#e1e6e3] bg-[#eef3ef] text-[#0b695d] shadow-xs">
            <ShoppingBag size={44} strokeWidth={1.75} />
          </div>

          <h1 className="mb-3 font-heading text-2xl font-extrabold text-[#182321] sm:text-3xl">
            {t("title")}
          </h1>
          <p className="mb-8 max-w-md text-sm leading-relaxed text-[#626d6b] sm:text-base">
            {t("description")}
          </p>

          <Link
            href="/trips"
            className="inline-flex items-center gap-2 rounded-full bg-[#d4f83f] px-8 py-4 font-bold text-[#182321] shadow-xs transition-all hover:bg-[#c4ee1e] active:scale-[0.98]"
          >
            <span>{t("cta")}</span>
            <ArrowRight size={16} />
          </Link>
        </RevealOnView>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f6f4]/50 pb-24">
      {/* Top Breadcrumb Navigation */}
      <nav className="sticky top-0 z-30 border-b border-[#e1e6e3] bg-white/90 py-3.5 shadow-2xs backdrop-blur-md" aria-label={cartT("breadcrumb.ariaLabel")}>
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-medium text-[#626d6b] sm:text-sm">
            <Link
              href="/"
              className="flex items-center gap-1.5 transition-colors hover:text-[#0b695d]"
            >
              <Home size={14} className="text-[#626d6b]" />
              <span>{navT("home")}</span>
            </Link>
            
            <ChevronRight size={14} className="text-[#b4c4bc]" />
            
            <Link
              href="/cart"
              className="transition-colors hover:text-[#0b695d]"
            >
              {cartT("breadcrumb.cart", { count: items.length })}
            </Link>
            
            <ChevronRight size={14} className="text-[#b4c4bc]" />

            <span className="font-semibold text-[#182321]">
              {formT("submit.confirm")}
            </span>
          </div>

          <Link
            href="/cart"
            className="text-xs font-semibold text-[#626d6b] transition-colors hover:text-[#0b695d]"
          >
            ← {cartT("breadcrumb.cart", { count: items.length })}
          </Link>
        </div>
      </nav>

      <main className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-8">
        {/* Title Header */}
        <RevealOnView className="mb-8 flex flex-col gap-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0b695d]">
            {formT("billing.title")}
          </span>
          <h1 className="font-heading text-2xl font-extrabold text-[#182321] sm:text-3xl lg:text-4xl">
            {formT("submit.confirm")}
          </h1>
        </RevealOnView>

        {/* 2-Column Split */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-10">
          {/* Left Side: Form */}
          <RevealOnView className="min-w-0 flex-1" amount={0.05}>
            <CheckoutForm onDiscountChange={setDiscountEuro} />
          </RevealOnView>

          {/* Right Side: Sticky Summary */}
          <aside className="w-full lg:w-[400px] xl:w-[420px] shrink-0 lg:sticky lg:top-20">
            <RevealOnView amount={0.1}>
              <CheckoutSummary discountEuro={discountEuro} />
            </RevealOnView>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function CheckoutPage() {
  return <CheckoutContent />;
}
