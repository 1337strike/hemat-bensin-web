import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// true kalau .env.local (atau env variable di Vercel) sudah diisi
export const supabaseReady = Boolean(url && key);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!url || !key) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY belum diisi di .env.local",
    );
  }
  if (!client) {
    client = createClient(url, key, {
      auth: { flowType: "pkce", persistSession: true, detectSessionInUrl: true },
    });
  }
  return client;
}

// Ubah pesan error Supabase menjadi bahasa Indonesia yang jelas
export function authErrorMessage(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Email atau password salah.";
  if (m.includes("email not confirmed"))
    return "Email belum dikonfirmasi. Buka link konfirmasi di inbox email kamu dulu.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "Email ini sudah terdaftar. Silakan masuk.";
  if (m.includes("password should be at least"))
    return "Password minimal 6 karakter.";
  if (m.includes("unable to validate email") || m.includes("invalid format"))
    return "Format email tidak valid.";
  if (m.includes("rate limit"))
    return "Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.";
  if (m.includes("provider is not enabled"))
    return "Login Google belum diaktifkan di Supabase (Authentication → Providers → Google).";
  return message;
}
