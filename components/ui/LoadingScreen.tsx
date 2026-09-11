"use client";

import { usePathname } from "next/navigation";
import Preloader from "@/components/reactbits/Preloader";

export default function LoadingScreen() {
  const pathname = usePathname();
  // On homepage and admin routes, skip preloader for instant clean loading
  if (pathname === "/" || pathname.startsWith("/admin")) return null;
  return <Preloader />;
}
