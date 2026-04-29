import { useState } from 'react';
import { ethers } from 'ethers';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useMarketplace } from '../context/MarketplaceContext';
import ProductCard from '../components/ProductCard';

const PINATA_API_KEY = "c85b4756f87ac3e82069";
const PINATA_SECRET_KEY = "041125f59e488c599c410046d0b5145b49414a8bee070aac07db4a26750e3c62";
const CATEGORIES = ['Seni Digital', 'Koleksi', 'Gaming', 'Musik', 'Fotografi', 'Lainnya'];

const Profile = () => {
  const { contract, account, products, loadProducts } = useMarketplace();
  const [activeTab, setActiveTab] = useState('stats');
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [desc, setDesc] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [file, setFile] = useState(null);
  const [loadingMint, setLoadingMint] = useState(false);
  const [preview, setPreview] = useState("");

  const myCollection = products.filter(p => p.owner.toLowerCase() === account?.toLowerCase());
  const mySales = products.filter(p => p.seller.toLowerCase() === account?.toLowerCase() && p.isSold);
  const myPurchases = products.filter(p =>
    p.owner.toLowerCase() === account?.toLowerCase() &&
    p.isSold &&
    p.seller.toLowerCase() !== account?.toLowerCase()
  );
  const myListings = products.filter(p => p.seller.toLowerCase() === account?.toLowerCase() && !p.isSold);

  const totalEthEarned = mySales.reduce((sum, p) => sum + BigInt(p.price), BigInt(0));
  const totalEthSpent = myPurchases.reduce((sum, p) => sum + BigInt(p.price), BigInt(0));

  const sendToIPFS = async (fileImg) => {
    const formData = new FormData();
    formData.append("file", fileImg);
    const res = await axios({
      method: "post",
      url: "https://api.pinata.cloud/pinning/pinFileToIPFS",
      data: formData,
      headers: { 'pinata_api_key': PINATA_API_KEY, 'pinata_secret_api_key': PINATA_SECRET_KEY, "Content-Type": "multipart/form-data" },
    });
    return `https://gateway.pinata.cloud/ipfs/${res.data.IpfsHash}`;
  };

  const handleImageChange = (e) => {
    const f = e.target.files[0];
    if (f) { setFile(f); setPreview(URL.createObjectURL(f)); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!contract || !name || !price || !file || !category) {
      Swal.fire({ title: 'Data Tidak Lengkap', text: 'Mohon isi semua kolom.', icon: 'warning', confirmButtonColor: '#6366f1', customClass: { popup: 'rounded-2xl' } });
      return;
    }
    try {
      setLoadingMint(true);
      const imgUrl = await sendToIPFS(file);
      const priceWei = ethers.parseEther(price);
      Swal.fire({ title: 'Konfirmasi Transaksi', text: 'Setujui di wallet Anda.', didOpen: () => { Swal.showLoading(); }, customClass: { popup: 'rounded-2xl' } });
      const tx = await contract.createProduct(name, priceWei, desc, imgUrl, category);
      await tx.wait();
      Swal.fire({ title: 'Berhasil!', text: 'Produk berhasil ditambahkan.', icon: 'success', confirmButtonColor: '#6366f1', customClass: { popup: 'rounded-2xl' } });
      setName(""); setPrice(""); setDesc(""); setFile(null); setPreview(""); setCategory(CATEGORIES[0]);
      setActiveTab('collection');
      await loadProducts();
    } catch (err) {
      console.error(err);
      Swal.fire({ title: 'Gagal', text: 'Terjadi kesalahan.', icon: 'error', confirmButtonColor: '#ef4444', customClass: { popup: 'rounded-2xl' } });
    } finally {
      setLoadingMint(false);
    }
  };

  const TabBtn = ({ id, label, count }) => (
    <button onClick={() => setActiveTab(id)} className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm transition-all ${activeTab === id ? 'bg-slate-900 text-white shadow-lg' : 'bg-white text-slate-500 hover:text-slate-900'}`}>
      {label}
      {count !== undefined && <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === id ? 'bg-white/20' : 'bg-slate-100 text-slate-600'}`}>{count}</span>}
    </button>
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-6 min-h-[85vh]">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-5 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 mb-1">Dashboard Saya</h1>
          <p className="text-slate-400 font-mono text-xs">{account?.substring(0, 10)}...{account?.substring(account.length - 6)}</p>
        </div>
        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1.5 rounded-full">
          <TabBtn id="stats" label="📊 Statistik" />
          <TabBtn id="collection" label="Koleksi" count={myCollection.length} />
          <TabBtn id="sales" label="Penjualan" count={mySales.length} />
          <TabBtn id="create" label="+ Jual Barang" />
        </div>
      </div>

      {/* ====== STATISTIK ====== */}
      {activeTab === 'stats' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Item Dimiliki', value: myCollection.length, sub: 'Termasuk listing aktif', bg: 'bg-indigo-50', text: 'text-primary' },
              { label: 'Listing Aktif', value: myListings.length, sub: 'Belum terjual', bg: 'bg-blue-50', text: 'text-blue-600' },
              { label: 'ETH Diperoleh', value: `${ethers.formatEther(totalEthEarned)} ETH`, sub: `${mySales.length} item terjual`, bg: 'bg-green-50', text: 'text-green-600' },
              { label: 'ETH Dibelanjakan', value: `${ethers.formatEther(totalEthSpent)} ETH`, sub: `${myPurchases.length} item dibeli`, bg: 'bg-pink-50', text: 'text-pink-600' },
            ].map((stat) => (
              <div key={stat.label} className={`${stat.bg} rounded-2xl p-5 border border-white shadow-sm`}>
                <p className={`text-xl font-display font-bold ${stat.text} mb-0.5`}>{stat.value}</p>
                <p className="text-xs font-semibold text-slate-700">{stat.label}</p>
                <p className="text-[10px] text-slate-500 mt-1">{stat.sub}</p>
              </div>
            ))}
          </div>
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
            <h3 className="font-display font-bold text-slate-900 mb-4">Aksi Cepat</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'create', label: 'Jual Barang Baru', desc: 'Upload & listing produk' },
                { id: 'collection', label: 'Lihat Koleksi', desc: `${myCollection.length} item dimiliki` },
                { id: 'sales', label: 'Riwayat Penjualan', desc: `${mySales.length} item terjual` },
              ].map(a => (
                <button key={a.id} onClick={() => setActiveTab(a.id)} className="flex items-center gap-3 p-3 rounded-2xl border-2 border-dashed border-slate-200 hover:border-primary hover:bg-indigo-50/50 transition-all text-left group">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-primary/10 flex items-center justify-center">
                    <svg className="w-5 h-5 text-slate-400 group-hover:text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-sm group-hover:text-primary">{a.label}</p>
                    <p className="text-[10px] text-slate-400">{a.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ====== CREATE ====== */}
      {activeTab === 'create' && (
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col md:flex-row gap-6">
            <div className="w-full md:w-1/3">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Upload Gambar</label>
              <div className="relative aspect-square rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 overflow-hidden group">
                <input type="file" accept="image/*" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                {preview ? <img src={preview} className="w-full h-full object-cover" alt="preview" /> : (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400">
                    <svg className="w-8 h-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    <span className="text-xs font-medium">Klik untuk upload</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-white font-bold text-xs">Ganti Gambar</span>
                </div>
              </div>
            </div>
            <div className="flex-1 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Nama Barang</label>
                <input className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-sm font-medium" placeholder="Contoh: Lukisan Digital #001" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Harga (ETH)</label>
                  <input type="number" step="0.0001" placeholder="0.5" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-sm font-mono" value={price} onChange={e => setPrice(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Kategori</label>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-sm font-medium cursor-pointer" value={category} onChange={e => setCategory(e.target.value)}>
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Deskripsi</label>
                <textarea className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-sm font-medium h-20 resize-none" placeholder="Ceritakan tentang barang ini..." value={desc} onChange={e => setDesc(e.target.value)}></textarea>
              </div>
              <button onClick={handleCreate} disabled={loadingMint} className="w-full bg-primary hover:bg-indigo-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-primary/30 active:scale-95 transition-all text-sm disabled:opacity-70">
                {loadingMint ? "Memproses Transaksi..." : "Jual Sekarang"}
              </button>
              <p className="text-center text-[10px] text-slate-400">Gas fee akan dikenakan oleh jaringan.</p>
            </div>
          </div>
        </div>
      )}

      {/* ====== COLLECTION ====== */}
      {activeTab === 'collection' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {myCollection.length > 0 ? myCollection.map(p => (
            <ProductCard key={p.id} product={p} buyProduct={() => {}} account={account} />
          )) : (
            <div className="col-span-full py-16 text-center">
              <h3 className="text-base font-bold text-slate-800 mb-1">Koleksi Anda Kosong</h3>
              <p className="text-sm text-slate-500 mb-4">Mulai dengan menjual barang atau membeli karya.</p>
              <button onClick={() => setActiveTab('create')} className="text-sm text-primary font-bold hover:underline">Jual Barang →</button>
            </div>
          )}
        </div>
      )}

      {/* ====== SALES ====== */}
      {activeTab === 'sales' && (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
          {mySales.length > 0 ? (
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {['Barang', 'Kategori', 'Harga', 'Pembeli', 'Status'].map(h => (
                    <th key={h} className="p-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mySales.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50/50">
                    <td className="p-4 flex items-center gap-3">
                      <img src={p.image} className="w-10 h-10 rounded-lg object-cover" alt={p.name} />
                      <span className="font-bold text-slate-800 text-sm">{p.name}</span>
                    </td>
                    <td className="p-4"><span className="text-[10px] bg-indigo-50 text-indigo-600 font-bold px-2 py-0.5 rounded-full">{p.category}</span></td>
                    <td className="p-4 text-sm font-mono text-primary font-bold">{ethers.formatEther(p.price)} ETH</td>
                    <td className="p-4 text-xs text-slate-500 font-mono">{p.owner.substring(0, 6)}...{p.owner.substring(p.owner.length - 4)}</td>
                    <td className="p-4"><span className="bg-green-100 text-green-700 px-2.5 py-1 rounded-full text-[10px] font-bold">Terjual</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-16 text-center"><p className="text-sm text-slate-500 italic">Belum ada riwayat penjualan.</p></div>
          )}
        </div>
      )}
    </div>
  );
};

export default Profile;