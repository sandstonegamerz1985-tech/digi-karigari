import { createClient } from "@supabase/supabase-js";

// Supabase is used here ONLY to verify a new user's email with a one-time code.
// The marketplace keeps using its own email/password login (see AuthContext.jsx).
//
// The URL and the publishable key are designed to be public (they ship in every
// browser bundle). NEVER put a service_role / secret key in this frontend.
// Override them per environment with VITE_SUPABASE_URL and
// VITE_SUPABASE_PUBLISHABLE_KEY (see frontend/.env.example).
const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || "https://fgszkmkrtoahlhykqwbp.supabase.co").trim();
const SUPABASE_PUBLISHABLE_KEY = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_wuQMeEqi0BbMhb4lSmdF4Q_-J1WkARe"
).trim();

export const supabaseClient = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    // We only need a short-lived proof that the email was verified, not a
    // logged-in Supabase session, so nothing is saved in localStorage and no
    // background token refresh runs.
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

// Turns Supabase's technical errors into something a customer can act on.
export function friendlyAuthError(err, fallback) {
  const code = err?.code || "";
  const status = err?.status;
  const message = String(err?.message || "");

  if (code === "over_email_send_rate_limit" || /rate limit/i.test(message) || status === 429) {
    return "Too many codes were requested. Please wait a minute or two, then try again.";
  }
  if (code === "otp_expired" || /expired|invalid/i.test(message)) {
    return "That code is wrong or has expired. Request a new code and try again.";
  }
  if (code === "email_address_invalid" || /invalid.*email|email.*invalid/i.test(message)) {
    return "That email address was not accepted. Please check it and try again.";
  }
  if (/failed to fetch|network|load failed/i.test(message)) {
    return "Could not reach the verification service. Check your internet connection and try again.";
  }
  return message || fallback;
}
