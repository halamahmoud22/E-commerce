<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Cart;
use Illuminate\Http\Request;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class CartController extends Controller
{
    use AuthorizesRequests;
    public function add(Request $request, Product $product)
    {
        if ($product->stock <= 0) {
            return redirect()->route('cart.index')->with('error', "Sorry, '{$product->name}' is currently out of stock.");
        }

        $cart = Cart::where('user_id', auth()->id())
            ->where('product_id', $product->id)
            ->first();

        $currentQty = $cart ? $cart->quantity : 0;
        if ($currentQty + 1 > $product->stock) {
            return redirect()->route('cart.index')->with('error', "Cannot add more '{$product->name}'. Only {$product->stock} items available in stock.");
        }

        if ($cart) {
            $this->authorize('update', $cart);
            $cart->update(['quantity' => $cart->quantity + 1]);
        } else {
            $this->authorize('create', Cart::class);
            Cart::create([
                'user_id' => auth()->id(),
                'product_id' => $product->id,
                'quantity' => 1,
            ]);
        }
        return redirect()->route('cart.index');
    }

    public function update(Request $request, Cart $cart)
    {
        $this->authorize('update', $cart);

        $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        $product = $cart->product;
        if (!$product || $product->stock <= 0) {
            return redirect()->route('cart.index')->with('error', 'This product is currently out of stock.');
        }

        if ($request->quantity > $product->stock) {
            return redirect()->route('cart.index')->with('error', "Cannot update quantity to {$request->quantity}. Only {$product->stock} items available in stock.");
        }

        $cart->update([
            'quantity' => $request->quantity,
        ]);
        return redirect()->route('cart.index');
    }

    public function index()
    {
        $this->authorize('viewAny', Cart::class);

        $cartItems = Cart::where('user_id', auth()->id())
            ->with('product')
            ->get();

        $total = $cartItems->sum(function ($item) {
            return $item->quantity * $item->product->price;
        });

        return view('cart.index', compact('cartItems', 'total'));
    }

    public function remove(Cart $cart)
    {
        $this->authorize('delete', $cart);
        $cart->delete();
        return redirect()->route('cart.index');
    }
}
