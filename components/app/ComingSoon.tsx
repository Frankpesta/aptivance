import { EmptyState } from "@/components/ui/states";
import { NAV, type Area } from "./nav";
import { PageTitle } from "./PageTitle";

/** Holds the place of a page a later phase builds. Delete with the last `comingSoon` in nav.ts. */
export function findComingSoon(area: Area, pathname: string) {
  return NAV[area].find((item) => item.comingSoon && item.href === pathname);
}

export function ComingSoon({ title, text }: { title: string; text: string }) {
  return (
    <>
      <PageTitle>{title}</PageTitle>
      <EmptyState>{text} We are still building this page.</EmptyState>
    </>
  );
}
