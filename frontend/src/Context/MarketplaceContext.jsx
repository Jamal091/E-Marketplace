import { createContext, useState, useContext, useEffect, useCallback, useRef } from 'react';
import { ethers } from 'ethers';
import Swal from 'sweetalert2';
import MarketplaceAbi from '../Marketplace.json';

const MarketplaceContext = createContext();

// CONFIG
const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

export const MarketplaceProvider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  const contractRef = useRef(null);

  // --- HELPER: Setup contract dari provider ---
  const setupContract = useCallback(async (provider) => {
    const signer = await provider.getSigner();
    const marketplaceContract = new ethers.Contract(contractAddress, MarketplaceAbi.abi, signer);
    contractRef.current = marketplaceContract;
    setContract(marketplaceContract);
    return marketplaceContract;
  }, []);

  // --- LOAD PRODUCTS ---
  const loadProducts = useCallback(async (marketplaceContract) => {
    const curContract = marketplaceContract || contractRef.current;
    if (!curContract) return;

    setLoading(true);
    try {
      const productCount = await curContract.productCount();
      let items = [];
      for (let i = 1; i <= productCount; i++) {
        const item = await curContract.products(i);
        items.push({
          id: item.id,
          name: item.name,
          price: item.price,
          description: item.description,
          image: item.image,
          category: item.category,
          seller: item.seller,
          owner: item.owner,
          isSold: item.isSold
        });
      }
      setProducts(items);
    } catch (err) {
      console.error("Gagal memuat produk:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // --- AMBIL RIWAYAT KEPEMILIKAN ---
  const getOwnerHistory = useCallback(async (productId) => {
    const curContract = contractRef.current;
    if (!curContract) return [];
    try {
      const history = await curContract.getOwnerHistory(productId);
      return history;
    } catch (err) {
      console.error("Gagal mengambil riwayat kepemilikan:", err);
      return [];
    }
  }, []);

  // --- SETUP EVENT LISTENERS BLOCKCHAIN (real-time) ---
  const setupEventListeners = useCallback((marketplaceContract) => {
    marketplaceContract.removeAllListeners();

    marketplaceContract.on("ProductCreated", () => {
      console.log("[Real-time] Produk baru dibuat, memuat ulang...");
      loadProducts(marketplaceContract);
    });

    marketplaceContract.on("ProductPurchased", () => {
      console.log("[Real-time] Produk terjual, memuat ulang...");
      loadProducts(marketplaceContract);
    });
  }, [loadProducts]);

  // --- AUTO-RECONNECT saat halaman dimuat/di-reload ---
  useEffect(() => {
    const autoConnect = async () => {
      if (!window.ethereum) {
        setIsInitializing(false);
        return;
      }
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          const provider = new ethers.BrowserProvider(window.ethereum);
          const marketplaceContract = await setupContract(provider);
          await loadProducts(marketplaceContract);
          setupEventListeners(marketplaceContract);
        }
      } catch (error) {
        console.error("Auto-connect gagal:", error);
      } finally {
        setIsInitializing(false);
      }
    };
    autoConnect();
  }, [setupContract, loadProducts, setupEventListeners]);

  // --- LISTENER PERUBAHAN AKUN & JARINGAN ---
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = async (accounts) => {
      if (accounts.length === 0) {
        setAccount(null);
        setContract(null);
        contractRef.current = null;
        setProducts([]);
      } else if (accounts[0] !== account) {
        setAccount(accounts[0]);
        const provider = new ethers.BrowserProvider(window.ethereum);
        const marketplaceContract = await setupContract(provider);
        await loadProducts(marketplaceContract);
        setupEventListeners(marketplaceContract);
      }
    };

    const handleChainChanged = () => {
      window.location.reload();
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, [account, setupContract, loadProducts, setupEventListeners]);

  // --- CONNECT WALLET (manual) ---
  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        setLoading(true);
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setAccount(accounts[0]);
        const provider = new ethers.BrowserProvider(window.ethereum);
        const marketplaceContract = await setupContract(provider);
        await loadProducts(marketplaceContract);
        setupEventListeners(marketplaceContract);
      } catch (error) {
        console.error("Connect wallet gagal:", error);
      } finally {
        setLoading(false);
      }
    } else {
      Swal.fire({
        title: 'Wallet Tidak Terdeteksi',
        html: `
            <div class="text-left bg-slate-50 p-4 rounded-xl border border-slate-100 mt-2">
              <p class="text-slate-600 mb-4 text-sm">
                Untuk menggunakan aplikasi ini, Anda memerlukan dompet Ethereum seperti <b>MetaMask</b>.
              </p>
              <a href="https://metamask.io/download/" target="_blank" class="flex items-center gap-3 bg-white border border-slate-200 p-3 rounded-lg hover:bg-slate-50 transition-colors group">
                <img src="https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg" class="w-8 h-8" />
                <div>
                  <span class="block font-bold text-slate-800 group-hover:text-primary transition-colors">Install MetaMask</span>
                  <span class="text-xs text-slate-400">Tersedia untuk Chrome, Firefox, dll.</span>
                </div>
              </a>
            </div>
          `,
        icon: 'warning',
        showConfirmButton: false,
        showCloseButton: true,
        customClass: { popup: 'rounded-2xl', title: 'text-xl font-bold text-slate-900' }
      });
    }
  };

  // --- DISCONNECT WALLET ---
  const disconnectWallet = () => {
    if (contractRef.current) {
      contractRef.current.removeAllListeners();
    }
    contractRef.current = null;
    setAccount(null);
    setContract(null);
    setProducts([]);
  };

  return (
    <MarketplaceContext.Provider value={{
      account, contract, products, loading, isInitializing,
      connectWallet, disconnectWallet, loadProducts, getOwnerHistory, setLoading
    }}>
      {children}
    </MarketplaceContext.Provider>
  );
};

export const useMarketplace = () => useContext(MarketplaceContext);