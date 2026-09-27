# 🛒 Appkumarket — Frontend

Ini adalah bagian antarmuka (frontend) dari platform **Appkumarket**, yang dibangun menggunakan **React** dan **Vite**, serta diintegrasikan dengan blockchain Ethereum melalui **ethers.js**.

## 🏗️ Arsitektur Frontend

Frontend bertugas sebagai penghubung antara pengguna dan Smart Contract (Backend).

1. **State Management & Web3**: Diatur terpusat di `MarketplaceContext.jsx`. File ini menangani koneksi wallet (MetaMask), instansiasi Smart Contract, dan event listeners blockchain.
2. **Routing**: Menggunakan `React Router DOM` untuk navigasi halaman (Home, Profile, Product Detail, dsb).
3. **Decentralized Storage**: Integrasi dengan Pinata API (IPFS) untuk mengunggah gambar produk secara terdesentralisasi sebelum di-minting ke blockchain (lihat `Profile.jsx`).
4. **Styling**: Menggunakan **TailwindCSS** untuk desain yang responsif dan modern, dikombinasikan dengan animasi SweetAlert2.

## 📂 Struktur Direktori

```text
frontend/
├── public/                # Aset publik statis
├── src/
│   ├── assets/            # Aset gambar, font, dll
│   ├── components/        # Komponen React yang dapat digunakan ulang (Navbar, ProductCard, dll)
│   ├── context/           # State global dan logika Web3 (MarketplaceContext.jsx)
│   ├── pages/             # Halaman-halaman utama aplikasi
│   ├── App.css            # Styling khusus aplikasi
│   ├── App.jsx            # Komponen root dan konfigurasi routing
│   ├── index.css          # Styling global Tailwind
│   ├── main.jsx           # Entry point React
│   └── Marketplace.json   # ABI (Application Binary Interface) dari Smart Contract
├── eslint.config.js       # Konfigurasi linter
├── tailwind.config.js     # Konfigurasi TailwindCSS
├── vite.config.js         # Konfigurasi bundler Vite
└── package.json           # Daftar dependencies dan script npm
```

## ⚙️ Cara Menjalankan

1. Pastikan Anda sudah menginstal dependencies:
   ```bash
   npm install
   ```
2. Pastikan file ABI `Marketplace.json` terbaru sudah ada di dalam folder `src/`.
3. Jalankan server development:
   ```bash
   npm run dev
   ```
4. Akses aplikasi melalui browser di `http://localhost:5173`.

> **Catatan**: Pastikan Hardhat node dan Smart Contract sudah di-deploy sebelum mencoba berinteraksi dengan aplikasi. Jika Anda mendeploy ulang Smart Contract, Anda perlu memperbarui `contractAddress` di `src/context/MarketplaceContext.jsx`.
