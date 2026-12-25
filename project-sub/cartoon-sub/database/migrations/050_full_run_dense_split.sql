ALTER TABLE cartoon_full_runs ADD COLUMN IF NOT EXISTS dense_video_prompt BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE cartoon_full_runs ADD COLUMN IF NOT EXISTS dense_frame_prompt BOOLEAN NOT NULL DEFAULT FALSE;
UPDATE cartoon_full_runs SET dense_video_prompt = TRUE, dense_frame_prompt = TRUE WHERE dense_prompt = TRUE AND dense_video_prompt = FALSE AND dense_frame_prompt = FALSE;
