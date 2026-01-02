-- Add updated_at to roi_tracking if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_name = 'roi_tracking'
        AND column_name = 'updated_at'
    ) THEN
        ALTER TABLE public.roi_tracking ADD COLUMN updated_at TIMESTAMPTZ DEFAULT now();
    END IF;
END $$;
