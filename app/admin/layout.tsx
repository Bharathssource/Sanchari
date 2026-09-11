import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Portal | SANCHARI",
  description: "Administrative access and management portal for SANCHARI.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
