# Aurora Deployment Guide

This guide will help you deploy the **Aurora Intelligence Platform** to the public internet using **Vercel**, the creators of Next.js and the recommended hosting provider.

## Prerequisites

1.  **Git Installed**: You need Git installed on your computer.
    *   Download here: [https://git-scm.com/downloads](https://git-scm.com/downloads)
2.  **GitHub Account**: You need a GitHub account to host your code.
    *   Sign up here: [https://github.com/](https://github.com/)
3.  **Vercel Account**: You can sign up using your GitHub account.
    *   Sign up here: [https://vercel.com/signup](https://vercel.com/signup)

---

## Step 1: Initialize Git Repository

Since you are on Windows, open **PowerShell** or **Command Prompt** in your project folder (`aurora`) and run these commands one by one:

```bash
# 1. Initialize Git
git init

# 2. Add all files to staging
git add .

# 3. Commit your changes
git commit -m "Initial commit of Aurora Platform"
```

## Step 2: Push to GitHub

1.  Go to [GitHub.com](https://github.com/new) and create a **new repository**.
    *   Name it `aurora-platform` (or similar).
    *   Make it **Public** or **Private** (your choice).
    *   **Do not** initialize with README, .gitignore, or license (we already have them).
2.  Copy the URL of your new repository (e.g., `https://github.com/your-username/aurora-platform.git`).
3.  Back in your terminal, run:

```bash
# Replace the URL below with YOUR repository URL
git remote add origin https://github.com/your-username/aurora-platform.git

# Push your code
git branch -M main
git push -u origin main
```

## Step 3: Deploy to Vercel

1.  Log in to your [Vercel Dashboard](https://vercel.com/dashboard).
2.  Click **"Add New..."** -> **"Project"**.
3.  You should see your `aurora-platform` repository in the list. Click **"Import"**.
4.  **Configure Project**:
    *   **Framework Preset**: Next.js (should be auto-detected).
    *   **Root Directory**: `./` (default).
    *   **Build Command**: `next build` (default).
    *   **Environment Variables**: If you have any secrets (like API keys), add them here from your `.env` file (though currently Aurora uses mostly client-side logic).
5.  Click **"Deploy"**.

Vercel will build your project (this takes about 1 minute). Once done, you will get a live URL ending in `.vercel.app` (e.g., `https://aurora-platform.vercel.app`).

## Step 4: Add Custom Domain

To make the website accessible via your specific domain (e.g., `www.aurora-trade.com`):

1.  In your Vercel Project Dashboard, go to **Settings** -> **Domains**.
2.  Enter your domain name in the input box and click **Add**.
3.  Vercel will provide you with **DNS Records** (usually an **A Record** or **CNAME Record**).
4.  Log in to your domain registrar (GoDaddy, Namecheap, Google Domains, etc.).
5.  Go to DNS Settings and add the records provided by Vercel.
    *   *Example*: Type: `A`, Name: `@`, Value: `76.76.21.21`.
6.  Wait for propagation (usually minutes, sometimes up to 24h).

✅ **Success!** Your Aurora platform will now be live at your custom domain with automatic SSL (HTTPS).

---

## Troubleshooting

### "Build Failed"
If the build fails on Vercel:
*   Check the "Build Logs" in Vercel.
*   Ensure you ran `npm run build` locally to verify (we have already done this and it passed!).

### "404 Not Found" on specific pages
*   Next.js App Router handles routing automatically. Ensure your file structure in `app/` matches the URL you are trying to visit.

### Updates
To update your live site, simply make changes locally, commit, and push:
```bash
git add .
git commit -m "New features"
git push
```
Vercel will detect the push and automatically re-deploy your site!
