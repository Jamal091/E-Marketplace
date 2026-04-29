import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ethers } from 'ethers';
import Swal from 'sweetalert2';
import { useMarketplace } from '../context/MarketplaceContext';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, contract, account, loadProducts, connectWallet, loading, getOwnerHistory, isInitializing } = useMarketplace();
  const [product, setProduct] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [ownerHistory, setOwnerHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Cari produk dari daftar
  useEffect(() => {
    // Tunggu sampai inisialisasi dan loading selesai
    if (isInitializing || loading) return;

    if (products.length > 0) {
      const found = products.find(p => p.id.toString() === id);
      if (found) {
        setProduct(found);
        setNotFound(false);
      } else {
        setNotFound(true);
      }
    } else if (account) {
      // Wallet sudah terhubung, produk sudah dimuat, tapi kosong → produk tidak ada
      setNotFound(true);
    }
    // Jika wallet belum terhubung, biarkan menunggu (tidak set notFound)
  }, [products, id, isInitializing, loading, account]);

  // Ambil riwayat kepemilikan setelah produk ditemukan
  const fetchHistory = useCallback(async () => {
    if (!product) return;
    setHistoryLoading(true);
    const history = await getOwnerHistory(product.id);
    setOwnerHistory(history);
    setHistoryLoading(false);
  }, [product, getOwnerHistory]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleBuy = async () => {
    if (!account) {
      connectWallet();
      return;
    }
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
            <span class="text-primary font-bold font-mono text-lg">${ethers.formatEther(product.price)} ETH</span>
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
        title: 'font-display font-bold',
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
          didOpen: () => { Swal.showLoading(); },
          customClass: { popup: 'rounded-2xl' }
        });
        const tx = await contract.purchaseProduct(product.id, { value: product.price });
        await tx.wait();
        await loadProducts();
        Swal.fire({
          title: 'Berhasil!',
          text: `Anda sekarang pemilik ${product.name}`,
          icon: 'success',
          confirmButtonColor: '#6366f1',
          customClass: { popup: 'rounded-2xl' }
        }).then(() => { navigate('/profile'); });
      } catch (error) {
        console.error(error);
        Swal.fire({
          icon: 'error',
          title: 'Transaksi Gagal',
          text: 'Transaksi ditolak atau dana tidak cukup.',
          customClass: { popup: 'rounded-2xl' }
        });
      }
    }
  };

  // --- Loading state ---
  // Tampilkan spinner selama: inisialisasi, loading, atau produk belum resolved (null & notFound=false)
  if (isInitializing || loading || (!product && !notFound)) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-10 min-h-[85vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium animate-pulse">Memuat produk...</p>
        </div>
      </div>
    );
  }

  // --- Produk tidak ditemukan ---
  if (notFound) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-10 min-h-[85vh] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-slate-100 rounded-3xl mb-6">
            <svg className="w-12 h-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-display font-bold text-slate-900 mb-2">Produk Tidak Ditemukan</h2>
          <p className="text-slate-500 mb-8">
            Produk dengan ID <span className="font-mono font-bold text-primary">#{id}</span> tidak ada atau sudah dihapus.
          </p>
          <button
            onClick={() => navigate('/')}
            className="px-8 py-3 bg-slate-900 text-white rounded-full font-bold hover:bg-primary transition-all"
          >
            ← Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-6 min-h-[85vh]">

      {/* Breadcrumb */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-5 text-sm font-medium transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Kembali
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">

        {/* Image Section — fixed height */}
        <div className="bg-white p-2 rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-100">
          <div className="h-72 rounded-xl overflow-hidden bg-slate-100 relative group">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {product.isSold && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-sm">
                <span className="bg-white/90 text-slate-900 px-5 py-1.5 rounded-full font-bold text-base uppercase tracking-widest shadow-lg">
                  Terjual
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Info Section */}
        <div className="flex flex-col gap-4">

          {/* Header info */}
          <div>
            <span className="inline-block mb-2 text-xs bg-indigo-50 text-primary font-bold px-3 py-1 rounded-full border border-indigo-100">
              {product.category}
            </span>
            <h1 className="text-2xl font-display font-bold text-slate-900 mb-2 leading-tight">{product.name}</h1>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 bg-slate-100 px-3 py-1 rounded-full">
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-primary to-accent"></div>
                <span className="text-xs font-bold text-slate-600 font-mono">
                  {product.seller.substring(0, 6)}...{product.seller.substring(product.seller.length - 4)}
                </span>
              </div>
              <span className="text-slate-300 text-sm">|</span>
              <span className="text-slate-400 text-xs font-medium">ID: #{product.id.toString()}</span>
            </div>
          </div>

          {/* Description */}
          <p className="text-slate-600 text-sm leading-relaxed line-clamp-3">{product.description}</p>

          {/* Action Box */}
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-md">
            <div className="flex justify-between items-center mb-4">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Harga</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-mono font-bold text-slate-900">{ethers.formatEther(product.price)}</span>
                  <span className="text-base font-bold text-slate-500">ETH</span>
                </div>
              </div>
            </div>

            {!product.isSold ? (
              product.owner.toLowerCase() === account?.toLowerCase() ? (
                <button disabled className="w-full bg-slate-100 text-slate-400 font-bold py-3 rounded-xl text-sm cursor-not-allowed">
                  Ini adalah barang Anda
                </button>
              ) : (
                <button
                  onClick={handleBuy}
                  className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl text-sm shadow-lg shadow-slate-900/20 hover:bg-primary hover:scale-[1.02] transition-all active:scale-95"
                >
                  Beli Sekarang
                </button>
              )
            ) : (
              <button disabled className="w-full bg-slate-100 text-slate-400 font-bold py-3 rounded-xl text-sm cursor-not-allowed">
                Barang Telah Terjual
              </button>
            )}
          </div>

          {/* Ownership History — compact */}
          <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Riwayat Kepemilikan
            </h3>

            {historyLoading ? (
              <div className="flex items-center gap-2 text-slate-400 text-xs">
                <div className="w-3 h-3 border-2 border-slate-300 border-t-transparent rounded-full animate-spin"></div>
                Memuat...
              </div>
            ) : ownerHistory.length > 0 ? (
              <div className="space-y-2">
                {ownerHistory.map((addr, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-bold">
                      {index + 1}
                    </div>
                    <span className="font-mono text-xs text-slate-600 flex-1">
                      {addr.substring(0, 8)}...{addr.substring(addr.length - 6)}
                    </span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      index === 0 ? 'bg-blue-50 text-blue-600'
                      : index === ownerHistory.length - 1 ? 'bg-green-50 text-green-600'
                      : 'bg-slate-100 text-slate-500'
                    }`}>
                      {index === 0 ? 'Penjual Asli' : index === ownerHistory.length - 1 ? 'Pemilik Ini' : `ke-${index + 1}`}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-400 text-xs italic">Riwayat tidak tersedia.</p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
