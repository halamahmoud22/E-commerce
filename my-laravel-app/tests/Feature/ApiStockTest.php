<?php

namespace Tests\Feature;

use App\Models\Cart;
use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ApiStockTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        if (! \Illuminate\Support\Facades\Schema::connection('logs')->hasTable('activity_logs')) {
            $this->artisan('migrate', ['--database' => 'logs']);
        }
    }

    public function test_product_api_returns_stock_count(): void
    {
        $category = Category::create(['name' => 'Accessories', 'slug' => 'accessories']);
        $product = Product::create([
            'name' => 'Fedora Hat',
            'price' => 25.00,
            'stock' => 7,
            'category_id' => $category->id,
        ]);

        $response = $this->getJson("/api/products/{$product->id}");

        $response->assertStatus(200)
            ->assertJson([
                'id' => $product->id,
                'name' => 'Fedora Hat',
                'stock' => 7,
            ]);
    }

    public function test_cart_index_displays_stock_and_availability_flags(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $category = Category::create(['name' => 'Apparel', 'slug' => 'apparel']);
        $product = Product::create([
            'name' => 'Winter Hat',
            'price' => 15.00,
            'stock' => 1,
            'category_id' => $category->id,
        ]);

        Cart::create([
            'user_id' => $user->id,
            'product_id' => $product->id,
            'quantity' => 1,
        ]);

        $response = $this->getJson('/api/cart');

        $response->assertStatus(200)
            ->assertJson([
                'count' => 1,
                'has_stock_issues' => false,
            ])
            ->assertJsonFragment([
                'stock_remaining' => 1,
                'is_out_of_stock' => false,
                'has_sufficient_stock' => true,
            ]);
    }

    public function test_cannot_add_more_to_cart_than_available_stock(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $category = Category::create(['name' => 'Hats', 'slug' => 'hats']);
        $product = Product::create([
            'name' => 'Panama Hat',
            'price' => 30.00,
            'stock' => 1, // Only 1 left
            'category_id' => $category->id,
        ]);

        // Customer attempts to add 2 hats to cart when only 1 is left in stock
        $response = $this->postJson('/api/cart', [
            'product_id' => $product->id,
            'quantity' => 2,
        ]);

        $response->assertStatus(422)
            ->assertJson([
                'available_stock' => 1,
            ]);

        $this->assertDatabaseMissing('carts', [
            'user_id' => $user->id,
            'product_id' => $product->id,
        ]);
    }

    public function test_cannot_add_to_cart_if_existing_plus_new_quantity_exceeds_stock(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $category = Category::create(['name' => 'Hats', 'slug' => 'hats']);
        $product = Product::create([
            'name' => 'Bucket Hat',
            'price' => 20.00,
            'stock' => 2,
            'category_id' => $category->id,
        ]);

        // 1st request: add 1
        $this->postJson('/api/cart', [
            'product_id' => $product->id,
            'quantity' => 1,
        ])->assertStatus(201);

        // 2nd request: attempt to add 2 more (total 3 > available 2)
        $response = $this->postJson('/api/cart', [
            'product_id' => $product->id,
            'quantity' => 2,
        ]);

        $response->assertStatus(422)
            ->assertJson([
                'available_stock' => 2,
                'current_in_cart' => 1,
            ]);
    }

    public function test_cannot_add_out_of_stock_product_to_cart(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $category = Category::create(['name' => 'Hats', 'slug' => 'hats']);
        $product = Product::create([
            'name' => 'Baseball Cap',
            'price' => 18.00,
            'stock' => 0, // Out of stock
            'category_id' => $category->id,
        ]);

        $response = $this->postJson('/api/cart', [
            'product_id' => $product->id,
            'quantity' => 1,
        ]);

        $response->assertStatus(422)
            ->assertJson([
                'available_stock' => 0,
            ]);
    }

    public function test_cannot_update_cart_quantity_beyond_available_stock(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $category = Category::create(['name' => 'Hats', 'slug' => 'hats']);
        $product = Product::create([
            'name' => 'Beanie',
            'price' => 12.00,
            'stock' => 2,
            'category_id' => $category->id,
        ]);

        $cart = Cart::create([
            'user_id' => $user->id,
            'product_id' => $product->id,
            'quantity' => 1,
        ]);

        // Update quantity to 5 when stock is 2
        $response = $this->putJson("/api/cart/{$cart->id}", [
            'quantity' => 5,
        ]);

        $response->assertStatus(422)
            ->assertJson([
                'available_stock' => 2,
            ]);

        $this->assertEquals(1, $cart->fresh()->quantity);
    }

    public function test_order_creation_is_restricted_if_item_became_out_of_stock_while_in_cart(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $category = Category::create(['name' => 'Hats', 'slug' => 'hats']);
        $product = Product::create([
            'name' => 'Vintage Fedora',
            'price' => 45.00,
            'stock' => 2,
            'category_id' => $category->id,
        ]);

        // User put 2 hats in cart
        $cart = Cart::create([
            'user_id' => $user->id,
            'product_id' => $product->id,
            'quantity' => 2,
        ]);

        // 2 days pass, product stock is sold out by others or reduced to 0
        $product->update(['stock' => 0]);

        // When retrieving cart, it alerts about the stock issue
        $cartResponse = $this->getJson('/api/cart');
        $cartResponse->assertStatus(200)
            ->assertJson([
                'has_stock_issues' => true,
            ]);

        // Attempting to place the order is restricted
        $orderResponse = $this->postJson('/api/orders');

        $orderResponse->assertStatus(422)
            ->assertJsonStructure([
                'message',
                'out_of_stock',
            ]);

        // Order is not created and cart is preserved so customer can adjust
        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseHas('carts', ['id' => $cart->id]);
    }

    public function test_order_creation_is_restricted_if_item_stock_is_insufficient(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $category = Category::create(['name' => 'Hats', 'slug' => 'hats']);
        $product = Product::create([
            'name' => 'Cowboy Hat',
            'price' => 50.00,
            'stock' => 5,
            'category_id' => $category->id,
        ]);

        // Customer has 4 in cart
        $cart = Cart::create([
            'user_id' => $user->id,
            'product_id' => $product->id,
            'quantity' => 4,
        ]);

        // Stock was reduced to 2
        $product->update(['stock' => 2]);

        $orderResponse = $this->postJson('/api/orders');

        $orderResponse->assertStatus(422)
            ->assertJsonStructure([
                'message',
                'insufficient_stock',
            ]);

        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseHas('carts', ['id' => $cart->id]);
    }

    public function test_successful_order_placement_decrements_stock_and_clears_cart(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $category = Category::create(['name' => 'Hats', 'slug' => 'hats']);
        $product = Product::create([
            'name' => 'Sun Hat',
            'price' => 22.00,
            'stock' => 10,
            'category_id' => $category->id,
        ]);

        Cart::create([
            'user_id' => $user->id,
            'product_id' => $product->id,
            'quantity' => 3,
        ]);

        $response = $this->postJson('/api/orders');

        $response->assertStatus(201)
            ->assertJson([
                'message' => 'Order created successfully',
            ]);

        // Stock decremented by 3 (from 10 to 7)
        $this->assertEquals(7, $product->fresh()->stock);

        // Cart is cleared
        $this->assertDatabaseMissing('carts', [
            'user_id' => $user->id,
            'product_id' => $product->id,
        ]);
    }
}
