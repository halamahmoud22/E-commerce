<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use OpenApi\Attributes as OA;

class ProductsController extends Controller
{
    #[OA\Get(
        path: "/api/products",
        summary: "List all products (paginated)",
        tags: ["Products"],
        parameters: [
            new OA\Parameter(
                name: "page",
                description: "Page number",
                in: "query",
                schema: new OA\Schema(type: "integer", example: 1)
            ),
        ],
        responses: [
            new OA\Response(response: 200, description: "A paginated list of products"),
        ]
    )]
    public function index(Request $request): JsonResponse
    {
        $hasFilters = $request->filled('search') || $request->filled('category_id') || $request->boolean('all');
        $page = (int) $request->get('page', 1);
        $perPage = (int) $request->get('per_page', 10);

        if (!$hasFilters) {
            $products = Cache::remember("api_products_page_{$page}", now()->addMinutes(15), function () use ($perPage) {
                return Product::with('category')->latest()->paginate($perPage)->toArray();
            });
            return response()->json($products);
        }

        $query = Product::with('category')->latest();

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        if ($request->boolean('all')) {
            return response()->json($query->get());
        }

        return response()->json($query->paginate($perPage));
    }

    private function clearProductCache(?int $productId = null): void
    {
        for ($i = 1; $i <= 15; $i++) {
            Cache::forget("api_products_page_{$i}");
        }
        if ($productId) {
            Cache::forget("api_product_{$productId}");
        }
    }

    #[OA\Get(
        path: "/api/products/{id}",
        summary: "Show a single product",
        tags: ["Products"],
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                schema: new OA\Schema(type: "integer", example: 1)
            ),
        ],
        responses: [
            new OA\Response(response: 200, description: "The requested product"),
            new OA\Response(response: 404, description: "Product not found"),
        ]
    )]
    public function show(Product $product): JsonResponse
    {
        $productData = Cache::remember("api_product_{$product->id}", now()->addHours(6), function () use ($product) {
            return $product->load('category');
        });

        return response()->json($productData);
    }

    #[OA\Post(
        path: "/api/products",
        summary: "Create a new product",
        tags: ["Products"],
        security: [["bearerAuth" => []]],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["name", "price", "category_id"],
                properties: [
                    new OA\Property(property: "name", type: "string", example: "Wireless Mouse"),
                    new OA\Property(property: "price", type: "number", format: "float", example: 29.99),
                    new OA\Property(property: "stock", type: "integer", example: 50),
                    new OA\Property(property: "category_id", type: "integer", example: 1),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: "Product created successfully"),
            new OA\Response(response: 401, description: "Unauthenticated"),
            new OA\Response(response: 422, description: "Validation error"),
        ]
    )]
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'price' => 'required|numeric',
            'stock' => 'nullable|integer|min:0',
            'category_id' => 'required|exists:categories,id',
            'description' => 'nullable|string',
            'image' => 'nullable|string',
        ]);
        $product = Product::create($validated);
        $this->clearProductCache($product->id);

        return response()->json([
            'message' => 'Product created successfully',
            'data' => $product->load('category'),
        ], 201);
    }

    #[OA\Put(
        path: "/api/products/{id}",
        summary: "Update an existing product",
        tags: ["Products"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                schema: new OA\Schema(type: "integer", example: 1)
            ),
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: "name", type: "string", example: "Wireless Mouse Pro"),
                    new OA\Property(property: "price", type: "number", format: "float", example: 34.99),
                    new OA\Property(property: "stock", type: "integer", example: 45),
                    new OA\Property(property: "category_id", type: "integer", example: 1),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Product updated successfully"),
            new OA\Response(response: 401, description: "Unauthenticated"),
            new OA\Response(response: 404, description: "Product not found"),
            new OA\Response(response: 422, description: "Validation error"),
        ]
    )]
    public function update(Request $request, Product $product): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'price' => 'sometimes|required|numeric',
            'stock' => 'sometimes|nullable|integer|min:0',
            'category_id' => 'sometimes|required|exists:categories,id',
            'description' => 'sometimes|nullable|string',
            'image' => 'sometimes|nullable|string',
        ]);
        $product->update($validated);
        $this->clearProductCache($product->id);

        return response()->json([
            'message' => 'Product updated successfully',
            'data' => $product->load('category'),
        ], 200);
    }

    #[OA\Delete(
        path: "/api/products/{id}",
        summary: "Delete a product",
        tags: ["Products"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                schema: new OA\Schema(type: "integer", example: 1)
            ),
        ],
        responses: [
            new OA\Response(response: 200, description: "Product deleted successfully"),
            new OA\Response(response: 401, description: "Unauthenticated"),
            new OA\Response(response: 404, description: "Product not found"),
        ]
    )]
    public function destroy(Product $product): JsonResponse
    {
        if (OrderItem::where('product_id', $product->id)->exists()) {
            return response()->json([
                'error_code' => 'PRODUCT_HAS_ORDERS',
                'message' => 'Cannot delete this product because it is linked to existing orders.',
            ], 422);
        }

        $id = $product->id;
        try {
            $product->delete();
        } catch (QueryException $e) {
            if ($e->getCode() === '23000') {
                return response()->json([
                    'error_code' => 'PRODUCT_HAS_ORDERS',
                    'message' => 'Cannot delete this product because it is linked to existing orders.',
                ], 422);
            }
            throw $e;
        }
        $this->clearProductCache($id);

        return response()->json([
            'message' => 'Product deleted successfully',
        ], 200);
    }
}
