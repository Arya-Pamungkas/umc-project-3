# Website Media Pembelajaran Matematika Kelas 4 SD (Terintegrasi Game Super Mario Perkalian 100)

Website edukasi lengkap yang menggabungkan halaman materi pembelajaran **Perkalian Bilangan Cacah Sampai 100**, kalkulator visual penjumlahan berulang, serta game **Super Mario Perkalian 100** dalam satu proyek siap deploy di **Vercel**.

## Struktur Root Proyek
```text
├── index.html                          # Halaman utama website pembelajaran
├── vercel.json                         # Konfigurasi Vercel
├── package.json                        # Metadata proyek
├── css/
│   └── portal.css                      # Styling halaman website utama
├── js/
│   └── portal.js                       # Interaktivitas kalkulator visual & layar penuh
└── games/
    └── mario-perkalian/                # Proyek Game Mario Math lengkap
        ├── index.html
        ├── css/style.css
        └── js/
            ├── audio.js
            ├── math.js
            └── game.js
```

## Cara Publish ke Vercel
1. Ekstrak file ZIP ini ke dalam satu folder baru (pastikan `index.html` dan `vercel.json` berada langsung di dalam folder tersebut).
2. Buka [vercel.com](https://vercel.com) $ightarrow$ **Add New...** $ightarrow$ **Project**.
3. Drag & drop folder hasil ekstrak ke dashboard Vercel (atau upload ke root repository GitHub lalu klik **Import**).
4. Klik **Deploy**.
