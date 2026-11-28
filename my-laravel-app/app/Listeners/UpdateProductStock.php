<?php

namespace App\Listeners;

use App\Events\OrderPlaced;
use Illuminate\Support\Facades\Cache;

class UpdateProductStock
{
    /**
     * Execute the stock update synchronously to ensure real-time inventory consistency.
     */
    public function handle(OrderPlaced $event): void
    {
        // Load items with product relation if not loaded
        $event->order->loadMissing('items.product');

        foreach ($event->order->items as $item) {
            $product = $item->product;
            if ($product) {
                // Decrement stock in database
                $product->decrement('stock', $item->quantity);

                // Invalidate API and web product caches so remaining stock updates in real time
                Cache::forget("product_{$product->id}");
                Cache::forget("api_product_{$product->id}");
                Cache::forget('home_latest_products');
                for ($i = 1; $i <= 10; $i++) {
                    Cache::forget("api_products_page_{$i}");
                    Cache::forget("home_products_page_{$i}");
                }
            }
        }
    }
}

