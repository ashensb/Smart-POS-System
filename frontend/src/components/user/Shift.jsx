import React, { useState } from 'react';
import { Wallet, DollarSign, Clock, CheckCircle2 } from 'lucide-react';

export default function Shift() {
    const [openingBalance, setOpeningBalance] = useState('5000.00');
    const [isShiftActive, setIsShiftActive] = useState(true);

    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Register / Shift Management</h1>
                <p className="text-sm text-slate-500">Manage daily drawer cash float and shift sessions</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                    <div className="flex items-center gap-3 text-slate-500 text-xs font-semibold uppercase">
                        <Clock size={16} /> Shift Status
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></span>
                        <p className="text-xl font-bold text-slate-800">Active Shift</p>
                    </div>
                    <p className="text-xs text-slate-400">Started at 08:00 AM Today</p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                    <div className="flex items-center gap-3 text-slate-500 text-xs font-semibold uppercase">
                        <Wallet size={16} /> Opening Cash Float
                    </div>
                    <p className="text-xl font-bold text-slate-800">Rs. {openingBalance}</p>
                    <p className="text-xs text-slate-400">Recorded at shift start</p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                    <div className="flex items-center gap-3 text-slate-500 text-xs font-semibold uppercase">
                        <DollarSign size={16} /> Expected Cash Drawer
                    </div>
                    <p className="text-xl font-bold text-emerald-600">Rs. 10,000.00</p>
                    <p className="text-xs text-slate-400">Float + Total Cash Sales</p>
                </div>
            </div>

            {/* Shift Close / Action Card */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm max-w-xl space-y-4">
                <h3 className="text-base font-bold text-slate-800">Close Register / End Shift</h3>
                <p className="text-xs text-slate-500">Count the total cash in drawer and close the active session before leaving counter.</p>
                
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">Actual Cash Counted (LKR)</label>
                    <input 
                        type="number" 
                        placeholder="0.00" 
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <button className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold transition">
                    End Shift & Print Summary
                </button>
            </div>
        </div>
    );
}