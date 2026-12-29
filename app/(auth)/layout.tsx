import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { Portrait } from "@/components/brand/Portrait";

export const metadata: Metadata = {
  robots: { index: false },
  // Links from emails carry a token in the address. Never pass it to another site
  referrer: "same-origin",
};

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh min-[920px]:grid-cols-2">
      <header data-ground="kola" className="flex flex-col bg-kola text-white">
        <div className="flex flex-col gap-14 px-[clamp(20px,4vw,56px)] pt-8 pb-11">
          <Link href="/" className="flex self-start">
            <Logo onKola />
          </Link>
          <p className="max-w-[560px] text-[clamp(34px,4vw,58px)] leading-none font-bold tracking-[-0.035em]">
            The next thing you learn is waiting
          </p>
        </div>
        <div aria-hidden="true" className="flex min-h-[380px] flex-1 overflow-hidden">
          <Portrait eager course="pm" className="min-w-0 flex-1" />
          <Portrait eager course="crm" className="min-w-0 flex-1" />
          <Portrait eager course="cust" className="min-w-0 flex-1" />
        </div>
      </header>
      <main
        id="content"
        tabIndex={-1}
        className="flex items-center justify-center px-5 py-14 outline-none"
      >
        <div className="w-full max-w-[420px]">{children}</div>
      </main>
    </div>
  );
}
