import { useState } from 'react';
import { ethers } from 'ethers';
import Swal from 'sweetalert2';
import { useMarketplace } from '../context/MarketplaceContext';
import ProductCard from '../components/ProductCard';

const CATEGORIES = ['Semua', 'Seni Digital', 'Koleksi', 'Gaming', 'Musik', 'Fotografi', 'Lainnya'];

const ProductSkeleton = () => (
  <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 p-4">
    <div className="h-48 bg-slate-100 rounded-xl animate-pulse mb-4"></div>
    <div className="h-4 bg-slate-100 rounded w-3/4 mb-2 animate-pulse"></div>
    <div className="h-3 bg-slate-100 rounded w-full mb-4 animate-pulse"></div>
    <div className="flex justify-between mt-4">
      <div className="h-8 bg-slate-100 rounded w-1/3 animate-pulse"></div>
      <div className="h-8 bg-slate-100 rounded w-1/3 animate-pulse"></div>
    </div>
  </div>
);

const Home = () => {
  const { products, account, contract, loadProducts, loading, connectWallet } = useMarketplace();
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("Semua");

  // Filter Logic
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      filter === 'all' ? true :
      filter === 'available' ? !product.isSold :
      filter === 'sold' ? product.isSold : true;
    const matchesCategory =
      categoryFilter === 'Semua' ? true :
      product.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const buyProduct = async (id, price) => {
    const product = products.find(p => p.id === id);
    if (!contract || !product) return;

    const result = await Swal.fire({
      title: 'Konfirmasi Pembelian',
      html: `
        <div class="text-left bg-slate-50 p-6 rounded-xl border border-slate-100 mt-2">
          <div class="flex items-center gap-4 mb-4">
            <img src="${product.image}" class="w-16 h-16 rounded-lg object-cover" />
            <div>
              <h4 class="font-bold text-slate-800">${product.name}</h4>
              <span class="inline-block mt-1 text-xs bg-indigo-50 text-indigo-600 font-bold px-2 py-0.5 rounded-full">${product.category}</span>
            </div>
          </div>
          <div class="flex justify-between text-sm py-2 border-t border-slate-200">
            <span class="text-slate-500">Total Harga</span>
            <span class="text-primary font-bold font-mono text-lg">${ethers.formatEther(price)} ETH</span>
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Bayar Sekarang',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#6366f1',
      cancelButtonColor: '#94a3b8',
      customClass: {
        popup: 'rounded-2xl',
        confirmButton: 'rounded-xl px-6 py-3 font-bold',
        cancelButton: 'rounded-xl px-6 py-3 font-medium'
      }
    });

    if (result.isConfirmed) {
      try {
        Swal.fire({
          title: 'Memproses...',
          text: 'Menunggu konfirmasi blockchain.',
          allowOutsideClick: false,
          didOpen: () => { Swal.showLoading(); }
        });
        const tx = await contract.purchaseProduct(id, { value: price });
        await tx.wait();
        await loadProducts();
        Swal.fire({
          title: 'Berhasil!',
          text: `Anda sekarang pemilik ${product.name}`,
          icon: 'success',
          confirmButtonColor: '#6366f1'
        });
      } catch (error) {
        console.error(error);
        Swal.fire({ icon: 'error', title: 'Transaksi Gagal', text: 'Transaksi ditolak atau dana tidak cukup.' });
      }
    }
  };

  if (!account) {
    return (
      <div className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
        <div className="absolute top-20 right-10 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <span className="inline-block py-1 px-3 rounded-full bg-blue-50 text-blue-600 text-xs font-bold tracking-wider mb-6 border border-blue-100">
            Appkumarket WEB3
          </span>
          <h1 className="text-6xl md:text-7xl font-display font-bold text-slate-900 mb-8 leading-tight">
            Miliki & Kelola Selamanya <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Marketplace</span>
          </h1>
          <p className="text-slate-500 text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
            Appkumarket: Transformasi Marketplace dengan Keamanan Transaksi Berbasis Blockchain.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={connectWallet} className="px-8 py-4 bg-slate-900 text-white rounded-full font-bold text-lg shadow-xl shadow-slate-900/20 hover:bg-slate-800 hover:-translate-y-1 transition-all">
              Connect Wallet
            </button>
            <button className="px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-full font-bold text-lg hover:bg-slate-50 hover:border-slate-300 transition-all">
              Learn More
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-6">

      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-4 gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-slate-900 mb-1">Explore Market</h2>
          <p className="text-sm text-slate-500">Temukan aset unik yang dikumpulkan komunitas.</p>
        </div>

        {/* Search */}
        <div className="relative group min-w-[280px]">
          <input
            type="text"
            placeholder="Cari produk..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none shadow-sm transition-all"
          />
          <svg className="w-4 h-4 text-slate-400 absolute left-4 top-3 group-hover:text-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-col sm:flex-row gap-2 mb-6">
        {/* Status Filter */}
        <div className="flex p-1 bg-slate-100 rounded-xl self-start">
          {['all', 'available', 'sold'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                filter === f ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {f === 'all' ? 'Semua' : f === 'available' ? 'Tersedia' : 'Terjual'}
            </button>
          ))}
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-1.5 self-start">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                categoryFilter === cat
                  ? 'bg-primary text-white border-primary shadow-md shadow-primary/30'
                  : 'bg-white text-slate-500 border-slate-200 hover:border-primary hover:text-primary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          [...Array(4)].map((_, i) => <ProductSkeleton key={i} />)
        ) : filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              buyProduct={buyProduct}
              account={account}
            />
          ))
        ) : (
          <div className="col-span-full py-20 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-200">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full shadow-sm mb-4">
              <svg className="w-8 h-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-slate-900">Tidak ada produk ditemukan</h3>
            <p className="text-slate-500 mt-1">Coba ubah filter atau kata kunci pencarian.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;