import React from 'react';
import { Link } from 'react-router-dom';
import { ethers } from 'ethers';

const ProductCard = ({ product, buyProduct, account }) => {
  return (
    <div className="group relative bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-slate-100 hover:-translate-y-1">
      {/* Image Container */}
      <Link to={`/product/${product.id}`} className="block relative h-40 overflow-hidden bg-slate-100">
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
            <span className="text-white text-xs font-bold uppercase tracking-wider">Lihat Detail</span>
        </div>
        {product.isSold && (
             <div className="absolute top-2 right-2 bg-red-500 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-lg">
             TERJUAL
           </div>
        )}
      </Link>

      {/* Content */}
      <div className="p-4">
        <div className="flex justify-between items-start mb-1.5">
            <div>
                <h3 className="text-base font-display font-bold text-slate-800 group-hover:text-primary transition-colors line-clamp-1">
                {product.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Oleh {product.seller.slice(0, 6)}...{product.seller.slice(-4)}</p>
            </div>
        </div>
        
        <p className="text-slate-500 text-xs mb-3 line-clamp-2 min-h-[32px] leading-relaxed">
          {product.description}
        </p>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Harga</p>
              <p className="text-lg font-bold text-primary font-mono leading-none">
                {ethers.formatEther(product.price)} <span className="text-xs text-slate-400 font-sans">ETH</span>
              </p>
          </div>
          
          {!product.isSold && product.seller.toLowerCase() !== account?.toLowerCase() && (
            <button
              onClick={() => buyProduct(product.id, product.price)}
              className="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md hover:bg-primary hover:shadow-primary/30 active:scale-95 transition-all duration-200"
            >
              Beli Sekarang
            </button>
          )}
           {!product.isSold && product.seller.toLowerCase() === account?.toLowerCase() && (
            <button
              disabled
              className="bg-slate-100 text-slate-400 px-4 py-2 rounded-xl text-xs font-bold cursor-not-allowed"
            >
              Milik Anda
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
