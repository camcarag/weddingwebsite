import FloatingIcons from "@/components/FloatingIcons";
import Link from "next/link";

export default function Home() {
  return (
    <>
      <Link
        href="/wedding#before-boracay"
        className="absolute top-4 right-4 z-20 inline-flex min-h-11 items-center gap-1 rounded-full bg-[#f6efe1] px-3 text-sm text-[#204C32] underline underline-offset-4 sm:top-6 sm:right-8"
      >
        <span aria-hidden="true">←</span>
        <span>Back<span className="max-[370px]:sr-only"> to wedding</span></span>
      </Link>
      <FloatingIcons />
    </>
  );
}
