const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Marketplace Smart Contract", function () {
  let marketplace;
  let seller, buyer, anotherBuyer;

  const PRODUCT_PRICE = ethers.parseEther("1.0");
  const VALID_PRODUCT = {
    name: "Lukisan Digital #1",
    price: PRODUCT_PRICE,
    description: "Karya seni digital eksklusif koleksi pertama",
    image: "https://gateway.pinata.cloud/ipfs/QmTestHash",
    category: "Seni Digital",
  };

  // Setup: deploy kontrak baru sebelum setiap test
  beforeEach(async function () {
    [, seller, buyer, anotherBuyer] = await ethers.getSigners();
    const Marketplace = await ethers.getContractFactory("Marketplace");
    marketplace = await Marketplace.deploy();
  });

  // =========================================
  // GRUP 1: Deployment
  // =========================================
  describe("Deployment", function () {
    it("Harus deploy dengan nama kontrak yang benar", async function () {
      expect(await marketplace.name()).to.equal("DApp Marketplace");
    });

    it("productCount harus dimulai dari 0", async function () {
      expect(await marketplace.productCount()).to.equal(0);
    });
  });

  // =========================================
  // GRUP 2: createProduct()
  // =========================================
  describe("createProduct()", function () {
    it("✅ Harus berhasil membuat produk dengan data yang valid", async function () {
      await marketplace
        .connect(seller)
        .createProduct(
          VALID_PRODUCT.name,
          VALID_PRODUCT.price,
          VALID_PRODUCT.description,
          VALID_PRODUCT.image,
          VALID_PRODUCT.category
        );

      expect(await marketplace.productCount()).to.equal(1);

      const product = await marketplace.products(1);
      expect(product.id).to.equal(1);
      expect(product.name).to.equal(VALID_PRODUCT.name);
      expect(product.price).to.equal(VALID_PRODUCT.price);
      expect(product.description).to.equal(VALID_PRODUCT.description);
      expect(product.category).to.equal(VALID_PRODUCT.category);
      expect(product.seller).to.equal(seller.address);
      expect(product.owner).to.equal(seller.address);
      expect(product.isSold).to.equal(false);
    });

    it("✅ Harus emit event ProductCreated setelah produk dibuat", async function () {
      await expect(
        marketplace
          .connect(seller)
          .createProduct(
            VALID_PRODUCT.name,
            VALID_PRODUCT.price,
            VALID_PRODUCT.description,
            VALID_PRODUCT.image,
            VALID_PRODUCT.category
          )
      ).to.emit(marketplace, "ProductCreated");
    });

    it("✅ Harus menambahkan seller ke ownerHistory saat produk dibuat", async function () {
      await marketplace
        .connect(seller)
        .createProduct(
          VALID_PRODUCT.name,
          VALID_PRODUCT.price,
          VALID_PRODUCT.description,
          VALID_PRODUCT.image,
          VALID_PRODUCT.category
        );

      const history = await marketplace.getOwnerHistory(1);
      expect(history.length).to.equal(1);
      expect(history[0]).to.equal(seller.address);
    });

    it("❌ Harus GAGAL jika nama produk kosong", async function () {
      await expect(
        marketplace
          .connect(seller)
          .createProduct("", VALID_PRODUCT.price, VALID_PRODUCT.description, VALID_PRODUCT.image, VALID_PRODUCT.category)
      ).to.be.revertedWith("Nama tidak boleh kosong");
    });

    it("❌ Harus GAGAL jika harga produk = 0", async function () {
      await expect(
        marketplace
          .connect(seller)
          .createProduct(VALID_PRODUCT.name, 0, VALID_PRODUCT.description, VALID_PRODUCT.image, VALID_PRODUCT.category)
      ).to.be.revertedWith("Harga harus lebih dari 0");
    });

    it("❌ Harus GAGAL jika URL gambar kosong", async function () {
      await expect(
        marketplace
          .connect(seller)
          .createProduct(VALID_PRODUCT.name, VALID_PRODUCT.price, VALID_PRODUCT.description, "", VALID_PRODUCT.category)
      ).to.be.revertedWith("Gambar tidak boleh kosong");
    });

    it("❌ Harus GAGAL jika kategori kosong", async function () {
      await expect(
        marketplace
          .connect(seller)
          .createProduct(VALID_PRODUCT.name, VALID_PRODUCT.price, VALID_PRODUCT.description, VALID_PRODUCT.image, "")
      ).to.be.revertedWith("Kategori tidak boleh kosong");
    });
  });

  // =========================================
  // GRUP 3: purchaseProduct()
  // =========================================
  describe("purchaseProduct()", function () {
    // Buat produk dulu sebelum setiap test pembelian
    beforeEach(async function () {
      await marketplace
        .connect(seller)
        .createProduct(
          VALID_PRODUCT.name,
          VALID_PRODUCT.price,
          VALID_PRODUCT.description,
          VALID_PRODUCT.image,
          VALID_PRODUCT.category
        );
    });

    it("✅ Harus berhasil membeli produk dan memindahkan kepemilikan", async function () {
      await marketplace.connect(buyer).purchaseProduct(1, { value: PRODUCT_PRICE });

      const product = await marketplace.products(1);
      expect(product.isSold).to.equal(true);
      expect(product.owner).to.equal(buyer.address);
    });

    it("✅ Harus mengirim ETH ke penjual setelah transaksi berhasil", async function () {
      const sellerBalanceBefore = await ethers.provider.getBalance(seller.address);

      await marketplace.connect(buyer).purchaseProduct(1, { value: PRODUCT_PRICE });

      const sellerBalanceAfter = await ethers.provider.getBalance(seller.address);
      expect(sellerBalanceAfter).to.be.gt(sellerBalanceBefore);
    });

    it("✅ Harus menambahkan pembeli ke ownerHistory setelah pembelian", async function () {
      await marketplace.connect(buyer).purchaseProduct(1, { value: PRODUCT_PRICE });

      const history = await marketplace.getOwnerHistory(1);
      expect(history.length).to.equal(2);
      expect(history[0]).to.equal(seller.address);
      expect(history[1]).to.equal(buyer.address);
    });

    it("✅ Harus emit event ProductPurchased setelah pembelian", async function () {
      await expect(
        marketplace.connect(buyer).purchaseProduct(1, { value: PRODUCT_PRICE })
      ).to.emit(marketplace, "ProductPurchased");
    });

    it("❌ Harus GAGAL jika pembeli adalah penjual itu sendiri", async function () {
      await expect(
        marketplace.connect(seller).purchaseProduct(1, { value: PRODUCT_PRICE })
      ).to.be.revertedWith("Penjual tidak bisa membeli produknya sendiri");
    });

    it("❌ Harus GAGAL jika ETH yang dikirim kurang dari harga", async function () {
      const hargaKurang = ethers.parseEther("0.5");
      await expect(
        marketplace.connect(buyer).purchaseProduct(1, { value: hargaKurang })
      ).to.be.revertedWith("Dana tidak cukup");
    });

    it("❌ Harus GAGAL jika produk sudah terjual (double purchase)", async function () {
      // Pembeli pertama berhasil membeli
      await marketplace.connect(buyer).purchaseProduct(1, { value: PRODUCT_PRICE });

      // Pembeli kedua coba membeli produk yang sama — harus gagal
      await expect(
        marketplace.connect(anotherBuyer).purchaseProduct(1, { value: PRODUCT_PRICE })
      ).to.be.revertedWith("Produk sudah terjual");
    });
  });

  // =========================================
  // GRUP 4: getOwnerHistory()
  // =========================================
  describe("getOwnerHistory()", function () {
    it("✅ Harus return array kosong untuk ID produk yang tidak ada", async function () {
      const history = await marketplace.getOwnerHistory(999);
      expect(history.length).to.equal(0);
    });

    it("✅ Harus menampilkan riwayat kepemilikan lengkap (seller → buyer)", async function () {
      await marketplace
        .connect(seller)
        .createProduct(
          "Test Gaming Item",
          PRODUCT_PRICE,
          "Item langka untuk gaming",
          "https://gateway.pinata.cloud/ipfs/QmGamingHash",
          "Gaming"
        );

      await marketplace.connect(buyer).purchaseProduct(1, { value: PRODUCT_PRICE });

      const history = await marketplace.getOwnerHistory(1);
      expect(history.length).to.equal(2);
      expect(history[0]).to.equal(seller.address);
      expect(history[1]).to.equal(buyer.address);
    });
  });
});
