<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Wishlist;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WishlistController extends Controller
{
    /**
     * Get current user's wishlist products
     */
    public function index(Request $request): JsonResponse
    {
        $userId = $request->user()->id;
        $items = Wishlist::where('user_id', $userId)
            ->with('product.category')
            ->latest()
            ->get()
            ->map(fn ($w) => $w->product)
            ->filter();

        return response()->json([
            'status' => true,
            'data' => $items->values(),
        ]);
    }

    /**
     * Get list of product IDs in wishlist (for UI heart states)
     */
    public function ids(Request $request): JsonResponse
    {
        $userId = $request->user()->id;
        $ids = Wishlist::where('user_id', $userId)->pluck('product_id');

        return response()->json([
            'status' => true,
            'data' => $ids,
        ]);
    }

    /**
     * Add product to wishlist
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
        ]);

        $userId = $request->user()->id;

        $wishlist = Wishlist::firstOrCreate([
            'user_id' => $userId,
            'product_id' => $validated['product_id'],
        ]);

        return response()->json([
            'status' => true,
            'message' => 'تمت إضافة المنتج إلى المفضلة بنجاح ❤️',
            'data' => $wishlist->load('product'),
        ], 201);
    }

    /**
     * Remove product from wishlist
     */
    public function destroy(Request $request, int $productId): JsonResponse
    {
        $userId = $request->user()->id;
        Wishlist::where('user_id', $userId)
            ->where('product_id', $productId)
            ->delete();

        return response()->json([
            'status' => true,
            'message' => 'تمت إزالة المنتج من المفضلة بنجاح.',
        ]);
    }
}
