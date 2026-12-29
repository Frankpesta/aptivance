import type { Metadata } from "next";
import { ComingSoon } from "@/components/app/ComingSoon";

export const metadata: Metadata = { title: "Overview" };

export default function Page() {
  return (
    <ComingSoon
      title="How Aptivance is doing"
      text="Revenue, enrolments and website visits will be here."
    />
  );
}
