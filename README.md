# Shelflife

A small, single-tenant inventory manager: products, categories, stock in/out movements, a low-stock dashboard, and a filterable stock history with CSV export.

Built with **Laravel 13 + Inertia.js + React + TypeScript + Tailwind CSS**, backed by **SQLite**. No WebSockets, queue workers, roles/permissions, Excel package, or barcode camera scanning.

- Repo: <https://github.com/Azukakomai/shelflife>
- Default login: `admin@example.com` / `password`

---

## 1. Tools and technology

### Runtime

| Tool | Version | Role |
| --- | --- | --- |
| PHP | 8.4.28 | Application runtime (Laravel requires PHP ^8.3) |
| Laravel Framework | 13.47.0 | Routing, ORM, validation, sessions, migrations |
| SQLite (PDO) | bundled with PHP | Database file at `database/database.sqlite` |
| PHP built-in server | `php artisan serve` | Local development server at `http://localhost:8000` |

Production would use nginx/Apache + PHP-FPM (or a PHP host such as Laravel Cloud) pointing at `public/`. `artisan serve` is development-only.

### Backend packages

| Package | Version | Role |
| --- | --- | --- |
| `inertiajs/inertia-laravel` | ^2.0 | Renders React pages and shares props from controllers |
| `tightenco/ziggy` | ^2.0 | Exposes Laravel named routes to JavaScript (`route()`) |
| `laravel/sanctum` | ^4.0 | Installed by Breeze; session auth is what this app uses |
| `laravel/tinker` | ^3.0 | REPL for inspecting data during development |

### Frontend

| Tool | Version | Role |
| --- | --- | --- |
| React | 18.3 | UI components |
| TypeScript | 5.x | Type checking (`tsc` runs during build) |
| Inertia.js React adapter | 2.x | Page components, forms (`useForm`), links, shared props |
| Tailwind CSS | 3.4 | Utility-first styling |
| `@tailwindcss/forms` | 0.5 | Form control reset styles |
| Headless UI | 2.x | Accessible modal/slide-over transitions |
| Vite | 8.4 | Asset bundling and hot reload |
| `laravel-vite-plugin` | 3.1 | Connects Vite to Laravel's Blade root view |
| Node.js | 22.24.0 | Runs Vite/TypeScript tooling (not needed at runtime) |
| npm | 10.9.9 | Installs JS dependencies |

### Development and quality tools

| Tool | Version | Role |
| --- | --- | --- |
| Composer | 2.11.4 | PHP dependency manager |
| Laravel Breeze | 2.4 | Auth scaffolding (React + TypeScript stack) |
| Laravel Boost | 2.11 | Generates AI/agent guidelines and skills (`CLAUDE.md`, `.claude/`) |
| PHPUnit | 12.5 | Feature test suite (`php artisan test`) |
| Faker | 1.23 | Fake data for factories |
| Mockery | 1.6 | Test doubles (used by Breeze tests) |
| Laravel Pint | 1.27 | PHP code style (`vendor/bin/pint`) |
| Git + GitHub CLI | — | Version control and publishing |

### Deliberately not used

No queue worker, broadcasting/WebSockets, RBAC/policies, Excel library, camera scanning, Redis, mail sending, or S3. The `queue`, `mail`, `broadcasting`, and `AWS` config files exist because Laravel ships them, but the app does not use those features.

---

## 2. Run it

### First-time setup (fresh clone)

```powershell
composer install
npm install
Copy-Item .env.example .env
php artisan key:generate
New-Item database\database.sqlite -ItemType File -Force
php artisan migrate --seed
php artisan storage:link
npm run build
php artisan serve
```

Open <http://localhost:8000> and log in with `admin@example.com` / `password`.

### Daily development

```powershell
# terminal 1 – PHP server
php artisan serve

# terminal 2 – Vite hot reload
npm run dev
```

### Useful commands

```powershell
php artisan test              # run the full test suite
npm run build                 # type-check + production asset build
vendor/bin/pint               # format PHP
php artisan migrate:fresh --seed   # reset the database and reseed demo data
```

### Configuration highlights (`.env` / `.env.example`)

| Variable | Value | Why |
| --- | --- | --- |
| `APP_NAME` | `Inventory` | Browser title / Inertia app name |
| `APP_TIMEZONE` | `Asia/Bangkok` | All displayed and stored timestamps |
| `DB_CONNECTION` | `sqlite` | Uses `database/database.sqlite` |
| `SESSION_DRIVER` | `database` | Sessions stored in the `sessions` table |
| `CACHE_STORE` | `database` | Cache stored in the `cache` table |
| `FILESYSTEM_DISK` | `local` | Product images explicitly use the `public` disk |
| `QUEUE_CONNECTION` | `database` | Configured but no jobs are dispatched |

---

## 3. How the app fits together

### Request lifecycle

```text
Browser
  │
  ├─ routes/web.php
  │     └─ middleware: auth, verified
  │           └─ FormRequest (validation)
  │                 └─ Controller
  │                       ├─ Eloquent Model / RecordStockMovement action
  │                       │     └─ SQLite
  │                       └─ Inertia::render('Page', props)
  │
  ├─ app/Http/Middleware/HandleInertiaRequests.php
  │     └─ shares auth.user, flash.success/error, timezone
  │
  ├─ resources/views/app.blade.php   (only HTML response)
  │     └─ @routes, @vite, @inertia
  │
  └─ resources/js/app.tsx
        └─ resolves resources/js/Pages/<name>.tsx
              └─ Layout + Components
```

### Data model

```text
Category 1 ─────< Product 1 ─────< StockLog >───── 1 User
   │                  │                │
   │                  │                └─ type in/out, quantity,
   │                  │                   stock_after, notes, created_at
   │                  └─ sku, name, stock, min_stock, unit, price, image_path
   └─ name (unique)
```

| Relationship | Rule |
| --- | --- |
| `Category → Product` | `category_id` is nullable; deleting a category sets it to `NULL` |
| `Product → StockLog` | Deleting a product with logs is blocked (`restrictOnDelete`) and the controller returns an error |
| `User → StockLog` | Every movement records the logged-in user; deleting a user with logs is blocked |
| `Product::lowStock()` | `stock <= min_stock`; used by the dashboard |
| `StockLog::filter()` | Applies product/type/date filters for both the history page and CSV export |

---

## 4. File map

This lists the files in this repository that the application actually uses, plus the generated/runtime files worth knowing about. Framework internals under `vendor/`, JS packages under `node_modules/`, and unused Laravel config are not listed.

Legend:

- **Added** – written for this inventory app.
- **Edited** – Laravel/Breeze scaffold file changed for this app.
- **Scaffold** – shipped by Laravel/Breeze, kept and used unchanged.
- **Generated** – produced by tooling; do not hand-edit.
- **Unused** – present but not referenced by any route or component.

### 4.1 Root and configuration

| File | Status | Purpose / connections |
| --- | --- | --- |
| `README.md` | Edited | This document |
| `composer.json` / `composer.lock` | Scaffold / generated | PHP dependencies and scripts (`composer setup`, `composer test`) |
| `package.json` / `package-lock.json` | Edited / generated | JS dependencies; `build` = `tsc && vite build`, `dev` = `vite` |
| `vite.config.js` | Scaffold | Vite entry `resources/js/app.tsx`, React plugin, Laravel refresh |
| `tailwind.config.js` | Edited | Scans `resources/js/**/*.tsx`; adds `Inter` font, brand purple, canvas/ink/line colors and card/soft/dropdown shadows; forms plugin |
| `postcss.config.js` | Scaffold | Tailwind + autoprefixer pipeline |
| `tsconfig.json` | Scaffold | TypeScript config with `@/*` → `resources/js/*` alias |
| `phpunit.xml` | Scaffold | Test env: in-memory SQLite, array cache/session, sync queue |
| `.env` | Edited (gitignored) | Local secrets/config |
| `.env.example` | Edited | Documents required config; same keys as `.env` |
| `.gitignore`, `.gitattributes`, `.editorconfig` | Scaffold | Repository hygiene |
| `artisan` | Scaffold | CLI entry point |
| `bootstrap/app.php` | Scaffold | Wires routes, health check `/up`, appends `HandleInertiaRequests` |
| `bootstrap/providers.php` | Scaffold | Registers `AppServiceProvider` |
| `config/app.php` | Edited | `timezone` now reads `APP_TIMEZONE` (default UTC) |
| `config/database.php` | Scaffold | SQLite connection; foreign key constraints enabled by default |
| `config/session.php`, `config/cache.php` | Scaffold | Used because both drivers are `database` |
| `config/filesystems.php` | Scaffold | Defines the `public` disk used for product images |
| `config/auth.php` | Scaffold | Session guard used by Breeze auth |
| `config/logging.php` | Scaffold | Laravel log channel |
| `config/mail.php`, `config/queue.php`, `config/services.php` | Scaffold | Loaded by the framework; not actively used by this app |
| `AGENTS.md`, `CLAUDE.md`, `boost.json`, `.mcp.json`, `.claude/**` | Generated | Laravel Boost agent guidelines/skills; development-only, not runtime |
| `public/index.php` | Scaffold | HTTP front controller |
| `public/.htaccess` | Scaffold | Apache rewrite rules |
| `public/build/**` | Generated (gitignored) | Compiled CSS/JS served in production |
| `public/storage` | Generated symlink (gitignored) | Serves `storage/app/public` at `/storage/...` |
| `database/database.sqlite` | Generated (gitignored) | Local database |
| `storage/**` | Generated | Logs, compiled views, sessions, uploaded product images |
| `vendor/**`, `node_modules/**` | Generated (gitignored) | Installed dependencies |

### 4.2 Routes

| File | Status | Purpose |
| --- | --- | --- |
| `routes/web.php` | Edited | `/` redirects to `/dashboard`; authenticated inventory routes; profile routes; loads `auth.php` |
| `routes/auth.php` | Scaffold | Breeze login, register, logout, password reset, email verification, password confirmation |
| `routes/console.php` | Scaffold | Console command registration (no custom commands) |

Route summary (27 routes):

| Method | URI | Controller | Name |
| --- | --- | --- | --- |
| GET | `/` | redirect | — |
| GET | `/dashboard` | `DashboardController@__invoke` | `dashboard` |
| GET | `/products` | `ProductController@index` | `products.index` |
| POST | `/products` | `ProductController@store` | `products.store` |
| PUT/PATCH | `/products/{product}` | `ProductController@update` | `products.update` |
| DELETE | `/products/{product}` | `ProductController@destroy` | `products.destroy` |
| POST | `/products/{product}/stock` | `StockMovementController@store` | `products.stock.store` |
| GET | `/stock-logs` | `StockLogController@index` | `stock-logs.index` |
| GET | `/stock-logs/export` | `StockLogController@export` | `stock-logs.export` |
| GET/PATCH/DELETE | `/profile` | `ProfileController` | `profile.*` |
| — | `/login`, `/register`, `/logout`, `/forgot-password`, `/reset-password/*`, `/verify-email/*`, `/confirm-password`, `/password` | Breeze auth controllers | `login`, `register`, … |

### 4.3 Backend: models, action, requests, controllers

| File | Status | Purpose / connections |
| --- | --- | --- |
| `app/Models/Category.php` | Added | `#[Fillable(['name'])]`; `products()` HasMany |
| `app/Models/Product.php` | Added | Fillable product fields; casts `stock`/`min_stock` to int and `price` to decimal; `category()`, `stockLogs()`, `lowStock()` scope, `imageUrl` accessor (appended) |
| `app/Models/StockLog.php` | Added | Write-once log (`UPDATED_AT = null`); `TYPE_IN`/`TYPE_OUT`; `product()`, `user()`, `filter()` scope |
| `app/Models/User.php` | Edited | Added `stockLogs()` HasMany; keeps Breeze `#[Fillable]`/`#[Hidden]` and `casts()` |
| `app/Actions/RecordStockMovement.php` | Added | The only place stock changes: validates type/quantity, runs `DB::transaction`, re-fetches the product with `lockForUpdate()`, rejects insufficient stock, updates `stock`, creates the `StockLog` with `stock_after` and user |
| `app/Http/Requests/StoreProductRequest.php` | Added | Validates create payload, uppercases SKU, lowercases unit, allows optional opening stock and image |
| `app/Http/Requests/UpdateProductRequest.php` | Added | Same rules with unique-SKU ignore; validates optional new image and `remove_image` |
| `app/Http/Requests/StockMovementRequest.php` | Added | `type` in `in,out`, positive integer `quantity`, optional 500-char notes |
| `app/Http/Requests/StockLogFilterRequest.php` | Added | Optional `product_id`, `type`, `date_from`, `date_to` (with `date_to >= date_from`) |
| `app/Http/Controllers/DashboardController.php` | Added | Computes summary (products, stock units, stock value, category count, low-stock count), health counts, 7-day movement trend, top category stock, low-stock products and 10 latest logs; renders `Dashboard` |
| `app/Http/Controllers/ProductController.php` | Added | Catalog search/category filter/pagination; create with image + opening stock; update (never stock); delete guard for history; image cleanup |
| `app/Http/Controllers/StockMovementController.php` | Added | Calls `RecordStockMovement`, redirects back with a flash success message |
| `app/Http/Controllers/StockLogController.php` | Added | Filtered/paginated history; streamed CSV export with UTF-8 BOM and the same filters |
| `app/Http/Controllers/Controller.php` | Scaffold | Base controller |
| `app/Http/Controllers/ProfileController.php` | Scaffold | Breeze profile edit/update/delete |
| `app/Http/Controllers/Auth/*.php` (9 files) | Scaffold | Breeze auth flows: login, register, logout, password reset, email verification, password confirmation |
| `app/Http/Middleware/HandleInertiaRequests.php` | Edited | Root view `app`; shares `auth.user`, `flash.success`, `flash.error`, `timezone`, and `lowStockCount` with every page |
| `app/Http/Requests/ProfileUpdateRequest.php` | Scaffold | Breeze profile validation |
| `app/Http/Requests/Auth/LoginRequest.php` | Scaffold | Breeze login validation/throttling |
| `app/Providers/AppServiceProvider.php` | Scaffold | Empty service provider; app bootstrapping hook |

### 4.4 Database

| File | Status | Purpose |
| --- | --- | --- |
| `database/migrations/0001_01_01_000000_create_users_table.php` | Scaffold | `users`, password reset tokens, sessions |
| `database/migrations/0001_01_01_000001_create_cache_table.php` | Scaffold | Database cache store |
| `database/migrations/0001_01_01_000002_create_jobs_table.php` | Scaffold | Jobs/batches tables (configured, unused) |
| `database/migrations/2026_12_16_123000_create_categories_table.php` | Added | `id`, unique `name`, timestamps |
| `database/migrations/2026_12_16_123001_create_products_table.php` | Added | Category FK, unique SKU, name, stock, min_stock, unit, price, image_path, timestamps |
| `database/migrations/2026_12_16_123002_create_stock_logs_table.php` | Added | Product/user FKs (restrict), type enum, quantity, stock_after, notes, created_at, history indexes |
| `database/factories/CategoryFactory.php` | Added | Test/demo categories |
| `database/factories/ProductFactory.php` | Added | Test/demo products + `lowStock()` state |
| `database/factories/StockLogFactory.php` | Added | Test/demo logs + `stockIn()`/`stockOut()` states |
| `database/factories/UserFactory.php` | Scaffold | Test/demo users (sets `email_verified_at`) |
| `database/seeders/DatabaseSeeder.php` | Edited | Creates `admin@example.com`, then runs category/product/log seeders |
| `database/seeders/CategorySeeder.php` | Added | Beverages, Snacks, Office Supplies |
| `database/seeders/ProductSeeder.php` | Added | 15 realistic products; idempotent on SKU |
| `database/seeders/StockLogSeeder.php` | Added | 30 movements over the past month, created through `RecordStockMovement` so stock and history stay consistent; ends with 4 low-stock products |

### 4.5 Frontend

| File | Status | Purpose / connections |
| --- | --- | --- |
| `resources/views/app.blade.php` | Edited | Only Blade view; loads Inter font, Ziggy routes, Vite entry, Inertia page |
| `resources/css/app.css` | Edited | Tailwind layers; base canvas/ink colors, brand selection, and shared `.panel`, `.page-title`, `.card-title`, `.th`/`.td`, `.action-pill`/`.ghost-pill`/`.icon-button`, `.select-field` classes |
| `resources/js/app.tsx` | Scaffold | Boots Inertia, resolves `./Pages/<name>.tsx`, sets page titles |
| `resources/js/types/index.d.ts` | Edited | Shared `User`, `Category`, `Product`, `StockLog`, `Paginator`, `PageProps` (including `lowStockCount`) types |
| `resources/js/types/global.d.ts` | Scaffold | Global `route()` (Ziggy) and axios typings; extends Inertia page props |
| `resources/js/types/vite-env.d.ts` | Scaffold | Vite env typings |
| `resources/js/lib/format.ts` | Added | `formatDateTime()` (uses shared timezone) and `formatSignedQuantity()` |
| `resources/js/Layouts/AuthenticatedLayout.tsx` | Edited | App shell: fixed sidebar (logo, Dashboard/Products/Stock History with low-stock badge, alert card, user link), sticky top bar (product search, low-stock bell, user dropdown), mobile drawer, flash toasts |
| `resources/js/Layouts/GuestLayout.tsx` | Edited | Branded auth-page shell (Shelflife logo + card on canvas) |
| `resources/js/Pages/Dashboard.tsx` | Edited | KPI cards (products, units, low stock, stock value), 7-day stock movement area chart, inventory health donut, category stock bars, low-stock table, 10 recent movements |
| `resources/js/Pages/Products/Index.tsx` | Added | Search/category filter, paginated table, row actions, delete confirmation, hosts the product slide-over and movement modal |
| `resources/js/Pages/StockLogs/Index.tsx` | Added | Product/type/date filter form, paginated history table, CSV export link preserving filters |
| `resources/js/Pages/Auth/*.tsx` (6 files) | Scaffold | Login, Register, Forgot/Reset Password, Confirm Password, Verify Email |
| `resources/js/Pages/Profile/Edit.tsx` + `Partials/*` (3 files) | Scaffold | Profile information, password, account deletion |
| `resources/js/Pages/Welcome.tsx` | Unused | Breeze landing page; `/` now redirects to `/dashboard`. Safe to delete |
| `resources/js/Components/FlashToasts.tsx` | Added | Reads `flash.success/error` shared by `HandleInertiaRequests`; auto-dismiss toast |
| `resources/js/Components/SlideOver.tsx` | Added | Headless UI slide-over used by the product form |
| `resources/js/Components/ProductFormSlideOver.tsx` | Added | Create/edit form (`useForm`, multipart image, `_method: put`), opening stock on create, image removal |
| `resources/js/Components/StockMovementModal.tsx` | Added | Stock In/Out form with live projected stock, client-side insufficient warning, server error display |
| `resources/js/Components/Pagination.tsx` | Added | Renders Laravel paginator links for products/history |
| `resources/js/Components/ProductThumbnail.tsx` | Added | Image or placeholder box for product rows |
| `resources/js/Components/StockBadge.tsx` | Added | Stock quantity badge; red “Low” state when `stock <= min_stock` |
| `resources/js/Components/TypeBadge.tsx` | Added | Stock In/Out badge |
| `resources/js/Components/ApplicationLogo.tsx` | Scaffold | Logo used by `GuestLayout` |
| `resources/js/Components/Checkbox.tsx` | Scaffold | Login “remember me”, image removal |
| `resources/js/Components/DangerButton.tsx` | Scaffold | Delete buttons |
| `resources/js/Components/Dropdown.tsx` | Scaffold | User menu in `AuthenticatedLayout` |
| `resources/js/Components/InputError.tsx` | Scaffold | Validation messages |
| `resources/js/Components/InputLabel.tsx` | Scaffold | Form labels |
| `resources/js/Components/Modal.tsx` | Scaffold | Base modal for stock movement and delete confirmation |
| `resources/js/Components/NavLink.tsx` | Scaffold | Desktop nav links |
| `resources/js/Components/PrimaryButton.tsx` | Scaffold | Primary actions |
| `resources/js/Components/ResponsiveNavLink.tsx` | Scaffold | Mobile nav links |
| `resources/js/Components/SecondaryButton.tsx` | Scaffold | Cancel/apply/clear actions |
| `resources/js/Components/TextInput.tsx` | Scaffold | Text/number/date inputs |

### 4.6 Tests

| File | Status | Covers |
| --- | --- | --- |
| `tests/TestCase.php` | Scaffold | Base test case |
| `tests/Feature/ProductTest.php` | Added | Guest redirect, catalog search/category filter, create with opening stock + image, validation/duplicate SKU, update without stock change + image replacement, delete guard, delete without history |
| `tests/Feature/StockMovementTest.php` | Added | Guest redirect, stock in, stock out, insufficient stock (no change, no log), invalid type/quantity/notes |
| `tests/Feature/DashboardTest.php` | Added | Guest redirect, summary values, low-stock ordering, only 10 newest logs |
| `tests/Feature/StockLogHistoryTest.php` | Added | Guest redirect, combined filters, inverted date range, filtered CSV content/filename |
| `tests/Feature/ExampleTest.php` | Edited | `/` redirects to `/dashboard` |
| `tests/Feature/ProfileTest.php` + `tests/Feature/Auth/*.php` (6 files) | Scaffold | Breeze auth/profile behavior |
| `tests/Unit/ExampleTest.php` | Unused | Framework placeholder; safe to delete |

---

## 5. Feature → file correlation

### Dashboard (`/dashboard`)

```text
routes/web.php
  → DashboardController@__invoke
      → Product::lowStock(), health counts, category stock sums, 7-day trend
      → summary: counts, total stock units, stock value, category count
      → StockLog latest 10 with product + user
  → Inertia::render('Dashboard')
      → resources/js/Pages/Dashboard.tsx
          → AuthenticatedLayout, StockBadge, TypeBadge,
            ProductThumbnail, lib/format
```

### Product catalog (`/products`)

```text
GET /products
  → ProductController@index
      → validates search/category
      → Product::with('category')->whereLike(...)->paginate(12)
  → Pages/Products/Index.tsx
      → TextInput (debounced search), category select
      → Pagination, StockBadge, ProductThumbnail
      → ProductFormSlideOver (add/edit)
      → StockMovementModal (row actions)
      → Modal + DangerButton (delete confirmation)
```

### Create / edit / delete product

```text
POST /products
  → StoreProductRequest → ProductController@store
      → DB::transaction
          → Product::create(...) + optional image on public disk
          → RecordStockMovement(type: in, notes: "Opening stock")
  → flash success → FlashToasts

PUT /products/{product}
  → UpdateProductRequest → ProductController@update
      → updates details/image only; stock is ignored

DELETE /products/{product}
  → ProductController@destroy
      → blocked with flash error if stockLogs()->exists()
      → otherwise deletes product + image
```

### Stock In / Stock Out

```text
POST /products/{product}/stock
  → StockMovementRequest
  → StockMovementController@store
      → RecordStockMovement::handle()
          → DB::transaction + lockForUpdate()
          → insufficient stock? ValidationException on "quantity"
          → Product.stock += / -= quantity
          → StockLog::create(stock_after, user_id, notes, created_at)
  → redirect back + flash success
  → HandleInertiaRequests shares flash → FlashToasts
  → Pages/Products/Index.tsx re-renders with new stock
```

### Stock history and CSV export

```text
GET /stock-logs
  → StockLogFilterRequest
  → StockLogController@index
      → StockLog::filter($filters)->latest('created_at')->latest('id')->paginate(15)
  → Pages/StockLogs/Index.tsx
      → filter form, TypeBadge, Pagination, formatDateTime

GET /stock-logs/export
  → StockLogFilterRequest (same filters)
  → StockLogController@export
      → StockLog::filter($filters)
      → StreamedResponse: UTF-8 BOM + fputcsv rows
```

### Authentication and profile

```text
routes/auth.php
  → Breeze Auth controllers + requests
  → Pages/Auth/* + GuestLayout
  → User model, sessions table

/profile
  → ProfileController + ProfileUpdateRequest
  → Pages/Profile/Edit.tsx + Partials/*
```

---

## 6. Business rules in one place

- Stock is **only** changed by `RecordStockMovement`; the product edit form never writes `stock`.
- Creating a product with opening stock records an `in` log with the note `Opening stock`.
- Stock out is rejected when `quantity > stock`; stock and logs stay unchanged.
- Deleting a product with any stock log is blocked. Deleting a category only nulls the product's `category_id`.
- Low stock means `stock <= min_stock`.
- The dashboard shows all low-stock products and the 10 newest logs.
- The CSV export uses exactly the same product/type/date filters as the history page.
- Timestamps are stored and displayed in `Asia/Bangkok`.
- There are no roles or permissions; any authenticated user can do everything. Registration is enabled by Breeze.

---

## 7. Adding or changing things

| Change | Files to touch |
| --- | --- |
| New product field | migration → `Product` fillable/casts → `StoreProductRequest` + `UpdateProductRequest` → `ProductController` → `types/index.d.ts` → `ProductFormSlideOver` → display in `Products/Index.tsx` |
| New stock-log filter | `StockLogFilterRequest` → `StockLog::filter()` → `StockLogController` filter props → `Pages/StockLogs/Index.tsx` (and export link) |
| New page | route in `routes/web.php` → controller `Inertia::render('Name')` → `resources/js/Pages/Name.tsx` → shared types in `types/index.d.ts` |
| New shared prop | `HandleInertiaRequests::share()` → type in `types/index.d.ts` |
| Change low-stock rule | `Product::lowStock()` scope (dashboard + badges use `stock <= min_stock`) |
| Change movement rules | `app/Actions/RecordStockMovement.php` (single source of truth) |
| New navigation item | `resources/js/Layouts/AuthenticatedLayout.tsx` (desktop + mobile arrays) |
