const { expect } = require("chai");
const { ethers } = require("hardhat");

/**
 * =========================================================
 *  PENGUJIAN KEAMANAN SMART CONTRACT (Security Testing)
 * =========================================================
 *
 *  Metode pengujian: White-box Testing di framework Hardhat.
 *  Sesuai Batasan Masalah, pengujian difokuskan pada 3 kerentanan:
 *  1. Reentrancy Attack
 *  2. Integer Overflow / Underflow
 *  3. Unauthorized Access (Self-Purchase / Wash Trading)
 * =========================================================
 */

describe("Pengujian Keamanan Smart Contract Marketplace", function () {
  let marketplace;
  let seller, buyer, anotherUser;

  const PRODUCT_PRICE = ethers.parseEther("1.0");
  const VALID_PRODUCT = {
    name: "Lukisan Digital #1",
    price: PRODUCT_PRICE,
    description: "Karya seni digital eksklusif",
    image: "https://gateway.pinata.cloud/ipfs/QmTestHash",
    category: "Seni Digital",
  };

  beforeEach(async function () {
    [, seller, buyer, anotherUser] = await ethers.getSigners();
    const Marketplace = await ethers.getContractFactory("Marketplace");
    marketplace = await Marketplace.deploy();
  });

  // =========================================
  // 1. REENTRANCY ATTACK
  // =========================================
  describe("1. Reentrancy Attack", function () {
    /**
     * Marketplace.sol mengirim ETH ke SELLER (bukan buyer) saat
     * purchaseProduct() dipanggil. Agar receive() pada kontrak
     * penyerang benar-benar terpicu, ReentrancyAttacker harus
     * berperan sebagai PENJUAL (memakai fungsi list()), lalu akun
     * lain (buyer sah) yang memicu pembayaran ke Attacker.
     */

    it("harus menolak percobaan re-entry dan hanya memproses satu kali pembayaran", async function () {
      const AttackerFactory = await ethers.getContractFactory("ReentrancyAttacker");
      const attackerContract = await AttackerFactory.deploy(await marketplace.getAddress());
      const attackerAddress = await attackerContract.getAddress();

      await attackerContract.list(
        VALID_PRODUCT.name, VALID_PRODUCT.price,
        VALID_PRODUCT.description, VALID_PRODUCT.image, VALID_PRODUCT.category
      );
      await attackerContract.setTargetProductId(1);

      const attackerBalanceBefore = await ethers.provider.getBalance(attackerAddress);

      await marketplace.connect(buyer).purchaseProduct(1, { value: PRODUCT_PRICE });

      const attackerBalanceAfter = await ethers.provider.getBalance(attackerAddress);
      const product = await marketplace.products(1);

      expect(product.isSold).to.equal(true);
      expect(product.owner).to.equal(buyer.address);
      expect(attackerBalanceAfter - attackerBalanceBefore).to.equal(PRODUCT_PRICE);
      expect(await attackerContract.attackCount()).to.equal(1);

      console.log("    Percobaan re-entry terjadi tapi GAGAL - sistem AMAN");
      console.log("    Attacker (seller) menerima tepat:", ethers.formatEther(attackerBalanceAfter - attackerBalanceBefore), "ETH");
    });

    it("produk tidak bisa dibeli lagi oleh pihak lain setelah percobaan reentrancy", async function () {
      const AttackerFactory = await ethers.getContractFactory("ReentrancyAttacker");
      const attackerContract = await AttackerFactory.deploy(await marketplace.getAddress());

      await attackerContract.list(
        VALID_PRODUCT.name, PRODUCT_PRICE,
        VALID_PRODUCT.description, VALID_PRODUCT.image, VALID_PRODUCT.category
      );
      await attackerContract.setTargetProductId(1);

      await marketplace.connect(buyer).purchaseProduct(1, { value: PRODUCT_PRICE });

      await expect(
        marketplace.connect(anotherUser).purchaseProduct(1, { value: PRODUCT_PRICE })
      ).to.be.revertedWith("Produk sudah terjual");

      console.log("    Produk tetap terlindungi setelah percobaan reentrancy");
    });
  });

  // =========================================
  // 2. INTEGER OVERFLOW / UNDERFLOW
  // =========================================
  describe("2. Integer Overflow / Underflow", function () {
    /**
     * Solidity ^0.8.0 memiliki proteksi bawaan terhadap overflow/underflow
     * pada operasi aritmatika. Marketplace.sol juga tidak memiliki mapping
     * saldo (mis. balances[user] -= amount) yang lazim menjadi celah
     * underflow pada kontrak versi lama, sehingga verifikasi utama untuk
     * poin ini bersifat tinjauan kode (code review) yang didukung uji
     * berikut untuk memastikan nilai ekstrem tetap tersimpan konsisten.
     */

    it("harus menyimpan harga produk dengan nilai sangat besar tanpa wraparound", async function () {
      const maxPrice = ethers.parseEther("999999999");

      await marketplace.connect(seller).createProduct(
        "Produk Mahal", maxPrice,
        "Produk dengan harga sangat tinggi",
        VALID_PRODUCT.image, VALID_PRODUCT.category
      );

      const product = await marketplace.products(1);
      expect(product.price).to.equal(maxPrice);

      console.log("    Harga besar tersimpan dengan benar:", ethers.formatEther(maxPrice), "ETH");
    });

    it("productCount harus stabil dan tidak overflow setelah pembuatan produk berulang", async function () {
      for (let i = 1; i <= 5; i++) {
        await marketplace.connect(seller).createProduct(
          `Produk #${i}`, PRODUCT_PRICE,
          "Deskripsi", VALID_PRODUCT.image, VALID_PRODUCT.category
        );
      }

      const count = await marketplace.productCount();
      expect(count).to.equal(5);

      console.log("    productCount stabil setelah 5 iterasi:", count.toString());
    });
  });

  // =========================================
  // 3. UNAUTHORIZED ACCESS (SELF-PURCHASE / WASH TRADING)
  // =========================================
  describe("3. Unauthorized Access (Self-Purchase / Wash Trading)", function () {
    beforeEach(async function () {
      await marketplace.connect(seller).createProduct(
        VALID_PRODUCT.name, PRODUCT_PRICE,
        VALID_PRODUCT.description, VALID_PRODUCT.image, VALID_PRODUCT.category
      );
    });

    it("harus menolak penjual yang membeli produknya sendiri", async function () {
      await expect(
        marketplace.connect(seller).purchaseProduct(1, { value: PRODUCT_PRICE })
      ).to.be.revertedWith("Penjual tidak bisa membeli produknya sendiri");

      const history = await marketplace.getOwnerHistory(1);
      expect(history.length).to.equal(1);

      console.log("    Self-purchase dicegah, riwayat kepemilikan tidak tercemar");
    });

    it("harus mengizinkan pembeli lain (bukan penjual) membeli produk secara sah", async function () {
      await marketplace.connect(buyer).purchaseProduct(1, { value: PRODUCT_PRICE });

      const product = await marketplace.products(1);
      expect(product.owner).to.equal(buyer.address);
      expect(product.isSold).to.equal(true);

      console.log("    Pembelian sah oleh pihak selain penjual berhasil diproses");
    });
  });
});
