"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import GoogleButton from "@/components/GoogleButton";
import SetupNotice from "@/components/SetupNotice";
import { authErrorMessage, getSupabase, supabaseReady } from "@/lib/supabase";

export default function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setInfo("");

    if (!name.trim()) return setError("Nama wajib diisi.");
    if (!email.includes("@")) return setError("Format email tidak valid.");
    if (password.length < 6) return setError("Password minimal 6 karakter.");
    if (password !== confirm) return setError("Konfirmasi password tidak sama.");

    setLoading(true);
    const { data, error } = await getSupabase().auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name.trim() },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    });
    setLoading(false);

    if (error) return setError(authErrorMessage(error.message));

    // Supabase mengembalikan user tanpa identities kalau email sudah terdaftar
    if (data.user && data.user.identities && data.user.identities.length === 0) {
      return setError("Email ini sudah terdaftar. Silakan masuk.");
    }

    if (data.session) {
      // "Confirm email" dimatikan di Supabase: langsung masuk
      router.replace("/dashboard");
    } else {
      setInfo(
        `Akun dibuat. Kami sudah mengirim link konfirmasi ke ${email}. Buka link itu, lalu masuk.`,
      );
      setPassword("");
      setConfirm("");
    }
  }

  return (
    <div>
      <h2 className="text-3xl font-extrabold tracking-tight">Daftar</h2>
      <p className="mt-2 text-ink-soft">Buat akun gratis untuk memakai kalkulator.</p>

      {!supabaseReady ? (
        <div className="mt-6">
          <SetupNotice />
        </div>
      ) : (
        <>
          <div className="mt-8">
            <GoogleButton label="Daftar dengan Google" onError={setError} />
          </div>

          <div className="my-6 flex items-center gap-3 text-sm text-ink-soft">
            <span className="h-px flex-1 bg-line" />
            atau pakai email
            <span className="h-px flex-1 bg-line" />
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold">Nama</span>
              <input
                className="field"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold">Email</span>
              <input
                className="field"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold">Password</span>
              <input
                className="field"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <span className="text-xs text-ink-soft">Minimal 6 karakter.</span>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold">Ulangi password</span>
              <input
                className="field"
                type="password"
                autoComplete="new-password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </label>

            {error && (
              <p role="alert" className="rounded-lg bg-danger/10 px-3 py-2 text-sm font-semibold text-danger">
                {error}
              </p>
            )}
            {info && (
              <p role="status" className="rounded-lg bg-ok/10 px-3 py-2 text-sm font-semibold text-ok">
                {info}
              </p>
            )}

            <button type="submit" className="btn btn-primary mt-2" disabled={loading}>
              {loading ? "Memproses..." : "Buat akun"}
            </button>
          </form>

          <p className="mt-6 text-sm">
            Sudah punya akun?{" "}
            <Link href="/login" className="link">
              Masuk
            </Link>
          </p>
        </>
      )}
    </div>
  );
}
