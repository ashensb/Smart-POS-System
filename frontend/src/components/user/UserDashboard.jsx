import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { 
    ShoppingBag, 
    DollarSign,
    Package,
    AlertTriangle,
    ArrowUpRight, 
    PlusCircle, 
    Receipt, 
    Search, 
    Clock, 
    RefreshCw,
    Wallet,
    ChevronRight,
    Eye,
    X,
    Printer
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function UserDashboard() {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalOrders: 0,
        totalRevenue: 0,
        totalProducts: 0,
        lowStockCount: 0
    });
    const [lowStockItems, setLowStockItems] = useState([]);
    const [recentSales, setRecentSales] = useState([]);
    const [selectedSale, setSelectedSale] = useState(null);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            // Try dedicated dashboard-stats first
            const res = await API.get('/pos/dashboard-stats').catch(() => null);
            if (res && res.data && res.data.success) {
                setStats(res.data.stats || { totalOrders: 0, totalRevenue: 0, totalProducts: 0, lowStockCount: 0 });
                setLowStockItems(res.data.lowStockItems || []);
                setRecentSales(res.data.recentSales || []);
            } else {
                // Fallback to separate endpoints
                const [posRes, salesRes] = await Promise.all([
                    API.get('/pos/data').catch(() => ({ data: { products: [] } })),
                    API.get('/pos/sales').catch(() => ({ data: [] }))
                ]);

                const products = posRes.data.products || [];
                const sales = Array.isArray(salesRes.data) ? salesRes.data : [];

                const revenue = sales.reduce((sum, s) => sum + Number(s.net_total || s.total_amount || 0), 0);
                const lowStock = products.filter(p => Number(p.stock_quantity) <= 5);

                setStats({
                    totalOrders: sales.length,
                    totalRevenue: revenue,
                    totalProducts: products.length,
                    lowStockCount: lowStock.length
                });
                setLowStockItems(lowStock.slice(0, 8));
                setRecentSales(sales.slice(0, 6));
            }
        } catch (err) {
            console.error('Error fetching dashboard statistics:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-4 sm:p-6 space-y-6 overflow-y-auto h-full bg-slate-100/70 font-sans">
            
            {/* Header / Welcome Banner */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 p-6 rounded-3xl text-white shadow-xl shadow-slate-900/10 border border-slate-700/50">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-400/30 rounded-full text-[11px] font-bold uppercase tracking-wider">
                            Cashier Overview
                        </span>
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                            <Clock size={13} /> {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">Today's Summary</h1>
                    <p className="text-slate-300 text-xs sm:text-sm">Real-time daily register performance, live sales, and inventory alerts.</p>
                </div>
                
                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                    <button 
                        onClick={fetchDashboardData}
                        disabled={loading}
                        className="p-3 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-2xl transition border border-slate-700 active:scale-95"
                        title="Refresh data"
                    >
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <button 
                        onClick={() => navigate('/cashier/terminal')}
                        className="flex-1 sm:flex-initial bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 hover:shadow-blue-500/50 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
                    >
                        <PlusCircle size={18} />
                        New Bill / POS Terminal
                    </button>
                </div>
            </div>

            {/* 4 Core Summary Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* 1. Total Orders */}
                <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-between">
                    <div>
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total Orders (Today)</p>
                        <h3 className="text-2xl sm:text-3xl font-black text-slate-800 mt-1">
                            {loading ? '...' : stats.totalOrders}
                        </h3>
                        <span className="text-[11px] font-bold text-blue-600 flex items-center gap-0.5 mt-1">
                            <ArrowUpRight size={13} /> Completed sales
                        </span>
                    </div>
                    <div className="w-13 h-13 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-inner">
                        <ShoppingBag size={24} />
                    </div>
                </div>

                {/* 2. Total Revenue */}
                <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-between">
                    <div>
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total Revenue (Today)</p>
                        <h3 className="text-2xl sm:text-3xl font-black text-slate-800 mt-1">
                            Rs. {loading ? '...' : Number(stats.totalRevenue).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </h3>
                        <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-0.5 mt-1">
                            <ArrowUpRight size={13} /> Cash & Card Net
                        </span>
                    </div>
                    <div className="w-13 h-13 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shadow-inner">
                        <DollarSign size={24} />
                    </div>
                </div>

                {/* 3. Active Products */}
                <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-between">
                    <div>
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Active Products</p>
                        <h3 className="text-2xl sm:text-3xl font-black text-slate-800 mt-1">
                            {loading ? '...' : stats.totalProducts}
                        </h3>
                        <span className="text-[11px] font-medium text-slate-500 mt-1 block">In store inventory</span>
                    </div>
                    <div className="w-13 h-13 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center shadow-inner">
                        <Package size={24} />
                    </div>
                </div>

                {/* 4. Low Stock Alert */}
                <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-between">
                    <div>
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Low Stock Items</p>
                        <h3 className="text-2xl sm:text-3xl font-black text-amber-600 mt-1">
                            {loading ? '...' : stats.lowStockCount}
                        </h3>
                        <span className="text-[11px] font-bold text-amber-600 mt-1 flex items-center gap-1">
                            <AlertTriangle size={12} /> Stock &le; 5 units
                        </span>
                    </div>
                    <div className="w-13 h-13 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center shadow-inner">
                        <AlertTriangle size={24} />
                    </div>
                </div>

            </div>

            {/* Quick Navigation Action Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <button
                    onClick={() => navigate('/cashier/terminal')}
                    className="p-4 bg-white hover:bg-blue-50/50 rounded-2xl border border-slate-200/80 shadow-xs hover:border-blue-400 transition flex items-center gap-3 text-left group"
                >
                    <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-110 transition shrink-0">
                        <PlusCircle size={20} />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-800 group-hover:text-blue-600">POS Terminal</p>
                        <p className="text-[10px] text-slate-400">Quick Billing</p>
                    </div>
                </button>

                <button
                    onClick={() => navigate('/cashier/sales')}
                    className="p-4 bg-white hover:bg-emerald-50/50 rounded-2xl border border-slate-200/80 shadow-xs hover:border-emerald-400 transition flex items-center gap-3 text-left group"
                >
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition shrink-0">
                        <Receipt size={20} />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-800 group-hover:text-emerald-600">Today's Sales</p>
                        <p className="text-[10px] text-slate-400">View Invoices</p>
                    </div>
                </button>

                <button
                    onClick={() => navigate('/cashier/stock')}
                    className="p-4 bg-white hover:bg-purple-50/50 rounded-2xl border border-slate-200/80 shadow-xs hover:border-purple-400 transition flex items-center gap-3 text-left group"
                >
                    <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center group-hover:scale-110 transition shrink-0">
                        <Search size={20} />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-800 group-hover:text-purple-600">Stock Lookup</p>
                        <p className="text-[10px] text-slate-400">Check Inventory</p>
                    </div>
                </button>

                <button
                    onClick={() => navigate('/cashier/shift')}
                    className="p-4 bg-white hover:bg-amber-50/50 rounded-2xl border border-slate-200/80 shadow-xs hover:border-amber-400 transition flex items-center gap-3 text-left group"
                >
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center group-hover:scale-110 transition shrink-0">
                        <Wallet size={20} />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-800 group-hover:text-amber-600">Register / Shift</p>
                        <p className="text-[10px] text-slate-400">Cash Float & Close</p>
                    </div>
                </button>
            </div>

            {/* Split Section: Low Stock Warning + Recent Sales Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Low Stock Items Alert List */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
                                <AlertTriangle size={18} />
                            </div>
                            <div>
                                <h3 className="font-extrabold text-slate-800 text-sm sm:text-base">Low Stock Warnings</h3>
                                <p className="text-slate-400 text-xs">Items requiring restocking soon</p>
                            </div>
                        </div>
                        <button 
                            onClick={() => navigate('/cashier/stock')}
                            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 group"
                        >
                            View All <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                        </button>
                    </div>

                    {loading ? (
                        <div className="py-12 text-center text-slate-400 text-xs font-medium animate-pulse">Loading stock alerts...</div>
                    ) : lowStockItems.length === 0 ? (
                        <div className="py-12 text-center text-slate-400 text-xs font-medium bg-slate-50/50 rounded-2xl">
                            All products have sufficient stock! 🚀
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {lowStockItems.map((item) => (
                                <div key={item.id} className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/80 px-2 rounded-xl transition">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center shrink-0 border border-slate-200 text-slate-400 font-bold text-xs">
                                            {item.name.charAt(0)}
                                        </div>
                                        <div className="truncate">
                                            <p className="text-xs font-bold text-slate-800 truncate">{item.name}</p>
                                            <p className="text-[10px] text-slate-400">SKU: {item.sku || 'N/A'}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 shrink-0">
                                        <span className="text-xs font-bold text-slate-700">
                                            Rs. {Number(item.price).toFixed(2)}
                                        </span>
                                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                                            item.stock_quantity <= 0 
                                                ? 'bg-red-100 text-red-700' 
                                                : 'bg-amber-100 text-amber-700'
                                        }`}>
                                            {item.stock_quantity <= 0 ? 'Out of Stock' : `${item.stock_quantity} left`}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Recent Sales History */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-blue-100 text-blue-700 rounded-xl">
                                <Receipt size={18} />
                            </div>
                            <div>
                                <h3 className="font-extrabold text-slate-800 text-sm sm:text-base">Recent Invoices</h3>
                                <p className="text-slate-400 text-xs">Latest cashier transactions</p>
                            </div>
                        </div>
                        <button 
                            onClick={() => navigate('/cashier/sales')}
                            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 group"
                        >
                            View All <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                        </button>
                    </div>

                    {loading ? (
                        <div className="py-12 text-center text-slate-400 text-xs font-medium animate-pulse">Loading recent transactions...</div>
                    ) : recentSales.length === 0 ? (
                        <div className="py-12 text-center text-slate-400 text-xs font-medium bg-slate-50/50 rounded-2xl">
                            No sales recorded yet today.
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {recentSales.map((sale) => (
                                <div key={sale.id} className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/80 px-2 rounded-xl transition">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0 font-mono font-bold text-xs">
                                            #{sale.id}
                                        </div>
                                        <div className="truncate">
                                            <p className="text-xs font-bold text-slate-800 truncate">{sale.invoice_no || `INV-${sale.id}`}</p>
                                            <p className="text-[10px] text-slate-400">{new Date(sale.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} &bull; <span className="uppercase font-semibold text-slate-600">{sale.payment_method}</span></p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 shrink-0">
                                        <span className="text-xs font-black text-blue-600">
                                            Rs. {Number(sale.net_total || sale.total_amount).toFixed(2)}
                                        </span>
                                        <button 
                                            onClick={() => setSelectedSale(sale)}
                                            className="p-1.5 bg-slate-100 hover:bg-blue-100 text-slate-600 hover:text-blue-600 rounded-lg transition"
                                            title="View Receipt"
                                        >
                                            <Eye size={15} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>

            {/* Quick Receipt Modal */}
            {selectedSale && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4 animate-in fade-in duration-150">
                    <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden border border-slate-100 p-5 space-y-4">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                            <h3 className="font-bold text-slate-800 text-sm">Receipt Preview</h3>
                            <button onClick={() => setSelectedSale(null)} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
                                <X size={18} />
                            </button>
                        </div>

                        <div className="text-center space-y-1">
                            <h4 className="font-black text-slate-900 text-base">Smart POS Store</h4>
                            <p className="text-[11px] text-slate-400">Invoice: {selectedSale.invoice_no || `#INV-${selectedSale.id}`}</p>
                            <p className="text-[10px] text-slate-400">{new Date(selectedSale.created_at).toLocaleString()}</p>
                        </div>

                        <div className="divide-y divide-slate-100 text-xs my-2 max-h-48 overflow-y-auto">
                            {selectedSale.items?.map((item, idx) => (
                                <div key={idx} className="py-1.5 flex justify-between">
                                    <div>
                                        <p className="font-semibold text-slate-800">{item.product?.name || `Product #${item.product_id}`}</p>
                                        <p className="text-[10px] text-slate-400">{item.quantity} x Rs. {Number(item.price).toFixed(2)}</p>
                                    </div>
                                    <span className="font-bold text-slate-800">Rs. {(item.quantity * item.price).toFixed(2)}</span>
                                </div>
                            ))}
                        </div>

                        <div className="border-t border-slate-200 pt-3 space-y-1 text-xs">
                            <div className="flex justify-between font-black text-sm text-slate-900 pt-1">
                                <span>Net Total:</span>
                                <span className="text-blue-600">Rs. {Number(selectedSale.net_total || selectedSale.total_amount).toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-[11px] text-slate-500">
                                <span>Payment Method:</span>
                                <span className="uppercase font-bold text-slate-700">{selectedSale.payment_method}</span>
                            </div>
                        </div>

                        <button
                            onClick={() => window.print()}
                            className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition"
                        >
                            <Printer size={15} /> Print Receipt
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
}