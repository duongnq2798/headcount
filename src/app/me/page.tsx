import type { Metadata } from "next";
import { Profile } from "@/components/Profile";

export const metadata: Metadata = { title: "Your polls", robots: { index: false } };

export default function MePage() {
  return <Profile />;
}
