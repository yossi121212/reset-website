import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Lazy singleton — the client is only built on first use (at request time),
// never at import/build time. That keeps `next build` from crashing when the
// env vars aren't present in the build environment.
let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (client) return client;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "Supabase env vars missing: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
    );
  }

  // Public client — used to insert waitlist signups. Row Level Security
  // allows insert-only, so this key can add an email but never read the list.
  client = createClient(supabaseUrl, supabaseKey);
  return client;
}
