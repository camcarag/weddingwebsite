import type { Metadata } from "next";
import SmoothScroll from "@/components/SmoothScroll";
import "lenis/dist/lenis.css";
import "./wedding.css";

export const metadata: Metadata = {
  title: "Camilla & Jonathan | Boracay · November 29, 2027",
  description: "Wedding details, accommodation, travel and RSVP for Camilla Carag and Jonathan Ma at Shangri-La, Boracay.",
};

export default function WeddingLayout({ children }: { children: React.ReactNode }) {
  return <SmoothScroll>{children}</SmoothScroll>;
}
