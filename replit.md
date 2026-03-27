# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Full-stack jewellery shop application for "Rajesh and Sons Jewellers".

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite, Tailwind CSS, Framer Motion, React Query
- **Auth**: JWT (jsonwebtoken + bcryptjs)

## Application: Rajesh and Sons Jewellers

A luxury jewellery e-commerce platform with:
- User registration and login (JWT auth)
- Product catalog (rings, necklaces, bracelets, earrings, gold, silver)
- Shopping cart with add/remove/quantity update
- Order placement and tracking
- Admin panel for product and order management
- Search and category filtering

### Default Credentials
- **Admin**: admin@rajesh.com / admin123 (isAdmin: true)
- **User**: user@example.com / admin123

### Frontend Pages
- `/` - Homepage with hero banner and featured products
- `/shop` - Product catalog with search and category filter
- `/product/:id` - Product detail page
- `/cart` - Shopping cart
- `/login` - Login page
- `/register` - Registration page
- `/orders` - Order history (auth required)
- `/order-confirmation/:id` - Order confirmation (auth required)
- `/admin` - Admin panel (admin only)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── jewellery-shop/     # React + Vite frontend (previewPath: /)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Database Schema

- `users` - User accounts with password hashing (bcryptjs)
- `products` - Jewellery product catalog
- `cart_items` - Shopping cart (user + product + quantity)
- `orders` - Order records with status and shipping address
- `order_items` - Individual items within an order

## API Routes

All routes are under `/api`:

### Auth
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login (returns JWT)
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - List products (filter by category, search, price)
- `GET /api/products/:id` - Get product

### Cart (requires auth)
- `GET /api/cart` - Get cart
- `POST /api/cart/add` - Add to cart
- `PUT /api/cart/update/:productId` - Update quantity
- `DELETE /api/cart/remove/:productId` - Remove item

### Orders (requires auth)
- `GET /api/orders` - List my orders
- `POST /api/orders` - Place order
- `GET /api/orders/:id` - Get order

### Admin (requires admin role)
- `GET/POST /api/admin/products` - List/Create products
- `PUT/DELETE /api/admin/products/:id` - Update/Delete product
- `GET /api/admin/orders` - List all orders

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly`
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API types from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes
