import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useMarketplace } from '../context/MarketplaceContext';

const Navbar = () => {
  const { account, connectWallet, disconnectWallet } = useMarketplace();

  return (
    <nav className="glass sticky top-0 z-50 px-6 py-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-slate-100 p-0.5 transition-all duration-300">
             <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center">
                <img src="/log2.png" alt="Logo" className="w-8 h-8 object-contain" />
             </div>
          </div>
          <h1 className="text-2xl font-display font-bold text-slate-900 tracking-tight">
            Appsku<span className="text-gradient">Market</span>
          </h1>
        </Link>
        
        <div className="flex items-center gap-8">
          {/* Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-sm font-medium text-slate-600 hover:text-primary transition-colors">Explorer</Link>
            
            {/* Menu Transaksi (Direct Link) - ProtectedRoute will handle access */}
            <Link to="/transaksi" className="text-sm font-medium text-slate-600 hover:text-primary transition-colors">Transaksi</Link>

            {account && (
                <Link to="/profile" className="text-sm font-medium text-slate-600 hover:text-primary transition-colors">My Dashboard</Link>
            )}
          </div>

          {/* Wallet Actions */}
          {!account ? (
            <Link 
                to="/login"
                className="bg-slate-900 text-white px-6 py-2.5 rounded-full text-sm font-semibold shadow-lg shadow-slate-900/20 hover:bg-primary hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-300"
            >
              Sign In
            </Link>
          ) : (
            <button 
              onClick={() => {
                Swal.fire({
                  title: 'Konfirmasi Logout',
                  text: 'Apakah Anda yakin ingin keluar dari wallet?',
                  icon: 'warning',
                  showCancelButton: true,
                  confirmButtonColor: '#ef4444',
                  cancelButtonColor: '#cbd5e1',
                  confirmButtonText: 'Ya, Keluar',
                  cancelButtonText: 'Batal',
                  customClass: {
                    popup: 'rounded-2xl',
                    title: 'font-display font-bold',
                    confirmButton: 'font-bold rounded-xl px-6 py-3',
                    cancelButton: 'text-slate-600 font-bold rounded-xl px-6 py-3 hover:bg-slate-200'
                  }
                }).then((result) => {
                  if (result.isConfirmed) {
                    disconnectWallet();
                  }
                });
              }}
              className="flex items-center gap-3 bg-white border border-slate-200 pl-2 pr-4 py-1.5 rounded-full shadow-sm hover:shadow-md hover:bg-red-50 hover:border-red-100 group transition-all"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-bold group-hover:from-red-500 group-hover:to-rose-500 transition-all">
                 <svg className="w-4 h-4 hidden group-hover:block" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                 <span className="group-hover:hidden">{account.substring(2, 4)}</span>
              </div>
              <div className="flex flex-col items-start">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-none group-hover:text-red-400">Connected</span>
                  <span className="font-mono text-sm text-slate-700 font-bold leading-none group-hover:text-red-600">
                    <span className="group-hover:hidden">{account.substring(0, 6)}...{account.substring(account.length - 4)}</span>
                    <span className="hidden group-hover:inline">Logout</span>
                  </span>
              </div>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;