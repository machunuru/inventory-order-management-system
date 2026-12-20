# Stockroom — Inventory & Order Management System

> **Complete project download:** the tested 40-file project is available as [inventory-order-management-system.zip](inventory-order-management-system.zip). The expanded GitHub source tree is being published in stages. For a complete runnable copy now, download and extract the archive, then follow the Local development steps from the extracted project directory.

A full-stack MERN portfolio project for warehouse teams to manage suppliers, products, customers, stock movements, and customer orders in one responsive workspace.

## Preview

Dashboard with fictional sample data:

![Stockroom desktop dashboard](docs/overview.png)

[Mobile dashboard preview](docs/mobile-overview.png)

## Features

- JWT authentication, bcrypt password hashing, administrator and employee permissions.
- Supplier management and customer management; archive contact records instead of deleting order history.
- Product management with unique SKUs, category, supplier, INR unit price, available stock and reorder threshold.
- Incoming and outgoing stock transactions, with an audit trail of user, balance, reason, and timestamp.
- Multi-product order creation, automatic stock reservation, status history, and stock restoration if an order is cancelled before shipment.
- Dashboard with active products, low-stock alerts, inventory by category, order status counts, delivered revenue, and recent orders.
- Search, sorting, filters, pagination, API error feedback, and a responsive mobile navigation.
- Admin-created employee accounts (public self-registration is deliberately disabled).

## Technology

| Layer | Stack |
| --- | --- |
| Frontend | React 18, Vite, React Router, Ant Design, Axios, CSS |
| Backend | Node.js, Express, REST API |
| Database | MongoDB, Mongoose |
| Security | JWT, bcrypt, Helmet, CORS, login rate limiting |
| Tests | Node.js test runner, HTTP integration tests |

## Project structure

```text
├── client/
│   └── src/
│       ├── components/   # navigation and reusable view elements
│       ├── pages/        # dashboard, products, contacts, orders, stock and team
│       ├── lib/          # Axios wrapper, authentication and data-fetching hook
│       ├── App.jsx       # routes and UI configuration
│       └── styles.css
├── server/
│   ├── src/
│   │   ├── models/       # MongoDB schemas
│   │   ├── middleware/   # auth, role and error middleware
│   │   ├── routes/       # REST resource routes
│   │   ├── services/     # transactional stock and order operations
│   │   ├── utils/        # pure validation and domain logic
│   │   ├── app.js
│   │   ├── index.js
│   │   └── seed.js
│   └── test/
├── compose.yaml
└── package.json
```

## Local development

### Prerequisites

Node.js 20+ and npm; a MongoDB replica set (a local single-node replica set or a managed MongoDB deployment). A replica set is required because order creation and cancellation update multiple documents atomically. The supplied local Docker Compose database is for development only: it is bound to localhost and does not configure production authentication.

```bash
# Download and extract inventory-order-management-system.zip from this repository first.
cd inventory-order-management-system
npm ci
docker compose up -d --wait
cp server/.env.example server/.env
```

In `server/.env`, use your MongoDB URI (the example works with the supplied local database), replace the JWT secret with a random value of at least 32 characters, and choose a unique admin email and strong password. For example, generate a secret locally with `openssl rand -hex 32`. Never commit your actual `.env`.

```bash
npm run seed
npm run dev
```

Open **http://localhost:5173** and sign in with the admin credentials you configured.

### Try the workflow

1. Add a supplier, then a product with a SKU, price and reorder level.
2. Record incoming stock in **Stock movements**.
3. Add a customer and create an order for one or more products.
4. Check the available stock and movement log: the reserved quantity has been deducted.
5. Process the order, ship it, then mark it delivered. Alternatively, cancel it before shipping to restore stock.
6. Review low-stock alerts, order status, and delivered revenue on the overview.
7. Create an employee account and sign in to test restricted actions.

### Tests and production build

```bash
npm test
npm run build
MONGODB_TEST_URI='mongodb://127.0.0.1:27017/?replicaSet=rs0&directConnection=true' npm run test:integration
```

The integration test uses and drops a uniquely named test database, not the normal application database. Without `MONGODB_TEST_URI`, it is explicitly skipped. Unit tests cover order transitions, quantity validation, combined quantities, monetary arithmetic and low-stock detection.

For deployment, build the frontend using `npm run build`, serve `client/dist` on an HTTPS static host with SPA fallback, configure `VITE_API_BASE` to the backend's HTTPS URL ending in `/api` before building, and set the API's `CLIENT_ORIGIN` to the frontend origin. Configure a secure MongoDB replica set and strong environment secrets. Start the API with `npm start`.

## API reference

All endpoints use the `/api` prefix. Except login and health, send `Authorization: Bearer <JWT>`.

| Method | Path | Permission |
| --- | --- | --- |
| GET | /health | Public |
| POST | /auth/login | Public |
| GET | /auth/me | Signed in |
| GET, POST | /auth/users | Admin |
| GET | /products | Signed in |
| POST, PUT /:id, DELETE /:id | /products | Admin |
| GET | /suppliers | Signed in |
| POST, PUT /:id, DELETE /:id | /suppliers | Admin |
| GET, POST, PUT /:id | /customers | Signed in |
| DELETE /:id | /customers | Admin |
| GET, POST | /movements | Signed in |
| GET, POST | /orders | Signed in |
| GET | /orders/:id | Signed in |
| PATCH | /orders/:id/status | Signed in |
| GET | /dashboard | Signed in |

### Inventory and order rules

- Quantities are whole numbers. Currency is stored in integer paise rather than floating-point rupees.
- Catalog writes cannot set stock directly. A stock change uses a conditional update and a transaction with its movement record.
- The server combines duplicate order lines and calculates totals from current product prices, not client-supplied totals.
- Order statuses: `pending → processing → shipped → delivered`. Only pending and processing orders may be cancelled. A successful cancellation reverses each reservation once, atomically.
- Archived products must have zero stock and no orders that can still be cancelled. Suppliers with active products cannot be archived. Prior order lines retain product names, SKU and price snapshots.
- Revenue counts delivered orders only; it is not a payment-processing or accounting system.
- The movement list displays the most recent 250 records; the database retains the complete audit trail.

## Scope and limitations

This is a portfolio implementation, not a hardened production warehouse platform. It is a single-organization workspace with two roles, no payment or shipping carrier integrations, no password-recovery or MFA flow, and no server-side pagination for catalog/orders. Tokens are short-lived and kept in browser session storage; production deployment should additionally review token handling, CSRF/XSS protections, audit monitoring, backups, and load. Admin accounts are seeded locally and employee onboarding is administrator-controlled.
