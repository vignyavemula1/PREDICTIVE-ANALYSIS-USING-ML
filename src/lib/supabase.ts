import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: string;
  created_at: string;
  updated_at: string;
};

export type MLModel = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  model_type: string;
  algorithm: string;
  status: string;
  accuracy: number | null;
  parameters: Record<string, any>;
  training_data_id: string | null;
  created_at: string;
  updated_at: string;
};

export type Dataset = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  file_url: string | null;
  file_size: number;
  row_count: number;
  column_count: number;
  columns_schema: Record<string, any>;
  tags: string[];
  created_at: string;
  updated_at: string;
};

export type Prediction = {
  id: string;
  user_id: string;
  model_id: string;
  input_data: Record<string, any>;
  output_data: Record<string, any>;
  confidence: number | null;
  execution_time_ms: number;
  created_at: string;
};

export type TrainingJob = {
  id: string;
  model_id: string;
  user_id: string;
  status: string;
  progress: number;
  logs: string | null;
  error_message: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
};

export type Experiment = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  models: string[];
  results: Record<string, any>;
  status: string;
  created_at: string;
  updated_at: string;
};

export type UsageAnalytic = {
  id: string;
  user_id: string;
  action_type: string;
  resource_id: string | null;
  metadata: Record<string, any>;
  created_at: string;
};
