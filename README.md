# MyStore — Full Stack E-commerce Platform

A complete e-commerce platform built with the **MEAN stack** (MongoDB, Express, Angular, Node.js).
It includes a customer storefront and a full **admin dashboard** for managing products, orders, content, and sales reports.



## 🔗 Live Demo

> Coming soon 

---

## ✨ Features

### 🛍️ Storefront
- Product catalog with search, price filters, sorting, and pagination
- Main categories and subcategories
- Seasonal collections (summer / winter)
- Product details pages with SEO-friendly slugs
- Shopping cart that works for guests (saved locally) and syncs for logged-in users
- Checkout with saved shipping addresses
- Order history, order details, and order cancellation
- User registration, login, and profile
- FAQ, contact form, customer testimonials, terms and privacy pages

### 🛠️ Admin Dashboard
- Products: create, edit, soft-delete, and upload multiple images
- Categories: manage main categories and subcategories
- Orders: filter by status and manage the full order lifecycle
  (pending → preparing → shipped → delivered, plus rejection, cancellation, and refunds)
- Sales reports built with MongoDB aggregation (top products, top customers)
- Content management: FAQs, terms, privacy policy, and testimonial approval
- Contact messages inbox
- Store settings (switch the current season)

### 🔒 Security & Reliability
- JWT authentication with role-based authorization (Admin / User)
- Passwords hashed with bcrypt
- **MongoDB transactions** when placing and cancelling orders, so stock and orders always stay consistent
- Prices and totals calculated on the server, never trusted from the client
- Stock validation to prevent overselling
- Ownership checks: users can only see their own orders
- CORS allow-list configured through environment variables
- Centralized error handling
- Image upload validation (type and 2 MB size limit)

### ⚡ Frontend Architecture
- Standalone Angular components with lazy-loaded routes
- Route guards: auth, admin, `canMatch`, and unsaved-changes (`canDeactivate`)
- HTTP interceptors for auth tokens and global error handling
- Typed models, services, and custom pipes

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Angular, TypeScript, RxJS |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcrypt |
| File uploads | Multer |

---

## 📁 Project Structure

```
.
├── backend/
│   ├── config/          # Database connection
│   ├── controllers/     # Business logic
│   ├── middlewares/     # Auth, roles, CORS, uploads, error handling
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   ├── utils/           # AppError, asyncHandler, slugify
│   ├── uploads/         # Uploaded product images (git-ignored)
│   └── server.js
└── frontend/
    ├── environment/     # API URLs for development and production
    └── src/app/
        ├── core/        # Guards, interceptors, models, services, utils
        ├── layout/      # Storefront pages
        ├── dashboard/   # Admin dashboard pages
        └── shared/      # Reusable components (pagination, status badge)
```

---

## 🔌 API Overview

| Resource | Base route |
|---|---|
| Auth | `/api/auth` |
| Products | `/api/products` |
| Categories | `/api/categories` |
| Cart | `/api/cart` |
| Orders | `/api/orders` |
| Reports | `/api/reports` |
| Settings | `/api/settings` |
| Home page data | `/api/home` |
| Testimonials | `/api/testimonials` |
| FAQs | `/api/faqs` |
| Terms / Privacy | `/api/terms`, `/api/privacy` |
| Messages | `/api/messages` |

---

## ⚙️ Getting Started

### Prerequisites
- Node.js 20+
- Angular CLI
- MongoDB **running as a replica set** (MongoDB Atlas works out of the box).
  Orders use transactions, which a standalone local MongoDB does not support.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env   # then fill in your values
npm start
```

The API runs on `http://localhost:3000`.

### 2. Frontend

```bash
cd frontend
npm install
ng serve
```

Open `http://localhost:4200`.

### 3. Create an admin account
Register a normal account, then change its `role` to `"Admin"` in the database.

---

## 🗺️ Roadmap

- [ ] Deploy (frontend + backend + MongoDB Atlas)
- [ ] Online payment integration
- [ ] Cloud image storage (e.g. Cloudinary)
- [ ] Unit and API tests
- [ ] Email notifications for orders

---

## 👤 Author

**Bassam Mahmoud** — [GitHub](https://github.com/Bassam-WD) · [LinkedIn](YOUR_LINKEDIN_URL)