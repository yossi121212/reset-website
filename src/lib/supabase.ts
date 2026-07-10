import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

// Public client — used from the browser to insert waitlist signups.
// Row Level Security allows insert-only, so this key can add an email
// but can never read the list back.
export const supabase = createClient(supabaseUrl, supabaseKey);
