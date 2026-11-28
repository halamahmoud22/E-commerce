<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" dir="{{ app()->getLocale() === 'ar' ? 'rtl' : 'ltr' }}" data-bs-theme="{{ auth()->user() && auth()->user()->theme === 'dark' ? 'dark' : (request()->cookie('theme', 'light')) }}">
<head>
    <title>@yield('page-title', '') - {{ config('app.name') }}</title>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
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

<body id="kt_body" class="header-tablet-and-mobile-fixed aside-enabled">

    <script>
        var hostUrl = "{{ asset('assets/') }}/";
    </script>

    <div class="d-flex flex-column flex-root">
        <div class="page d-flex flex-row flex-column-fluid">

            @include('layouts.partials.sidebar')

            <div class="wrapper d-flex flex-column flex-row-fluid" id="kt_wrapper">
                @include('layouts.partials.topbar')

                <div class="content d-flex flex-column flex-column-fluid" id="kt_content">
                    <div class="post d-flex flex-column-fluid" id="kt_post">
                        <div id="kt_content_container" class="container-xxl">
                            @yield('content')
                        </div>
                    </div>
                </div>

                @include('layouts.partials.footer')
            </div>
        </div>
    </div>

    @vite(['resources/js/app.js'])
    <script src="{{ asset('assets/plugins/global/plugins.bundle.js') }}"></script>
    <script src="{{ asset('assets/js/scripts.bundle.js') }}"></script>
    @stack('scripts')
</body>

</html>
