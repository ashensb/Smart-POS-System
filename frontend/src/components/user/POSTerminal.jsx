import React, { useState, useEffect, useRef } from 'react';
import API from '../../services/api';
import { useCart } from '../../context/CartContext';
import { 
    Search, 
    Layers, 
    Package, 
    Plus, 
    Minus, 
    Trash2, 
    ShoppingCart, 
    CreditCard, 
    DollarSign, 
    QrCode, 
    CheckCircle2, 
    Printer, 
    RotateCcw, 
    X,
    User,
    Phone,
    Percent,
    ArrowRight,
    Tag
} from 'lucide-react';

export default function POSTerminal() {
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);

    // Cart Context
    const { cart, addToCart, updateQty, removeFromCart, clearCart } = useCart();

    // Billing & Payment States
    const [paymentMethod, setPaymentMethod] = useState('cash'); // 'cash' | 'card' | 'qr'
    const [discount, setDiscount] = useState('');
    const [tenderedAmount, setTenderedAmount] = useState('');
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    // Success & Receipt Modal
    const [completedSale, setCompletedSale] = useState(null);
    const [showReceiptModal, setShowReceiptModal] = useState(false);

    const searchInputRef = useRef(null);

    useEffect(() => {
        fetchPOSData();
    }, []);

    const fetchPOSData = async () => {
        setLoading(true);
        try {
            const res = await API.get('/pos/data');
            setCategories(res.data.categories || []);
            setProducts(res.data.products || []);
        } catch (err) {
            console.error('Error loading POS data:', err);
        } finally {
            setLoading(false);
        }
    };

    // Calculate Totals
    const subtotal = cart.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);
    const discountVal = Math.min(Number(discount) || 0, subtotal);
    const netTotal = Math.max(0, subtotal - discountVal);
    const tenderedVal = Number(tenderedAmount) || 0;
    const changeDue = paymentMethod === 'cash' && tenderedVal >= netTotal ? tenderedVal - netTotal : 0;

    // Filter Products
    const filteredProducts = products.filter((p) => {
        const matchesCat = selectedCategory === 'ALL' || String(p.category_id) === String(selectedCategory);
        const search = searchTerm.toLowerCase();
        const matchesSearch = p.name.toLowerCase().includes(search) || (p.sku && p.sku.toLowerCase().includes(search));
        return matchesCat && matchesSearch;
    });

    const getImageUrl = (imagePath) => {
        if (!imagePath) return null;
        if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
        let cleanPath = imagePath.replace(/^\//, '').replace(/^storage\//, '');
        const apiBaseUrl = API.defaults.baseURL 
            ? API.defaults.baseURL.replace(/\/api\/?$/, '') 
            : 'http://localhost:8000';
        return `${apiBaseUrl}/storage/${cleanPath}`;
    };

    // Checkout Handler
    const handleCheckout = async () => {
        if (cart.length === 0) {
            setErrorMessage('Cart is empty. Please add items to checkout.');
            return;
        }

        if (paymentMethod === 'cash' && tenderedVal < netTotal && tenderedVal > 0) {
            setErrorMessage(`Tendered cash (Rs. ${tenderedVal}) is less than Net Total (Rs. ${netTotal})`);
            return;
        }

        setIsSubmitting(true);
        setErrorMessage('');

        try {
            const payload = {
                items: cart.map((item) => ({
                    id: item.id,
                    qty: item.qty,
                    price: Number(item.price),
                })),
                payment_method: paymentMethod,
                discount: discountVal,
                subtotal: subtotal,
                total_amount: subtotal,
                net_total: netTotal,
                customer_name: customerName || null,
                customer_phone: customerPhone || null,
            };

            const res = await API.post('/pos/checkout', payload);

            if (res.data.success || res.status === 201) {
                setCompletedSale(res.data.sale);
                setShowReceiptModal(true);
                clearCart();
                setDiscount('');
                setTenderedAmount('');
                setCustomerName('');
                setCustomerPhone('');
                // Refresh product stock
                fetchPOSData();
            }
        } catch (err) {
            console.error('Checkout error:', err);
            const msg = err.response?.data?.message || 'Checkout failed. Please check stock levels and try again.';
            setErrorMessage(msg);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handlePrintReceipt = () => {
        window.print();
    };

    const handleNewOrder = () => {
        setShowReceiptModal(false);
        setCompletedSale(null);
        if (searchInputRef.current) {
            searchInputRef.current.focus();
        }
    };

    return (
        <div className="flex flex-col lg:flex-row h-full w-full bg-slate-100 overflow-hidden font-sans">
            
            {/* LEFT AREA: Product Catalog & Category Filter (approx 65% width) */}
            <div className="flex-1 flex flex-col h-full min-w-0 border-r border-slate-200 overflow-hidden">
                
                {/* Search & Top Action Bar */}
                <div className="p-4 bg-white border-b border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
                    <div className="relative w-full sm:w-96">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            ref={searchInputRef}
                            type="text"
                            placeholder="Scan barcode or search item name, SKU..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition"
                        />
                        {searchTerm && (
                            <button 
                                onClick={() => setSearchTerm('')} 
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            >
                                <X size={15} />
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500 w-full sm:w-auto justify-between sm:justify-end">
                        <span>Items: <b>{filteredProducts.length}</b></span>
                        <span className="px-2.5 py-1 bg-blue-50 text-blue-700 font-bold rounded-xl text-[11px]">
                            POS Terminal
                        </span>
                    </div>
                </div>

                {/* Category Filter Pills */}
                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200/70 flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0">
                    <button
                        onClick={() => setSelectedCategory('ALL')}
                        className={`px-4 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
                            selectedCategory === 'ALL'
                                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                                : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
                        }`}
                    >
                        <Layers size={14} /> All
                    </button>
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                                String(selectedCategory) === String(cat.id)
                                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                                    : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
                            }`}
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>

                {/* Product Grid Area */}
                <div className="flex-1 overflow-y-auto p-4">
                    {loading ? (
                        <div className="h-full flex items-center justify-center text-slate-400 text-xs font-medium animate-pulse">
                            Loading catalog products...
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400 text-xs">
                            <Package size={40} className="text-slate-300 mb-2" />
                            <p>No products found matching your search.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 xl:grid-cols-4 gap-3.5">
                            {filteredProducts.map((p) => {
                                const isOutOfStock = p.stock_quantity <= 0;
                                const inCartItem = cart.find(i => i.id === p.id);
                                return (
                                    <div
                                        key={p.id}
                                        onClick={() => !isOutOfStock && addToCart(p)}
                                        className={`bg-white rounded-2xl border p-3 flex flex-col justify-between transition-all duration-200 select-none ${
                                            isOutOfStock 
                                                ? 'opacity-60 border-slate-200 cursor-not-allowed bg-slate-50' 
                                                : 'border-slate-200/90 hover:border-blue-500 hover:shadow-lg cursor-pointer hover:-translate-y-0.5 active:translate-y-0'
                                        }`}
                                    >
                                        <div>
                                            <div className="w-full h-28 bg-slate-100 rounded-xl overflow-hidden flex items-center justify-center relative border border-slate-100">
                                                {p.image ? (
                                                    <img 
                                                        src={getImageUrl(p.image)} 
                                                        alt={p.name} 
                                                        className="w-full h-full object-cover"
                                                        onError={(e) => {
                                                            e.target.onerror = null;
                                                            e.target.src = 'https://placehold.co/300x200?text=No+Img';
                                                        }}
                                                    />
                                                ) : (
                                                    <Package size={32} className="text-slate-300" />
                                                )}

                                                {/* Stock badge */}
                                                {isOutOfStock ? (
                                                    <span className="absolute top-1.5 right-1.5 bg-red-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow">
                                                        Out of Stock
                                                    </span>
                                                ) : p.stock_quantity <= 5 ? (
                                                    <span className="absolute top-1.5 right-1.5 bg-amber-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow">
                                                        {p.stock_quantity} left
                                                    </span>
                                                ) : (
                                                    <span className="absolute top-1.5 right-1.5 bg-slate-800/80 backdrop-blur-xs text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                                                        {p.stock_quantity}
                                                    </span>
                                                )}

                                                {inCartItem && (
                                                    <span className="absolute bottom-1.5 left-1.5 bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded-lg shadow-md flex items-center gap-1">
                                                        <ShoppingCart size={10} /> {inCartItem.qty} in cart
                                                    </span>
                                                )}
                                            </div>

                                            <div className="mt-2.5">
                                                <h4 className="font-bold text-slate-800 text-xs line-clamp-1 group-hover:text-blue-600" title={p.name}>
                                                    {p.name}
                                                </h4>
                                                <p className="text-[10px] text-slate-400 mt-0.5">SKU: {p.sku || 'N/A'}</p>
                                            </div>
                                        </div>

                                        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                                            <div>
                                                <p className="font-black text-blue-600 text-xs sm:text-sm">
                                                    Rs. {Number(p.price).toFixed(2)}
                                                </p>
                                            </div>
                                            <button
                                                disabled={isOutOfStock}
                                                className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold transition ${
                                                    isOutOfStock 
                                                        ? 'bg-slate-200 text-slate-400' 
                                                        : 'bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white'
                                                }`}
                                            >
                                                <Plus size={14} />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

            </div>

            {/* RIGHT AREA: Interactive Billing Cart & Checkout Panel (approx 35% width) */}
            <div className="w-full lg:w-96 xl:w-[420px] bg-white flex flex-col h-full shrink-0 shadow-xl border-t lg:border-t-0 border-slate-200">
                
                {/* Cart Header */}
                <div className="p-4 border-b border-slate-200/80 flex items-center justify-between bg-slate-50/50">
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-blue-600 text-white rounded-xl shadow-md shadow-blue-500/20">
                            <ShoppingCart size={18} />
                        </div>
                        <div>
                            <h2 className="font-black text-slate-800 text-sm">Customer Bill Cart</h2>
                            <p className="text-[10px] text-slate-400">{cart.length} unique items</p>
                        </div>
                    </div>
                    {cart.length > 0 && (
                        <button
                            onClick={clearCart}
                            className="text-[11px] font-bold text-red-500 hover:text-red-700 flex items-center gap-1 hover:bg-red-50 px-2.5 py-1.5 rounded-lg transition"
                        >
                            <Trash2 size={13} /> Clear
                        </button>
                    )}
                </div>

                {/* Error Banner if any */}
                {errorMessage && (
                    <div className="p-3 bg-red-50 text-red-600 text-xs font-semibold border-b border-red-100 flex items-center justify-between">
                        <span>{errorMessage}</span>
                        <button onClick={() => setErrorMessage('')}><X size={14} /></button>
                    </div>
                )}

                {/* Cart Items List */}
                <div className="flex-1 overflow-y-auto p-3 space-y-2 divide-y divide-slate-100">
                    {cart.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400 text-xs py-16">
                            <ShoppingCart size={40} className="text-slate-200 mb-2" />
                            <p className="font-semibold text-slate-500">Cart is empty</p>
                            <p className="text-[11px] text-slate-400">Click products from the catalog to add items.</p>
                        </div>
                    ) : (
                        cart.map((item) => (
                            <div key={item.id} className="pt-2 flex items-center justify-between gap-2">
                                <div className="flex-1 min-w-0">
                                    <h5 className="font-bold text-slate-800 text-xs truncate">{item.name}</h5>
                                    <p className="text-[10px] text-slate-400">
                                        Rs. {Number(item.price).toFixed(2)} &times; {item.qty} = <span className="font-bold text-slate-700">Rs. {(item.price * item.qty).toFixed(2)}</span>
                                    </p>
                                </div>

                                {/* Stepper Controls */}
                                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0">
                                    <button
                                        onClick={() => updateQty(item.id, -1)}
                                        className="w-6 h-6 rounded-lg bg-white hover:bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold transition shadow-xs"
                                    >
                                        <Minus size={12} />
                                    </button>
                                    <span className="w-6 text-center text-xs font-black text-slate-800">{item.qty}</span>
                                    <button
                                        onClick={() => updateQty(item.id, 1)}
                                        className="w-6 h-6 rounded-lg bg-white hover:bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold transition shadow-xs"
                                    >
                                        <Plus size={12} />
                                    </button>
                                </div>

                                <button
                                    onClick={() => removeFromCart(item.id)}
                                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition shrink-0"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        ))
                    )}
                </div>

                {/* Billing Summary & Payment Configuration */}
                <div className="p-4 bg-slate-50 border-t border-slate-200/90 space-y-3 shrink-0">
                    
                    {/* Payment Method Pills */}
                    <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">Payment Method</span>
                        <div className="grid grid-cols-3 gap-2">
                            <button
                                onClick={() => setPaymentMethod('cash')}
                                className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                                    paymentMethod === 'cash'
                                        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                                }`}
                            >
                                <DollarSign size={14} /> Cash
                            </button>
                            <button
                                onClick={() => setPaymentMethod('card')}
                                className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                                    paymentMethod === 'card'
                                        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                                }`}
                            >
                                <CreditCard size={14} /> Card
                            </button>
                            <button
                                onClick={() => setPaymentMethod('qr')}
                                className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                                    paymentMethod === 'qr'
                                        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                                }`}
                            >
                                <QrCode size={14} /> QR Pay
                            </button>
                        </div>
                    </div>

                    {/* Discount & Tendered Cash inputs */}
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-[10px] font-bold text-slate-500 block mb-1">Discount (LKR)</label>
                            <input
                                type="number"
                                placeholder="0.00"
                                value={discount}
                                onChange={(e) => setDiscount(e.target.value)}
                                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-500"
                            />
                        </div>

                        {paymentMethod === 'cash' ? (
                            <div>
                                <label className="text-[10px] font-bold text-slate-500 block mb-1">Tendered Cash</label>
                                <input
                                    type="number"
                                    placeholder="0.00"
                                    value={tenderedAmount}
                                    onChange={(e) => setTenderedAmount(e.target.value)}
                                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-500"
                                />
                            </div>
                        ) : (
                            <div>
                                <label className="text-[10px] font-bold text-slate-500 block mb-1">Customer (Optional)</label>
                                <input
                                    type="text"
                                    placeholder="Name / Phone"
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-500"
                                />
                            </div>
                        )}
                    </div>

                    {/* Breakdown Totals */}
                    <div className="space-y-1 pt-2 border-t border-slate-200 text-xs">
                        <div className="flex justify-between text-slate-500">
                            <span>Subtotal:</span>
                            <span className="font-semibold">Rs. {subtotal.toFixed(2)}</span>
                        </div>
                        {discountVal > 0 && (
                            <div className="flex justify-between text-emerald-600 font-semibold">
                                <span>Discount:</span>
                                <span>- Rs. {discountVal.toFixed(2)}</span>
                            </div>
                        )}
                        <div className="flex justify-between text-base font-black text-slate-900 pt-1">
                            <span>Net Total:</span>
                            <span className="text-blue-600">Rs. {netTotal.toFixed(2)}</span>
                        </div>
                        {paymentMethod === 'cash' && tenderedVal > 0 && (
                            <div className="flex justify-between text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg mt-1">
                                <span>Change Due:</span>
                                <span>Rs. {changeDue.toFixed(2)}</span>
                            </div>
                        )}
                    </div>

                    {/* Checkout Button */}
                    <button
                        onClick={handleCheckout}
                        disabled={cart.length === 0 || isSubmitting}
                        className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition transform active:scale-98"
                    >
                        {isSubmitting ? (
                            'Processing Bill...'
                        ) : (
                            <>
                                <span>Pay Rs. {netTotal.toFixed(2)}</span>
                                <ArrowRight size={16} />
                            </>
                        )}
                    </button>
                </div>

            </div>

            {/* RECEIPT / BILL MODAL */}
            {showReceiptModal && completedSale && (
                <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-md flex justify-center items-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl space-y-4 border border-slate-100">
                        
                        <div className="text-center space-y-1">
                            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2">
                                <CheckCircle2 size={28} />
                            </div>
                            <h2 className="text-lg font-black text-slate-800">Payment Successful!</h2>
                            <p className="text-xs text-slate-400">Invoice: <span className="font-mono font-bold text-slate-700">{completedSale.invoice_no}</span></p>
                        </div>

                        {/* Printable Thermal Receipt Style Box */}
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-xs font-mono space-y-2">
                            <div className="text-center border-b border-dashed border-slate-300 pb-2">
                                <p className="font-bold text-slate-900">SMART POS SYSTEM</p>
                                <p className="text-[10px] text-slate-500">{new Date(completedSale.created_at || Date.now()).toLocaleString()}</p>
                                <p className="text-[10px] text-slate-500">Method: {completedSale.payment_method?.toUpperCase()}</p>
                            </div>

                            <div className="divide-y divide-slate-200 py-1">
                                {completedSale.items?.map((item, idx) => (
                                    <div key={idx} className="py-1 flex justify-between">
                                        <div className="truncate mr-2">
                                            <span>{item.product?.name || `Item #${item.product_id}`}</span>
                                            <span className="text-slate-400 text-[10px] block">{item.quantity} x {Number(item.price).toFixed(2)}</span>
                                        </div>
                                        <span className="font-bold shrink-0">Rs. {(item.quantity * item.price).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t border-dashed border-slate-300 pt-2 space-y-1 text-[11px]">
                                <div className="flex justify-between">
                                    <span>Subtotal:</span>
                                    <span>Rs. {Number(completedSale.total_amount || completedSale.net_total).toFixed(2)}</span>
                                </div>
                                {Number(completedSale.discount) > 0 && (
                                    <div className="flex justify-between text-emerald-600">
                                        <span>Discount:</span>
                                        <span>- Rs. {Number(completedSale.discount).toFixed(2)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between font-bold text-xs pt-1 border-t border-slate-300">
                                    <span>Net Total:</span>
                                    <span>Rs. {Number(completedSale.net_total).toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Modal Action Buttons */}
                        <div className="grid grid-cols-2 gap-2 pt-2">
                            <button
                                onClick={handlePrintReceipt}
                                className="py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition"
                            >
                                <Printer size={15} /> Print Receipt
                            </button>
                            <button
                                onClick={handleNewOrder}
                                className="py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-md shadow-blue-500/20"
                            >
                                <Plus size={15} /> Next Order
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
