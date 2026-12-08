# Dexa Ledger — Frontend (Portal Absensi WFH & Monitoring HRD)

Aplikasi web frontend untuk pencatatan absensi Work From Home (WFH) karyawan dengan bukti foto serta dashboard monitoring dan pengelolaan data karyawan oleh Admin HRD.

## Tech Stack

- **Framework & Language:** React 18, TypeScript, Vite 6
- **Routing:** React Router DOM v6
- **Styling & Icons:** Tailwind CSS, Lucide React
- **Validation:** Zod v4

## Fitur Utama

### Autentikasi & Keamanan Akun
- **Login Karyawan & Admin HRD** (`/login`) dengan validasi email dan toggle tampilkan/sembunyikan kata sandi (eye icon) pada seluruh field password.
- **Wajib Ganti Kata Sandi Sementara** (`/change-password`):
  - Pengguna dengan flag `mustChangePassword` diarahkan untuk mengganti kata sandi sementara sebelum mengakses portal.
  - Kata sandi baru harus berbeda dari kata sandi sementara, minimal 8 karakter (maksimal 72), serta mengandung minimal **1 huruf kapital**, **1 angka**, dan **1 tanda baca/simbol**.

### Karyawan (`EMPLOYEE`)
- **Absensi Harian WFH** (`/attendance`):
  - Jam WIB live dan status absensi hari ini (`Belum Absen Masuk`, `Sedang WFH`, `Selesai Hari Ini`).
  - **Clock-In & Clock-Out** dengan unggah/ambil bukti foto dan catatan aktivitas opsional.
  - **Aturan Rentang Clock-Out Minimal 4 Jam:** Tombol absen pulang dikunci sementara dengan hitung mundur waktu tersisa hingga genap 4 jam sejak waktu absen masuk.
  - **Riwayat Absensi WFH** dengan paginasi dan pratinjau bukti foto.

### Admin HRD (`HRD_ADMIN`)
- Navigasi terpisah di bawah header untuk berpindah antara **Monitoring Absensi** dan **Data Karyawan**.
- **Monitoring Absensi WFH** (`/hrd/monitoring`):
  - Ringkasan metrik harian, filter pencarian karyawan, status, rentang tanggal, dan pratinjau bukti foto masuk/pulang.
- **Data Induk Karyawan** (`/hrd/employees`):
  - Pencarian karyawan, tambah karyawan baru (dengan pembuatan kata sandi sementara otomatis jika dikosongkan), dan ubah data/peran/status aktif karyawan.

## Rute Aplikasi

| Path | Akses | Keterangan |
| --- | --- | --- |
| `/login` | Publik | Halaman masuk portal |
| `/change-password` | Terautentikasi (`mustChangePassword`) | Halaman ganti kata sandi sementara |
| `/attendance` | `EMPLOYEE`, `HRD_ADMIN` | Pencatatan & riwayat absensi WFH |
| `/hrd/monitoring` | `HRD_ADMIN` | Monitoring absensi seluruh karyawan |
| `/hrd/employees` | `HRD_ADMIN` | Pengelolaan data induk karyawan |

## Konfigurasi Environment

Salin `.env.example` menjadi `.env` sesuai kebutuhan:

```env
VITE_API_BASE_URL=http://localhost:3000
VITE_API_PREFIX=/api
```

Pada mode development (`vite.config.ts`), dev server berjalan di port `5173` dan meneruskan request `/api` serta `/uploads` ke `http://localhost:3000` (NestJS API Gateway).

## Cara Menjalankan

```bash
# Install dependencies
pnpm install

# Jalankan mode development (http://localhost:5173)
pnpm dev

# Type-check dan build production
pnpm build

# Pratinjau hasil build production
pnpm preview
```

## Struktur Direktori (`src/`)

```text
src/
├── api/          # HTTP client, endpoints, dan service API (auth, attendance, employees)
├── components/   # Layout utama dan komponen UI reusable (Button, Input, Table, Modal, dll.)
├── config/       # Konfigurasi environment
├── context/      # AuthContext untuk state sesi dan role pengguna
├── hooks/        # Custom React hooks (useDebounce)
├── pages/        # Halaman aplikasi (Login, ForceChangePassword, WfhAttendance, Monitoring, EmployeeMaster)
├── schemas/      # Skema validasi Zod
├── types/        # Definisi tipe TypeScript
└── utils/        # Helper format tanggal/waktu WIB dan kompresi/validasi gambar
```
