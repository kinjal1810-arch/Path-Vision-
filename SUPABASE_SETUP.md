# Supabase setup (10 minutes, free)
1. Go to https://supabase.com, sign up, click **New project** (free plan). Wait for it to finish.
2. Left menu **SQL Editor** → **New query** → paste everything from `supabase/schema.sql` → **Run**.
3. **Project Settings → API**: copy **Project URL** and the **anon public** key.
4. Copy `.env.example` to `.env`, fill `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Never use the `service_role` key in this app.
5. **Authentication → Providers → Email**: for a quick demo, turn OFF "Confirm email" (otherwise users must click an email link).
6. Run `npm install` then `npm run dev`. Sign up in the app.
7. Make yourself admin: SQL Editor, run the commented `update public.profiles set role='admin'...` line at the bottom of schema.sql with your email. Log out and in.
Admin rights live in the database (row-level security), so users cannot promote themselves.
