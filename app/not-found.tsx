import Link from "next/link";
import { MoveLeft } from "lucide-react";
import { NextIntlClientProvider } from "next-intl";

import { Header } from "@/src/features/layout/header/header";
import { Footer } from "@/src/features/layout/footer/footer";
import { WhatsAppButton } from "@/src/components/whatsapp-button";
import messages from "@/messages/en.json";

export default function GlobalNotFound() {
  return (
    <NextIntlClientProvider locale="en" messages={messages}>
      <Header />
      <main id="home" className="flex-1">
        <div className="flex min-h-[70vh] flex-col items-center justify-center bg-white px-4 py-16 text-center">
          <span className="font-heading text-8xl font-extrabold tracking-tight text-[#0b695d] sm:text-9xl">
            404
          </span>
          <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-[#182321] sm:text-4xl">
            Page Not Found
          </h1>
          <p className="mt-3 max-w-md text-base text-[#626d6b]">
            Oops! The page you are looking for doesn&apos;t exist, has been removed, or is temporarily unavailable.
          </p>
          <div className="mt-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-[#d4f83f] px-8 py-3.5 text-sm font-bold text-[#182321] transition-all hover:bg-[#c4ee1e]"
            >
              <MoveLeft size={18} />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </main>
      <WhatsAppButton />
      <Footer />
    </NextIntlClientProvider>
  );
}
