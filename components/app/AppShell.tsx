"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState, type ReactNode } from "react";
import { callAuth } from "@/components/auth/request";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { ErrorState, LoadingState, Skeleton } from "@/components/ui/states";
import { useToast } from "@/components/ui/Toast";
import { fullPageLoad } from "@/lib/full-page-load";
import { cx } from "@/lib/cx";
import { ConfirmEmailBanner } from "./ConfirmEmailBanner";
import { isCurrent, NAV, type Area } from "./nav";
import { useLoadViewer, ViewerProvider, type Viewer } from "./viewer";

/** The sidebar and main area for /learn and /admin. Convex decides what anyone may see. */
export function AppShell({ area, children }: { area: Area; children: ReactNode }) {
  const viewer = useLoadViewer();
  return (
    <div className="flex min-h-dvh flex-col min-[800px]:flex-row">
      <Sidebar area={area} viewer={viewer} />
      <main
        id="content"
        tabIndex={-1}
        className="flex min-w-0 flex-1 flex-col gap-8 px-[clamp(20px,3vw,48px)] pt-9 pb-14 outline-none"
      >
        {viewer === undefined ? (
          <LoadingState label="Loading">
            <div className="flex flex-col gap-8">
              <Skeleton className="h-[42px] max-w-[360px]" />
              <Skeleton className="h-[300px]" />
            </div>
          </LoadingState>
        ) : area === "admin" && viewer.role !== "admin" ? (
          <ErrorState action={<ButtonLink href="/learn">Go to your courses</ButtonLink>}>
            This page is for Aptivance staff.
          </ErrorState>
        ) : (
          <ViewerProvider viewer={viewer}>
            {!viewer.emailConfirmed && <ConfirmEmailBanner />}
            {children}
          </ViewerProvider>
        )}
      </main>
    </div>
  );
}

function Sidebar({ area, viewer }: { area: Area; viewer: Viewer | undefined }) {
  const pathname = usePathname();
  const menuId = useId();
  // Remembers the page it was opened on, so choosing a link closes it
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const admin = area === "admin";
  const home = admin ? "/admin" : "/learn";
  const items = NAV[area].filter((item) => !item.ownerOnly || viewer?.isOwner);

  return (
    <aside
      data-ground={admin ? "kola" : undefined}
      className={cx(
        "shrink-0 min-[800px]:w-[241px]",
        admin ? "bg-kola text-white" : "bg-petal text-kola",
      )}
    >
      <div className="flex flex-col gap-[26px] px-[18px] py-[26px] min-[800px]:sticky min-[800px]:top-0 min-[800px]:h-dvh min-[800px]:overflow-y-auto">
        <div className="flex items-center justify-between gap-4 pl-3.5">
          <Link href={home} className="flex">
            <Logo size="app" onKola={admin} />
          </Link>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpenOn(open ? null : pathname)}
            className={cx(
              "min-h-11 rounded-control border-[1.5px] px-4 text-[16px] font-semibold min-[800px]:hidden",
              admin ? "border-white" : "border-kola",
            )}
          >
            Menu
          </button>
        </div>
        <div
          id={menuId}
          className={cx(
            "flex-1 flex-col gap-[26px] min-[800px]:flex",
            open ? "flex" : "max-[799px]:hidden",
          )}
        >
          <nav
            aria-label={admin ? "Admin" : "Student"}
            className="grid grid-cols-2 gap-1 min-[800px]:grid-cols-1"
          >
            {items.map(({ href, label }) => {
              const current = isCurrent(href, pathname);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={current ? "page" : undefined}
                  className={cx(
                    "rounded-control px-3.5 py-[11px] font-medium transition-colors duration-[120ms]",
                    admin
                      ? current
                        ? "bg-marigold text-kola"
                        : "hover:bg-kola-soft"
                      : current
                        ? "bg-kola text-white"
                        : "hover:bg-blush",
                  )}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
          {viewer && <Person viewer={viewer} home={home} admin={admin} />}
        </div>
      </div>
    </aside>
  );
}

function Person({ viewer, home, admin }: { viewer: Viewer; home: string; admin: boolean }) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  async function signOut() {
    setBusy(true);
    const result = await callAuth("sign-out");
    if (result.ok) {
      fullPageLoad("/sign-in");
      return;
    }
    setBusy(false);
    toast(result.message);
  }

  const link = "min-h-11 underline underline-offset-4 hover:no-underline";
  return (
    <div className="mt-auto px-3.5 text-[16px] leading-[1.35]">
      <strong className="block break-words">{viewer.name}</strong>
      <span className={cx("block", admin ? "text-blush" : "text-petal-ink")}>
        {viewer.isOwner ? "Owner" : viewer.role === "admin" ? "Admin" : "Student"}
      </span>
      <div className="mt-1 flex gap-5">
        <Link href={`${home}/account`} className={cx(link, "inline-flex items-center")}>
          Account
        </Link>
        <button type="button" onClick={signOut} disabled={busy} className={link}>
          {busy ? "Signing out" : "Sign out"}
        </button>
      </div>
    </div>
  );
}
