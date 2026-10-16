"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import GoogleButton from "@/components/GoogleButton";
import SetupNotice from "@/components/SetupNotice";
import { authErrorMessage, getSupabase, supabaseReady } from "@/lib/supabase";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Kalau sudah login, langsung ke dashboard
  useEffect(() => {
    if (!supabaseReady) return;
    getSupabase()
      .auth.getSession()
      .then(({ data }) => {
        if (data.session) router.replace("/dashboard");
      });
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const { error } = await getSupabase().auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError(authErrorMessage(error.message));
      return;
    }
    router.replace("/dashboard");
  }

  return (
    <div>
      <h2 className="text-3xl font-extrabold tracking-tight">Masuk</h2>
      <p className="mt-2 text-ink-soft">Masuk untuk mulai menghitung biaya bensin.</p>

      {!supabaseReady ? (
        <div className="mt-6">
          <SetupNotice />
        </div>
      ) : (
        <>
          <div className="mt-8">
            <GoogleButton label="Masuk dengan Google" onError={setError} />
          </div>

          <div className="my-6 flex items-center gap-3 text-sm text-ink-soft">
            <span className="h-px flex-1 bg-line" />
            atau pakai email
            <span className="h-px flex-1 bg-line" />
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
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
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            {error && (
              <p role="alert" className="rounded-lg bg-danger/10 px-3 py-2 text-sm font-semibold text-danger">
                {error}
              </p>
            )}

            <button type="submit" className="btn btn-primary mt-2" disabled={loading}>
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </form>

          <p className="mt-6 text-sm">
            Belum punya akun?{" "}
            <Link href="/register" className="link">
              Daftar
            </Link>
          </p>
        </>
      )}
    </div>
  );
}
