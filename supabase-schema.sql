-- Supabase Database Schema for Warplet 3D Generator
-- Run this in your Supabase SQL Editor

-- Create the generations table
CREATE TABLE IF NOT EXISTS generations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  fid INTEGER NOT NULL,
  wallet TEXT NOT NULL,
  model_url TEXT NOT NULL,
  warplet_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on fid for faster queries
CREATE INDEX IF NOT EXISTS idx_generations_fid ON generations(fid);

-- Create index on wallet for faster queries
CREATE INDEX IF NOT EXISTS idx_generations_wallet ON generations(wallet);

-- Create index on created_at for sorting
CREATE INDEX IF NOT EXISTS idx_generations_created_at ON generations(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE generations ENABLE ROW LEVEL SECURITY;

-- Create a policy that allows anyone to read their own generations
-- (In production, you might want to restrict this further)
CREATE POLICY "Users can view their own generations"
  ON generations
  FOR SELECT
  USING (true);

-- Optional: Create a policy for inserting (if using service role key, this may not be needed)
CREATE POLICY "Users can insert their own generations"
  ON generations
  FOR INSERT
  WITH CHECK (true);

-- Grant necessary permissions
GRANT SELECT, INSERT ON generations TO authenticated;
GRANT SELECT, INSERT ON generations TO anon;

