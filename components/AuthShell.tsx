import type { ReactNode } from "react";
import { calculateTrip, formatLiter, formatRupiah } from "@/lib/fuel";

// Contoh perhitungan yang ditampilkan di sisi kiri halaman login/daftar
const example = calculateTrip({
  distanceKm: 12,
  roundTrip: true,
  tripsPerWeek: 5,
  kmPerLiter: 40,
  pricePerLiter: 10000,
});

export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-screen grid-rows-[auto_1fr] md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:grid-rows-1">
      <section className="relative bg-ink px-6 py-8 text-white sm:px-10 md:py-14">
        <div className="flex h-full max-w-md flex-col gap-8 md:justify-between">
          <p className="text-lg font-extrabold tracking-tight">Hemat Bensin</p>

          <div className="hidden md:block">
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight lg:text-5xl">
              Tahu dulu biaya bensinmu sebelum berangkat.
            </h1>
            <p className="mt-5 max-w-sm text-base leading-relaxed text-white/75">
              Masukkan jarak dan kendaraanmu, lalu lihat berapa rupiah yang habis
              per perjalanan, per minggu, dan per bulan.
            </p>
          </div>

          <figure className="hidden rounded-2xl bg-pump p-5 md:block">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm text-white/60">Rupiah per bulan</span>
              <span className="led text-3xl font-extrabold">
                {formatRupiah(example.costPerMonth)}
              </span>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-4 border-t border-white/10 pt-3">
              <span className="text-sm text-white/60">Liter per bulan</span>
              <span className="led text-xl font-bold">{formatLiter(example.litersPerMonth)}</span>
            </div>
            <figcaption className="mt-4 text-sm text-white/55">
              Contoh: kuliah 12 km pulang-pergi, motor matic, 5 hari seminggu, Pertalite.
            </figcaption>
          </figure>
        </div>
        <div aria-hidden className="road-dash-v absolute inset-y-0 right-0 hidden w-1.5 md:block" />
        <div aria-hidden className="road-dash-h absolute inset-x-0 bottom-0 h-1.5 md:hidden" />
      </section>

      <section className="flex items-center justify-center px-6 py-10 sm:px-10">
        <div className="w-full max-w-sm">{children}</div>
      </section>
    </main>
  );
}
