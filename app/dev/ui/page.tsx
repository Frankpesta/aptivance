import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/dev/Gallery";

export const metadata: Metadata = { title: "Components", robots: { index: false } };

/** Every shared component and its states. Exists only in development. */
export default function DevUiPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Gallery />;
}
