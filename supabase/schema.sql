-- ============================================================================
-- TCC Academic Hub — Supabase Database Schema, RLS & Storage Policies
-- Run this entire file once in Supabase SQL Editor.
-- ============================================================================

-- 1. Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. Tables
CREATE TABLE IF NOT EXISTS public.admins (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT 'Committee Admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  short_code TEXT NOT NULL,
  level TEXT NOT NULL,
  faculty TEXT NOT NULL,
  duration TEXT NOT NULL,
  eligibility TEXT NOT NULL,
  total_semesters INTEGER NOT NULL CHECK (total_semesters BETWEEN 1 AND 12),
  description TEXT NOT NULL DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  program_id UUID NOT NULL REFERENCES public.programs(id) ON DELETE CASCADE,
  semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 12),
  credits INTEGER NOT NULL DEFAULT 3 CHECK (credits BETWEEN 1 AND 10),
  description TEXT NOT NULL DEFAULT '',
  chapters TEXT[] NOT NULL DEFAULT '{}',
  is_popular BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (
    category IN (
      'notes',
      'textbooks',
      'syllabus',
      'old_questions',
      'model_solutions',
      'lab_reports',
      'project_samples',
      'youtube_courses'
    )
  ),
  title TEXT NOT NULL,
  chapter TEXT NOT NULL DEFAULT 'General',
  description TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL,
  resource_type TEXT NOT NULL CHECK (resource_type IN ('drive', 'youtube')),
  author_or_source TEXT NOT NULL DEFAULT 'TCC Academic Team',
  uploaded_at DATE NOT NULL DEFAULT CURRENT_DATE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Exam', 'Result', 'Scholarship', 'General')),
  published_date DATE NOT NULL DEFAULT CURRENT_DATE,
  summary TEXT NOT NULL,
  body TEXT[] NOT NULL DEFAULT '{}',
  drive_url TEXT,
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  album TEXT NOT NULL,
  title TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL,
  taken_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.committee (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role_title TEXT NOT NULL,
  role_group TEXT NOT NULL CHECK (
    role_group IN (
      'President',
      'Vice President',
      'Secretary',
      'Treasurer',
      'Members',
      'Other Roles'
    )
  ),
  term TEXT NOT NULL,
  message TEXT NOT NULL DEFAULT '',
  photo_url TEXT,
  email TEXT,
  phone TEXT,
  show_contact BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 100,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Updated-at Trigger
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_programs_updated ON public.programs;
CREATE TRIGGER trg_programs_updated BEFORE UPDATE ON public.programs FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_subjects_updated ON public.subjects;
CREATE TRIGGER trg_subjects_updated BEFORE UPDATE ON public.subjects FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_materials_updated ON public.materials;
CREATE TRIGGER trg_materials_updated BEFORE UPDATE ON public.materials FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_notices_updated ON public.notices;
CREATE TRIGGER trg_notices_updated BEFORE UPDATE ON public.notices FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_gallery_updated ON public.gallery;
CREATE TRIGGER trg_gallery_updated BEFORE UPDATE ON public.gallery FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_committee_updated ON public.committee;
CREATE TRIGGER trg_committee_updated BEFORE UPDATE ON public.committee FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 4. Admin Helper Function (SECURITY DEFINER prevents RLS recursion)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admins WHERE user_id = auth.uid()
  );
$$;

-- 5. Enable Row Level Security (RLS) on all tables
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.committee ENABLE ROW LEVEL SECURITY;

-- 6. RLS Policies: admins table (nobody can self-insert or self-promote via API)
DROP POLICY IF EXISTS "Admins can check own admin record" ON public.admins;
CREATE POLICY "Admins can check own admin record"
  ON public.admins FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 7. RLS Policies: Public reads ONLY published rows; Admins manage all rows
-- Programs
DROP POLICY IF EXISTS "Public read published programs" ON public.programs;
CREATE POLICY "Public read published programs"
  ON public.programs FOR SELECT TO anon, authenticated
  USING (is_published = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage programs" ON public.programs;
CREATE POLICY "Admins manage programs"
  ON public.programs FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Subjects
DROP POLICY IF EXISTS "Public read published subjects" ON public.subjects;
CREATE POLICY "Public read published subjects"
  ON public.subjects FOR SELECT TO anon, authenticated
  USING (is_published = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage subjects" ON public.subjects;
CREATE POLICY "Admins manage subjects"
  ON public.subjects FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Materials
DROP POLICY IF EXISTS "Public read published materials" ON public.materials;
CREATE POLICY "Public read published materials"
  ON public.materials FOR SELECT TO anon, authenticated
  USING (is_published = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage materials" ON public.materials;
CREATE POLICY "Admins manage materials"
  ON public.materials FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Notices
DROP POLICY IF EXISTS "Public read published notices" ON public.notices;
CREATE POLICY "Public read published notices"
  ON public.notices FOR SELECT TO anon, authenticated
  USING (is_published = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage notices" ON public.notices;
CREATE POLICY "Admins manage notices"
  ON public.notices FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Gallery
DROP POLICY IF EXISTS "Public read published gallery" ON public.gallery;
CREATE POLICY "Public read published gallery"
  ON public.gallery FOR SELECT TO anon, authenticated
  USING (is_published = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage gallery" ON public.gallery;
CREATE POLICY "Admins manage gallery"
  ON public.gallery FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Committee: raw table readable only by admins; public reads masked committee_public view
DROP POLICY IF EXISTS "Public read published committee" ON public.committee;
DROP POLICY IF EXISTS "Admins manage committee" ON public.committee;
CREATE POLICY "Admins manage committee"
  ON public.committee FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE OR REPLACE VIEW public.committee_public AS
SELECT
  id,
  name,
  role_title,
  role_group,
  term,
  message,
  photo_url,
  CASE WHEN show_contact THEN email ELSE NULL END AS email,
  CASE WHEN show_contact THEN phone ELSE NULL END AS phone,
  show_contact,
  sort_order,
  is_published
FROM public.committee
WHERE is_published = TRUE;

GRANT SELECT ON public.committee_public TO anon, authenticated;

-- 8. Storage Bucket for Gallery & Committee Photos ONLY (JPG, PNG, WebP <= 1 MB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'media',
  'media',
  TRUE,
  1048576, -- 1 MB strict limit
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public read media bucket" ON storage.objects;
CREATE POLICY "Public read media bucket"
  ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'media');

DROP POLICY IF EXISTS "Admins upload gallery or committee media" ON storage.objects;
CREATE POLICY "Admins upload gallery or committee media"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'media'
    AND public.is_admin()
    AND (storage.foldername(name))[1] IN ('gallery', 'committee')
  );

DROP POLICY IF EXISTS "Admins update gallery or committee media" ON storage.objects;
CREATE POLICY "Admins update gallery or committee media"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'media' AND public.is_admin())
  WITH CHECK (
    bucket_id = 'media'
    AND public.is_admin()
    AND (storage.foldername(name))[1] IN ('gallery', 'committee')
  );

DROP POLICY IF EXISTS "Admins delete gallery or committee media" ON storage.objects;
CREATE POLICY "Admins delete gallery or committee media"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'media' AND public.is_admin());

-- ============================================================================
-- HOW TO CREATE YOUR FIRST ADMIN (after disabling public sign-ups in Auth):
-- 1. Supabase Dashboard -> Authentication -> Providers -> Email -> Disable "Enable Sign Ups"
--    (or Authentication -> Settings -> Disable "Allow new users to sign up").
-- 2. Authentication -> Users -> "Add user" -> "Create new user" (email + password).
-- 3. Copy the newly created User UID and run:
--    INSERT INTO public.admins (user_id, email, full_name)
--    VALUES ('PASTE-USER-UUID-HERE', 'admin@yourdomain.com', 'Main Admin');
-- ============================================================================
