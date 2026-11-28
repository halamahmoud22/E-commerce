document.addEventListener('DOMContentLoaded', function () {
    const html = document.documentElement;
    const toggles = document.querySelectorAll('#theme-toggle, .theme-toggle-btn');
    const icons = document.querySelectorAll('#theme-icon, .theme-icon');

    function syncIcon() {
        const isDark = html.getAttribute('data-bs-theme') === 'dark';
        icons.forEach(function (icon) {
            icon.className = isDark ? 'bi bi-sun-fill text-warning' : 'bi bi-moon-stars';
        });
    }
    syncIcon();

    // Apply saved theme from localStorage immediately
    const saved = localStorage.getItem('theme');
    if (saved && saved !== html.getAttribute('data-bs-theme')) {
        html.setAttribute('data-bs-theme', saved);
        syncIcon();
    }

    toggles.forEach(function (toggle) {
        toggle.addEventListener('click', function () {
            const current = html.getAttribute('data-bs-theme');
            const next = current === 'dark' ? 'light' : 'dark';

            html.setAttribute('data-bs-theme', next);
            localStorage.setItem('theme', next);
            syncIcon();

            // Persist to server (cookie / user pref)
            fetch('/theme/toggle', {
                method: 'GET',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                }
            }).catch(function (err) {
                console.error('Theme toggle error:', err);
            });
        });
    });
});

/**
 * Echo exposes an expressive API for subscribing to channels and listening
 * for events that are broadcast by Laravel. Echo and event broadcasting
 * allow your team to quickly build robust real-time web applications.
 */

import './echo';
