"use client";

import { usePathname } from "next/navigation";
import Preloader from "@/components/reactbits/Preloader";

export default function LoadingScreen() {
  const pathname = usePathname();
  // On homepage, the client video provides the direct cinematic opening from 0s
  if (pathname === "/") return null;
  return <Preloader />;
}
