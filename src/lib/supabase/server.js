import { createClient } from "@supabase/supabase-js";

/**
 * Checks whether required Supabase server credentials are present.
 * Never exposes service role key values in logs or responses.
 */
export function isSupabaseServerConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return Boolean(
    url &&
      serviceKey &&
      !url.includes("your-project-id") &&
      !serviceKey.includes("your-supabase-service-role")
  );
}

let cachedAdminClient = null;

/**
 * Returns the privileged server-only Supabase client (bypasses RLS).
 * MUST ONLY be imported in Next.js API routes / Server Components.
 */
export function getSupabaseAdmin() {
  if (!isSupabaseServerConfigured()) {
    return null;
  }

  if (cachedAdminClient) {
    return cachedAdminClient;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  cachedAdminClient = createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return cachedAdminClient;
}
