export type Area = "student" | "admin";

type NavItem = {
  href: string;
  label: string;
  ownerOnly?: boolean;
  /** Shown until the phase that builds the page. Remove it there */
  comingSoon?: string;
};

export const NAV: Record<Area, NavItem[]> = {
  student: [
    { href: "/learn", label: "Home" },
    {
      href: "/learn/course",
      label: "My course",
      comingSoon: "Your modules and lessons will be here.",
    },
    {
      href: "/learn/live",
      label: "Live sessions",
      comingSoon: "You will book one-on-one sessions here.",
    },
    {
      href: "/learn/results",
      label: "Grades and certificates",
      comingSoon: "Your scores, feedback and certificates will be here.",
    },
    {
      href: "/learn/payments",
      label: "Payments",
      comingSoon: "Your payments and receipts will be here.",
    },
  ],
  admin: [
    { href: "/admin", label: "Overview" },
    {
      href: "/admin/courses",
      label: "Courses",
      comingSoon: "You will build and publish courses here.",
    },
    {
      href: "/admin/grading",
      label: "Grading",
      comingSoon: "Assignments waiting for a grade will be here.",
    },
    {
      href: "/admin/students",
      label: "Students",
      comingSoon: "You will find each student and their progress here.",
    },
    { href: "/admin/plans", label: "Plans", comingSoon: "You will set plans and prices here." },
    {
      href: "/admin/live",
      label: "Live sessions",
      comingSoon: "You will open times and see bookings here.",
    },
    {
      href: "/admin/website",
      label: "Website",
      comingSoon: "You will edit the words on the public website here.",
    },
    { href: "/admin/team", label: "Team", ownerOnly: true },
  ],
};

/** Home matches only itself. Every other item also covers the pages inside it. */
export function isCurrent(href: string, pathname: string): boolean {
  if (href === "/learn" || href === "/admin") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}
