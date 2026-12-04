-- ============================================================================
-- Christmas Visitor Experience & Review Website - Supabase Schema & RLS
-- ============================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Event Settings Table (One-Day Event Mode)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.event_settings (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    submissions_open BOOLEAN NOT NULL DEFAULT TRUE,
    closed_message TEXT NOT NULL DEFAULT 'Thank you for your interest! Our one-day Christmas visitor event has concluded and review submissions are now closed.',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed default event settings row
INSERT INTO public.event_settings (id, submissions_open)
VALUES (1, TRUE)
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 2. Visitor Reviews Table
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.visitor_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    visitor_name TEXT NOT NULL CHECK (char_length(trim(visitor_name)) BETWEEN 1 AND 120),
    overall_rating SMALLINT NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
    staff_rating SMALLINT NOT NULL CHECK (staff_rating BETWEEN 1 AND 5),
    service_rating SMALLINT NOT NULL CHECK (service_rating BETWEEN 1 AND 5),
    review_message TEXT NOT NULL CHECK (char_length(trim(review_message)) BETWEEN 1 AND 2000),
    suggestions TEXT DEFAULT '' CHECK (char_length(suggestions) <= 2000),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for admin filtering & sorting
CREATE INDEX IF NOT EXISTS idx_visitor_reviews_created_at ON public.visitor_reviews (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_visitor_reviews_overall_rating ON public.visitor_reviews (overall_rating);

-- ----------------------------------------------------------------------------
-- 3. Review Images Table
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.review_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id UUID NOT NULL REFERENCES public.visitor_reviews(id) ON DELETE CASCADE,
    storage_path TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_size INTEGER NOT NULL CHECK (file_size > 0 AND file_size <= 3145728),
    mime_type TEXT NOT NULL CHECK (mime_type IN ('image/jpeg', 'image/png', 'image/webp')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_review_images_review_id ON public.review_images (review_id);

-- ----------------------------------------------------------------------------
-- 4. Row Level Security (RLS)
-- ----------------------------------------------------------------------------
ALTER TABLE public.event_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitor_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_images ENABLE ROW LEVEL SECURITY;

-- Event Settings Policies:
-- Public can read whether submissions are open
CREATE POLICY "Public can read event settings"
    ON public.event_settings
    FOR SELECT
    TO anon, authenticated
    USING (TRUE);

-- Only authenticated admins can update event settings
CREATE POLICY "Authenticated admins can update event settings"
    ON public.event_settings
    FOR UPDATE
    TO authenticated
    USING (TRUE)
    WITH CHECK (TRUE);

-- Visitor Reviews Policies:
-- Public can insert reviews only when submissions_open is true
CREATE POLICY "Public can submit reviews when event is open"
    ON public.visitor_reviews
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.event_settings
            WHERE id = 1 AND submissions_open = TRUE
        )
    );

-- Only authenticated admins can read reviews
CREATE POLICY "Authenticated admins can read reviews"
    ON public.visitor_reviews
    FOR SELECT
    TO authenticated
    USING (TRUE);

-- Only authenticated admins can delete reviews
CREATE POLICY "Authenticated admins can delete reviews"
    ON public.visitor_reviews
    FOR DELETE
    TO authenticated
    USING (TRUE);

-- Review Images Policies:
-- Public can insert image metadata when submissions_open is true
CREATE POLICY "Public can submit review images when event is open"
    ON public.review_images
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.event_settings
            WHERE id = 1 AND submissions_open = TRUE
        )
    );

-- Only authenticated admins can read image metadata
CREATE POLICY "Authenticated admins can read review images"
    ON public.review_images
    FOR SELECT
    TO authenticated
    USING (TRUE);

-- Only authenticated admins can delete image metadata
CREATE POLICY "Authenticated admins can delete review images"
    ON public.review_images
    FOR DELETE
    TO authenticated
    USING (TRUE);

-- ----------------------------------------------------------------------------
-- 5. Private Storage Bucket for Visitor Photos
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'review-photos',
    'review-photos',
    FALSE,
    3145728,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS: Only authenticated admins can view/download/delete photos
CREATE POLICY "Authenticated admins can read review photos"
    ON storage.objects
    FOR SELECT
    TO authenticated
    USING (bucket_id = 'review-photos');

CREATE POLICY "Authenticated admins can delete review photos"
    ON storage.objects
    FOR DELETE
    TO authenticated
    USING (bucket_id = 'review-photos');
