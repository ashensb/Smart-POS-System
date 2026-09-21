import React, { useState } from 'react';
import { Search, RotateCcw, CheckCircle, AlertCircle } from 'lucide-react';

export default function Returns() {
    const [invoiceNo, setInvoiceNo] = useState('');
    const [foundOrder, setFoundOrder] = useState(null);

    const handleSearch = (e) => {
        e.preventDefault();
        if (!invoiceNo) return;
        // Demo Data - Backend API එක සම්බන්ධ කළ පසු මෙතනින් Fetch කළ හැක
        setFoundOrder({
            id: invoiceNo,
            date: '2026-09-17 08:30 AM',
            items: [
                { id: 1, name: 'GEL', price: 2500, qty: 2 },
            ],
            total: 5000,
        });
    };

    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Returns & Refunds</h1>
                <p className="text-sm text-slate-500">Search invoice to process customer item returns</p>
            </div>

            {/* Search Box */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm max-w-xl">
                <form onSubmit={handleSearch} className="flex gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3.5 top-3 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Enter Invoice No (e.g. INV-1002)..."
                            value={invoiceNo}
                            onChange={(e) => setInvoiceNo(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition"
                    >
                        Search Invoice
                    </button>
                </form>
            </div>

            {/* Invoice Details & Refund Processing */}
            {foundOrder ? (
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                    <div className="flex justify-between items-center border-b pb-4">
                        <div>
                            <span className="text-xs font-semibold text-blue-600 uppercase">Invoice Found</span>
                            <h3 className="text-lg font-bold text-slate-800">#{foundOrder.id}</h3>
                        </div>
                        <span className="text-xs text-slate-500">{foundOrder.date}</span>
                    </div>

                    <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-slate-700">Purchased Items:</h4>
                        {foundOrder.items.map((item) => (
                            <div key={item.id} className="flex justify-between items-center bg-slate-50 p-3 rounded-xl">
                                <div>
                                    <p className="text-sm font-medium text-slate-800">{item.name}</p>
                                    <p className="text-xs text-slate-500">Qty: {item.qty} x Rs. {item.price}</p>
                                </div>
                                <button className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-semibold transition">
                                    <RotateCcw size={14} /> Refund Item
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-12 text-center text-slate-400">
                    <AlertCircle className="mx-auto mb-2 opacity-50" size={32} />
                    <p className="text-sm">Enter a valid invoice number above to inspect items and issue refunds.</p>
                </div>
            )}
        </div>
    );
}