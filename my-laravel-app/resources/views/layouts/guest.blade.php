<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" dir="{{ app()->getLocale() === 'ar' ? 'rtl' : 'ltr' }}" data-bs-theme="{{ request()->cookie('theme', 'light') }}"><head>
    <title>@yield('page-title', '') - {{ config('app.name') }}</title>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="csrf-token" content="{{ csrf_token() }}" />
    <link rel="shortcut icon" href="{{ asset('assets/media/logos/favicon.ico') }}" />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Poppins:300,400,500,600,700" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" />
    <link href="{{ asset('assets/plugins/global/plugins.bundle.css') }}" rel="stylesheet" type="text/css" />
<link href="{{ asset('assets/css/style.bundle' . (app()->getLocale() === 'ar' ? '.rtl' : '') . '.css') }}" rel="stylesheet" type="text/css" />
    <link href="{{ asset('assets/css/dark-mode.css') }}" rel="stylesheet" type="text/css" />
    <script>
        // Prevent flash of wrong theme
        (function(){var t=localStorage.getItem('theme');if(t)document.documentElement.setAttribute('data-bs-theme',t);})();
    </script>
    @stack('styles')
</head>
<body id="kt_body" class="bg-light">
    <div class="d-flex flex-column flex-root">
        <div class="d-flex flex-column flex-column-fluid">

            <div class="header bg-white" id="kt_header">
                <div class="container-xxl d-flex align-items-center justify-content-between py-4">
                    <a href="{{ route('home') }}" class="d-flex align-items-center text-dark text-hover-primary">
                        <img src="{{ asset('assets/media/logos/logo-1.svg') }}" alt="{{ config('app.name') }}" class="h-25px theme-light-show" />
                        <img src="{{ asset('assets/media/logos/logo-1-dark.svg') }}" alt="{{ config('app.name') }}" class="h-25px theme-dark-show" />
                    </a>
                    <div class="d-flex align-items-center gap-3">
                        <!-- Language Switcher -->
                        <div class="d-flex align-items-center gap-1">
                            <a href="{{ route('lang.switch', 'en') }}" class="btn btn-sm {{ app()->getLocale() === 'en' ? 'btn-primary' : 'btn-light' }} px-3 py-1">EN</a>
                            <span class="text-muted">|</span>
                            <a href="{{ route('lang.switch', 'ar') }}" class="btn btn-sm {{ app()->getLocale() === 'ar' ? 'btn-primary' : 'btn-light' }} px-3 py-1">AR</a>
                        </div>

                        <!-- Theme Switcher -->
                        <div class="d-flex align-items-center">
                            <button id="theme-toggle" class="btn btn-icon btn-sm btn-light" type="button" title="Toggle theme">
                                <i class="bi bi-moon-stars" id="theme-icon"></i>
                            </button>
                        </div>

                        @auth
                            <a href="{{ route('cart.index') }}" class="btn btn-light-primary btn-sm"><i class="ki-duotone ki-basket fs-2 me-1"><span class="path1"></span><span class="path2"></span></i>{{ __('store.cart') }}</a>
                            <a href="{{ route('dashboard') }}" class="btn btn-primary btn-sm">{{ __('store.dashboard') }}</a>
                        @else
                            <a href="{{ route('login') }}" class="btn btn-light-primary btn-sm">{{ __('user.login') }}</a>
                            @if (Route::has('register'))
                                <a href="{{ route('register') }}" class="btn btn-primary btn-sm">{{ __('user.create_account') }}</a>
                            @endif
                        @endauth
                    </div>
                </div>
            </div>

            <main class="flex-column-fluid">
                <div class="container-xxl py-12">
                    @yield('content')
                </div>
            </main>

            <footer class="bg-white border-top py-8">
                <div class="container-xxl d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
                    <span class="text-muted fw-semibold">{{ config('app.name', 'Laravel') }}</span>
                    <span class="text-muted fs-7">{{ __('store.footer_tagline') }}</span>
                </div>
            </footer>
        </div>
    </div>

    @vite(['resources/js/app.js'])
    <script src="{{ asset('assets/plugins/global/plugins.bundle.js') }}"></script>
    <script src="{{ asset('assets/js/scripts.bundle.js') }}"></script>
    @stack('scripts')
</body>
</html>
