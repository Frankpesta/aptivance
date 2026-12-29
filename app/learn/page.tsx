import type { Metadata } from "next";
import { StudentHome } from "@/components/learn/StudentHome";

export const metadata: Metadata = { title: "Home" };

export default function Page() {
  return <StudentHome />;
}
