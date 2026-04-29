import { useState } from 'react';
import { ethers } from 'ethers';
import { useMarketplace } from '../context/MarketplaceContext';

const Transactions = () => {
  const { account, products } = useMarketplace();
  const [activeTab, setActiveTab] = useState('sales');

  // FILTER DATA
  const mySales = products.filter(p => p.seller.toLowerCase() === account?.toLowerCase() && p.isSold);
  const myPurchases = products.filter(p => p.owner.toLowerCase() === account?.toLowerCase() && p.isSold && p.seller.toLowerCase() !== account?.toLowerCase());

  const TabButton = ({ id, label }) => (
    <button
        onClick={() => setActiveTab(id)}
        className={`px-6 py-3 rounded-full font-bold text-sm transition-all ${
            activeTab === id 
            ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' 
            : 'bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50'
        }`}
    >
        {label}
    </button>
  );

  const TransactionTable = ({ data, emptyMessage }) => (
    <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
        {data.length > 0 ? (
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-100">
                        <tr>
                            <th className="p-6 text-xs font-bold text-slate-400 uppercase tracking-wider">Item</th>
                            <th className="p-6 text-xs font-bold text-slate-400 uppercase tracking-wider">Harga</th>
                            <th className="p-6 text-xs font-bold text-slate-400 uppercase tracking-wider">Keterangan</th>
                            <th className="p-6 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {data.map(p => (
                            <tr key={p.id} className="group hover:bg-slate-50/50 transition-colors">
                                <td className="p-6 flex items-center gap-4 min-w-[200px]">
                                    <div className="w-12 h-12 rounded-lg bg-slate-100 overflow-hidden">
                                        <img src={p.image} className="w-full h-full object-cover" />
                                    </div>
                                    <div>
                                        <span className="block font-bold text-slate-800">{p.name}</span>
                                        <span className="text-xs text-slate-400">ID: #{p.id}</span>
                                    </div>
                                </td>
                                <td className="p-6 font-mono text-slate-900 font-bold whitespace-nowrap">
                                    {ethers.formatEther(p.price)} ETH
                                </td>
                                <td className="p-6 text-sm text-slate-500 font-mono whitespace-nowrap">
                                    {activeTab === 'sales' ? (
                                        <>Pembeli: {p.owner.substring(0, 6)}...{p.owner.substring(p.owner.length -4)}</>
                                    ) : (
                                        <>Penjual: {p.seller.substring(0, 6)}...{p.seller.substring(p.seller.length -4)}</>
                                    )}
                                </td>
                                <td className="p-6">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                                        activeTab === 'sales' 
                                        ? 'bg-green-100 text-green-700' 
                                        : 'bg-blue-100 text-blue-700'
                                    }`}>
                                        {activeTab === 'sales' ? 'Terjual' : 'Dibeli'}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        ) : (
            <div className="p-20 text-center">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                </div>
                <h3 className="text-slate-900 font-bold mb-1">Tidak ada data</h3>
                <p className="text-slate-500 text-sm">{emptyMessage}</p>
            </div>
        )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 min-h-[85vh]">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
        <div>
            <h1 className="text-4xl font-display font-bold text-slate-900 mb-2">Riwayat Transaksi</h1>
            <p className="text-slate-500">Pantau semua aktivitas jual beli Anda.</p>
        </div>
        
        <div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-full self-start">
            <TabButton id="sales" label="Penjualan Saya" />
            <TabButton id="purchases" label="Pembelian Saya" />
        </div>
      </div>

      {activeTab === 'sales' && (
        <TransactionTable data={mySales} emptyMessage="Anda belum pernah menjual barang apapun." />
      )}

      {activeTab === 'purchases' && (
        <TransactionTable data={myPurchases} emptyMessage="Anda belum pernah membeli item apapun." />
      )}

    </div>
  );
};

export default Transactions;
