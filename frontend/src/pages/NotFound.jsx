import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-slate-50">
      {/* Background blobs */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-indigo-200 rounded-full mix-blend-multiply filter blur-2xl opacity-40 animate-blob"></div>
      <div className="absolute top-10 right-10 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-2xl opacity-40 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-10 left-1/2 w-72 h-72 bg-yellow-200 rounded-full mix-blend-multiply filter blur-2xl opacity-40 animate-blob animation-delay-4000"></div>

      <div className="relative z-10 text-center px-6 max-w-lg mx-auto">
        {/* 404 Number */}
        <div className="mb-6">
          <span className="text-[10rem] font-display font-bold leading-none bg-clip-text text-transparent bg-gradient-to-r from-primary via-secondary to-accent select-none">
            404
          </span>
        </div>

        {/* Icon */}
        <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-3xl shadow-xl shadow-slate-200/50 mb-6 mx-auto">
          <svg className="w-10 h-10 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>

        {/* Text */}
        <h1 className="text-3xl font-display font-bold text-slate-900 mb-3">
          Halaman Tidak Ditemukan
        </h1>
        <p className="text-slate-500 mb-10 leading-relaxed">
          Halaman yang Anda cari tidak ada atau mungkin sudah dipindahkan.
          Kembali ke halaman utama untuk melanjutkan.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="px-8 py-4 bg-slate-900 text-white rounded-full font-bold text-base shadow-xl shadow-slate-900/20 hover:bg-primary hover:-translate-y-1 transition-all duration-300"
          >
            ← Kembali ke Beranda
          </Link>
          <Link
            to="/login"
            className="px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-full font-bold text-base hover:bg-slate-50 hover:border-slate-300 transition-all duration-300"
          >
            Connect Wallet
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
