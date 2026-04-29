import { Navigate } from 'react-router-dom';
import { useMarketplace } from '../context/MarketplaceContext';

const ProtectedRoute = ({ children }) => {
  const { account, loading, isInitializing } = useMarketplace();

  // Selama proses auto-reconnect berjalan, tampilkan loading screen
  // Ini mencegah redirect ke /login sebelum MetaMask sempat diperiksa
  if (isInitializing || loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
         <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-500 font-medium animate-pulse">Menghubungkan wallet...</p>
         </div>
      </div>
    );
  }

  // Setelah inisialisasi selesai, cek apakah wallet terhubung
  if (!account) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
