// Harga BBM Pertamina per liter (Jawa & Jakarta), berlaku Oktober 2026.
// Harga bisa diubah sendiri di form karena harga non-subsidi berubah tiap bulan.
export type FuelGroup = "bensin" | "diesel";

export type Fuel = {
  id: string;
  name: string;
  group: FuelGroup;
  price: number; // rupiah per liter
};

export const FUELS: Fuel[] = [
  { id: "pertalite", name: "Pertalite", group: "bensin", price: 10000 },
  { id: "pertamax", name: "Pertamax", group: "bensin", price: 15950 },
  { id: "pertamax-green", name: "Pertamax Green 95", group: "bensin", price: 19150 },
  { id: "pertamax-turbo", name: "Pertamax Turbo", group: "bensin", price: 19600 },
  { id: "biosolar", name: "Biosolar", group: "diesel", price: 6800 },
  { id: "dexlite", name: "Dexlite", group: "diesel", price: 23700 },
  { id: "pertamina-dex", name: "Pertamina Dex", group: "diesel", price: 25200 },
];

export const PRICE_NOTE = "Harga Pertamina wilayah Jawa per Oktober 2026";

// Contoh konsumsi BBM rata-rata, hanya sebagai patokan awal.
export const VEHICLE_PRESETS = [
  { label: "Motor matic", kmPerLiter: 40 },
  { label: "Motor sport", kmPerLiter: 30 },
  { label: "Mobil kecil", kmPerLiter: 18 },
  { label: "Mobil keluarga", kmPerLiter: 12 },
];

export const WEEKS_PER_MONTH = 52 / 12; // rata-rata 4,33 minggu per bulan

export type TripInput = {
  distanceKm: number; // jarak sekali jalan
  roundTrip: boolean; // pulang-pergi
  tripsPerWeek: number; // berapa hari / kali per minggu
  kmPerLiter: number; // konsumsi kendaraan
  pricePerLiter: number; // harga BBM
};

export type TripResult = {
  kmPerTrip: number;
  litersPerTrip: number;
  costPerTrip: number;
  litersPerWeek: number;
  costPerWeek: number;
  litersPerMonth: number;
  costPerMonth: number;
};

export function isValidInput(input: TripInput): boolean {
  return (
    input.distanceKm > 0 &&
    input.tripsPerWeek > 0 &&
    input.kmPerLiter > 0 &&
    input.pricePerLiter > 0
  );
}

export function calculateTrip(input: TripInput): TripResult {
  const kmPerTrip = input.distanceKm * (input.roundTrip ? 2 : 1);
  const litersPerTrip = kmPerTrip / input.kmPerLiter;
  const costPerTrip = litersPerTrip * input.pricePerLiter;
  const litersPerWeek = litersPerTrip * input.tripsPerWeek;
  const costPerWeek = costPerTrip * input.tripsPerWeek;
  return {
    kmPerTrip,
    litersPerTrip,
    costPerTrip,
    litersPerWeek,
    costPerWeek,
    litersPerMonth: litersPerWeek * WEEKS_PER_MONTH,
    costPerMonth: costPerWeek * WEEKS_PER_MONTH,
  };
}

export function formatRupiah(value: number): string {
  return "Rp" + Math.round(value).toLocaleString("id-ID");
}

export function formatLiter(value: number): string {
  return value.toLocaleString("id-ID", { maximumFractionDigits: 2 }) + " L";
}
