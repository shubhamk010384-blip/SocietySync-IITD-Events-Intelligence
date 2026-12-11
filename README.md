# SocietySync · IITD Events

One place for every IITD society event: club pages, registration with eligibility and deadlines,
clash detection, personal calendar (.ics export), results and certificates.

Stack: Next.js 14 (App Router) + Supabase (Auth, Postgres, Storage) + Vercel.

## 1. Supabase (5 min)
1. Create a free project at supabase.com.
2. SQL Editor: paste and run `supabase/schema.sql`.
3. Authentication > URL Configuration: set Site URL to your Vercel URL (add `http://localhost:3000` as a redirect for local dev).
4. Project Settings > API: copy the Project URL and the anon public key.

## 2. Run locally
```
cp .env.example .env.local   # fill in the two values
npm install
npm run dev
```

## 3. Deploy on Vercel
1. Push this folder to a GitHub repo.
2. vercel.com > Add New Project > import the repo.
3. Add env vars `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Deploy.

## 4. Make club admins
Each club head signs in once, then run the commented SQL at the bottom of `schema.sql`
with their email and club slug. They can then post events, results and certificates at `/admin`.

## Notes
- Sign-in is restricted to @iitd.ac.in in the UI. For hard enforcement, add a Supabase auth hook or DB check.
- Supabase default email limits are low. For real traffic configure custom SMTP.
