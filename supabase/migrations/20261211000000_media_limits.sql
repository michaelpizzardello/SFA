-- Apply the same limits to writes made directly through Supabase Storage.
update storage.buckets
set file_size_limit = 4194304,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
where id = 'exhibition-images';
