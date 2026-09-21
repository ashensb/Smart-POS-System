import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { 
    Wallet, 
    DollarSign, 
    Clock, 
    CheckCircle2, 
    AlertTriangle, 
    Printer, 
    RefreshCw, 
    Play, 
    LogOut,
    CreditCard,
    QrCode,
    ShoppingBag,
    X
} from 'lucide-react';

export default function Shift() {
    const [loading, setLoading] = useState(true);
    const [shiftData, setShiftData] = useState({
        isShiftActive: false,
        openingBalance: 5000,
        cashSales: 0,
        cardSales: 0,
        qrSales: 0,
        totalOrders: 0,
        expectedCash: 5000,
        shift: null
    });

    // Open Shift Form
    const [newOpeningFloat, setNewOpeningFloat] = useState('5000.00');
    const [openNotes, setOpenNotes] = useState('');
    const [openingLoading, setOpeningLoading] = useState(false);

    // Close Shift Form
    const [countedCash, setCountedCash] = useState('');
    const [closingNotes, setClosingNotes] = useState('');
    const [closingLoading, setClosingLoading] = useState(false);

    // Closed Summary Modal
    const [closingSummary, setClosingSummary] = useState(null);

    useEffect(() => {
        fetchShiftDetails();
    }, []);

    const fetchShiftDetails = async () => {
        setLoading(true);
        try {
            const res = await API.get('/pos/shift/current');
            if (res.data.success) {
                setShiftData(res.data);
            }
        } catch (err) {
            console.error('Error fetching shift details:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenShift = async (e) => {
        e.preventDefault();
        const floatVal = Number(newOpeningFloat);
        if (isNaN(floatVal) || floatVal < 0) {
            alert('Please enter a valid opening float amount.');
            return;
        }

        setOpeningLoading(true);
        try {
            const res = await API.post('/pos/shift/open', {
                opening_balance: floatVal,
                notes: openNotes,
            });
            if (res.data.success) {
                fetchShiftDetails();
            }
        } catch (err) {
            console.error('Error opening shift:', err);
            alert(err.response?.data?.message || 'Failed to open shift.');
        } finally {
            setOpeningLoading(false);
        }
    };

    const handleCloseShift = async (e) => {
        e.preventDefault();
        const cashVal = Number(countedCash);
        if (isNaN(cashVal) || cashVal < 0) {
            alert('Please enter the actual counted cash in drawer.');
            return;
        }

        setClosingLoading(true);
        try {
            const res = await API.post('/pos/shift/close', {
                closing_balance: cashVal,
                notes: closingNotes,
            });
            if (res.data.success) {
                setClosingSummary(res.data.summary);
                fetchShiftDetails();
            }
        } catch (err) {
            console.error('Error closing shift:', err);
            alert(err.response?.data?.message || 'Failed to close shift.');
        } finally {
            setClosingLoading(false);
        }
    };

    const countedVal = Number(countedCash) || 0;
    const variance = countedCash !== '' ? countedVal - (shiftData.expectedCash || 0) : null;

    return (
        <div className="p-4 sm:p-6 space-y-6 overflow-y-auto h-full bg-slate-100/70 font-sans">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 bg-amber-100 text-amber-700 rounded-full text-[11px] font-bold uppercase tracking-wider">
                            Cash Register & Drawer
                        </span>
                    </div>
                    <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight mt-1">Register & Shift Management</h1>
                    <p className="text-slate-500 text-xs sm:text-sm">Control drawer cash float, monitor live shift cash transactions, and perform closing reconciliations.</p>
                </div>

                <button 
                    onClick={fetchShiftDetails}
                    disabled={loading}
                    className="p-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl transition border border-slate-200"
                    title="Refresh Shift Data"
                >
                    <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                </button>
            </div>

            {/* If NO active shift is open, prompt to START shift */}
            {!shiftData.isShiftActive ? (
                <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm max-w-xl space-y-6">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center">
                            <Wallet size={24} />
                        </div>
                        <div>
                            <h2 className="text-lg font-black text-slate-800">Start Cashier Shift</h2>
                            <p className="text-xs text-slate-500">Enter initial cash float before taking customer orders.</p>
                        </div>
                    </div>

                    <form onSubmit={handleOpenShift} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-700">Opening Cash Float (LKR):</label>
                            <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">Rs.</span>
                                <input
                                    type="number"
                                    step="0.01"
                                    required
                                    value={newOpeningFloat}
                                    onChange={(e) => setNewOpeningFloat(e.target.value)}
                                    placeholder="5000.00"
                                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-none focus:border-amber-500 focus:bg-white"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-700">Shift Notes (Optional):</label>
                            <input
                                type="text"
                                value={openNotes}
                                onChange={(e) => setOpenNotes(e.target.value)}
                                placeholder="e.g. Morning counter shift with standard float"
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs focus:outline-none focus:border-amber-500"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={openingLoading}
                            className="w-full py-3.5 bg-amber-600 hover:bg-amber-700 text-white font-black rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-amber-500/20"
                        >
                            <Play size={16} />
                            {openingLoading ? 'Opening Register...' : 'Open Shift & Unlock Register'}
                        </button>
                    </form>
                </div>
            ) : (
                /* ACTIVE SHIFT DASHBOARD */
                <div className="space-y-6">
                    {/* Shift Metric Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        
                        {/* Status Card */}
                        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Shift Status</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>
                                    <h3 className="text-xl font-black text-slate-800">Active</h3>
                                </div>
                                <p className="text-[11px] text-slate-400 mt-1">
                                    Started: {shiftData.shift?.opened_at ? new Date(shiftData.shift.opened_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Today'}
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                                <Clock size={22} />
                            </div>
                        </div>

                        {/* Opening Float */}
                        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Opening Cash Float</p>
                                <h3 className="text-xl font-black text-slate-800 mt-1">
                                    Rs. {Number(shiftData.openingBalance || 0).toFixed(2)}
                                </h3>
                                <p className="text-[11px] text-slate-400 mt-1">Starting drawer cash</p>
                            </div>
                            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                                <Wallet size={22} />
                            </div>
                        </div>

                        {/* Cash Sales */}
                        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Shift Cash Sales</p>
                                <h3 className="text-xl font-black text-emerald-600 mt-1">
                                    + Rs. {Number(shiftData.cashSales || 0).toFixed(2)}
                                </h3>
                                <p className="text-[11px] text-slate-400 mt-1">Cash in drawer</p>
                            </div>
                            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                                <DollarSign size={22} />
                            </div>
                        </div>

                        {/* Expected Cash in Drawer */}
                        <div className="bg-gradient-to-br from-slate-900 to-blue-950 p-5 rounded-3xl text-white shadow-lg shadow-slate-900/10 flex items-center justify-between border border-slate-800">
                            <div>
                                <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Expected Cash</p>
                                <h3 className="text-2xl font-black text-emerald-400 mt-1">
                                    Rs. {Number(shiftData.expectedCash || 0).toFixed(2)}
                                </h3>
                                <p className="text-[10px] text-slate-300 mt-1">Float + Cash Sales</p>
                            </div>
                            <div className="w-12 h-12 bg-blue-500/20 text-blue-400 rounded-2xl flex items-center justify-center border border-blue-400/30">
                                <Wallet size={22} />
                            </div>
                        </div>

                    </div>

                    {/* Secondary Metrics: Card & QR Sales */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
                            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                                <CreditCard size={18} />
                            </div>
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold uppercase">Card Sales:</span>
                                <p className="text-sm font-extrabold text-slate-800">Rs. {Number(shiftData.cardSales || 0).toFixed(2)}</p>
                            </div>
                        </div>

                        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
                            <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl">
                                <QrCode size={18} />
                            </div>
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold uppercase">QR Pay Sales:</span>
                                <p className="text-sm font-extrabold text-slate-800">Rs. {Number(shiftData.qrSales || 0).toFixed(2)}</p>
                            </div>
                        </div>

                        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
                            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
                                <ShoppingBag size={18} />
                            </div>
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold uppercase">Total Shift Orders:</span>
                                <p className="text-sm font-extrabold text-slate-800">{shiftData.totalOrders} Invoices</p>
                            </div>
                        </div>
                    </div>

                    {/* CLOSE SHIFT FORM */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm max-w-xl space-y-5">
                        <div className="border-b border-slate-100 pb-3">
                            <h3 className="text-base font-black text-slate-800">Close Register & End Shift</h3>
                            <p className="text-xs text-slate-400 mt-0.5">Count total physical cash in the drawer and enter below to reconcile.</p>
                        </div>

                        <form onSubmit={handleCloseShift} className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-700">Actual Cash Counted in Drawer (LKR):</label>
                                <div className="relative">
                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">Rs.</span>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        placeholder="0.00"
                                        value={countedCash}
                                        onChange={(e) => setCountedCash(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-none focus:border-red-500 focus:bg-white"
                                    />
                                </div>
                            </div>

                            {/* Live Variance Calculation Alert */}
                            {variance !== null && (
                                <div className={`p-3.5 rounded-2xl text-xs font-bold flex items-center justify-between border ${
                                    variance === 0 
                                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                                        : variance > 0 
                                            ? 'bg-blue-50 text-blue-800 border-blue-200' 
                                            : 'bg-red-50 text-red-800 border-red-200'
                                }`}>
                                    <span>
                                        Drawer Variance ({variance === 0 ? 'Balanced' : variance > 0 ? 'Over' : 'Short'}):
                                    </span>
                                    <span className="text-sm font-black">
                                        {variance >= 0 ? `+ Rs. ${variance.toFixed(2)}` : `- Rs. ${Math.abs(variance).toFixed(2)}`}
                                    </span>
                                </div>
                            )}

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-700">Closing Notes:</label>
                                <input
                                    type="text"
                                    value={closingNotes}
                                    onChange={(e) => setClosingNotes(e.target.value)}
                                    placeholder="e.g. End of shift, drawer reconciled"
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs focus:outline-none focus:border-red-500"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={closingLoading}
                                className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-black rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-red-500/20"
                            >
                                <LogOut size={16} />
                                {closingLoading ? 'Closing Register...' : 'Close Register & End Shift'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* SHIFT SUMMARY MODAL */}
            {closingSummary && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl space-y-4 border border-slate-100">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                            <h3 className="font-bold text-slate-800 text-sm">Shift End Summary</h3>
                            <button onClick={() => setClosingSummary(null)} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
                                <X size={18} />
                            </button>
                        </div>

                        {/* Thermal Print Box */}
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-xs font-mono space-y-2">
                            <div className="text-center border-b border-dashed border-slate-300 pb-2">
                                <p className="font-bold text-slate-900">REGISTER SHIFT REPORT</p>
                                <p className="text-[10px] text-slate-500">{closingSummary.closed_at}</p>
                            </div>

                            <div className="space-y-1.5 py-2 text-slate-700 text-[11px]">
                                <div className="flex justify-between">
                                    <span>Opening Float:</span>
                                    <span className="font-bold">Rs. {Number(closingSummary.openingBalance).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Cash Sales:</span>
                                    <span className="font-bold">+ Rs. {Number(closingSummary.cashSales).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between font-bold pt-1 border-t border-slate-200">
                                    <span>Expected Cash:</span>
                                    <span>Rs. {Number(closingSummary.expectedCash).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between font-bold">
                                    <span>Counted Cash:</span>
                                    <span>Rs. {Number(closingSummary.closingBalance).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between font-black pt-1 border-t border-dashed border-slate-300">
                                    <span>Variance:</span>
                                    <span className={closingSummary.difference >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                                        {closingSummary.difference >= 0 ? `+ Rs. ${Number(closingSummary.difference).toFixed(2)}` : `- Rs. ${Math.abs(closingSummary.difference).toFixed(2)}`} ({closingSummary.status})
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <button
                                onClick={() => window.print()}
                                className="py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition"
                            >
                                <Printer size={15} /> Print Report
                            </button>
                            <button
                                onClick={() => setClosingSummary(null)}
                                className="py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}