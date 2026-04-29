import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMarketplace } from '../context/MarketplaceContext';

const Login = () => {
  const { account, connectWallet, loading } = useMarketplace();
  const navigate = useNavigate();

  useEffect(() => {
    if (account) {
      navigate('/transaksi');
    }
  }, [account, navigate]);

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-slate-50 px-6 overflow-hidden">
      <div className="max-w-md w-full bg-white rounded-3xl p-10 shadow-xl shadow-slate-200/50 text-center">
        
        <div className="w-20 h-20 bg-slate-100 rounded-2xl mx-auto mb-6 flex items-center justify-center">
            <img src="/log2.png" alt="Logo" className="w-12 h-12 object-contain" />
        </div>

        <h1 className="text-3xl font-display font-bold text-slate-900 mb-2">Selamat Datang</h1>
        <p className="text-slate-500 mb-8">
            Silakan hubungkan dompet digital Anda untuk mengakses menu transaksi.
        </p>

        <button 
            onClick={connectWallet}
            disabled={loading}
            className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 hover:bg-primary transition-all shadow-lg shadow-slate-900/20 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
        >
            {loading ? (
                <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Menghubungkan...</span>
                </>
            ) : (
                <>
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                    <span>Connect Wallet</span>
                </>
            )}
        </button>

        <p className="mt-6 text-xs text-slate-400">
            Pastikan Anda telah menginstal MetaMask di browser Anda.
        </p>

      </div>
    </div>
  );
};

export default Login;
