"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import SetupNotice from "@/components/SetupNotice";
import { getSupabase, supabaseReady } from "@/lib/supabase";
import {
  FUELS,
  PRICE_NOTE,
  VEHICLE_PRESETS,
  calculateTrip,
  formatLiter,
  formatRupiah,
  isValidInput,
} from "@/lib/fuel";

// "12,5" atau "12.5" -> 12.5
function toNumber(text: string): number {
  const n = parseFloat(text.replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(supabaseReady);

  // input kalkulator (disimpan sebagai teks supaya mudah diketik)
  const [distance, setDistance] = useState("12");
  const [roundTrip, setRoundTrip] = useState(true);
  const [tripsPerWeek, setTripsPerWeek] = useState("5");
  const [kmPerLiter, setKmPerLiter] = useState("40");
  const [fuelId, setFuelId] = useState("pertalite");
  const [price, setPrice] = useState("10000");

  // Cek login. Setelah login Google, Supabase membaca kode dari URL secara otomatis.
  useEffect(() => {
    if (!supabaseReady) return;
    const supabase = getSupabase();
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        router.replace("/login");
        return;
      }
      setUser(data.session.user);
      setChecking(false);
      // bersihkan ?code=... dari address bar setelah login Google
      if (window.location.search) window.history.replaceState(null, "", "/dashboard");
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session) router.replace("/login");
      else setUser(session.user);
    });
    return () => sub.subscription.unsubscribe();
  }, [router]);

  const selectedFuel = FUELS.find((f) => f.id === fuelId) ?? FUELS[0];

  const input = {
    distanceKm: toNumber(distance),
    roundTrip,
    tripsPerWeek: toNumber(tripsPerWeek),
    kmPerLiter: toNumber(kmPerLiter),
    pricePerLiter: toNumber(price),
  };
  const valid = isValidInput(input);
  const result = calculateTrip(input);

  // perbandingan dengan BBM lain dari golongan yang sama (bensin atau diesel)
  const comparison = valid
    ? FUELS.filter((f) => f.group === selectedFuel.group).map((f) => ({
        fuel: f,
        monthly: calculateTrip({ ...input, pricePerLiter: f.price }).costPerMonth,
      }))
    : [];

  function chooseFuel(id: string) {
    setFuelId(id);
    const fuel = FUELS.find((f) => f.id === id);
    if (fuel) setPrice(String(fuel.price));
  }

  async function signOut() {
    await getSupabase().auth.signOut();
    router.replace("/login");
  }

  if (!supabaseReady) {
    return (
      <main className="mx-auto w-full max-w-xl px-6 py-16">
        <SetupNotice />
      </main>
    );
  }

  if (checking) {
    return (
      <main className="flex flex-1 items-center justify-center text-ink-soft" aria-busy="true">
        Memeriksa sesi login...
      </main>
    );
  }

  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined) ||
    user?.email;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="relative bg-ink text-white">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <p className="text-lg font-extrabold tracking-tight">Hemat Bensin</p>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-white/75 sm:inline">
              Masuk sebagai <strong className="text-white">{displayName}</strong>
            </span>
            <button
              type="button"
              onClick={signOut}
              className="link rounded-md px-1 text-white"
            >
              Keluar
            </button>
          </div>
        </div>
        <div aria-hidden className="road-dash-h absolute inset-x-0 bottom-0 h-1.5" />
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-10 px-6 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="form-title">
          <h1 id="form-title" className="text-3xl font-extrabold tracking-tight">
            Hitung biaya bensinmu
          </h1>
          <p className="mt-2 max-w-prose text-ink-soft">
            Isi rute yang rutin kamu tempuh, misalnya ke kampus atau kantor.
          </p>

          <div className="mt-8 flex flex-col gap-6">
            <label className="flex flex-col gap-1.5">
              <span className="font-semibold">Jarak sekali jalan (km)</span>
              <input
                className="field"
                inputMode="decimal"
                value={distance}
                onChange={(e) => setDistance(e.target.value)}
              />
            </label>

            <fieldset>
              <legend className="font-semibold">Rute</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" className="chip" aria-pressed={!roundTrip} onClick={() => setRoundTrip(false)}>
                  Sekali jalan
                </button>
                <button type="button" className="chip" aria-pressed={roundTrip} onClick={() => setRoundTrip(true)}>
                  Pulang-pergi
                </button>
              </div>
            </fieldset>

            <label className="flex flex-col gap-1.5">
              <span className="font-semibold">Berapa kali per minggu</span>
              <input
                className="field"
                inputMode="numeric"
                value={tripsPerWeek}
                onChange={(e) => setTripsPerWeek(e.target.value)}
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="kmpl" className="font-semibold">
                Konsumsi BBM kendaraan (km per liter)
              </label>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Contoh kendaraan">
                {VEHICLE_PRESETS.map((v) => (
                  <button
                    key={v.label}
                    type="button"
                    className="chip"
                    aria-pressed={toNumber(kmPerLiter) === v.kmPerLiter}
                    onClick={() => setKmPerLiter(String(v.kmPerLiter))}
                  >
                    {v.label} ({v.kmPerLiter})
                  </button>
                ))}
              </div>
              <input
                id="kmpl"
                className="field mt-1"
                inputMode="decimal"
                value={kmPerLiter}
                onChange={(e) => setKmPerLiter(e.target.value)}
              />
              <span className="text-xs text-ink-soft">
                Angka contoh hanya patokan. Lihat buku manual kendaraanmu untuk angka yang lebih tepat.
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="font-semibold">Jenis BBM</span>
                <select className="field" value={fuelId} onChange={(e) => chooseFuel(e.target.value)}>
                  <optgroup label="Bensin">
                    {FUELS.filter((f) => f.group === "bensin").map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Diesel">
                    {FUELS.filter((f) => f.group === "diesel").map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-semibold">Harga per liter (Rp)</span>
                <input
                  className="field"
                  inputMode="numeric"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </label>
            </div>
            <p className="-mt-3 text-xs text-ink-soft">{PRICE_NOTE}. Ubah kalau harganya sudah berbeda.</p>
          </div>
        </section>

        <section aria-labelledby="result-title" className="lg:sticky lg:top-8 lg:self-start">
          <h2 id="result-title" className="sr-only">
            Hasil perhitungan
          </h2>
          <div className="rounded-3xl bg-pump p-6 text-white sm:p-8" aria-live="polite">
            <p className="text-white/60">Biaya per bulan</p>
            <p className={`led mt-1 text-5xl font-extrabold sm:text-6xl ${valid ? "" : "opacity-30"}`}>
              {valid ? formatRupiah(result.costPerMonth) : "Rp0"}
            </p>
            <p className="led mt-2 text-xl font-bold">
              {valid ? formatLiter(result.litersPerMonth) : "0 L"}
            </p>

            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/10 pt-6">
              <div>
                <dt className="text-sm text-white/60">Per perjalanan</dt>
                <dd className="led mt-1 text-2xl font-bold">{valid ? formatRupiah(result.costPerTrip) : "-"}</dd>
                <dd className="text-sm text-white/60">{valid ? formatLiter(result.litersPerTrip) : ""}</dd>
              </div>
              <div>
                <dt className="text-sm text-white/60">Per minggu</dt>
                <dd className="led mt-1 text-2xl font-bold">{valid ? formatRupiah(result.costPerWeek) : "-"}</dd>
                <dd className="text-sm text-white/60">{valid ? formatLiter(result.litersPerWeek) : ""}</dd>
              </div>
            </dl>

            <p className="mt-6 text-sm leading-relaxed text-white/70">
              {valid
                ? `${result.kmPerTrip.toLocaleString("id-ID")} km tiap perjalanan, ${input.tripsPerWeek.toLocaleString("id-ID")} kali seminggu, pakai ${selectedFuel.name}.`
                : "Isi jarak, jumlah perjalanan, konsumsi BBM, dan harga dengan angka lebih dari 0 untuk melihat hasilnya."}
            </p>
          </div>

          {valid && comparison.length > 1 && (
            <div className="mt-8">
              <h3 className="text-lg font-extrabold">Kalau pakai BBM lain</h3>
              <p className="mt-1 text-sm text-ink-soft">
                Biaya per bulan untuk rute yang sama, dengan harga resmi tiap jenis BBM.
              </p>
              <table className="mt-4 w-full text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-ink text-ink-soft">
                    <th scope="col" className="py-2 font-semibold">Jenis BBM</th>
                    <th scope="col" className="py-2 text-right font-semibold">Per bulan</th>
                    <th scope="col" className="py-2 text-right font-semibold">Selisih</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.map(({ fuel, monthly }) => {
                    const diff = monthly - result.costPerMonth;
                    const isSelected = fuel.id === selectedFuel.id;
                    return (
                      <tr key={fuel.id} className={`border-b border-line ${isSelected ? "bg-road/25 font-bold" : ""}`}>
                        <th scope="row" className="py-2.5 pl-2 font-semibold">
                          {fuel.name}
                          {fuel.id === selectedFuel.id && <span className="ml-2 text-xs font-semibold text-ink-soft">pilihanmu</span>}
                        </th>
                        <td className="py-2.5 text-right">{formatRupiah(monthly)}</td>
                        <td className={`py-2.5 pr-2 text-right ${diff > 0.5 ? "text-danger" : diff < -0.5 ? "text-ok" : "text-ink-soft"}`}>
                          {Math.abs(diff) < 0.5 ? "-" : `${diff > 0 ? "+" : "−"}${formatRupiah(Math.abs(diff))}`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
