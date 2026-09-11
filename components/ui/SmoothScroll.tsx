import React from "react";
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  // Pure native browser scrolling: no scroll-jacking, no wheel interception, no continuous RAF loops
  return <>{children}</>;
}
