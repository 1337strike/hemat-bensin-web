// Ditampilkan kalau env Supabase belum diisi, supaya error-nya jelas
export default function SetupNotice() {
  return (
    <div role="alert" className="rounded-xl border-2 border-danger/40 bg-white p-4 text-sm leading-relaxed">
      <p className="font-bold text-danger">Supabase belum disambungkan.</p>
      <p className="mt-1">
        Isi <code>NEXT_PUBLIC_SUPABASE_URL</code> dan <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> di
        file <code>.env.local</code> (atau di Environment Variables Vercel), lalu jalankan ulang
        aplikasinya.
      </p>
    </div>
  );
}
