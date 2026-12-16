/**
 * Isi data contoh (galeri dari desain Figma + akun demo).
 * Jalankan SEKALI setelah SQL migrasi:  npm run seed
 *
 * Akun demo (hanya untuk uji coba — ganti/hapus sebelum dipakai publik):
 *   Pengelola : 085123456789 / demo12345
 *   Penyewa   : 0899112233   / demo12345
 */
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Isi NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.local dulu.");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });
const PASSWORD = process.env.SEED_PASSWORD || "demo12345";

async function akun(phone, full_name, role, contact_email) {
  const email = `${phone}@phone.egaleri.local`;
  const { data: list } = await db.auth.admin.listUsers({ perPage: 1000 });
  const ada = list?.users.find((u) => u.email === email);
  if (ada) return ada.id;
  const { data, error } = await db.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { role, full_name, phone, contact_email },
  });
  if (error) throw error;
  return data.user.id;
}

const pengelolaId = await akun("6285123456789", "Budi Subianto", "pengelola", "budisubianto01@example.com");
await akun("62899112233", "Cahyo", "penyewa", "cahyo@example.com");

const GALERI = [
  {
    slug: "galeri-raos",
    name: "Galeri Raos",
    category: "Galeri Seni",
    rating: 4.8,
    review_count: 24,
    district: "Batu",
    address: "Jl. Panglima Sudirman No. 47, Ngaglik, Kecamatan Batu, Kota Batu",
    capacity: 100,
    price_per_day: 1500000,
    open_hours: "Senin–Minggu · 08.00–21.00 WIB",
    facilities: ["Ruang Galeri", "Publikasi di Sosial Media Galeri Raos", "Listrik dan Air", "Free Minuman Kopi dan Teh Waktu Pembukaan / Ceremonial"],
    description:
      "Galeri Raos merupakan ruang pamer seni yang berlokasi di pusat Kota Batu. Cocok untuk pameran seni, workshop, maupun kegiatan komunitas dengan suasana nyaman dan fasilitas lengkap.",
    rules: "Loading in dan Loading out bebas biaya.\nMinimal sewa 7 hari.\nPelunasan dilakukan sebelum kegiatan dimulai.",
    foto: ["galeri-raos-cover.webp", "galeri-raos.webp"],
  },
  {
    slug: "ruang-seni-tiga-warna",
    name: "Ruang Seni Tiga Warna",
    category: "Event Space",
    rating: 4.8,
    review_count: 18,
    district: "Bumiaji",
    address: "Jl. Raya Bumiaji No. 12, Bumiaji, Kota Batu",
    capacity: 80,
    price_per_day: 1000000,
    open_hours: "Selasa–Minggu · 09.00–20.00 WIB",
    facilities: ["Ruang Galeri", "Sound System", "Listrik dan Air", "Area Parkir"],
    description: "Ruang seni serbaguna dengan pencahayaan galeri, cocok untuk pameran karya, peluncuran produk kreatif, dan pertemuan komunitas.",
    rules: "Minimal sewa 7 hari.\nDilarang memaku dinding tanpa izin pengelola.",
    foto: ["galeri-tiga-warna.webp"],
  },
  {
    slug: "galeri-lukis-pelangi",
    name: "Galeri Lukis Pelangi",
    category: "Workshop & Komunitas",
    rating: 4.8,
    review_count: 12,
    district: "Junrejo",
    address: "Jl. Raya Junrejo No. 8, Junrejo, Kota Batu",
    capacity: 60,
    price_per_day: 600000,
    open_hours: "Senin–Sabtu · 08.00–17.00 WIB",
    facilities: ["Ruang Galeri", "Meja Workshop", "Listrik dan Air", "Wi-Fi"],
    description: "Galeri lukis yang hangat untuk workshop melukis, kelas seni anak, dan kegiatan komunitas kreatif.",
    rules: "Minimal sewa 7 hari.\nPeserta wajib menjaga kebersihan ruangan.",
    foto: ["galeri-pelangi.webp"],
  },
];

for (const g of GALERI) {
  const { foto, ...data } = g;
  const { data: row, error } = await db
    .from("galleries")
    .upsert({ ...data, owner_id: pengelolaId, whatsapp: "6285123456789" }, { onConflict: "slug" })
    .select("id")
    .single();
  if (error) throw error;

  const { count } = await db.from("gallery_photos").select("id", { count: "exact", head: true }).eq("gallery_id", row.id);
  if (!count) {
    for (const [i, f] of foto.entries()) {
      const path = `${pengelolaId}/seed-${g.slug}-${i}.webp`;
      const { error: upErr } = await db.storage
        .from("gallery-photos")
        .upload(path, readFileSync(`public/images/${f}`), { contentType: "image/webp", upsert: true });
      if (upErr) throw upErr;
      await db.from("gallery_photos").insert({ gallery_id: row.id, url: path, position: i });
    }
  }
  console.log("✓", g.name);
}
console.log("\nSelesai. Akun demo memakai password:", PASSWORD === "demo12345" ? "demo12345 (default)" : "(dari SEED_PASSWORD)");
