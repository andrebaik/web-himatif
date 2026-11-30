# Panduan Deployment — HIMATIF ITG

Panduan ini untuk deploy website HIMATIF ITG di server kampus. Branch yang dipakai: **`production`**.

## Arsitektur

```
Browser ──> Nginx ──> Frontend (React SPA, file statis dari dist/)
                  └──> Backend API (Node.js/Express, port 4000)
                              ├──> MariaDB/MySQL
                              ├──> public/image/   (foto berita & pengurus)
                              └──> public/dokumen/ (PDF produk hukum)
```

## Prasyarat

- Node.js 20+ dan npm
- MariaDB 10.4+ atau MySQL 8+
- Nginx (atau web server lain)
- Git

## 1. Ambil kode

```bash
git clone -b production https://github.com/andrebaik/web-himatif.git
cd web-himatif
```

## 2. Setup Database

```bash
mysql -u root -p -e "CREATE DATABASE db_himatif_web CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;"
mysql -u root -p db_himatif_web < himatif-be-new/database/db_himatif_web.sql
```

Dump hanya berisi struktur tabel, **belum ada akun admin**. Buat akun `super_admin` pertama dengan skrip bawaan:

```bash
cd himatif-be-new
npm run create-superadmin -- \
  --email admin@himatif.itg.ac.id \
  --name "Super Admin" \
  --password "GANTI_PASSWORD_INI"
```

Skrip akan menolak email duplikat; tambahkan `--force` bila ingin mengganti password akun yang sudah ada. Setelah login, akun lain (admin/teknologi/informasi) dibuat dari menu **Users** di panel admin.

<details>
<summary>Alternatif manual tanpa skrip</summary>

```bash
cd himatif-be-new
node -e "require('bcrypt').hash('GANTI_PASSWORD_INI', 10).then(h => console.log(h))"
```

```sql
INSERT INTO users (email, password, full_name, role, is_active)
VALUES ('admin@himatif.itg.ac.id', '<hash-dari-perintah-di-atas>', 'Super Admin', 'super_admin', 1);
```

</details>

## 2b. Migrasi Data dari Database Lokal (opsional)

Dump SQL di repo **hanya berisi struktur tabel, tanpa data**. Jika ingin membawa data yang sudah ada (berita, pengurus, pendaftar, users), export dari database lokal lalu import di server.

### Export dari lokal

```bash
mysqldump -u root -p --single-transaction --routines --triggers db_himatif_web > himatif_data.sql
```

### Import di server

```bash
mysql -u root -p db_himatif_web < himatif_data.sql
```

### File gambar upload

Folder `himatif-be-new/public/image/` **tidak ikut git** (di-ignore). Salin manual:

```bash
# dari komputer lokal, setelah folder tujuan ada di server
rsync -avz himatif-be-new/public/image/ user@server:/var/www/web-himatif/himatif-be-new/public/image/
```

### File dokumen produk hukum

Folder `himatif-be-new/public/dokumen/` juga **tidak ikut git**. Salin manual:

```bash
rsync -avz himatif-be-new/public/dokumen/ user@server:/var/www/web-himatif/himatif-be-new/public/dokumen/
```

Atau zip folder tersebut lalu `scp` ke server.

> **Keamanan:** dump `users` berisi hash password admin. Setelah import:
> - ganti password akun admin lewat panel, atau buat ulang super_admin seperti di bagian 2, dan
> - pastikan `JWT_SECRET` di server baru berbeda dari server lama.

## 3. Setup Backend

```bash
cd himatif-be-new
npm ci --omit=dev
cp .env.example .env
nano .env
```

Isi `.env`:

| Variabel | Keterangan |
|---|---|
| `PORT` | Port backend, default `4000` |
| `DB_HOST` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` | Kredensial database |
| `JWT_SECRET` | **Wajib diganti** dengan string acak panjang (mis. `openssl rand -hex 32`) |
| `NODE_ENV` | `production` |
| `CORS_ORIGIN` | Domain frontend, mis. `https://himatif.itg.ac.id` (pisahkan koma bila lebih dari satu) |

Jalankan dengan PM2 agar otomatis restart:

```bash
npm install -g pm2
pm2 start src/server.js --name himatif-api
pm2 save
pm2 startup
```

Pastikan folder upload bisa ditulis:

```bash
mkdir -p public/image public/dokumen
chmod -R 775 public/image public/dokumen
```

## 4. Build Frontend

```bash
cd ../himatif-fe-new
npm ci
cp .env.example .env
nano .env   # isi VITE_API_URL sesuai domain API, mis. https://api.himatif.itg.ac.id
npm run build
```

Hasil build ada di `himatif-fe-new/dist/`.

> `VITE_API_URL` ditanam **saat build**. Kalau domain API berubah, build ulang.

## 5. Konfigurasi Nginx

Contoh: frontend di `himatif.itg.ac.id`, API di `api.himatif.itg.ac.id`.

```nginx
# Frontend (SPA)
server {
    listen 80;
    server_name himatif.itg.ac.id;

    root /var/www/web-himatif/himatif-fe-new/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}

# Backend API
server {
    listen 80;
    server_name api.himatif.itg.ac.id;

    client_max_body_size 30M;   # PDF produk hukum maksimal 25 MB

    location / {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Tambahkan HTTPS (Certbot):

```bash
certbot --nginx -d himatif.itg.ac.id -d api.himatif.itg.ac.id
```

## 6. Checklist Produksi

- [ ] `NODE_ENV=production` di `.env` backend
- [ ] `JWT_SECRET` diganti (bukan default)
- [ ] `CORS_ORIGIN` berisi domain frontend yang benar
- [ ] `VITE_API_URL` mengarah ke domain API dan frontend sudah di-build ulang
- [ ] Akun `super_admin` pertama sudah dibuat
- [ ] Data lama dimigrasi bila diperlukan (lihat bagian 2b)
- [ ] Folder `himatif-be-new/public/image/` writable dan rutin di-backup
- [ ] Folder `himatif-be-new/public/dokumen/` writable dan rutin di-backup
- [ ] Database rutin di-backup (`mysqldump`)
- [ ] HTTPS aktif
- [ ] `PUT /registration-settings` hanya bisa diakses `super_admin`/`admin`

## Catatan

- Gambar upload (berita & pengurus) tersimpan sebagai file di `himatif-be-new/public/image/` dan disajikan lewat `/image/...` di backend.
- Dokumen produk hukum (PDF) tersimpan di `himatif-be-new/public/dokumen/produk-hukum/` dan disajikan lewat `/dokumen/...` di backend.
- Rate limit aspirasi disimpan di memori proses; batas 5 kiriman / 10 menit per IP akan reset saat backend di-restart.
- Token JWT berlaku 6 jam; user harus login ulang setelahnya.
- Backend memakai zona waktu `+07:00` (WIB) untuk koneksi database.

## Menjalankan di Laptop (demo lokal)

Dipakai saat memperlihatkan aplikasi dari laptop tanpa server kampus. Semua berjalan di satu mesin.

```bash
# 1. Database kosong + akun admin
mysql -u root -p -e "CREATE DATABASE db_himatif_web CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;"
mysql -u root -p db_himatif_web < himatif-be-new/database/db_himatif_web.sql

cd himatif-be-new
cp .env.example .env          # isi DB_PASSWORD, JWT_SECRET; NODE_ENV=development
npm ci
npm run create-superadmin -- --email admin@himatif.local --name "Super Admin" --password "Rahasia123"
npm start                     # backend di http://localhost:4000

# 2. Frontend (terminal lain)
cd himatif-fe-new
cp .env.example .env          # VITE_API_URL=http://localhost:4000
npm ci
npm run dev                   # buka http://localhost:5173
```

Login di `/login` memakai akun yang baru dibuat, lalu tambah akun lain lewat menu **Users**.

### Diakses dari perangkat lain (proyektor / HP / laptop lain)

Supaya perangkat lain bisa membuka aplikasi, frontend dan backend harus mendengarkan alamat jaringan, bukan `localhost` saja:

```bash
# backend: PORT=4000 dan host 0.0.0.0 (default Express sudah 0.0.0.0)
# frontend
npm run dev -- --host 0.0.0.0
```

Lalu di `.env` backend isi `CORS_ORIGIN` dengan alamat laptop di jaringan lokal, misal:

```
CORS_ORIGIN=http://192.168.1.10:5173
VITE_API_URL=http://192.168.1.10:4000
```

`VITE_API_URL` ditanam saat dev server dijalankan, jadi jalankan ulang `npm run dev` setelah mengubahnya. Buka `http://192.168.1.10:5173` dari perangkat lain.

> Untuk demo tanpa jaringan sama sekali, cukup laptop yang sama: `http://localhost:5173`.
