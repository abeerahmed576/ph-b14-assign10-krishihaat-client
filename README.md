# 🌾 KrishiHaat — Farm-to-Home Harvest Pre-Order Platform

![KrishiHaat Banner](https://img.shields.io/badge/KrishiHaat-Farm--to--Home-22c55e?style=for-the-badge&logo=leaf&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-App%20Router-000000?style=for-the-badge&logo=next.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-Modular%20API-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Gemini AI](https://img.shields.io/badge/Google%20Gemini-AI%20Powered-4285F4?style=for-the-badge&logo=google&logoColor=white)

> **Pre-order this season's harvest, straight from verified farmers in Bangladesh.**

**Live Demo:** https://ph-b14-assign10-krishihaat.vercel.app <br/>
**Client Repository:** https://github.com/abeerahmed576/ph-b14-assign10-krishihaat-client <br/>
**Server Repository:** https://github.com/abeerahmed576/ph-b14-assign10-krishihaat-server <br/>

---

## 📖 Project Purpose & Overview

In Bangladesh, seasonal produce like Rajshahi mangoes, lychees, aromatic Chinigura rice, Sundarbans honey, and river fish typically pass through 3–4 middlemen before reaching city buyers. Farmers earn less, and buyers pay more for produce they cannot trace.

**KrishiHaat** solves this with a full-stack, role-based **Harvest Pre-Order Platform**:
* **Operators (Farmer Groups / Agro-Entrepreneurs)** list upcoming harvest batches with district, expected harvest date, available kg, and price per kg.
* **Users (Buyers)** pre-order directly in kg and pay securely online via **Stripe**.
* **Admins** manage master crop data, verify operators, and monitor platform-wide revenue analytics.
* **AI-Powered Experience:** Integrated **Google Gemini** provides crop-specific **Storage & Recipe Tips** right on the batch details page.


## 🔐 Demo Credentials (For Testing)

| Role | Email | Password | Status |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@krishihaat.com` | `krishiAdm` | Full Access |
| **Operator** | `john@op.com` | `asdfASDF` | Verified Farmer Group |
| **User (Buyer)** | `john@example.com` | `asdfASDF` | Standard Buyer |

## ✨ Key Features

### 🌍 Public & Discovery
* **Responsive Landing Page:** Animated hero banner, 6 latest open harvest batches, "How KrishiHaat Works" 4-step flow, and seasonal highlights built with **Motion (framer-motion)**.
* **Server-Side Search, Filter & Sort (`/batches`):** Filter by crop category and district (64 districts), search by batch title or crop name, and sort by price or harvest date. All filter states are synced with URL search params (`useSearchParams`).
* **Server-Side Pagination:** Displays 9 batches per page with Previous/Next controls and accurate total counts.
* **Batch Details & Live Pre-Order Form (`/batches/[id]`):** Progress bar showing available vs. total kg, farm summary, and live total calculation (`quantityKg × pricePerKg + deliveryCharge`).

### 🤖 AI Feature: Storage & Recipe Tips (Google Gemini)
* **Powered by Server-Side Gemini API:** Located inside the isolated `modules/ai` backend module (`POST /api/ai/...`). The Gemini API key never leaves the server.
* **Context-Aware Guidance:** Uses the specific crop's name, category, and season from the database along with custom system instructions tailored to KrishiHaat.
* **User Experience:** Accessible directly on the Batch Details page for buyers, featuring loading states and graceful error handling for API/rate-limit issues.

### 💳 Online Payments & Anti-Overselling Protection
* **Stripe Integration:** Secure online checkout in BDT/USD handled via Stripe Payment Intents / Checkout Sessions with server-side validation and server-side price recalculation.
* **Atomic Conditional Inventory Updates (No Overselling):** Uses MongoDB `findOneAndUpdate` with `$gte: order.quantityKg` and `$inc: { availableKg: -order.quantityKg }` so concurrent buyers can never push `availableKg` below `0`. If stock runs out mid-payment, the order is automatically marked `cancelled` with `paymentStatus: 'refund_pending'`.

### 🛡️ Authentication & Role-Based Dashboards
* **BetterAuth + JWT Security:** MongoDB adapter for BetterAuth with Google OAuth support and custom `additionalFields` (`role`, `phone`, `district`, `address`, `farmName`, `isVerified`). Protected Express routes enforce `verifyToken`, `verifyUser`, `verifyOperator`, and `verifyAdmin` middlewares.
* **User Dashboard (`/dashboard/user`):** Order overview stats, filterable order history (`Confirmed`, `Dispatched`, `Delivered`, `Cancelled`, `Failed`), and payment transaction history.
* **Operator Dashboard (`/dashboard/operator`):** MongoDB aggregation analytics, verification status banner, Add/Edit/Delete Harvest Batch, batch status lifecycle (`Open → Dispatched → Delivered` or `Cancelled`), and per-batch buyer lists.
* **Admin Dashboard (`/dashboard/admin`):** Platform-wide MongoDB aggregation stats, visual analytics chart, full Crop CRUD management, User/Operator verification management, and global transaction monitoring.
* **Shared Profile (`/dashboard/profile`):** Update name, photo (ImgBB), phone, district, address, and farm name in real time without logging out.

## 🗄️ Database Architecture (5 Core Collections)

Built with **MongoDB** following a modular feature-based Express architecture (`modules/crop`, `modules/batch`, `modules/order`, `modules/payment`, `modules/ai`):

1. **`users`** — Managed via BetterAuth (`user` collection + `additionalFields` for role, district, farmName, `isVerified`).
2. **`crops`** — Master crop catalog managed by Admin (cannot be deleted if referenced by a batch).
3. **`batches`** — Upcoming harvest batches created by verified Operators.
4. **`orders`** — Buyer pre-orders with server-calculated totals and status syncing.
5. **`payments`** — Stripe transaction records (`COMPLETE`, `FAILED`, `CANCELLED`).

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend (Web)** | Next.js (App Router), React, TypeScript, Tailwind CSS, Shadcn/ui, Motion (`framer-motion`), Recharts, ShadCN Toasts |
| **Backend (API)** | Node.js, Express.js (Modular Pattern), MongoDB |
| **Auth & Security** | BetterAuth (MongoDB Adapter), Google OAuth, JWT, Role-Based Middlewares |
| **Payments** | Stripe |
| **Image Hosting** | ImgBB API |
| **AI Integration** | Google Gemini API (`@google/genai`) |

---

## ⚙️ Environment Variables

Create the following environment files in your local setup before running the project.

### Web (`/web` → `.env.local`)
```env
# Web
NEXT_PUBLIC_AUTH_URL=
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
```

### API (`/api` → `.env`)
```env
# Api
PORT=
CLIENT_URL=
BETTER_AUTH_URL=
BETTER_AUTH_SECRET=
MONGODB_URI=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
STRIPE_SECRET_KEY=
IMGBB_API_KEY=
GEMINI_API_KEY=
GEMINI_MODEL=
NODE_ENV=
```

## 🚀 Local Installation & Setup

### 1. Clone the repositories
```bash
git clone https://github.com/abeerahmed576/ph-b14-assign10-krishihaat-client krishihaat-client
git clone https://github.com/abeerahmed576/ph-b14-assign10-krishihaat-server krishihaat-server
```

### 2. Run the API Server
```bash
cd krishihaat-server
npm install
# Configure your .env file
npm run dev
```

### 3. Run the Web Client
```bash
cd krishihaat-client
npm install
# Configure your .env.local file
npm run dev
```

The web app will be available at `http://localhost:3000` and the API at your configured `PORT`.

## 📦 Notable NPM Packages Used

* **Web:** `next`, `react`, `framer-motion`, `better-auth`, `stripe`, `recharts`, `lucide-react`, `ShadCN toasts`
* **API:** `express`, `mongodb`, `cors`, `dotenv`, `better-auth`, `jose`, `stripe`, `@google/genai`
