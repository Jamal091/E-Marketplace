// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Marketplace {
    string public name = "DApp Marketplace";
    uint public productCount = 0;

    struct Product {
        uint id;
        string name;
        uint price;
        string description;
        string image;
        string category;
        address payable seller;
        address payable owner;
        bool isSold;
    }

    mapping(uint => Product) public products;
    mapping(uint => address[]) private ownerHistories;

    event ProductCreated(
        uint id,
        string name,
        uint price,
        string description,
        string image,
        string category,
        address payable seller,
        address payable owner,
        bool isSold
    );

    event ProductPurchased(
        uint id,
        string name,
        uint price,
        string category,
        address payable seller,
        address payable owner,
        bool isSold
    );

    function createProduct(
        string memory _name,
        uint _price,
        string memory _description,
        string memory _image,
        string memory _category
    ) public {
        require(bytes(_name).length > 0, "Nama tidak boleh kosong");
        require(_price > 0, "Harga harus lebih dari 0");
        require(bytes(_image).length > 0, "Gambar tidak boleh kosong");
        require(bytes(_category).length > 0, "Kategori tidak boleh kosong");

        productCount++;

        products[productCount] = Product(
            productCount,
            _name,
            _price,
            _description,
            _image,
            _category,
            payable(msg.sender),
            payable(msg.sender),
            false
        );

        // Catat pemilik pertama (seller) ke riwayat kepemilikan
        ownerHistories[productCount].push(msg.sender);

        emit ProductCreated(
            productCount,
            _name,
            _price,
            _description,
            _image,
            _category,
            payable(msg.sender),
            payable(msg.sender),
            false
        );
    }

    function purchaseProduct(uint _id) public payable {
        Product memory _product = products[_id];
        address payable _seller = _product.seller;

        require(_product.id > 0 && _product.id <= productCount, "Produk tidak ditemukan");
        require(msg.value >= _product.price, "Dana tidak cukup");
        require(!_product.isSold, "Produk sudah terjual");
        require(_seller != msg.sender, "Penjual tidak bisa membeli produknya sendiri");

        _product.owner = payable(msg.sender);
        _product.isSold = true;
        products[_id] = _product;

        // Tambahkan pemilik baru ke riwayat kepemilikan
        ownerHistories[_id].push(msg.sender);

        (bool success, ) = _seller.call{value: msg.value}("");
        require(success, "Transfer ETH gagal");

        emit ProductPurchased(
            _id,
            _product.name,
            _product.price,
            _product.category,
            _seller,
            payable(msg.sender),
            true
        );
    }

    // Fungsi untuk mengambil riwayat kepemilikan produk
    function getOwnerHistory(uint _id) public view returns (address[] memory) {
        return ownerHistories[_id];
    }
}