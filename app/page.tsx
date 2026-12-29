import { Logo } from "@/components/brand/Logo";

// Holds the address until the real home page is built in Phase 6
export default function HomePage() {
  return (
    <main id="content" className="flex min-h-dvh flex-col justify-center gap-8 gutter">
      <Logo />
      <h1 className="text-title font-bold text-kola">The first courses are on their way</h1>
    </main>
  );
}
