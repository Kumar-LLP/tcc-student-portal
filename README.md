# TCC Academic Hub — Student Resource Portal

A mobile-first student academic resource website built for **Terai Creative Committee (IOE Campus Lamachaur, Pokhara-16)** using **React, Vite, TypeScript, Tailwind CSS, React Router, Supabase, and Vercel**.

- **No student login required:** Students browse notes, textbooks, syllabi, old questions, model solutions, lab reports, project samples, curated YouTube courses, notices, programs, gallery albums, and committee contacts openly.
- **Google Drive-backed files:** Heavy PDFs and documents stay in Google Drive with inline preview and direct open buttons.
- **Live Nepal Clock & Calendar:** Every page header displays live Nepal Standard Time (`Asia/Kathmandu`), international date (AD), and Bikram Sambat (BS) date in Nepali Devanagari script.
- **Isolated Admin Area (`/admin/login`):** Hidden from public navigation and search engines (`noindex, nofollow`), protected by Supabase Auth + `admins` table RLS + 15-minute inactivity auto-logout.

---

## 1. Local Setup

### Prerequisites
- **Node.js 20+** (tested on Node v24)
- **npm** (on Windows PowerShell, use `npm.cmd` if script execution policy restricts `npm.ps1`)

### Install & Run
```bash
git clone <your-repo-url>
cd tcc-student-portal
npm install
cp .env.example .env
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

> **Note:** When `.env` has placeholder or blank Supabase values, the public pages run cleanly with clearly marked `[SAMPLE]` data so you can preview the entire UI immediately.

### Environment Variables (`.env`)
Never put `service_role` or secret keys in `.env` or any frontend file. Only the public client keys belong here:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
VITE_FORMSPREE_ENDPOINT=https://formspree.io/f/your-form-id
VITE_SITE_URL=https://your-domain.vercel.app
```

`.gitignore` excludes `.env` and `.env.*` (while keeping `.env.example`).

---

## 2. Supabase Setup (Database, RLS & Storage)

1. Create a new project in [Supabase](https://supabase.com/).
2. Open **SQL Editor -> New Query**, paste the full contents of [`supabase/schema.sql`](supabase/schema.sql), and click **Run**.
   This creates:
   - Tables: `admins`, `programs`, `subjects`, `materials`, `notices`, `gallery`, `committee`
   - Public privacy view: `committee_public` (hides email/phone unless `show_contact = TRUE`)
   - Strict Row Level Security (RLS) policies: public reads only `is_published = TRUE`; only users in `public.admins` can insert, update, or delete; nobody can self-insert into `admins`
   - Storage bucket `media`: restricted to `gallery/` and `committee/` paths, **JPG, PNG, and WebP only**, **maximum 1 MB per file**

### Disable Public Sign-Up (Mandatory)
1. In **Supabase Dashboard -> Authentication -> Providers -> Email** (or **Authentication -> Settings**), **turn OFF "Enable Sign Ups" / "Allow new users to sign up"**.
2. Confirm that email/password sign-in remains enabled for manually invited/created admins.

### Create Your First Admin
1. Go to **Authentication -> Users -> Add user -> Create new user**.
2. Enter your admin email and a strong password, and create the user.
3. Copy the new user's **User UID** from the Users table.
4. Run this query in **SQL Editor**:
   ```sql
   INSERT INTO public.admins (user_id, email, full_name)
   VALUES ('PASTE-USER-UUID-HERE', 'admin@yourdomain.com', 'Main Admin');
   ```
5. Visit `/admin/login` in your browser and sign in.

---

## 3. Adding Content & Google Drive Rules

> **IMPORTANT — Google Drive Sharing Setting:**
> For every file or folder linked in **Study Materials** or **Notices**, set sharing in Google Drive to:
> **General access -> "Anyone with the link" -> Role: "Viewer"**
>
> Without this setting, students will see an "Access Denied / Request Access" screen inside the Preview modal.

### Recommended Content Order in `/admin`
1. **Programs & Subjects (`/admin/programs`):** Create your academic Programs first (e.g., `BCT`, `BCE`, `BEI`), then add Subjects under each Program and Semester with chapter lines.
2. **Study Materials (`/admin/materials`):** Attach validated Google Drive links or YouTube video/playlist links to a Subject, Category tab (8 tabs), and Chapter.
3. **Notices (`/admin/notices`):** Publish Exam, Result, Scholarship, or General notices, pin urgent ones, and optionally attach a Drive PDF.
4. **Gallery (`/admin/gallery`):** Upload event photos (auto-compressed in-browser to `<= 1 MB`).
5. **Our Committee (`/admin/committee`):** Add executive roles, reorder display sequence, and enable contact visibility **only** for members who consented.

---

## 4. Contact Form Setup (Formspree)

1. Create a free form at [Formspree](https://formspree.io/).
2. Copy your form endpoint (`https://formspree.io/f/xxxxxxxx`) into `VITE_FORMSPREE_ENDPOINT`.
3. Enable Formspree's built-in spam filtering alongside the form's built-in `_gotcha` honeypot field.

---

## 5. Deployment on Vercel

1. Push your repository (without `.env`) to GitHub, GitLab, or Bitbucket.
2. Import the repository into [Vercel](https://vercel.com/) (Framework Preset: **Vite**).
3. Add the environment variables from `.env.example` in **Vercel -> Project Settings -> Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_FORMSPREE_ENDPOINT`
   - `VITE_SITE_URL`
4. Deploy. [`vercel.json`](vercel.json) automatically provides:
   - **SPA fallback rewrites** (`/(.*) -> /index.html`) so refreshing any deep route never returns 404
   - **Security headers** (`CSP`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `HSTS`)
   - **`X-Robots-Tag: noindex, nofollow`** on `/admin/*`

---

## 6. Backup & Recovery

1. **Database Backups:**
   - Enable automated daily backups in Supabase (Pro) or export periodic SQL dumps via `pg_dump` / Supabase CLI (`supabase db dump -f backup.sql`).
   - Keep a copy of [`supabase/schema.sql`](supabase/schema.sql) in version control.
2. **Google Drive Archive:**
   - Keep all study PDFs in a dedicated shared Google Drive folder owned by an institutional/committee Google account with at least two trusted backup owners.
3. **Gallery & Committee Media:**
   - Periodically download the `media` bucket from **Supabase Storage** alongside your database dump.
4. **Admin Access Recovery:**
   - If an admin forgets their password, use **Forgot password?** on `/admin/login`. If all admins lose access, create a new user in Supabase Auth and insert their UUID into `public.admins` via SQL Editor.

---

## Scripts

```bash
npm run dev      # Start Vite development server
npm run lint     # Run oxlint static analysis
npm run build    # Type-check (tsc -b) and build production bundle
npm run preview  # Preview production dist/ locally
npm test         # Run unit tests (Nepal BS/AD dates & URL/file validators)
```
