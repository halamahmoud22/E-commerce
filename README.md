# Bazaar — Full-Stack E-Commerce Platform

A modern, bilingual (Arabic RTL / English LTR) full-stack e-commerce platform built with **Laravel 13 API** and **React 19 + Vite + Tailwind CSS v4**, styled with the **Tokyo Night** (Dark & Day) theme.

---

## Key Features

### Storefront (Customer Experience)
- **Bilingual & RTL/LTR Support (`i18next`)**: Instant switching between Arabic (`RTL`) and English (`LTR`) across UI labels, notifications, categories, and product catalogs.
- **Tokyo Night Theme**: Custom Light & Dark mode with zero-flash (FOUC-free) persistence across reloads and sessions.
- **Instant Search & Lazy Display**: Keystroke-level product filtering by name/category paired with `IntersectionObserver` infinite scrolling.
- **Product Quick-View Modal**: Detailed product preview pop-up with specifications, stock status, quantity selector, wishlist toggle, and add-to-cart action.
- **Cart Drawer & Coupon System**: Slide-over shopping cart with live stock validation and discount code support (`SAVE10`).
- **Stripe Elements Checkout**: Official PCI-DSS compliant Stripe Payment Element integration with a local Sandbox fallback for offline/dev testing.
- **Customer Account**: Order history tracking, order cancellation/receipt confirmation, wishlist management, profile & password updates, and in-dropdown notification center (`/api/notifications`).

### Admin Dashboard (`/admin`)
- **Code-Split Architecture**: Admin routes are lazy-loaded via `React.lazy()` and `Suspense` to keep the storefront bundle fast.
- **Dashboard & Analytics**: Live store metrics (products, categories, orders, pending orders, revenue, users) and recent orders overview.
- **CRUD Management**: Products, categories, order status transitions (`pending`, `paid`, `shipped`, `completed`, `cancelled`), and role-based user/admin management (`super_admin`, `admin`, `customer` via Spatie Permissions).
- **Clean Error Handling**: Graceful foreign-key protection with localized Tokyo Night toast notifications.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | PHP 8.3+, Laravel 13, MySQL, Laravel Sanctum 4, Spatie Laravel Permission 8, Stripe PHP SDK 21, L5-Swagger (OpenAPI) |
| **Frontend** | React 19, Vite 8, Tailwind CSS 4, React Router 7, Axios, i18next, `@stripe/react-stripe-js`, Lucide Icons |

---

## Project Structure

```text
E-commerce/
├── my-laravel-app/     # Laravel 13 REST API, auth, Stripe & Swagger docs
├── frontend/           # React 19 + Vite + Tailwind v4 SPA
└── README.md
```

---

## Getting Started

### 1. Backend Setup (`my-laravel-app`)

```bash
cd my-laravel-app
composer install
cp .env.example .env
php artisan key:generate
```

Configure your database (`DB_*`), `FRONTEND_URL=http://localhost:5173`, and Stripe keys (`STRIPE_KEY`, `STRIPE_SECRET`) inside `my-laravel-app/.env`, then run:

```bash
php artisan migrate --seed
php artisan serve --port=8000
```

> API Documentation (Swagger UI) is available via `l5-swagger` once generated (`php artisan l5-swagger:generate`).

### 2. Frontend Setup (`frontend`)

```bash
cd frontend
npm install
cp .env.example .env
```

Verify `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

---

## License

All Rights Reserved — © 2026 Bazaar.
