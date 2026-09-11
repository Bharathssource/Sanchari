import type { Metadata } from "next";
import { AdminToastProvider } from "@/components/admin/AdminToast";

export const metadata: Metadata = {
  title: "Admin Portal | SANCHARI",
  description: "Administrative access and management portal for SANCHARI.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminToastProvider>
      {children}
    </AdminToastProvider>
  );
}
