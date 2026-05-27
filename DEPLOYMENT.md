# EventSphere AI: Deployment & Operations Guide

This guide details the steps to deploy **EventSphere AI** onto cloud infrastructure using Next.js 15, Prisma ORM, Supabase, Redis Cloud, Clerk, and Stripe.

---

## 📋 Pre-Deployment Checklist

Before deploying, ensure you have active developer accounts with:
*   [Vercel](https://vercel.com/) (Frontend Hosting)
*   [Supabase](https://supabase.com/) or [Railway](https://railway.app/) (Managed PostgreSQL database)
*   [Clerk](https://clerk.com/) (Authentication Gateway)
*   [Stripe](https://stripe.com/) (Payments & Billing Processing)
*   [Redis Labs](https://redis.io/) or Upstash (Caching & Socket store)
*   [OpenAI Developer Platform](https://platform.openai.com/) (Vercel AI SDK runtime model)

---

## 🛠️ Step-by-Step Provisioning Flow

### Step 1. Database Provisioning (Supabase / Railway)
1. Initialize a new PostgreSQL database instance.
2. Retrieve the transaction and session connection strings from the provider dashboard.
3. Update the `DATABASE_URL` string in your Vercel Environment Variables.
4. Run db push locally to set up the relational schema:
   ```bash
   npx prisma db push
   ```

### Step 2. Clerk Authentication Setup
1. Create a new Clerk Application in the Clerk dashboard.
2. Toggle OAuth providers (Google, GitHub) on as desired.
3. Define the role meta onboarding values (Organizer, Sponsor, Volunteer, Participant, Admin) in Clerk metadata fields.
4. Copy the public/secret credential keys to your configuration.

### Step 3. Stripe Billing Integration
1. Enter your developer account panel and retrieve your Stripe API keys.
2. Register a webhook listener pointing to your application domain:
   `https://eventsphere-ai.vercel.app/api/webhooks/stripe`
3. Listen to the `checkout.session.completed` event.
4. Copy the webhook secret (`whsec_...`) for server verification checks.

### Step 4. Deploying to Vercel
1. Link your GitHub repository to Vercel.
2. Add all environment properties listed in the `.env.example` file.
3. Use the following build commands:
   *   **Build Command**: `prisma generate && next build`
   *   **Output Directory**: `.next`
   *   **Install Command**: `npm install`
4. Click **Deploy**. Vercel will build the bundles and deploy edge API routes automatically.

---

## ⚙️ Maintenance & Operations
*   **Database Migrations**: When updating database schemas, use `npx prisma migrate dev` in staging and `npx prisma migrate deploy` in production pipelines.
*   **Redis Caching**: Ensure Redis connections are recycled using connection pools to avoid memory exhausts.
*   **Socket.IO Server**: For real-time sockets on Vercel, utilize a dedicated WebSocket server proxy (like a Node.js/Express server on Railway/Heroku) since Vercel serverless functions do not support long-lived socket connections out of the box.
