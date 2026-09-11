import { createClient } from "@supabase/supabase-js";

// Strict runtime guard preventing client-side bundling/usage
if (typeof window !== "undefined") {
  throw new Error("[SECURITY ALERT] @/lib/supabase-admin must only be used on the server.");
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "placeholder-service-key";

export function isSupabaseServerConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return Boolean(
    url &&
    !url.includes("placeholder.supabase.co") &&
    serviceKey &&
    !serviceKey.includes("placeholder-")
  );
}

// Alias for backward compatibility in server code
export const isSupabaseConfigured = isSupabaseServerConfigured;

export function getSupabaseAdmin() {
  return createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
