# 🐤 Flappy XMAX — Game Lompat Rintangan Sederhana

Game berbasis **HTML5 Canvas** tanpa backend, menggunakan hanya HTML, CSS, dan JavaScript murni. Cocok untuk dideploy sebagai static site di GitHub Pages dan Render.com.

Inspirasi: Flappy Bird — lompati burung melalui rintangan pipa tanpa tabrakan, kumpulkan skor setinggi mungkin.

---

## 🎮 Cara Main

- **Mulai**: Tekan tombol **MULAI** atau pencet `SPACE` / `↑`
- **Terbang**: Tekan `SPACE`, `↑`, atau tap/klik di mana saja saat bermain
- **Skor**: Bertambah setiap kali berhasil melewati satu set pipa
- **Game Over**: Jika burung menabrak pipa, lantai, atau langit
- **Main Lagi**: Tekan tombol **MAIN LAGI** setelah game over
- **Suara**: Tekan tombol speaker di kanan atas untuk mute/unmute efek suara

Kontrol mobile: cukup tap layar untuk membuat burung terbang.

---

## 📂 Struktur File

```
game-sederhana/
├── index.html      → Halaman utama (markup + tempat untuk script/style)
├── style.css       → Styling visual, layout, dan animasi ringan
├── script.js       → Logika game: fisika burung, pipa, tabrakan, skor, UI
└── README.md       → Panduan ini
```

Semua state (score, posisi burung, pipa, dst.) disimpan di memori JavaScript — **tanpa** `localStorage`, `sessionStorage`, atauIndexedDB. Hasilnya: game bersih, tanpa persisten data antar-sesi.

---

## ▶️ Cara Jalankan Lokal

Cukup buka `index.html` di browser favorit Anda.

Contoh:
```bash
# Jika pakai Python (optional)
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

Tanpa server juga bisa: double-click `index.html`.

---

## 🚀 Deploy ke GitHub Pages

1. Buat repositori baru di GitHub (misal: `flappy-xmax`)
2. Clone ke lokal:
   ```bash
   git clone https://github.com/<username>/flappy-xmax.git
   cd flappy-xmax
   ```
3. Salin atau pindahkan folder `game-sederhana` ke dalam repo (atau langsung init di sini).
4. Tambahkan, commit, dan push:
   ```bash
   git init
   git add .
   git commit -m "init Flappy XMAX game"
   git branch -M main
   git remote add origin https://github.com/<username>/flappy-xmax.git
   git push -u origin main
   ```
5. Di repo GitHub → **Settings** → **Pages**:
   - Source: `Deploy from a branch`
   - Branch: `main` (atau `master`)
   - Folder: `/ (root)`
6. Klik **Save**. Tunggu 1-2 menit, lalu buka:
   ```
   https://<username>.github.io/flappy-xmax/
   ```

---

## 🚀 Deploy ke Render Static Site

1. Login ke [Render.com](https://render.com)
2. Klik **New +** → **Static Site**
3. Hubungkan akun GitHub Anda, pilih repositori `flappy-xmax`
4. Pada halaman konfigurasi:
   - **Build Command**: *kosongkan* (tidak diperlukan)
   - **Publish Directory**: `.` (titik — artinya root repo)
   - **Root Directory**: *kosongkan*
5. Klik **Create Static Site**
6. Render akan clone repo dan mulai deploy. Proses biasanya selesai dalam 1-3 menit.
7. Setelah selesai, buka URL yang diberikan oleh Render (misal: `https://flappy-xmax.onrender.com`).

> ✅ Catatan: Karena ini adalah static site tanpa build step, **Publish Directory harus `.`** (root). Jika Anda meletakkan file di subfolder (misal: `/game/`), ganti Publish Directory menjadi `/game`.

---

## 💡 Kenapa Arsitektur Ini Cocok untuk GitHub Pages + Render?

- **100% static**: Hanya HTML, CSS, JS — tidak butuh server, database, atau backend apapun.
- **Zero build step**: Tidak ada bundler (Webpack/Vite), transpiler (TS/JSX), atau preprocessing yang kompleks. File siap pakai langsung dari repo.
- **Mobile-first layout**: Menggunakan viewport tag, touch-action, dan ukuran responsif berdasarkan lebar layar.
- **Aksesibel**: Memakai label ARIA, tombol dengan fokus visual, dan navigasi logis.
- **Ringan & cepat**: Ukuran total < 50 KB (HTML+CSS+JS), beban loading rendah, cocok untuk jaringan lambat.
- **Portable**: Bisa jalan di mana saja — localhost, GitHub Pages, Netlify, Vercel, Cloudflare Pages, atau bahkan dari USB.

Semua logika game (fisika, tabrakan, skor, UI) dijalankan langsung di browser pengguna — tidak ada permintaan ke server setelah awal load.

---

## 📜 Lisensi

Source code ini disediakan sebagaimana ada tanpa jaminan. Anda bebas menggunakan, memodifikasi, dan mendistribusikannya untuk keperluan pribadi atau komersial.

Selamat bermain! 🎉

<!-- Auto-trigger deploy: 1778710841 -->
