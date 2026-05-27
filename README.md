# EventSphere AI - Enterprise Event Operations Suite

EventSphere AI is a production-grade, next-generation event management and logistics ecosystem. Designed for modern university campuses and corporate hosts, it features role-based workspaces, real-time Socket.io coordination, AI-driven sponsor matching, and database-synced Stripe payment structures.

---

## 🚀 Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Database ORM**: Prisma ORM with PostgreSQL (Supabase Cloud)
- **Styling**: Tailwind CSS & Glassmorphic Custom Modules
- **State Management**: Zustand Store
- **Security**: Custom Session Token JWT Cookies (100% Local sandbox, no Clerk dependency)
- **Real-Time Engine**: Socket.io WS Services
- **Payments Integration**: Stripe API Checkout & Webhooks

---

## 🛠️ Local Environment Setup

### 1. Clone & Configure Variables
Create a `.env` file in the root directory:
```env
# Database Connection (PostgreSQL)
DATABASE_URL="postgresql://postgres:Mahadev%40915492@db.dpckhagqdrdlnhyyvbjh.supabase.co:6543/postgres?pgbouncer=true&connection_limit=1"

# Security & Authentication (JWT Secret key)
JWT_SECRET="eventsphere_super_secret_jwt_key_987654321_000"

# Stripe Payments Configuration
STRIPE_API_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Application URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 2. Install Project Dependencies
```bash
npm install
```

### 3. Generate Database Client & Sync Schema
Verify that database connections are valid and push the schema:
```bash
npx prisma generate
npx prisma db push
```

### 4. Boot Dev Server
Start the Next.js development environment:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## 📁 Directory Architecture
- `/app`: Application pages (Landing, Login, SignUp, Dashboard).
- `/actions`: Database interactions and backend logic using Next.js Server Actions.
- `/lib`: Helper utilities, including custom auth JWT systems and Stripe client configurations.
- `/prisma`: Data modeling schemas and relationships.
- `/store`: Zustand global state managers.
- `/server`: Node/Socket services for live event state syncing.

---

## 🔒 Custom Authentication Sandbox
This app uses a custom, cookie-based authentication system built using Node's `crypto` module. Authentication occurs completely locally:
- **Registration**: Auto-provisions profiles matching your persona (Organizer, Volunteer, Sponsor, Participant).
- **Session Security**: Session tokens are written to `httpOnly` secure cookies.
- **Route Guarding**: Enforced via Next.js standard middleware routing.

---

## 💳 Stripe Webhook Testing
1. Download the **Stripe CLI**.
2. Run `stripe login` to connect your Stripe developer account.
3. Forward events locally using:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
4. Copy the webhook secret (`whsec_...`) printed in the console and paste it into your `.env` as `STRIPE_WEBHOOK_SECRET`.
5. Initiate a checkout session from the Organizer or Sponsor dashboards. Complete the transaction using test card `4242 4242 4242 4242` to verify database fulfillment.
