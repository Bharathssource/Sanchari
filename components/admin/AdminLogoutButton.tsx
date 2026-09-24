"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Loader2 } from "lucide-react";
import { csrfFetch } from "@/lib/csrf-client";

export default function AdminLogoutButton() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await csrfFetch("/api/v1/admin/logout", {
        method: "POST",
      });
    } catch (err) {
      console.error("[Admin Logout Error]:", err);
    } finally {
      // Direct redirect to admin login
      router.push("/admin/login");
      router.refresh();
    }
  };

  return (
    <button
      onClick={handleLogout}
      disabled={isLoggingOut}
      className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold text-gray-700 bg-white hover:bg-red-50 hover:text-red-700 hover:border-red-200 border border-gray-200 shadow-sm transition-all duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
      aria-label="Log out of admin session"
    >
      {isLoggingOut ? (
        <>
          <Loader2 size={16} className="animate-spin text-red-600" />
          <span>Signing out...</span>
        </>
      ) : (
        <>
          <LogOut size={16} />
          <span>Sign Out</span>
        </>
      )}
    </button>
  );
}
