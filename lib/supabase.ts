import { createClient } from '@supabase/supabase-js';

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export interface Generation {
  id: string;
  fid: number;
  wallet: string;
  model_url: string;
  warplet_id: string | null;
  created_at: string;
}

/**
 * Save a generation record to Supabase
 */
export async function saveGeneration(data: {
  fid: number;
  wallet: string;
  model_url: string;
  warplet_id?: string;
}): Promise<Generation> {
  const { data: result, error } = await supabase
    .from('generations')
    .insert({
      fid: data.fid,
      wallet: data.wallet,
      model_url: data.model_url,
      warplet_id: data.warplet_id || null,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to save generation: ${error.message}`);
  }

  return result;
}

/**
 * Get all generations for a Farcaster user (FID)
 */
export async function getUserGenerations(fid: number): Promise<Generation[]> {
  const { data, error } = await supabase
    .from('generations')
    .select('*')
    .eq('fid', fid)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch generations: ${error.message}`);
  }

  return data || [];
}

