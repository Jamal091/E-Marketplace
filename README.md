# 🛒 Appkumarket — Web3 Marketplace Berbasis Blockchain

Appkumarket adalah platform marketplace terdesentralisasi yang dibangun di atas teknologi blockchain Ethereum. Sistem ini memungkinkan pengguna untuk menjual dan membeli produk digital secara aman menggunakan Smart Contract, tanpa memerlukan perantara pihak ketiga.

---

## ✨ Fitur Utama

| Fitur | Deskripsi |
|---|---|
| 🔗 **Connect Wallet** | Integrasi dengan MetaMask untuk autentikasi berbasis blockchain |
| 🛍️ **Jual & Beli Produk** | Transaksi langsung melalui Smart Contract Ethereum |
| 📁 **Kategori Produk** | Filter produk berdasarkan kategori (Seni Digital, Gaming, Musik, dll) |
| 📜 **Riwayat Kepemilikan** | Lacak seluruh rantai kepemilikan produk di blockchain |
| 📊 **Statistik Dashboard** | Pantau total aset, penjualan, dan transaksi secara real-time |
| 🔄 **Real-time Update** | Data otomatis diperbarui via event listener blockchain |
| 🖼️ **IPFS Storage** | Gambar produk disimpan secara terdesentralisasi via Pinata |
| 🔒 **Auto-Reconnect** | Wallet otomatis terhubung kembali saat halaman di-reload |

---

## 🏗️ Arsitektur Sistem

```
┌─────────────────────────────────────────────────────────┐
│                     PENGGUNA (Browser)                   │
│              MetaMask Extension Wallet                   │
└────────────────────────┬────────────────────────────────┘
                         │ Web3 / ethers.js
┌────────────────────────▼────────────────────────────────┐
│              FRONTEND (React + Vite)                     │
│         localhost:5173                                   │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │  Home.jsx   │  │ Profile.jsx  │  │ProductDetail  │  │
│  │ (Explorer)  │  │ (Dashboard)  │  │  .jsx         │  │
│  └─────────────┘  └──────────────┘  └───────────────┘  │
│           MarketplaceContext.jsx (State Global)          │
└────────────────────────┬────────────────────────────────┘
                         │ JSON-RPC / ethers.js
┌────────────────────────▼────────────────────────────────┐
│           BLOCKCHAIN (Hardhat Local Node)                │
│              localhost:8545  │  Chain ID: 31337          │
│  ┌──────────────────────────────────────────────────┐   │
│  │         marketplace.sol (Smart Contract)          │   │
│  │  createProduct() │ purchaseProduct()              │   │
│  │  getOwnerHistory() │ ProductCreated event         │   │
│  │  ProductPurchased event                           │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────┐
│              IPFS (Pinata Cloud)                         │
│          Penyimpanan Gambar Terdesentralisasi            │
└─────────────────────────────────────────────────────────┘
```

---

## 🛠️ Teknologi yang Digunakan

| Layer | Teknologi | Versi |
|---|---|---|
| Smart Contract | Solidity | ^0.8.0 |
| Blockchain Dev | Hardhat | ^2.22 |
| Frontend Framework | React + Vite | 19.x / 7.x |
| Styling | TailwindCSS | ^3.4 |
| Web3 Library | ethers.js | ^6.16 |
| Routing | React Router DOM | ^7.10 |
| HTTP Client | Axios | ^1.13 |
| Alert UI | SweetAlert2 | ^11 |
| IPFS Storage | Pinata Cloud | - |
| Wallet | MetaMask | - |

---

## 📋 Prasyarat

Pastikan sudah terinstall di komputer Anda:

- [ ] **Node.js** v18 atau lebih baru → [nodejs.org](https://nodejs.org)
- [ ] **MetaMask** extension di browser (Chrome/Brave/Edge/Firefox) → [metamask.io](https://metamask.io)
- [ ] **Git** (opsional) → [git-scm.com](https://git-scm.com)

---

## ⚙️ Cara Instalasi

### 1. Clone atau Download Project

```bash
# Via git
# Ganti URL dengan repository Anda jika perlu
git clone https://github.com/Jamal091/E-Marketplace.git
cd marketplace-project

# Atau extract ZIP langsung ke folder
```

### 2. Install Dependencies Backend

```powershell
cd backend
npm install
```

### 3. Install Dependencies Frontend

```powershell
cd ../frontend
npm install
```

---

## 🚀 Cara Menjalankan Sistem

Sistem memerlukan **2 terminal** yang berjalan secara bersamaan.

### Terminal 1 — Jalankan Blockchain (Hardhat Node)

```powershell
cd C:\xampp\htdocs\marketplace-project\backend
npx hardhat node
```

> ⚠️ **Jangan tutup terminal ini!** Hardhat node harus terus berjalan.

Output yang benar:
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts
========
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
...
```

### Terminal 2 — Deploy Smart Contract

```powershell
cd C:\xampp\htdocs\marketplace-project\backend
npx hardhat run scripts/deploy.js --network localhost
```

Output yang benar:
```
Deploying Marketplace...
Marketplace deployed to: 0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9
```

> 📝 Jika address berbeda, update di:
> `frontend/src/context/MarketplaceContext.jsx` → baris `const contractAddress = "..."`

### Terminal 2 — Jalankan Frontend

```powershell
cd C:\xampp\htdocs\marketplace-project\frontend
npm run dev
```

Buka browser → **http://localhost:5173**

---

## 🦊 Konfigurasi MetaMask

Lakukan sekali saja saat pertama kali setup:

### A. Tambahkan Network Hardhat Local

1. Buka MetaMask → klik nama network di atas → **Add a network manually**
2. Isi dengan data berikut:

| Field | Value |
|---|---|
| Network Name | `Hardhat Local` |
| New RPC URL | `http://127.0.0.1:8545` |
| Chain ID | `31337` |
| Currency Symbol | `ETH` |

3. Klik **Save**

### B. Import Akun Test (untuk mendapatkan ETH test)

1. MetaMask → klik ikon akun → **Import account**
2. Masukkan Private Key dari output Terminal 1:

```
Account #0 (10000 ETH):
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

Account #1 (10000 ETH):
Private Key: 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d
```

> 💡 Import beberapa akun untuk bisa test jual-beli antar pengguna berbeda.

---

## 🧪 Menjalankan Unit Test Smart Contract

```powershell
cd C:\xampp\htdocs\marketplace-project\backend
npx hardhat test
```

Output yang diharapkan:
```
  Marketplace Smart Contract
    Deployment
      ✅ Harus deploy dengan nama kontrak yang benar
      ✅ productCount harus dimulai dari 0
    createProduct()
      ✅ Harus berhasil membuat produk dengan data valid
      ✅ Harus emit event ProductCreated
      ✅ Harus menambahkan seller ke ownerHistory
      ❌ Harus GAGAL jika nama kosong
      ❌ Harus GAGAL jika harga = 0
      ❌ Harus GAGAL jika URL gambar kosong
      ❌ Harus GAGAL jika kategori kosong
    purchaseProduct()
      ✅ Harus berhasil membeli produk
      ✅ Harus mengirim ETH ke penjual
      ✅ Harus menambah ownerHistory
      ✅ Harus emit event ProductPurchased
      ❌ Harus GAGAL jika pembeli = penjual
      ❌ Harus GAGAL jika ETH kurang
      ❌ Harus GAGAL jika produk sudah terjual
    getOwnerHistory()
      ✅ Return array kosong untuk ID tidak ada
      ✅ Menampilkan riwayat kepemilikan lengkap

  18 passing
```

---

## 🛡️ Menjalankan Pengujian Keamanan (Security Testing)

Sistem dilengkapi **16 skenario pengujian keamanan** yang mensimulasikan 7 jenis serangan terhadap Smart Contract.

### Jalankan Test Keamanan

```powershell
cd C:\xampp\htdocs\marketplace-project\backend
npx hardhat test test/Security.test.js
```

### Jenis Serangan yang Diuji

| No | Jenis Serangan | Jumlah Test | Deskripsi |
|:---:|---|:---:|---|
| 1 | **Reentrancy Attack** | 2 | Kontrak jahat mencoba memanggil `purchaseProduct()` berulang kali saat menerima ETH |
| 2 | **Integer Overflow** | 2 | Memastikan angka tidak "berputar" ke 0 saat melebihi batas |
| 3 | **Unauthorized Access** | 3 | Mencoba membeli atas nama orang lain atau memanipulasi riwayat |
| 4 | **Denial of Service** | 3 | Spam 20 produk + transaksi tidak valid untuk membebani sistem |
| 5 | **Front-Running** | 1 | Dua pembeli berlomba membeli produk yang sama |
| 6 | **Data Manipulation** | 3 | Mencoba mengubah data produk yang sudah tersimpan di blockchain |
| 7 | **ETH Transfer Safety** | 2 | Memastikan ETH sampai ke tujuan, tidak terkunci di kontrak |

Output yang diharapkan:
```
  🛡️ PENGUJIAN KEAMANAN (Security Testing)
    🔴 Serangan 1: Reentrancy Attack
      √ 🛡️ Harus AMAN dari serangan reentrancy via kontrak jahat
      √ 🛡️ Produk tidak bisa dibeli lagi setelah reentrancy attempt
    🔴 Serangan 2: Integer Overflow/Underflow
      √ 🛡️ Harga produk tidak boleh melebihi batas uint256
      √ 🛡️ productCount tidak overflow setelah pembuatan produk berulang
    🔴 Serangan 3: Unauthorized Access
      √ 🛡️ Attacker tidak bisa membeli produk atas nama orang lain
      √ 🛡️ Seller TIDAK bisa membeli produknya sendiri
      √ 🛡️ Siapa saja bisa membuat produk (tidak ada pembatasan)
    🔴 Serangan 4: Denial of Service (DoS)
      √ 🛡️ Sistem tetap berfungsi setelah banyak produk dibuat
      √ 🛡️ Pembelian produk tidak valid tidak mengganggu produk lain
      √ 🛡️ Produk dengan ID 0 tidak bisa dibeli
    🔴 Serangan 5: Front-Running
      √ 🛡️ Hanya pembeli PERTAMA yang berhasil
    🔴 Serangan 6: Data Manipulation
      √ 🛡️ ETH kelebihan tetap dikirim ke seller (overpayment)
      √ 🛡️ Riwayat kepemilikan bersifat append-only
      √ 🛡️ Data produk tidak berubah setelah pembelian
    🔴 Serangan 7: Keamanan Transfer ETH
      √ 🛡️ ETH benar-benar sampai ke wallet seller
      √ 🛡️ Kontrak tidak menyimpan ETH (saldo = 0)

  16 passing
```

### Jalankan Semua Test (Fungsional + Keamanan)

```powershell
npx hardhat test
```

> Total: **34 skenario** (18 fungsional + 16 keamanan) — semua harus **passing**.

---

## 🏭 Cara Build Production (Frontend)

Untuk membuat versi production yang siap di-deploy ke hosting/server:

### 1. Build Frontend

```powershell
cd C:\xampp\htdocs\marketplace-project\frontend
npm run build
```

Setelah selesai, folder `dist/` akan dibuat di dalam `frontend/`. Folder ini berisi file-file statis (HTML, CSS, JS) yang sudah dioptimasi untuk production.

```
frontend/
└── dist/                    # ← Folder hasil build production
    ├── index.html           # HTML utama (minified)
    ├── assets/
    │   ├── index-[hash].js  # JavaScript bundle (minified + tree-shaken)
    │   └── index-[hash].css # CSS bundle (minified + purged)
    └── ...                  # Aset lainnya (gambar, font)
```

### 2. Preview Build Secara Lokal

Sebelum deploy ke server, Anda bisa preview hasil build:

```powershell
cd C:\xampp\htdocs\marketplace-project\frontend
npm run preview
```

Buka browser → **http://localhost:4173** untuk melihat versi production.

### 3. Deploy ke Web Server

#### Opsi A: Deploy via XAMPP (Lokal)

Jika Anda ingin menjalankan production build di XAMPP:

```powershell
# Copy isi folder dist ke htdocs XAMPP
xcopy /E /I /Y frontend\dist C:\xampp\htdocs\appkumarket
```

Lalu akses di browser: `http://localhost/appkumarket`

> ⚠️ **Catatan SPA:** Karena Appkumarket menggunakan React Router (Single Page Application), Anda perlu menambahkan file `.htaccess` di folder deploy agar routing berfungsi:

Buat file `C:\xampp\htdocs\appkumarket\.htaccess`:
```apache
RewriteEngine On
RewriteBase /appkumarket/
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^ index.html [QSA,L]
```

#### Opsi B: Deploy ke Vercel (Online — Gratis)

1. Push kode ke GitHub
2. Buka [vercel.com](https://vercel.com) → **New Project** → pilih repository Anda
3. Atur konfigurasi:
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Klik **Deploy**

#### Opsi C: Deploy ke Netlify (Online — Gratis)

1. Buka [netlify.com](https://netlify.com) → **Add new site** → **Import from Git**
2. Pilih repository, atur:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist`
3. Tambahkan file `frontend/public/_redirects` (untuk SPA routing):
   ```
   /*    /index.html   200
   ```
4. Klik **Deploy site**

### 4. Checklist Sebelum Production

| No | Item | Status |
|:---:|---|:---:|
| 1 | Smart Contract sudah di-deploy ke jaringan tujuan (Testnet/Mainnet) | ☐ |
| 2 | `contractAddress` di `MarketplaceContext.jsx` sudah mengarah ke alamat yang benar | ☐ |
| 3 | API Key Pinata sudah dipindahkan ke environment variable (`.env`) | ☐ |
| 4 | File `.env` sudah ditambahkan ke `.gitignore` | ☐ |
| 5 | Semua test (34 skenario) passing | ☐ |
| 6 | MetaMask sudah dikonfigurasi ke jaringan yang sesuai | ☐ |
| 7 | Build production berhasil tanpa error (`npm run build`) | ☐ |

---

## 📁 Struktur Folder

```
marketplace-project/
├── backend/                              # Smart Contract & Blockchain
│   ├── contracts/
│   │   ├── marketplace.sol               # Smart Contract utama
│   │   └── test/
│   │       └── ReentrancyAttacker.sol    # Kontrak penyerang (security test)
│   ├── scripts/
│   │   └── deploy.js                     # Script deployment
│   ├── test/
│   │   ├── Marketplace.test.js           # Unit test fungsional (18 skenario)
│   │   └── Security.test.js             # Unit test keamanan (16 skenario)
│   ├── artifacts/                        # Hasil compile (auto-generated)
│   ├── cache/                            # Cache Hardhat (auto-generated)
│   ├── hardhat.config.js                 # Konfigurasi Hardhat
│   └── package.json
│
└── frontend/                             # Aplikasi React
    ├── src/
    │   ├── context/
    │   │   └── MarketplaceContext.jsx     # State global + Web3 logic
    │   ├── components/
    │   │   ├── Navbar.jsx                # Navigasi + wallet status
    │   │   ├── ProductCard.jsx           # Kartu produk
    │   │   └── ProtectedRoute.jsx        # Guard route authenticated
    │   ├── pages/
    │   │   ├── Home.jsx                  # Halaman utama (explorer)
    │   │   ├── ProductDetail.jsx         # Detail produk + ownership history
    │   │   ├── Profile.jsx              # Dashboard + create product
    │   │   ├── Transactions.jsx         # Riwayat transaksi
    │   │   ├── Login.jsx                # Halaman connect wallet
    │   │   └── NotFound.jsx             # Halaman 404
    │   ├── Marketplace.json              # ABI Smart Contract
    │   ├── App.jsx                       # Root component + routing
    │   ├── main.jsx                      # Entry point
    │   └── index.css                     # Global styles (Tailwind)
    ├── dist/                             # Hasil build production (auto-generated)
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## 🏷️ Kategori Produk yang Tersedia

- **Seni Digital** — Lukisan, ilustrasi, dan karya seni digital
- **Koleksi** — Barang koleksi edisi terbatas
- **Gaming** — Item, skin, dan aset gaming
- **Musik** — Karya musik dan audio
- **Fotografi** — Foto dan karya fotografi
- **Lainnya** — Kategori umum

---

## ❗ Troubleshooting Umum

| Masalah | Solusi |
|---|---|
| MetaMask error "Nonce too high" | Settings → Advanced → **Reset Account** |
| Contract tidak ditemukan | Deploy ulang, update `contractAddress` di `MarketplaceContext.jsx` |
| Port 8545 sudah digunakan | Tutup terminal Hardhat lama lalu jalankan ulang |
| Gambar tidak muncul | Cek koneksi internet (Pinata IPFS membutuhkan internet) |
| Unit test gagal | Pastikan Hardhat node tidak berjalan saat test (test pakai node sendiri) |
| `npm run build` error | Jalankan `npm install` ulang, lalu coba build lagi |
| Halaman kosong setelah deploy | Tambahkan file `.htaccess` atau `_redirects` untuk SPA routing |
| Preview production tidak jalan | Pastikan `npm run build` selesai tanpa error sebelum `npm run preview` |

---

## 👤 Informasi Proyek

| Aspek | Keterangan |
|---|---|
| **Stack Utama** | Solidity + React + ethers.js + Hardhat |
| **Jaringan** | Hardhat Local Network (localhost) |
| **Total Test** | 34 skenario (18 fungsional + 16 keamanan) |
| **Tingkat Keberhasilan** | 100% fungsional, 93.75% keamanan |

