"use client";

import { useState, useEffect } from "react";
import { Clock, User, Activity, Loader2, ArrowRight } from "lucide-react";
import { useAdminToast } from "./AdminToast";

interface ActivityItem {
  id: string;
  action: string;
  adminName: string;
  details?: string;
  timestamp: string;
}

export default function ActivityManagementClient() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const { showToast } = useAdminToast();

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        setIsLoading(true);
        const res = await fetch("/api/v1/admin/activity");
        const data = await res.json();
        if (data.activities) {
          setActivities(data.activities);
        }
      } catch (err) {
        console.error(err);
        showToast("Could not load activity log.", "error");
      } finally {
        setIsLoading(false);
      }
    };
    fetchActivity();
  }, []);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase">
            Audit Trail
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] tracking-tight">
          Recent Activity Log
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          A clear timeline of all trips created, dates updated, and changes made to your website.
        </p>
      </div>

      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 flex flex-col items-center justify-center gap-3">
          <Loader2 size={32} className="animate-spin text-[#0F3D2E]" />
          <p className="text-sm text-gray-500 font-medium">Loading activity history...</p>
        </div>
      ) : activities.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <Activity size={32} />
          </div>
          <h3 className="text-base font-bold text-[#0F3D2E]">No activity recorded yet</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Every time you create, publish, or edit a trip, it will be automatically recorded here.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#0F3D2E]/10 shadow-xs divide-y divide-gray-100">
          {activities.map((act) => (
            <div key={act.id} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
              <div className="w-9 h-9 rounded-xl bg-[#0F3D2E]/5 text-[#0F3D2E] flex items-center justify-center shrink-0 mt-0.5">
                <Clock size={16} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <h4 className="text-sm font-bold text-[#0F3D2E]">
                    {act.action}
                  </h4>
                  <span className="text-[11px] text-gray-400 font-medium">
                    {new Date(act.timestamp).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                {act.details && (
                  <p className="text-xs text-gray-600 mt-0.5">
                    {act.details}
                  </p>
                )}

                <p className="text-[10px] text-emerald-800 font-semibold mt-1">
                  By {act.adminName}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
