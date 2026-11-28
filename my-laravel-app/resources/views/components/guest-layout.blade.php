<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" dir="{{ app()->getLocale() === 'ar' ? 'rtl' : 'ltr' }}" data-bs-theme="{{ request()->cookie('theme', 'light') }}">

<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <title>{{ config('app.name', 'Laravel') }}</title>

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
</head>

<body id="kt_body" class="auth-bg">
    <div class="d-flex flex-column flex-column-fluid flex-lg-row">
        <div class="d-flex flex-column flex-lg-row-fluid">
            <div class="d-flex flex-center flex-column flex-column-fluid p-10 pb-lg-20">

                <a href="{{ url('/') }}" class="mb-12">
                    <img alt="Logo" src="{{ asset('assets/media/logos/logo-2.svg') }}" class="h-40px" />
                </a>

                <div class="d-flex align-items-center gap-3 mb-6">
                    <a href="{{ route('lang.switch', 'en') }}"
                       class="btn btn-sm {{ app()->getLocale() === 'en' ? 'btn-light' : 'btn-outline-light' }} btn-auth-lang px-3 py-1">EN</a>
                    <span class="auth-separator">|</span>
                    <a href="{{ route('lang.switch', 'ar') }}"
                       class="btn btn-sm {{ app()->getLocale() === 'ar' ? 'btn-light' : 'btn-outline-light' }} btn-auth-lang px-3 py-1">AR</a>

                    <span class="auth-separator mx-1">|</span>

                    <!-- Theme toggle -->
                    <button id="theme-toggle" class="btn btn-sm btn-icon btn-outline-light btn-auth-toggle" type="button">
                        <i class="bi bi-moon-stars" id="theme-icon"></i>
                    </button>
                </div>

                <div class="w-lg-500px auth-card rounded-4 shadow p-10 p-lg-15 mx-auto">
                    {{ $slot }}
                </div>

            </div>
        </div>
    </div>

    @vite(['resources/js/app.js'])
    <script src="{{ asset('assets/plugins/global/plugins.bundle.js') }}"></script>
    <script src="{{ asset('assets/js/scripts.bundle.js') }}"></script>
</body>

</html>
