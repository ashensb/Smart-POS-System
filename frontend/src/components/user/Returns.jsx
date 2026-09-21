import React, { useState } from 'react';
import API from '../../services/api';
import { 
    Search, 
    RotateCcw, 
    CheckCircle2, 
    AlertCircle, 
    Package, 
    Printer, 
    ArrowRight, 
    X,
    Calendar,
    Receipt
} from 'lucide-react';

export default function Returns() {
    const [invoiceNo, setInvoiceNo] = useState('');
    const [searching, setSearching] = useState(false);
    const [foundOrder, setFoundOrder] = useState(null);
    const [searchError, setSearchError] = useState('');

    // Selected item to return
    const [selectedItem, setSelectedItem] = useState(null);
    const [returnQty, setReturnQty] = useState(1);
    const [returnReason, setReturnReason] = useState('Damaged or Defective Item');
    const [submittingReturn, setSubmittingReturn] = useState(false);
    const [returnSuccessData, setReturnSuccessData] = useState(null);

    const handleSearch = async (e) => {
        e.preventDefault();
        const trimmed = invoiceNo.trim();
        if (!trimmed) return;

        setSearching(true);
        setSearchError('');
        setFoundOrder(null);
        setSelectedItem(null);
        setReturnSuccessData(null);

        try {
            const res = await API.get(`/pos/returns/search?invoice_no=${encodeURIComponent(trimmed)}`);
            if (res.data.success && res.data.sale) {
                setFoundOrder(res.data.sale);
            } else {
                setSearchError('No invoice found for ' + trimmed);
            }
        } catch (err) {
            console.error('Invoice search error:', err);
            const msg = err.response?.data?.message || 'Invoice not found. Please verify the invoice number.';
            setSearchError(msg);
        } finally {
            setSearching(false);
        }
    };

    const handleOpenReturnModal = (item) => {
        setSelectedItem(item);
        setReturnQty(1);
        setReturnReason('Damaged or Defective Item');
    };

    const handleProcessRefund = async () => {
        if (!selectedItem || !foundOrder) return;

        setSubmittingReturn(true);
        try {
            const payload = {
                sale_id: foundOrder.id,
                product_id: selectedItem.product_id || selectedItem.product?.id,
                quantity: returnQty,
                reason: returnReason,
            };

            const res = await API.post('/pos/returns', payload);
            if (res.data.success) {
                setReturnSuccessData(res.data);
                setSelectedItem(null);
            }
        } catch (err) {
            console.error('Return process error:', err);
            alert(err.response?.data?.message || 'Failed to process return. Please try again.');
        } finally {
            setSubmittingReturn(false);
        }
    };

    return (
        <div className="p-4 sm:p-6 space-y-6 overflow-y-auto h-full bg-slate-100/70 font-sans">
            
            {/* Header */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
                <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-red-100 text-red-700 rounded-full text-[11px] font-bold uppercase tracking-wider">
                        Inventory Restock & Refunds
                    </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight mt-1">Returns & Refunds</h1>
                <p className="text-slate-500 text-xs sm:text-sm">Search customer invoice to inspect items, issue cash/card refunds, and restore inventory stock.</p>
            </div>

            {/* Invoice Search Card */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm max-w-2xl">
                <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Enter Invoice No (e.g. INV-20260921-1234 or #1)..."
                            value={invoiceNo}
                            onChange={(e) => setInvoiceNo(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={searching || !invoiceNo.trim()}
                        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold rounded-2xl text-xs sm:text-sm transition flex items-center justify-center gap-2 shadow-md shadow-blue-500/20"
                    >
                        {searching ? 'Searching...' : 'Search Invoice'}
                    </button>
                </form>

                {searchError && (
                    <div className="mt-4 p-3.5 bg-red-50 text-red-700 rounded-2xl text-xs font-semibold flex items-center gap-2 border border-red-100">
                        <AlertCircle size={16} />
                        <span>{searchError}</span>
                    </div>
                )}
            </div>

            {/* Refund Success Notification Modal */}
            {returnSuccessData && (
                <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-3xl max-w-2xl shadow-sm space-y-4 animate-in fade-in duration-200">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center">
                            <CheckCircle2 size={24} />
                        </div>
                        <div>
                            <h3 className="font-extrabold text-emerald-900 text-base">Refund Processed Successfully!</h3>
                            <p className="text-xs text-emerald-700">Return Slip No: <span className="font-mono font-bold">{returnSuccessData.return_no}</span></p>
                        </div>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-emerald-100 text-xs space-y-2">
                        <div className="flex justify-between text-slate-700">
                            <span>Item Returned:</span>
                            <span className="font-bold">{returnSuccessData.product_name}</span>
                        </div>
                        <div className="flex justify-between text-slate-700">
                            <span>Restocked Quantity:</span>
                            <span className="font-bold text-emerald-600">+{returnSuccessData.quantity} Units</span>
                        </div>
                        <div className="flex justify-between text-slate-700">
                            <span>New Stock Level:</span>
                            <span className="font-bold">{returnSuccessData.new_stock} Units</span>
                        </div>
                        <div className="flex justify-between text-slate-900 font-black text-sm pt-2 border-t border-slate-100">
                            <span>Refund Total:</span>
                            <span className="text-red-600">Rs. {Number(returnSuccessData.refund_amount).toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={() => window.print()}
                            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
                        >
                            <Printer size={15} /> Print Refund Slip
                        </button>
                        <button
                            onClick={() => setReturnSuccessData(null)}
                            className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold transition"
                        >
                            Dismiss
                        </button>
                    </div>
                </div>
            )}

            {/* Invoice Details & Purchased Item List */}
            {foundOrder ? (
                <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm max-w-2xl space-y-5">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-100 pb-4">
                        <div>
                            <span className="text-[10px] font-extrabold text-blue-600 uppercase tracking-wider">Invoice Verified</span>
                            <h3 className="text-lg font-black text-slate-800">{foundOrder.invoice_no || `#INV-${foundOrder.id}`}</h3>
                            <p className="text-xs text-slate-400 mt-0.5">Purchased on {new Date(foundOrder.created_at).toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                            <span className="text-xs text-slate-400 block">Total Amount</span>
                            <span className="text-base font-black text-slate-900">Rs. {Number(foundOrder.net_total || foundOrder.total_amount).toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Purchased Items:</h4>
                        
                        <div className="divide-y divide-slate-100">
                            {foundOrder.items?.map((item) => (
                                <div key={item.id} className="py-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 shrink-0">
                                            <Package size={20} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-800">{item.product?.name || `Product #${item.product_id}`}</p>
                                            <p className="text-[11px] text-slate-400">
                                                Qty: <span className="font-bold text-slate-700">{item.quantity}</span> &times; Rs. {Number(item.price).toFixed(2)} = <span className="font-bold text-slate-800">Rs. {(item.quantity * item.price).toFixed(2)}</span>
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleOpenReturnModal(item)}
                                        className="px-3.5 py-2 bg-red-50 hover:bg-red-600 hover:text-white text-red-600 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0"
                                    >
                                        <RotateCcw size={14} /> Return Item
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            ) : !returnSuccessData && (
                <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center text-slate-400 max-w-2xl space-y-2">
                    <Receipt className="mx-auto text-slate-300" size={40} />
                    <h4 className="font-bold text-slate-600 text-sm">No Invoice Selected</h4>
                    <p className="text-xs">Enter a valid invoice number above to load the customer's purchase list and select items to return.</p>
                </div>
            )}

            {/* ITEM RETURN MODAL */}
            {selectedItem && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4 animate-in fade-in duration-150">
                    <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 space-y-5 border border-slate-100">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2">
                                <RotateCcw size={18} className="text-red-600" />
                                <h3 className="font-bold text-slate-800 text-sm">Return & Refund Item</h3>
                            </div>
                            <button onClick={() => setSelectedItem(null)} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
                                <X size={18} />
                            </button>
                        </div>

                        <div className="bg-slate-50 p-4 rounded-2xl space-y-1">
                            <p className="text-xs font-extrabold text-slate-800">{selectedItem.product?.name || `Product #${selectedItem.product_id}`}</p>
                            <p className="text-[11px] text-slate-500">Purchased Qty: <span className="font-bold">{selectedItem.quantity}</span> | Unit Price: <span className="font-bold">Rs. {Number(selectedItem.price).toFixed(2)}</span></p>
                        </div>

                        {/* Quantity selection */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-600">Return Quantity:</label>
                            <div className="flex items-center gap-3">
                                <div className="flex items-center bg-slate-100 rounded-xl border border-slate-200">
                                    <button 
                                        onClick={() => setReturnQty(q => Math.max(1, q - 1))}
                                        className="px-3 py-2 text-slate-600 font-bold hover:bg-slate-200 rounded-l-xl"
                                    >
                                        -
                                    </button>
                                    <span className="px-4 text-xs font-black text-slate-800">{returnQty}</span>
                                    <button 
                                        onClick={() => setReturnQty(q => Math.min(selectedItem.quantity, q + 1))}
                                        className="px-3 py-2 text-slate-600 font-bold hover:bg-slate-200 rounded-r-xl"
                                    >
                                        +
                                    </button>
                                </div>
                                <span className="text-xs text-slate-400">(Max: {selectedItem.quantity})</span>
                            </div>
                        </div>

                        {/* Reason selection */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-600">Reason for Return:</label>
                            <select
                                value={returnReason}
                                onChange={(e) => setReturnReason(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500"
                            >
                                <option value="Damaged or Defective Item">Damaged or Defective Item</option>
                                <option value="Expired Product">Expired Product</option>
                                <option value="Wrong Item Purchased">Wrong Item Purchased</option>
                                <option value="Customer Changed Mind">Customer Changed Mind</option>
                                <option value="Exchange for other item">Exchange for other item</option>
                            </select>
                        </div>

                        {/* Refund Summary */}
                        <div className="p-3 bg-red-50 rounded-xl border border-red-100 flex justify-between items-center text-xs">
                            <span className="font-bold text-red-900">Total Refund Due:</span>
                            <span className="font-black text-red-600 text-sm">Rs. {(returnQty * selectedItem.price).toFixed(2)}</span>
                        </div>

                        {/* Action buttons */}
                        <div className="grid grid-cols-2 gap-2 pt-2">
                            <button
                                onClick={() => setSelectedItem(null)}
                                className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleProcessRefund}
                                disabled={submittingReturn}
                                className="py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-slate-300 text-white font-bold rounded-xl text-xs transition shadow-md shadow-red-500/20"
                            >
                                {submittingReturn ? 'Processing...' : 'Confirm Refund'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}