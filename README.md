# Speak Your Mind

Aplikasi internal untuk mengumpulkan ide, kritik dan saran, serta laporan fraud dari staff karyawan.

## Teknologi

- Next.js App Router
- Bun
- Tailwind CSS
- PostgreSQL
- Drizzle ORM
- Session login berbasis database

## Alur Role

- `ADMIN`: bisa melihat semua riwayat pengisian dan memfilter berdasarkan divisi atau user.
- `ADMIN`: bisa mengelola user dan divisi melalui `/admin/users`.
- `USER`: hanya bisa membuat laporan dan melihat riwayat miliknya sendiri.
- User memiliki `division_id`, sehingga data dapat dikelompokkan berdasarkan divisi.
- Laporan `FRAUD` dapat memiliki foto bukti.

Aturan akses dicek di server, bukan hanya disembunyikan dari tampilan. Foto bukti fraud disimpan di folder privat `storage/fraud-evidence` dan hanya dibuka lewat route yang mengecek session.

## Struktur Penting

```txt
src/
  app/                    # Halaman Next.js
  db/                     # Koneksi dan schema Drizzle
  features/
    auth/                 # Login, session, role guard
    submissions/          # Ide, kritik saran, fraud, riwayat
drizzle/                  # File migration database
scripts/seed.ts           # Data awal admin, user, dan divisi
storage/                  # File upload lokal, tidak masuk git
```

## Setup Lokal

Pastikan PostgreSQL sudah berjalan dan `DATABASE_URL` di `.env.local` sudah benar.
Tambahkan juga kode registrasi staff:

```txt
REGISTER_CODE="STAFF-REGISTER-2026"
```

Jalankan migration:

```bash
bun run db:migrate
```

Isi data awal:

```bash
bun run db:seed
```

Akun awal:

```txt
Admin: admin / admin12345
User : staff / user12345
```

Divisi awal:

```txt
HR, Finance, Operations, IT
```

Jalankan aplikasi:

```bash
bun run dev
```

Buka:

```txt
http://localhost:3000
```

## Tahapan Pengembangan Berikutnya

1. Admin update status laporan.
2. Komentar atau tindak lanjut dari admin.
3. Audit log untuk perubahan status.
4. Dashboard ringkas untuk manager.
