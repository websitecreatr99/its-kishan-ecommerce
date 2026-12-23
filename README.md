<div id='top' align="center">

![ZiShop](public/images/logo.png)

An E-commerce site template, implemented with [Next.js](https://nextjs.org/) and [TypeScript](https://www.typescriptlang.org/). Styled with [TailwindCSS](https://tailwindcss.com/). This is one of my portfolios, but I would be pleased if these codes helped others, so I published it as an open-source project. feel free to explore it, and if you need help, ask me. I would respond as soon as possible.
<p>To support me, please create <strong>Pull request</strong> and give <strong>star⭐</strong> to this repository.<br/>
   I appreciate your support in advance. ❤</p>

<p>

![GitHub top language](https://img.shields.io/github/languages/top/zahramirzaei/online-shop)&nbsp;
![GitHub last commit](https://img.shields.io/github/last-commit/zahramirzaei/online-shop)&nbsp;
![GitHub commit activity](https://img.shields.io/github/commit-activity/m/zahramirzaei/online-shop)&nbsp;
![GitHub release (latest by date)](https://img.shields.io/github/v/release/zahramirzaei/online-shop?display_name=tag)&nbsp;
![GitHub Repo stars](https://img.shields.io/github/stars/zahramirzaei/online-shop?color=yellow)&nbsp;
![GitHub forks](https://img.shields.io/github/forks/zahramirzaei/online-shop)

</p>

<p>

[Technologies](#technologies) •
[Demo](#demo) •
[Features](#features) •
[Pages](#pages) •
[Getting started](#getting-started) •
[Contributing](#contributing) •
[Contact Me](#contact-me)
  
</p>
<img src="/public/images/zishopBanner.png"/>
</div>

## 🔧Technologies
![React](https://img.shields.io/badge/-React-05122A?style=for-the-badge&logo=react)&nbsp;
![TypeScript](https://img.shields.io/badge/-TypeScript-05122A?style=for-the-badge&logo=typescript)&nbsp;
![Next.js](https://img.shields.io/badge/-Next.js-05122A?style=for-the-badge&logo=next.js)&nbsp;
![Redux](https://img.shields.io/badge/-Redux-05122A?style=for-the-badge&logo=redux&logoColor=764ABC)&nbsp;
![Tailwind CSS](https://img.shields.io/badge/-TailwindCSS-05122A?style=for-the-badge&logo=tailwindCSS&logoColor=06B6D4)


## ✨Demo
You can visit and explore in the ZiShop template at [ZiShop.vercel.app](https://zishop.vercel.app/).

## 🔥Features
* Using Redux toolkit as state manager
* 177 products in 7 categories (electronics, fashion, beauty, home & kitchen, toys, sports, stationery), prices in ₹
* Payments: Razorpay (India), PayPal (international), UPI QR and bank transfer
* Admin order management at `/admin/orders`
* Fully responsive, consistent product cards
* Multi-language: English and Hindi (हिन्दी)
* Multi-theme (Dark/Light)

## 📃Pages
* Main (index)
* Login/SignUp
* Products List
* Product Details
* Cart
* Favorites
* About
<p align="right">(<a href="#top">BACK TO TOP 🔝</a>)</p>

## 🚀Getting Started
No external accounts are needed — the shop runs fully locally.

1. Install dependencies (Node.js 26, see `.nvmrc`):
  ```bash
  npm install
  ```
2. Create `.env.local` with a secret used to sign login tokens:
  ```bash
  JWT_SECRET=<any long random string>
  ```
3. Run the dev server and open [http://localhost:3000](http://localhost:3000):
  ```bash
  npm run dev
  ```

**Data:** products (prices in ₹) are in `data/products.json`. Electronics images load from the public Sanity CDN; the other categories use photos in `public/images/products/` (from [Unsplash](https://unsplash.com/license), free for commercial use). Product and brand names outside electronics are placeholders: replace them with your own stock. Users and orders are stored in MongoDB when `MONGODB_URI` is set; otherwise (local development) in `data/users.json` and `data/orders.json` (git-ignored). Product queries are GROQ, evaluated locally by `lib/catalog.ts` with groq-js.

### 💳 Payments
Customers choose how to pay at checkout. Only the methods you configure are shown (`/api/payments/options`):

| Method | For | Fees | Confirmed |
|---|---|---|---|
| **Razorpay** | India: UPI, cards, netbanking, wallets | ~2% per payment, no monthly fee | Automatically |
| **PayPal** | International buyers (charged in USD) | PayPal's cross-border fee | Automatically |
| **UPI QR** | Orders up to ₹1,00,000 | Free | By an admin |
| **Bank transfer** | Orders above ₹1,00,000 | Free | By an admin |

An unpaid order can switch method from its order page (**Pay another way**).

#### Razorpay
1. Sign up at [razorpay.com](https://razorpay.com) and copy the test keys (Dashboard → Account & Settings → API Keys) into `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`. Switch to live keys after Razorpay approves your KYC.
2. Add a webhook (Dashboard → Webhooks): URL `https://<your-domain>/api/webhooks/razorpay`, event **order.paid**, and put its secret in `RAZORPAY_WEBHOOK_SECRET`. It confirms payments whose browser closed before returning to the shop.

The server creates the Razorpay order with the amount from the catalogue, then checks the payment's signature, order and amount with Razorpay before marking the order paid. The browser can't change the price.

#### PayPal
1. Create an app at [developer.paypal.com](https://developer.paypal.com) → Apps & Credentials and set `PAYPAL_CLIENT_ID` / `PAYPAL_CLIENT_SECRET` (`PAYPAL_ENV=sandbox` for testing, `live` for real money).
2. PayPal doesn't settle INR for Indian sellers, so orders are charged in `PAYPAL_CURRENCY` (USD by default) at `PAYPAL_INR_PER_UNIT` rupees per unit. Keep this rate up to date. Customers see the converted amount before paying.

The server creates and captures the PayPal order itself and checks the captured amount.

#### UPI QR & bank transfer (manual, free)
Customers pay straight to you: UPI for orders up to ₹1,00,000, bank transfer (NEFT / RTGS / IMPS) above that, because UPI apps cap a single payment at ₹1 lakh (`utilities/paymentLimits.ts`).

1. In `.env.local` set your UPI ID, bank account and the admin emails (see `.env.example`), then restart the server:
   ```bash
   UPI_ID=yourshop@okhdfcbank
   UPI_PAYEE_NAME=ZiShop
   BANK_ACCOUNT_NAME=Your Shop Pvt Ltd
   BANK_ACCOUNT_NUMBER=50100123456789
   BANK_IFSC=HDFC0001234
   BANK_NAME=HDFC Bank, MG Road Branch
   ADMIN_EMAILS=you@example.com
   ```
2. **Customer:** cart → **Checkout** → enters shipping address → **Place order**. The order page shows a UPI QR code (amount and order reference pre-filled; on mobile an **Open UPI app** button). For orders above ₹1 lakh it shows your bank account, IFSC and the order reference to put in the remarks instead. After paying, the customer enters the transaction reference: the 12-digit UPI **UTR**, or the NEFT / RTGS / IMPS reference (12–22 letters/digits).
3. **You (admin):** log in with an admin email → account menu → **Manage Orders** (`/admin/orders`). Check your bank/UPI app for a payment with that UTR and amount, then **Mark paid** (or **Reject payment** so the customer can re-enter the UTR, or **Cancel order**).

Order statuses: *Awaiting payment* → *Verifying payment* (UTR submitted) → *Paid* (or *Cancelled*). Customers see their orders at `/orders`.

Prices are looked up on the server from `data/products.json` (never trusted from the browser). Orders are saved in MongoDB (or `data/orders.json` locally).

> UPI QR and bank transfers are confirmed manually: the shop cannot see your bank account, so always check that the money arrived before marking an order paid.

### 🌐 Languages
English (`/`) and Hindi (`/hi`), both left to right. Strings live in `locales/en.ts` and `locales/hi.ts` (same keys); API error codes are translated there too.

## ▲ Deploying to Vercel
Vercel can't keep files between requests, so production needs the database:

1. Create a free MongoDB Atlas cluster: in the Vercel project open **Storage / Integrations → MongoDB Atlas** (this sets `MONGODB_URI` for you), or create it at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas), allow access from anywhere (`0.0.0.0/0`, Vercel has no fixed IPs) and copy the connection string.
2. In **Project Settings → Environment Variables** add `MONGODB_URI`, `JWT_SECRET`, the Razorpay / PayPal keys, `UPI_ID`, `UPI_PAYEE_NAME`, the `BANK_*` values and `ADMIN_EMAILS` (see `.env.example`).
3. Redeploy. Collections and indexes are created automatically on first use.

Without `MONGODB_URI` the deployed site still shows products, but sign-up, login and orders answer with a "Database is not configured" error. `package.json` pins Node.js 26 (`engines`, also in `.nvmrc`). Set `SITE_URL` (e.g. `https://yourshop.com`) for the generated sitemap; on Vercel it falls back to the production domain.

## 🤝Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

If you have a suggestion that would make this better, please fork the repo and create a pull request. You can also simply open an issue with the tag "enhancement".
Don't forget to give the project a star! Thanks again!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request




## 💬Contact Me
  <p>
    <a href="https://linkedin.com/in/zahramirzaei"><img src="https://img.shields.io/badge/-LinkedIn-0077B5?style=flat&logo=Linkedin&logoColor=white"/></a>
    <a href="mailto:z.mirzaei2019@gmail.com"><img src="https://img.shields.io/badge/-Gmail-D14836?style=flat&logo=Gmail&logoColor=white"/></a>
  </p>
  
  <hr/>
  
  <p align="right">(<a href="#top">BACK TO TOP🔝</a>)</p>
