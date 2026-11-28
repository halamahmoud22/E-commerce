<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class UserController extends Controller
{
    /**
     * Get a paginated list of users (Admin only)
     */
    public function index(Request $request): JsonResponse
    {
        $currentUser = $request->user();
        if (!$currentUser->hasAnyRole(['admin', 'super_admin']) && !in_array($currentUser->role, ['admin', 'super_admin'])) {
            return response()->json(['message' => 'Unauthorized. Admin access required.'], 403);
        }

        $query = User::with('roles')->latest();

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($request->filled('role')) {
            $role = $request->role;
            if ($role === 'admin' || $role === 'super_admin') {
                $query->where(function ($q) use ($role) {
                    $q->whereHas('roles', fn ($rq) => $rq->where('name', $role))
                      ->orWhere('role', $role);
                });
            } elseif ($role === 'customer') {
                $query->where(function ($q) {
                    $q->whereDoesntHave('roles')
                      ->orWhereHas('roles', fn ($rq) => $rq->where('name', 'customer'))
                      ->orWhere('role', 'customer');
                });
            }
        }

        $perPage = $request->get('per_page', 10);
        $paginated = $query->paginate($perPage);

        // Transform collection to include resolved role
        $paginated->getCollection()->transform(function ($user) {
            $roleName = $user->roles->pluck('name')->first() ?? $user->role ?? 'customer';
            return [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $roleName,
                'avatar' => $user->avatar,
                'created_at' => $user->created_at?->toIso8601String(),
            ];
        });

        return response()->json($paginated);
    }

    /**
     * Delete a user account (Admin only, cannot delete super_admin or self)
     */
    public function destroy(Request $request, User $user): JsonResponse
    {
        $currentUser = $request->user();
        if (!$currentUser->hasAnyRole(['admin', 'super_admin']) && !in_array($currentUser->role, ['admin', 'super_admin'])) {
            return response()->json(['message' => 'Unauthorized. Admin access required.'], 403);
        }

        if ($user->id === $currentUser->id) {
            return response()->json([
                'error_code' => 'CANNOT_DELETE_SELF',
                'message' => 'You cannot delete your own account.',
            ], 422);
        }

        if ($user->hasRole('super_admin') || $user->role === 'super_admin') {
            return response()->json([
                'error_code' => 'CANNOT_DELETE_SUPER_ADMIN',
                'message' => 'Cannot delete Super Admin account.',
            ], 403);
        }

        // An admin cannot delete another admin unless they are super_admin
        $isTargetAdmin = $user->hasRole('admin') || $user->role === 'admin';
        $isCurrentSuperAdmin = $currentUser->hasRole('super_admin') || $currentUser->role === 'super_admin';

        if ($isTargetAdmin && !$isCurrentSuperAdmin) {
            return response()->json([
                'error_code' => 'ONLY_SUPER_ADMIN_DELETE_ADMIN',
                'message' => 'Only Super Admin can delete other admins.',
            ], 403);
        }

        if (Order::where('user_id', $user->id)->exists()) {
            return response()->json([
                'error_code' => 'USER_HAS_ORDERS',
                'message' => 'Cannot delete this user because they have existing orders.',
            ], 422);
        }

        try {
            $user->delete();
        } catch (QueryException $e) {
            if ($e->getCode() === '23000') {
                return response()->json([
                    'error_code' => 'USER_HAS_ORDERS',
                    'message' => 'Cannot delete this user because they have existing orders.',
                ], 422);
            }
            throw $e;
        }

        return response()->json([
            'status' => true,
            'message' => 'User deleted successfully.',
        ]);
    }

    /**
     * Dashboard statistics summary
     */
    public function stats(Request $request): JsonResponse
    {
        $currentUser = $request->user();
        if (!$currentUser->hasAnyRole(['admin', 'super_admin']) && !in_array($currentUser->role, ['admin', 'super_admin'])) {
            return response()->json(['message' => 'Unauthorized. Admin access required.'], 403);
        }

        $totalProducts = Product::count();
        $totalCategories = Category::count();
        $totalUsers = User::count();
        $totalOrders = Order::count();
        $pendingOrders = Order::where('status', 'pending')->count();
        $totalRevenue = (float) Order::whereIn('status', ['paid', 'shipped', 'completed'])->sum('total');

        $recentOrders = Order::with('user:id,name,email')
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($order) {
                return [
                    'id' => $order->id,
                    'customer_name' => $order->user?->name ?? 'غير معروف',
                    'customer_email' => $order->user?->email ?? '',
                    'total' => (float) $order->total,
                    'status' => $order->status,
                    'created_at' => $order->created_at?->toIso8601String(),
                ];
            });

        return response()->json([
            'total_products' => $totalProducts,
            'total_categories' => $totalCategories,
            'total_users' => $totalUsers,
            'total_orders' => $totalOrders,
            'pending_orders' => $pendingOrders,
            'total_revenue' => round($totalRevenue, 2),
            'recent_orders' => $recentOrders,
        ]);
    }
}
