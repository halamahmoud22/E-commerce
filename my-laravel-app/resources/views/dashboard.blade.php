@extends('layouts.metronic')

@section('page-title', 'Dashboard')

@section('content')
<div class="row g-5 g-xl-8">
    <div class="col-xl-4">
        <div class="card card-xl-stretch mb-xl-8 stat-card stat-card-blue">
            <div class="card-body d-flex align-items-center justify-content-between p-7">
                <div>
                    <span class="text-muted fw-bold fs-6 d-block mb-1">{{ __('store.total_products') }}</span>
                    <span class="text-gray-900 fw-bolder fs-2hx">{{ $productCount }}</span>
                </div>
                <div class="stat-icon-wrapper stat-icon-blue">
                    <i class="bi bi-box-seam fs-2 text-primary"></i>
                </div>
            </div>
        </div>
    </div>

    <div class="col-xl-4">
        <div class="card card-xl-stretch mb-xl-8 stat-card stat-card-purple">
            <div class="card-body d-flex align-items-center justify-content-between p-7">
                <div>
                    <span class="text-muted fw-bold fs-6 d-block mb-1">{{ __('store.total_categories') }}</span>
                    <span class="text-gray-900 fw-bolder fs-2hx">{{ $categoryCount }}</span>
                </div>
                <div class="stat-icon-wrapper stat-icon-purple">
                    <i class="bi bi-tags fs-2 text-info"></i>
                </div>
            </div>
        </div>
    </div>

    <div class="col-xl-4">
        <div class="card card-xl-stretch mb-xl-8 stat-card stat-card-green">
            <div class="card-body d-flex align-items-center justify-content-between p-7">
                <div>
                    <span class="text-muted fw-bold fs-6 d-block mb-1">{{ __('store.total_orders') }}</span>
                    <span class="text-gray-900 fw-bolder fs-2hx">{{ $orderCount }}</span>
                </div>
                <div class="stat-icon-wrapper stat-icon-green">
                    <i class="bi bi-cart-check fs-2 text-success"></i>
                </div>
            </div>
        </div>
    </div>
</div>

<div class="row g-5 g-xl-8 mt-1">
    <div class="col-xl-12">
        <div class="card card-xl-stretch mb-xl-8">
            <div class="card-header border-0 pt-5">
                <h3 class="card-title align-items-start flex-column">
                    <span class="card-label fw-bolder text-dark">{{ __('store.recent_orders') }}</span>
                </h3>
            </div>
            <div class="card-body py-3">
                <div class="table-responsive">
                    <table class="table table-row-dashed table-row-gray-200 align-middle gs-0 gy-4">
                        <thead>
                            <tr class="fw-bolder text-muted">
                                <th>{{ __('store.order_number') }}</th>
                                <th>{{ __('store.customer') }}</th>
                                <th>{{ __('store.date') }}</th>
                            </tr>
                        </thead>
                        <tbody>
                            @forelse ($recentOrders as $order)
                                <tr>
                                    <td class="text-dark fw-bolder">#{{ $order->id }}</td>
                                    <td>{{ $order->user->name ?? __('store.guest') }}</td>
                                    <td class="text-muted">{{ __('user.created', ['date' => $order->created_at->translatedFormat('M , d, Y')]) }}</td>
                                </tr>
                            @empty
                                <tr>
                                    <td colspan="3" class="text-center text-muted">{{ __('store.no_orders_yet') }}</td>
                                </tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</div>
@endsection
