import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { 
    Search, 
    Layers, 
    Package, 
    AlertTriangle, 
    CheckCircle2, 
    XCircle, 
    Tag, 
    X, 
    RefreshCw,
    Eye,
    Info
} from 'lucide-react';

export default function StockLookup() {
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);

    useEffect(() => {
        fetchStockData();
    }, []);

    const fetchStockData = async () => {
        setLoading(true);
        try {
            const res = await API.get('/pos/data');
            setCategories(res.data.categories || []);
            setProducts(res.data.products || []);
        } catch (err) {
            console.error('Error fetching stock lookup data:', err);
        } finally {
            setLoading(false);
        }
    };

    const getImageUrl = (imagePath) => {
        if (!imagePath) return null;
        if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
        let cleanPath = imagePath.replace(/^\//, '').replace(/^storage\//, '');
        const apiBaseUrl = API.defaults.baseURL 
            ? API.defaults.baseURL.replace(/\/api\/?$/, '') 
            : 'http://localhost:8000';
        return `${apiBaseUrl}/storage/${cleanPath}`;
    };

    const filteredProducts = products.filter((p) => {
        const matchesCat = selectedCategory === 'ALL' || String(p.category_id) === String(selectedCategory);
        const search = searchTerm.toLowerCase();
        const matchesSearch = p.name.toLowerCase().includes(search) || (p.sku && p.sku.toLowerCase().includes(search));
        return matchesCat && matchesSearch;
    });

    const inStockCount = products.filter(p => p.stock_quantity > 5).length;
    const lowStockCount = products.filter(p => p.stock_quantity > 0 && p.stock_quantity <= 5).length;
    const outOfStockCount = products.filter(p => p.stock_quantity <= 0).length;

    return (
        <div className="p-4 sm:p-6 space-y-6 overflow-y-auto h-full bg-slate-100/70 font-sans">
            
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 bg-purple-100 text-purple-700 rounded-full text-[11px] font-bold uppercase tracking-wider">
                            Read-Only Inventory
                        </span>
                    </div>
                    <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight mt-1">Stock Lookup</h1>
                    <p className="text-slate-500 text-xs sm:text-sm">Check real-time stock levels, pricing, and product specifications without cart operations.</p>
                </div>

                <button 
                    onClick={fetchStockData}
                    disabled={loading}
                    className="p-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl transition border border-slate-200"
                    title="Refresh stock levels"
                >
                    <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                </button>
            </div>

            {/* Quick Inventory Summary Counters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">In Stock</p>
                        <h3 className="text-2xl font-black text-emerald-600 mt-1">{inStockCount} Items</h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">Sufficient inventory</p>
                    </div>
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                        <CheckCircle2 size={24} />
                    </div>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Low Stock Warning</p>
                        <h3 className="text-2xl font-black text-amber-600 mt-1">{lowStockCount} Items</h3>
                        <p className="text-[11px] text-amber-600 font-bold mt-0.5">&le; 5 units left</p>
                    </div>
                    <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
                        <AlertTriangle size={24} />
                    </div>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Out of Stock</p>
                        <h3 className="text-2xl font-black text-red-600 mt-1">{outOfStockCount} Items</h3>
                        <p className="text-[11px] text-red-500 font-bold mt-0.5">Needs urgent reorder</p>
                    </div>
                    <div className="w-12 h-12 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center">
                        <XCircle size={24} />
                    </div>
                </div>
            </div>

            {/* Search and Category Filter Toolbar */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                    <div className="relative w-full sm:w-96">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search by Product Name, SKU or Code..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:border-purple-500 focus:bg-white transition"
                        />
                    </div>

                    <div className="text-xs text-slate-500 font-semibold self-end sm:self-center">
                        Showing: <span className="font-bold text-slate-800">{filteredProducts.length}</span> of {products.length} products
                    </div>
                </div>

                {/* Category Pills */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                    <button
                        onClick={() => setSelectedCategory('ALL')}
                        className={`px-4 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
                            selectedCategory === 'ALL'
                                ? 'bg-purple-600 text-white shadow-md shadow-purple-500/20'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                    >
                        <Layers size={14} /> All Categories
                    </button>
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                                String(selectedCategory) === String(cat.id)
                                    ? 'bg-purple-600 text-white shadow-md shadow-purple-500/20'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Read-Only Product Cards Grid */}
            <div className="space-y-4">
                {loading ? (
                    <div className="py-20 text-center text-slate-400 text-xs font-medium animate-pulse">Loading stock directory...</div>
                ) : filteredProducts.length === 0 ? (
                    <div className="py-20 text-center text-slate-400 text-xs font-medium bg-white rounded-3xl border border-slate-200">
                        No products match your search criteria.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4">
                        {filteredProducts.map((p) => {
                            const isOutOfStock = p.stock_quantity <= 0;
                            const isLowStock = p.stock_quantity > 0 && p.stock_quantity <= 5;
                            return (
                                <div
                                    key={p.id}
                                    onClick={() => setSelectedProduct(p)}
                                    className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-lg hover:border-purple-400 transition-all duration-300 cursor-pointer flex flex-col justify-between group transform hover:-translate-y-1"
                                >
                                    <div>
                                        <div className="w-full h-40 bg-slate-100 rounded-2xl overflow-hidden flex items-center justify-center relative border border-slate-100">
                                            {p.image ? (
                                                <img 
                                                    src={getImageUrl(p.image)} 
                                                    alt={p.name} 
                                                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src = 'https://placehold.co/300x200?text=No+Img';
                                                    }}
                                                />
                                            ) : (
                                                <Package size={36} className="text-slate-300" />
                                            )}

                                            {/* Stock Status Badge */}
                                            {isOutOfStock ? (
                                                <span className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow">
                                                    Out of Stock
                                                </span>
                                            ) : isLowStock ? (
                                                <span className="absolute top-2 right-2 bg-amber-500 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow">
                                                    Low Stock: {p.stock_quantity}
                                                </span>
                                            ) : (
                                                <span className="absolute top-2 right-2 bg-emerald-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow">
                                                    Stock: {p.stock_quantity}
                                                </span>
                                            )}
                                        </div>

                                        <div className="mt-3">
                                            <h4 className="font-bold text-slate-800 text-sm group-hover:text-purple-600 transition truncate leading-snug">
                                                {p.name}
                                            </h4>
                                            <div className="flex justify-between items-center mt-1 text-[11px] text-slate-400">
                                                <span>SKU: {p.sku || 'N/A'}</span>
                                                <span className="font-semibold text-slate-500">{p.category?.name || 'General'}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                                        <div>
                                            <span className="text-[10px] text-slate-400 uppercase font-semibold">Retail Price</span>
                                            <p className="font-black text-purple-600 text-sm">
                                                Rs. {Number(p.price).toFixed(2)}
                                            </p>
                                        </div>
                                        <div className="p-2 bg-purple-50 text-purple-600 rounded-xl group-hover:bg-purple-600 group-hover:text-white transition">
                                            <Eye size={15} />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* DETAILED PRODUCT INSPECTION MODAL (READ-ONLY) */}
            {selectedProduct && (
                <div 
                    className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4 animate-in fade-in duration-200"
                    onClick={() => setSelectedProduct(null)}
                >
                    <div 
                        className="bg-white rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-5 border border-slate-100 relative"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button 
                            onClick={() => setSelectedProduct(null)}
                            className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 text-slate-600 p-2 rounded-full transition"
                        >
                            <X size={18} />
                        </button>

                        <div className="flex items-center gap-2">
                            <span className="p-1.5 bg-purple-100 text-purple-700 rounded-lg">
                                <Info size={16} />
                            </span>
                            <h3 className="font-extrabold text-slate-800 text-base">Product Stock Details</h3>
                        </div>

                        <div className="w-full h-48 bg-slate-100 rounded-2xl overflow-hidden flex items-center justify-center border border-slate-200/80">
                            {selectedProduct.image ? (
                                <img 
                                    src={getImageUrl(selectedProduct.image)} 
                                    alt={selectedProduct.name} 
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <Package size={50} className="text-slate-300" />
                            )}
                        </div>

                        <div className="space-y-1">
                            <h2 className="text-lg font-black text-slate-900">{selectedProduct.name}</h2>
                            <p className="text-xs text-slate-500">{selectedProduct.description || 'Standard catalog inventory item.'}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-xs">
                            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/70">
                                <span className="text-slate-400 font-semibold block text-[10px]">RETAIL PRICE</span>
                                <span className="text-base font-black text-purple-600">Rs. {Number(selectedProduct.price).toFixed(2)}</span>
                            </div>

                            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/70">
                                <span className="text-slate-400 font-semibold block text-[10px]">CURRENT STOCK</span>
                                <span className={`text-base font-black ${
                                    selectedProduct.stock_quantity <= 0 
                                        ? 'text-red-600' 
                                        : selectedProduct.stock_quantity <= 5 
                                            ? 'text-amber-600' 
                                            : 'text-emerald-600'
                                }`}>
                                    {selectedProduct.stock_quantity} Units
                                </span>
                            </div>

                            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/70">
                                <span className="text-slate-400 font-semibold block text-[10px]">BARCODE / SKU</span>
                                <span className="font-mono font-bold text-slate-800">{selectedProduct.sku || 'N/A'}</span>
                            </div>

                            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/70">
                                <span className="text-slate-400 font-semibold block text-[10px]">CATEGORY</span>
                                <span className="font-bold text-slate-800">{selectedProduct.category?.name || 'General'}</span>
                            </div>
                        </div>

                        <div className="p-3 bg-purple-50 text-purple-800 rounded-2xl text-xs flex items-center gap-2 border border-purple-100">
                            <Info size={16} className="shrink-0" />
                            <span>This is a read-only inventory lookup view. To bill this item, switch to <b>POS Terminal</b>.</span>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
