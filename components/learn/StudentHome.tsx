"use client";
import { useState } from "react";
import { PageTitle } from "@/components/app/PageTitle";
import { useViewer } from "@/components/app/viewer";
import { EmptyState } from "@/components/ui/states";

function greetingAt(hour: number): string {
  if (hour < 12) return "Good morning";
  return hour < 17 ? "Good afternoon" : "Good evening";
}

/** Phase 3 adds the course panel, sessions and news. */
export function StudentHome() {
  const { name } = useViewer();
  const [greeting] = useState(() => greetingAt(new Date().getHours()));
  return (
    <>
      <PageTitle>
        {greeting}, {name.split(" ")[0]}
      </PageTitle>
      <EmptyState>Your courses will be here. We are still building this page.</EmptyState>
    </>
  );
}
