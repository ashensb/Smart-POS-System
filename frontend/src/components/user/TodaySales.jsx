import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { 
    Receipt, 
    Search, 
    Calendar, 
    DollarSign, 
    CreditCard, 
    ShoppingBag, 
    Eye, 
    Printer, 
    X, 
    RefreshCw,
    CheckCircle2,
    Clock
} from 'lucide-react';

export default function TodaySales() {
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDate, setSelectedDate] = useState(() => {
        // Default to today's date in YYYY-MM-DD
        return new Date().toISOString().split('T')[0];
    });
    const [selectedSale, setSelectedSale] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        fetchSales();
    }, [selectedDate]);

    const fetchSales = async () => {
        setLoading(true);
        try {
            let url = `/pos/sales?date=${selectedDate}`;
            const res = await API.get(url).catch(async () => {
                // Fallback to admin/sales
                return await API.get(`/admin/sales?date=${selectedDate}`);
            });
            setSales(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error('Error fetching today sales:', err);
            setSales([]);
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = (sale) => {
        setSelectedSale(sale);
        setIsModalOpen(true);
    };

    const handlePrint = () => {
        window.print();
    };

    const filteredSales = sales.filter((sale) => {
        const inv = (sale.invoice_no || `INV-${sale.id}`).toLowerCase();
        const method = (sale.payment_method || '').toLowerCase();
        const query = searchTerm.toLowerCase();
        return inv.includes(query) || method.includes(query);
    });

    const totalRevenue = filteredSales.reduce((sum, s) => sum + Number(s.net_total || s.total_amount || 0), 0);
    const totalTransactions = filteredSales.length;

    return (
        <div className="p-4 sm:p-6 space-y-6 overflow-y-auto h-full bg-slate-100/70 font-sans">
            
            {/* Header section */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-[11px] font-bold uppercase tracking-wider">
                            Daily Transactions
                        </span>
                    </div>
                    <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight mt-1">Today's Sales History</h1>
                    <p className="text-slate-500 text-xs sm:text-sm">Review, audit, and re-print customer receipts for today's transactions.</p>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <button 
                        onClick={fetchSales}
                        disabled={loading}
                        className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition"
                        title="Refresh"
                    >
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-2xl text-xs font-bold text-slate-700 w-full sm:w-auto shadow-xs">
                        <Calendar size={15} className="text-slate-400" />
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="bg-transparent outline-none cursor-pointer text-xs"
                        />
                    </div>
                </div>
            </div>

            {/* Metric Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total Sales Revenue</p>
                        <h3 className="text-2xl font-black text-slate-800 mt-1">
                            Rs. {totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </h3>
                    </div>
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                        <DollarSign size={24} />
                    </div>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Completed Orders</p>
                        <h3 className="text-2xl font-black text-slate-800 mt-1">{totalTransactions}</h3>
                    </div>
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                        <ShoppingBag size={24} />
                    </div>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between sm:col-span-2 lg:col-span-1">
                    <div>
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Avg Order Value</p>
                        <h3 className="text-2xl font-black text-purple-600 mt-1">
                            Rs. {totalTransactions > 0 ? (totalRevenue / totalTransactions).toFixed(2) : '0.00'}
                        </h3>
                    </div>
                    <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center">
                        <Receipt size={24} />
                    </div>
                </div>
            </div>

            {/* Search Filter Bar */}
            <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-sm">
                <div className="relative w-full sm:w-96">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search invoice number or payment method..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition"
                    />
                </div>
            </div>

            {/* Sales Table */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                        <thead>
                            <tr className="bg-slate-50/80 border-b border-slate-100 font-bold text-slate-400 uppercase tracking-wider text-[11px]">
                                <th className="p-4">Invoice No</th>
                                <th className="p-4">Time</th>
                                <th className="p-4">Payment Method</th>
                                <th className="p-4">Discount</th>
                                <th className="p-4">Net Total</th>
                                <th className="p-4 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-12 text-slate-400">Loading today's sales records...</td>
                                </tr>
                            ) : filteredSales.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-12 text-slate-400">
                                        No sales transactions found for {selectedDate}.
                                    </td>
                                </tr>
                            ) : (
                                filteredSales.map((sale) => (
                                    <tr key={sale.id} className="hover:bg-slate-50/80 transition">
                                        <td className="p-4 font-mono font-bold text-slate-900">
                                            {sale.invoice_no || `#INV-${sale.id}`}
                                        </td>
                                        <td className="p-4 text-slate-500 flex items-center gap-1.5 pt-5">
                                            <Clock size={13} className="text-slate-400" />
                                            {new Date(sale.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td className="p-4">
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-blue-50 text-blue-700 uppercase">
                                                <CreditCard size={11} />
                                                {sale.payment_method}
                                            </span>
                                        </td>
                                        <td className="p-4 text-slate-500">
                                            Rs. {Number(sale.discount || 0).toFixed(2)}
                                        </td>
                                        <td className="p-4 font-black text-slate-900 text-sm">
                                            Rs. {Number(sale.net_total || sale.total_amount).toFixed(2)}
                                        </td>
                                        <td className="p-4 text-center">
                                            <button
                                                onClick={() => handleViewDetails(sale)}
                                                className="px-3 py-1.5 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-600 rounded-xl transition inline-flex items-center gap-1 text-xs font-bold"
                                            >
                                                <Eye size={14} /> View Bill
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* INVOICE MODAL FOR RE-PRINTING */}
            {isModalOpen && selectedSale && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4 animate-in fade-in duration-150">
                    <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden p-6 space-y-4 border border-slate-100">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2">
                                <Receipt size={20} className="text-blue-600" />
                                <h3 className="font-bold text-slate-800 text-sm">Invoice Details</h3>
                            </div>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Thermal Print Box */}
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-xs font-mono space-y-2">
                            <div className="text-center border-b border-dashed border-slate-300 pb-2">
                                <h2 className="font-bold text-slate-900 text-sm">SMART POS SYSTEM</h2>
                                <p className="text-[10px] text-slate-500">Invoice: {selectedSale.invoice_no || `#INV-${selectedSale.id}`}</p>
                                <p className="text-[10px] text-slate-500">{new Date(selectedSale.created_at).toLocaleString()}</p>
                            </div>

                            <div className="divide-y divide-slate-200 py-1 max-h-48 overflow-y-auto">
                                {selectedSale.items?.map((item, index) => (
                                    <div key={index} className="py-1 flex justify-between">
                                        <div className="truncate mr-2">
                                            <span>{item.product?.name || `Product #${item.product_id}`}</span>
                                            <span className="text-slate-400 text-[10px] block">{item.quantity} x {Number(item.price).toFixed(2)}</span>
                                        </div>
                                        <span className="font-bold shrink-0">Rs. {(item.quantity * item.price).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t border-dashed border-slate-300 pt-2 space-y-1 text-[11px]">
                                <div className="flex justify-between">
                                    <span>Subtotal:</span>
                                    <span>Rs. {Number(selectedSale.total_amount || selectedSale.net_total).toFixed(2)}</span>
                                </div>
                                {Number(selectedSale.discount) > 0 && (
                                    <div className="flex justify-between text-emerald-600">
                                        <span>Discount:</span>
                                        <span>- Rs. {Number(selectedSale.discount).toFixed(2)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between font-bold text-xs pt-1 border-t border-slate-300">
                                    <span>Net Total:</span>
                                    <span>Rs. {Number(selectedSale.net_total).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-[10px] text-slate-500 pt-1">
                                    <span>Payment Method:</span>
                                    <span className="uppercase font-bold text-slate-700">{selectedSale.payment_method}</span>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handlePrint}
                            className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-2 transition shadow-lg shadow-slate-900/10"
                        >
                            <Printer size={16} /> Re-print Customer Bill
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
}
