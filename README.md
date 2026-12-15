# MARTIAN WORLD

A 2D pixel/block-style fan portal for **@martian_keys**, built with Vite and Supabase. Deployable on Vercel.

## Included

- Follow-and-return entry screen (self-confirmation, not verified Instagram follow status).
- Keyboard/tap movement in a 2D block-style world.
- Search by word or number and open the mapped destination.
- Supabase-backed admin login and portal CRUD.
- Responsive layout for mobile and desktop.
- Demo mode with sample codes when Supabase is not configured.

## 1. Run locally

Install Node.js (LTS), then in this folder:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## 2. Configure the shared database

1. Create a project at https://supabase.com.
2. Open **SQL Editor** in Supabase.
3. Paste and run `supabase/schema.sql`.
4. In **Authentication → Users**, create your admin user. Disable public sign-ups in Authentication settings if they are enabled.
5. Copy the Project URL and anon/public key from **Project Settings → API**.
6. Copy `.env.example` to `.env` and fill in the values:

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

7. Restart the dev server. Open **ADMIN** and sign in with the admin user you created.

The database policies let visitors read active links. An authenticated admin can manage only the links they own. Never put a Supabase `service_role` key in this frontend project.

## 3. Add your destinations

Sign in through **ADMIN** and add:
- **Search code**: e.g. `MUSIC`, `REELS`, `777`, `2026`
- **Destination URL**: a full `https://` link
- **Description**: short explanation shown to fans
- **Active portal**: turn off to hide it from public search

Codes are case-insensitive. Use letters, numbers, hyphens or underscores.

## 4. Deploy to GitHub + Vercel

1. Create a GitHub repository named `martian-world`.
2. Upload/push all project files (do not upload `.env`).
3. Sign in to https://vercel.com and choose **Add New → Project**.
4. Import the GitHub repository.
5. Vercel should detect Vite. Build command: `npm run build`; output directory: `dist`.
6. In Vercel **Project → Settings → Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
7. Deploy. If you add or change environment variables later, redeploy.
8. Optional: add a custom domain in Vercel project settings.

## Instagram follow gate limitation

The entry page opens `https://www.instagram.com/martian_keys/` and asks the visitor to return and confirm. Instagram does not provide ordinary public websites with a general-purpose API to check whether an arbitrary visitor follows an account. Do not describe this self-confirmation as verified follow status.

## Notes

- Demo mode uses sample destinations that point to your Instagram profile. Replace them by adding real destinations after Supabase setup.
- The admin panel requires Supabase configuration. Admin authentication is handled by Supabase Auth; link access is controlled by row-level security.
- This is a fan-made site and is not affiliated with or endorsed by Mojang or Microsoft. The block-world styling is original and does not use Minecraft assets.
