# 🛒 Appkumarket — Backend (Smart Contract)

Ini adalah bagian backend (Smart Contract) dari platform **Appkumarket**, menggunakan **Solidity** dan dikembangkan dengan framework **Hardhat**.

## 🏗️ Arsitektur Smart Contract

Sistem backend ini tidak menggunakan database konvensional, melainkan menyimpan data transaksi dan produk langsung di atas **Blockchain**.

1. **Marketplace.sol**: Merupakan inti dari sistem. Smart Contract ini menangani logika penambahan produk (`createProduct`), pembelian (`purchaseProduct`), dan melacak riwayat kepemilikan (`getOwnerHistory`).
2. **Event Emission**: Smart Contract secara aktif memancarkan (emit) events seperti `ProductCreated` dan `ProductPurchased` yang akan ditangkap oleh frontend untuk melakukan update data secara *real-time*.
3. **Penyimpanan State**: `products` (mapping) menyimpan detail setiap produk. `ownerHistories` menyimpan riwayat perpindahan tangan dari pembuat (creator) ke pembeli-pembeli berikutnya.

## 📂 Struktur Direktori

```text
backend/
├── artifacts/             # File hasil kompilasi Smart Contract (ABI, bytecode)
├── cache/                 # File cache Hardhat untuk mempercepat kompilasi
├── contracts/
│   └── marketplace.sol    # Kode sumber Smart Contract utama
├── scripts/
│   └── deploy.js          # Skrip untuk mendeploy Smart Contract ke jaringan
├── test/
│   └── Marketplace.test.js # Skrip pengujian otomatis (Unit Testing)
├── hardhat.config.js      # Konfigurasi Hardhat (jaringan, compiler, dll)
└── package.json           # Dependencies untuk pengembangan blockchain
```

## ⚙️ Cara Menjalankan Node & Deploy

1. Pastikan dependencies telah diinstal:
   ```bash
   npm install
   ```
2. Jalankan lokal blockchain node (jalankan di terminal terpisah dan biarkan tetap menyala):
   ```bash
   npx hardhat node
   ```
3. Deploy Smart Contract ke node lokal yang sedang berjalan:
   ```bash
   npx hardhat run scripts/deploy.js --network localhost
   ```
4. Copy *Contract Address* hasil deploy dan update di frontend (`src/context/MarketplaceContext.jsx`).

## 🧪 Menjalankan Pengujian

Smart Contract dilengkapi dengan pengujian komprehensif menggunakan Mocha/Chai. Untuk menjalankan tes:

```bash
npx hardhat test
```
