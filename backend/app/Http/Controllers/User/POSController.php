<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\SaleReturn;
use App\Models\Shift;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class POSController extends Controller
{
    /**
     * 1. Dashboard Statistics for Cashier
     */
    public function getDashboardStats()
    {
        try {
            $today = Carbon::today();
            $userId = auth()->id();

            // Today's Sales
            $todaySalesQuery = Sale::whereDate('created_at', $today);
            if ($userId) {
                $todaySalesQuery->where('user_id', $userId);
            }
            
            $totalOrders = (clone $todaySalesQuery)->count();
            $totalRevenue = (clone $todaySalesQuery)->sum('net_total') ?: 0;
            
            // Total Active Products & Low Stock Items
            $totalProducts = Product::count();
            $lowStockProducts = Product::with('category:id,name')
                ->where('stock_quantity', '<=', 5)
                ->orderBy('stock_quantity', 'asc')
                ->take(10)
                ->get();
            $lowStockCount = Product::where('stock_quantity', '<=', 5)->count();

            // Recent sales for cashier
            $recentSales = Sale::with(['items.product', 'user:id,name'])
                ->when($userId, function($q) use ($userId) {
                    return $q->where('user_id', $userId);
                })
                ->latest()
                ->take(5)
                ->get();

            return response()->json([
                'success' => true,
                'stats' => [
                    'totalOrders' => $totalOrders,
                    'totalRevenue' => (float)$totalRevenue,
                    'totalProducts' => $totalProducts,
                    'lowStockCount' => $lowStockCount,
                ],
                'lowStockItems' => $lowStockProducts,
                'recentSales' => $recentSales,
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch dashboard statistics: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * 2. Get Categories & Products for POS Terminal / Stock Lookup
     */
    public function getPOSData()
    {
        try {
            $categories = Category::select('id', 'name')->orderBy('name', 'asc')->get();
            
            $products = Product::with('category:id,name')
                ->latest()
                ->get();

            return response()->json([
                'success'    => true,
                'categories' => $categories,
                'products'   => $products
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch POS data: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get Products with optional stock/category filtering
     */
    public function getProducts(Request $request)
    {
        try {
            $query = Product::with('category:id,name');

            if ($request->has('category_id') && $request->category_id !== 'ALL') {
                $query->where('category_id', $request->category_id);
            }

            if ($request->has('search') && !empty($request->search)) {
                $search = $request->search;
                $query->where(function($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('sku', 'like', "%{$search}%");
                });
            }

            $products = $query->latest()->get();

            return response()->json([
                'success' => true,
                'products' => $products
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch products: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * 2. Checkout Process (POS Terminal)
     */
    public function checkout(Request $request)
    {
        $request->validate([
            'items'          => 'required|array|min:1',
            'items.*.id'     => 'required|exists:products,id',
            'items.*.qty'    => 'required|integer|min:1',
            'items.*.price'  => 'required|numeric',
            'payment_method' => 'required|string',
            'discount'       => 'nullable|numeric|min:0',
            'subtotal'       => 'nullable|numeric',
            'total_amount'   => 'nullable|numeric',
            'net_total'      => 'required|numeric',
            'customer_name'  => 'nullable|string|max:100',
            'customer_phone' => 'nullable|string|max:20',
        ]);

        DB::beginTransaction();

        try {
            $invoiceNo = 'INV-' . date('Ymd') . '-' . rand(1000, 9999);
            $totalAmount = $request->total_amount ?? $request->subtotal ?? $request->net_total;
            $paymentMethod = strtolower($request->payment_method);
            if (!in_array($paymentMethod, ['cash', 'card', 'qr'])) {
                $paymentMethod = 'cash';
            }

            $sale = Sale::create([
                'invoice_no'     => $invoiceNo,
                'user_id'        => auth()->id() ?? 1,
                'total_amount'   => $totalAmount,
                'discount'       => $request->discount ?? 0,
                'tax'            => $request->tax ?? 0,
                'net_total'      => $request->net_total,
                'payment_method' => $paymentMethod,
                'status'         => 'completed',
            ]);

            foreach ($request->items as $item) {
                $product = Product::findOrFail($item['id']);

                if ($product->stock_quantity < $item['qty']) {
                    DB::rollBack();
                    return response()->json([
                        'success' => false,
                        'message' => "Insufficient stock for product: {$product->name}. Only {$product->stock_quantity} remaining."
                    ], 400);
                }

                SaleItem::create([
                    'sale_id'    => $sale->id,
                    'product_id' => $product->id,
                    'quantity'   => $item['qty'],
                    'price'      => $item['price'],
                ]);

                // Reduce inventory stock
                $product->decrement('stock_quantity', $item['qty']);
            }

            DB::commit();

            $sale->load(['items.product', 'user:id,name,email']);

            return response()->json([
                'success' => true,
                'message' => 'Order completed successfully!',
                'sale'    => $sale
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Order checkout failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * 3. Today's Sales List & Details
     */
    public function getTodaySales(Request $request)
    {
        try {
            $query = Sale::with(['items.product', 'user:id,name']);

            // Default to today if no date specified or if filter is active
            if ($request->has('date') && !empty($request->date)) {
                $query->whereDate('created_at', $request->date);
            } else {
                // If requested specifically today's sales
                $query->whereDate('created_at', Carbon::today());
            }

            if ($request->has('search') && !empty($request->search)) {
                $search = $request->search;
                $query->where(function($q) use ($search) {
                    $q->where('invoice_no', 'like', "%{$search}%")
                      ->orWhere('payment_method', 'like', "%{$search}%");
                });
            }

            $sales = $query->latest()->get();

            return response()->json($sales, 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch sales: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Recent sales helper
     */
    public function getRecentSales()
    {
        try {
            $userId = auth()->id();
            $sales = Sale::with(['items.product', 'user:id,name'])
                ->when($userId, function($q) use ($userId) {
                    return $q->where('user_id', $userId);
                })
                ->latest()
                ->take(30)
                ->get();

            return response()->json(['sales' => $sales], 200);
        } catch (\Exception $e) {
            return response()->json(['sales' => []], 200);
        }
    }

    /**
     * 4. Returns & Refunds: Search Invoice
     */
    public function searchInvoiceForReturn(Request $request)
    {
        try {
            $invoiceNo = trim($request->get('invoice_no', ''));
            if (empty($invoiceNo)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Please provide an invoice number'
                ], 400);
            }

            $sale = Sale::with(['items.product', 'user:id,name'])
                ->where('invoice_no', $invoiceNo)
                ->orWhere('id', str_replace(['#INV-', 'INV-', '#'], '', $invoiceNo))
                ->first();

            if (!$sale) {
                return response()->json([
                    'success' => false,
                    'message' => 'No invoice found matching: ' . $invoiceNo
                ], 404);
            }

            return response()->json([
                'success' => true,
                'sale' => $sale
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to search invoice: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * 4. Returns & Refunds: Process Return & Restock
     */
    public function processReturn(Request $request)
    {
        $request->validate([
            'sale_id'     => 'required|exists:sales,id',
            'product_id'  => 'required|exists:products,id',
            'quantity'    => 'required|integer|min:1',
            'reason'      => 'nullable|string|max:255',
        ]);

        DB::beginTransaction();

        try {
            $sale = Sale::with('items')->findOrFail($request->sale_id);
            $saleItem = $sale->items->where('product_id', $request->product_id)->first();

            if (!$saleItem) {
                return response()->json([
                    'success' => false,
                    'message' => 'This product was not part of the selected invoice.'
                ], 400);
            }

            if ($request->quantity > $saleItem->quantity) {
                return response()->json([
                    'success' => false,
                    'message' => "Cannot return more than purchased quantity ({$saleItem->quantity})."
                ], 400);
            }

            $product = Product::findOrFail($request->product_id);
            $refundAmount = $saleItem->price * $request->quantity;
            $returnNo = 'RET-' . date('Ymd') . '-' . rand(1000, 9999);

            // Record return if table exists
            $saleReturn = null;
            if (\Illuminate\Support\Facades\Schema::hasTable('sale_returns')) {
                $saleReturn = SaleReturn::create([
                    'return_no'     => $returnNo,
                    'sale_id'       => $sale->id,
                    'user_id'       => auth()->id() ?? 1,
                    'product_id'    => $product->id,
                    'quantity'      => $request->quantity,
                    'refund_amount' => $refundAmount,
                    'reason'        => $request->reason ?? 'Customer return',
                ]);
            }

            // Restore inventory stock
            $product->increment('stock_quantity', $request->quantity);

            DB::commit();

            return response()->json([
                'success'       => true,
                'message'       => 'Item return processed successfully and inventory restocked!',
                'return_no'     => $returnNo,
                'product_name'  => $product->name,
                'refund_amount' => $refundAmount,
                'quantity'      => $request->quantity,
                'new_stock'     => $product->fresh()->stock_quantity,
            ], 200);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Return processing failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * 6. Register / Shift: Get Current Shift
     */
    public function getCurrentShift()
    {
        try {
            $userId = auth()->id() ?? 1;

            $currentShift = null;
            if (\Illuminate\Support\Facades\Schema::hasTable('shifts')) {
                $currentShift = Shift::where('user_id', $userId)
                    ->where('status', 'open')
                    ->latest()
                    ->first();
            }

            // Calculate cash sales since shift open or today
            $shiftStartTime = $currentShift ? $currentShift->opened_at : Carbon::today();
            $cashSales = Sale::where('user_id', $userId)
                ->where('payment_method', 'cash')
                ->where('created_at', '>=', $shiftStartTime)
                ->sum('net_total') ?: 0;

            $cardSales = Sale::where('user_id', $userId)
                ->where('payment_method', 'card')
                ->where('created_at', '>=', $shiftStartTime)
                ->sum('net_total') ?: 0;

            $qrSales = Sale::where('user_id', $userId)
                ->where('payment_method', 'qr')
                ->where('created_at', '>=', $shiftStartTime)
                ->sum('net_total') ?: 0;

            $totalOrdersCount = Sale::where('user_id', $userId)
                ->where('created_at', '>=', $shiftStartTime)
                ->count();

            $openingBalance = $currentShift ? (float)$currentShift->opening_balance : 5000.00;
            $expectedCash = $openingBalance + (float)$cashSales;

            return response()->json([
                'success' => true,
                'isShiftActive' => $currentShift ? true : false,
                'shift' => $currentShift,
                'openingBalance' => $openingBalance,
                'cashSales' => (float)$cashSales,
                'cardSales' => (float)$cardSales,
                'qrSales' => (float)$qrSales,
                'totalOrders' => $totalOrdersCount,
                'expectedCash' => (float)$expectedCash,
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve shift data: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * 6. Register / Shift: Open Shift
     */
    public function openShift(Request $request)
    {
        $request->validate([
            'opening_balance' => 'required|numeric|min:0',
            'notes'           => 'nullable|string|max:255',
        ]);

        try {
            $userId = auth()->id() ?? 1;

            if (\Illuminate\Support\Facades\Schema::hasTable('shifts')) {
                // Close any orphan open shifts first
                Shift::where('user_id', $userId)->where('status', 'open')->update([
                    'status' => 'closed',
                    'closed_at' => now(),
                ]);

                $shift = Shift::create([
                    'user_id'         => $userId,
                    'opening_balance' => $request->opening_balance,
                    'status'          => 'open',
                    'opened_at'       => now(),
                    'notes'           => $request->notes,
                ]);

                return response()->json([
                    'success' => true,
                    'message' => 'Shift opened successfully!',
                    'shift'   => $shift
                ], 201);
            }

            return response()->json([
                'success' => true,
                'message' => 'Shift opened successfully (simulated)!',
                'shift'   => [
                    'opening_balance' => (float)$request->opening_balance,
                    'opened_at'       => now(),
                    'status'          => 'open',
                ]
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to open shift: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * 6. Register / Shift: Close Shift
     */
    public function closeShift(Request $request)
    {
        $request->validate([
            'closing_balance' => 'required|numeric|min:0',
            'notes'           => 'nullable|string|max:255',
        ]);

        try {
            $userId = auth()->id() ?? 1;
            $closingBalance = (float)$request->closing_balance;

            $shift = null;
            if (\Illuminate\Support\Facades\Schema::hasTable('shifts')) {
                $shift = Shift::where('user_id', $userId)->where('status', 'open')->latest()->first();
            }

            $shiftStartTime = $shift ? $shift->opened_at : Carbon::today();
            $cashSales = (float)(Sale::where('user_id', $userId)
                ->where('payment_method', 'cash')
                ->where('created_at', '>=', $shiftStartTime)
                ->sum('net_total') ?: 0);

            $openingBalance = $shift ? (float)$shift->opening_balance : 0;
            $expectedCash = $openingBalance + $cashSales;
            $difference = $closingBalance - $expectedCash;

            if ($shift) {
                $shift->update([
                    'closing_balance'  => $closingBalance,
                    'cash_sales'       => $cashSales,
                    'expected_balance' => $expectedCash,
                    'difference'       => $difference,
                    'status'           => 'closed',
                    'closed_at'        => now(),
                    'notes'            => $request->notes ?? $shift->notes,
                ]);
            }

            return response()->json([
                'success' => true,
                'message' => 'Shift closed successfully!',
                'summary' => [
                    'openingBalance' => $openingBalance,
                    'cashSales'      => $cashSales,
                    'expectedCash'   => $expectedCash,
                    'closingBalance' => $closingBalance,
                    'difference'     => $difference,
                    'status'         => $difference === 0.0 ? 'Balanced' : ($difference > 0 ? 'Over' : 'Short'),
                    'closed_at'      => now()->toDateTimeString(),
                ]
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to close shift: ' . $e->getMessage()
            ], 500);
        }
    }
}