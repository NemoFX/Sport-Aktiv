# SportAktiv - Modern Sports E-commerce MVP

A fully functional MVP e-commerce platform inspired by modern sports retail stores, optimized for fast development and clean architecture.

## Features
- **Multilingual Support**: Full i18n support for Macedonian (default) and Albanian.
- **Dual Currency**: MKD (default) and EUR support with real-time conversion.
- **Product Management**: Complete CRUD for products with multi-language fields, variants, and stock management.
- **Category System**: Unlimited nested categories and subcategories.
- **User System**: JWT-based authentication with role-based access (Admin/Customer).
- **Admin Dashboard**: Powerful panel for managing products, categories, orders, and branding.
- **Branding Customization**: Admin can change website logo and primary brand colors anytime.
- **Responsive Design**: Mobile-first UI built with TailwindCSS.

## Tech Stack
- **Frontend**: Next.js 14+, TypeScript, TailwindCSS, Zustand (State Management), next-intl (i18n).
- **Backend**: Node.js, Express, TypeScript, Prisma ORM.
- **Database**: SQLite (Easy to migrate to PostgreSQL).

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm

### Installation
1. Install dependencies for both frontend and backend:
   ```bash
   npm run install:all
   ```

2. Setup Backend:
   ```bash
   cd backend
   # Generate Prisma client and run migrations
   npx prisma generate
   npx prisma migrate dev --name init
   # Seed the database with sample products and admin user
   npm run seed
   ```

3. Start Development Servers:
   - Backend: `npm run dev:backend` (Runs on http://localhost:5000)
   - Frontend: `npm run dev:frontend` (Runs on http://localhost:3000)

### Admin Demo Access
- **Email**: `admin@sportaktiv.mk`
- **Password**: `admin123`

## Project Structure
- `/frontend`: Next.js application.
- `/backend`: Express API and Prisma schema.
- `/messages`: Translation files (MK/SQ).
- `/prisma`: Database migrations and seed script.
