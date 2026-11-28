@extends('layouts.metronic')

@section('page-title', __('store.cart'))

@section('content')
    <div class="card">
        <div class="card-body">

            @if ($cartItems->isEmpty())
                <div class="text-center text-muted py-10">
                    {{ __('store.cart_empty') }}
                    <a href="{{ route('products.index') }}" class="d-block mt-3">{{ __('store.browse_products') }}</a>
                </div>
            @else
                @php
                    $hasStockIssues = $cartItems->contains(function ($item) {
                        return !$item->product || $item->product->stock <= 0 || $item->quantity > $item->product->stock;
                    });
                @endphp

                @if ($hasStockIssues)
                    <div class="alert alert-warning d-flex align-items-center p-4 mb-5">
                        <i class="bi bi-exclamation-triangle-fill fs-2 me-3 text-warning"></i>
                        <div>
                            <strong>Stock Alert:</strong> Some items in your cart are currently out of stock or exceed available inventory. Please adjust your cart before checking out.
                        </div>
                    </div>
                @endif

                <table class="table align-middle">
                    <thead>
                        <tr>
                            <th>{{ __('store.product') }}</th>
                            <th>{{ __('store.price') }}</th>
                            <th>{{ __('store.quantity') }}</th>
                            <th>{{ __('store.subtotal') }}</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach ($cartItems as $item)
                            <tr>
                                <td>
                                    <div class="fw-bold">{{ $item->product->name }}</div>
                                    @if (!$item->product || $item->product->stock <= 0)
                                        <span class="badge badge-light-danger fs-8">Out of stock</span>
                                    @elseif ($item->quantity > $item->product->stock)
                                        <span class="badge badge-light-warning fs-8">Only {{ $item->product->stock }} left in stock</span>
                                    @elseif ($item->product->stock <= 5)
                                        <span class="text-warning fs-8">Only {{ $item->product->stock }} left in stock</span>
                                    @else
                                        <span class="text-success fs-8">In stock ({{ $item->product->stock }} available)</span>
                                    @endif
                                </td>
                                <td>${{ number_format($item->product->price, 2) }}</td>
                                <td style="max-width: 100px;">
                                    <form action="{{ route('cart.update', $item) }}" method="POST" class="d-flex">
                                        @csrf
                                        @method('PATCH')
                                        <input type="number" name="quantity" value="{{ $item->quantity }}" min="1"
                                            max="{{ max(1, $item->product->stock) }}"
                                            class="form-control form-control-sm" onchange="this.form.submit()">
                                    </form>
                                </td>
                                <td>${{ number_format($item->quantity * $item->product->price, 2) }}</td>
                                <td>
                                    <form action="{{ route('cart.remove', $item) }}" method="POST">
                                        @csrf
                                        @method('DELETE')
                                        <button type="submit" class="btn btn-sm btn-icon btn-light-danger">
                                            <i class="bi bi-trash"></i>
                                        </button>
                                    </form>
                                </td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>

                <div class="d-flex justify-content-between align-items-center mt-5">
                    <h4 class="mb-0">{{ __('store.total') }}: ${{ number_format($total, 2) }}</h4>
                    <div class="d-flex gap-3">
                        <a href="{{ route('home') }}" class="btn btn-light">{{ __('store.continue_shopping') }}</a>
                        <form action="{{ route('checkout.store') }}" method="POST">
                            @csrf
                            <button type="submit" class="btn btn-primary" {{ $hasStockIssues ? 'disabled' : '' }}>
                                {{ __('store.checkout') }}
                            </button>
                        </form>
                    </div>
                </div>
            @endif

        </div>
    </div>
@endsection
