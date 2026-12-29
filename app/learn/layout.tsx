import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/app/AppShell";
import { ConvexAuthProvider } from "@/components/auth/ConvexAuthProvider";
import { ToastProvider } from "@/components/ui/Toast";

export const metadata: Metadata = { robots: { index: false } };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <ConvexAuthProvider>
      <ToastProvider>
        <AppShell area="student">{children}</AppShell>
      </ToastProvider>
    </ConvexAuthProvider>
  );
}
