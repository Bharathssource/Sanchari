import Link from "next/link";
import { AlertTriangle, Settings } from "lucide-react";

export default function MaintenanceAdminBanner() {
  return (
    <div className="bg-amber-500 text-amber-950 px-4 py-2 text-xs font-semibold flex items-center justify-between sticky top-0 z-50 shadow-md">
      <div className="flex items-center gap-2 max-w-7xl mx-auto w-full justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle size={15} className="shrink-0 text-amber-900" />
          <span>
            <strong>MAINTENANCE MODE IS ON:</strong> Public visitors cannot see the website right now. You are previewing as an authenticated administrator.
          </span>
        </div>
        <Link
          href="/admin/settings"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-950 text-white text-[11px] font-bold hover:bg-black transition-colors shrink-0 ml-4"
        >
          <Settings size={12} />
          <span>Settings</span>
        </Link>
      </div>
    </div>
  );
}
