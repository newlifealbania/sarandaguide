# SarandaGuide.com Setup Guide

Your new site is a modern directory built with Next.js (the website), Supabase (accounts + database + photo storage) and PayPal (payments). Everything below is one-time setup. After that, you run the whole site from the built-in admin panel, no code needed.

## What the site does

Travelers browse listings by category, search, read your travel guide articles, and leave reviews. Business owners sign up, add a new listing (or claim an existing one), pay a monthly subscription (Standard €9.99 / Featured €19.99, prices are in `lib/products.js`), and manage their own page. You approve new listings and claims from the admin panel, and write blog articles there too. If a business stops paying, their listing is automatically unpublished.

## Step 1: Supabase ✅ (done)

1. supabase.com → New project `sarandaguide`.
2. SQL Editor → run `supabase/schema.sql`, then `supabase/seed.sql`.
3. Storage → New bucket `listing-images` (Public ON) → add an INSERT policy for authenticated users with definition `bucket_id = 'listing-images'`.
4. Project Settings → API → copy Project URL, `anon` key, `service_role` key.

## Step 2: PayPal

1. Supabase → SQL Editor → run `supabase/paypal.sql`.
2. Supabase → Storage → `paid-downloads` → upload `Moving-to-Saranda-Guide.pdf`. Never put this file on GitHub: the repository is public.
3. developer.paypal.com → Apps & Credentials → switch to **Live** → create an app → copy its Client ID and Secret into Vercel (Step 3), then redeploy.
4. On the site: Admin panel → **Payments** → press **Set up PayPal**. It creates the plans and the webhook.

PayPal is only a payment processor. You are the seller, so VAT and tax on sales are yours to handle.

## Step 3: Deploy to Vercel (free tier is fine)

1. Put this code on GitHub: create an account at https://github.com, make a new repository `sarandaguide`, and upload this folder.
2. Go to https://vercel.com → sign up with GitHub → "Add New Project" → import the `sarandaguide` repo.
3. Before deploying, add the **Environment Variables** (from `.env.example`):
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, from Step 1
   - `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, from Step 2
   - `PAYPAL_ENV`, `sandbox` for tests or `live` for real payments
   - `NEXT_PUBLIC_SITE_URL`, `https://www.sarandaguide.com`
4. Deploy. You'll get a temporary URL like `sarandaguide.vercel.app` to test with.

## Step 5: Point your domain (in Hostinger)

1. In Vercel: Project → **Settings → Domains** → add `sarandaguide.com` and `www.sarandaguide.com`.
2. In Hostinger hPanel → Domains → sarandaguide.com → DNS / Name Servers: change the `@` A record to `76.76.21.21` and add CNAME `www` → `cname.vercel-dns.com` (Vercel shows the exact values).
3. Wait up to an hour. The old WordPress site keeps working until DNS switches. Cancel the Hostinger hosting plan only after the new site works, keep the domain registration.

## Step 6: Make yourself admin

1. Visit your site → Sign in → create an account with your email.
2. In Supabase: **Table Editor → profiles** → find your row → change `role` from `user` to `admin` → save.
3. Your dashboard now shows an "Admin panel" button: approve listings and claims, publish/unpublish anything, write blog articles.

## Running the site day-to-day

Everything happens in the admin panel at `/admin`. Business owners handle their own pages. Money arrives in your PayPal account.

To change prices: change `lib/products.js`, then ask Claude to make new PayPal plans (PayPal plans keep their old price). To change wording/design: ask Claude, the code is yours.

## Testing payments before going live

Use a **Sandbox** app from developer.paypal.com with `PAYPAL_ENV` set to `sandbox`, press **Set up PayPal**, and pay with a sandbox buyer account. Then switch to the Live keys, set `PAYPAL_ENV` to `live`, redeploy and press the button again.
