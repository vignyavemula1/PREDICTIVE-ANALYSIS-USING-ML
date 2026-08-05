/*
  # ML Platform Database Schema

  ## Overview
  Complete database schema for a machine learning predictive analysis platform with user management,
  model tracking, dataset storage, predictions, and analytics.

  ## New Tables
  
  ### 1. `profiles`
  User profile information extending Supabase auth
  - `id` (uuid, primary key, references auth.users)
  - `email` (text)
  - `full_name` (text)
  - `avatar_url` (text, nullable)
  - `role` (text, default 'user')
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. `ml_models`
  Machine learning models created by users
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `name` (text)
  - `description` (text, nullable)
  - `model_type` (text) - regression, classification, clustering, etc.
  - `algorithm` (text) - linear_regression, random_forest, neural_network, etc.
  - `status` (text) - draft, training, trained, deployed, failed
  - `accuracy` (numeric, nullable)
  - `parameters` (jsonb) - hyperparameters and configuration
  - `training_data_id` (uuid, nullable)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 3. `datasets`
  Training and testing datasets
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `name` (text)
  - `description` (text, nullable)
  - `file_url` (text, nullable)
  - `file_size` (bigint)
  - `row_count` (integer)
  - `column_count` (integer)
  - `columns_schema` (jsonb) - column names and types
  - `tags` (text[])
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 4. `predictions`
  Prediction results from trained models
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `model_id` (uuid, references ml_models)
  - `input_data` (jsonb)
  - `output_data` (jsonb)
  - `confidence` (numeric, nullable)
  - `execution_time_ms` (integer)
  - `created_at` (timestamptz)

  ### 5. `model_metrics`
  Performance metrics for models over time
  - `id` (uuid, primary key)
  - `model_id` (uuid, references ml_models)
  - `metric_name` (text) - accuracy, precision, recall, f1_score, mse, etc.
  - `metric_value` (numeric)
  - `epoch` (integer, nullable)
  - `recorded_at` (timestamptz)

  ### 6. `training_jobs`
  Track model training jobs
  - `id` (uuid, primary key)
  - `model_id` (uuid, references ml_models)
  - `user_id` (uuid, references profiles)
  - `status` (text) - queued, running, completed, failed
  - `progress` (numeric, default 0)
  - `logs` (text, nullable)
  - `error_message` (text, nullable)
  - `started_at` (timestamptz, nullable)
  - `completed_at` (timestamptz, nullable)
  - `created_at` (timestamptz)

  ### 7. `experiments`
  Track ML experiments and A/B tests
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `name` (text)
  - `description` (text, nullable)
  - `models` (uuid[]) - array of model IDs
  - `results` (jsonb)
  - `status` (text) - active, completed, archived
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 8. `api_keys`
  User API keys for programmatic access
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `key_name` (text)
  - `key_hash` (text)
  - `last_used_at` (timestamptz, nullable)
  - `expires_at` (timestamptz, nullable)
  - `created_at` (timestamptz)

  ### 9. `usage_analytics`
  Track platform usage and quotas
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `action_type` (text) - prediction, training, dataset_upload
  - `resource_id` (uuid, nullable)
  - `metadata` (jsonb)
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Users can only access their own data
  - Authenticated access required for all operations
  - Proper ownership checks on all policies

  ## Important Notes
  1. All tables use UUIDs for primary keys
  2. Timestamps use timestamptz for timezone awareness
  3. JSONB used for flexible schema storage (parameters, results, metadata)
  4. Indexes added on foreign keys and frequently queried columns
  5. Cascading deletes configured for data integrity
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  avatar_url text,
  role text DEFAULT 'user' NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create ml_models table
CREATE TABLE IF NOT EXISTS ml_models (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text,
  model_type text NOT NULL,
  algorithm text NOT NULL,
  status text DEFAULT 'draft' NOT NULL,
  accuracy numeric,
  parameters jsonb DEFAULT '{}'::jsonb NOT NULL,
  training_data_id uuid,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE ml_models ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own models"
  ON ml_models FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own models"
  ON ml_models FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own models"
  ON ml_models FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own models"
  ON ml_models FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS ml_models_user_id_idx ON ml_models(user_id);
CREATE INDEX IF NOT EXISTS ml_models_status_idx ON ml_models(status);

-- Create datasets table
CREATE TABLE IF NOT EXISTS datasets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text,
  file_url text,
  file_size bigint DEFAULT 0 NOT NULL,
  row_count integer DEFAULT 0 NOT NULL,
  column_count integer DEFAULT 0 NOT NULL,
  columns_schema jsonb DEFAULT '{}'::jsonb NOT NULL,
  tags text[] DEFAULT ARRAY[]::text[],
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE datasets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own datasets"
  ON datasets FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own datasets"
  ON datasets FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own datasets"
  ON datasets FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own datasets"
  ON datasets FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS datasets_user_id_idx ON datasets(user_id);

-- Create predictions table
CREATE TABLE IF NOT EXISTS predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  model_id uuid REFERENCES ml_models(id) ON DELETE CASCADE NOT NULL,
  input_data jsonb NOT NULL,
  output_data jsonb NOT NULL,
  confidence numeric,
  execution_time_ms integer DEFAULT 0 NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own predictions"
  ON predictions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own predictions"
  ON predictions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own predictions"
  ON predictions FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS predictions_user_id_idx ON predictions(user_id);
CREATE INDEX IF NOT EXISTS predictions_model_id_idx ON predictions(model_id);
CREATE INDEX IF NOT EXISTS predictions_created_at_idx ON predictions(created_at DESC);

-- Create model_metrics table
CREATE TABLE IF NOT EXISTS model_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id uuid REFERENCES ml_models(id) ON DELETE CASCADE NOT NULL,
  metric_name text NOT NULL,
  metric_value numeric NOT NULL,
  epoch integer,
  recorded_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE model_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view metrics for own models"
  ON model_metrics FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM ml_models
      WHERE ml_models.id = model_metrics.model_id
      AND ml_models.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert metrics for own models"
  ON model_metrics FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM ml_models
      WHERE ml_models.id = model_metrics.model_id
      AND ml_models.user_id = auth.uid()
    )
  );

CREATE INDEX IF NOT EXISTS model_metrics_model_id_idx ON model_metrics(model_id);

-- Create training_jobs table
CREATE TABLE IF NOT EXISTS training_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id uuid REFERENCES ml_models(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  status text DEFAULT 'queued' NOT NULL,
  progress numeric DEFAULT 0 NOT NULL,
  logs text,
  error_message text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE training_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own training jobs"
  ON training_jobs FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own training jobs"
  ON training_jobs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own training jobs"
  ON training_jobs FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS training_jobs_user_id_idx ON training_jobs(user_id);
CREATE INDEX IF NOT EXISTS training_jobs_model_id_idx ON training_jobs(model_id);
CREATE INDEX IF NOT EXISTS training_jobs_status_idx ON training_jobs(status);

-- Create experiments table
CREATE TABLE IF NOT EXISTS experiments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text,
  models uuid[] DEFAULT ARRAY[]::uuid[],
  results jsonb DEFAULT '{}'::jsonb NOT NULL,
  status text DEFAULT 'active' NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE experiments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own experiments"
  ON experiments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own experiments"
  ON experiments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own experiments"
  ON experiments FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own experiments"
  ON experiments FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS experiments_user_id_idx ON experiments(user_id);

-- Create api_keys table
CREATE TABLE IF NOT EXISTS api_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  key_name text NOT NULL,
  key_hash text NOT NULL,
  last_used_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own api keys"
  ON api_keys FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own api keys"
  ON api_keys FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own api keys"
  ON api_keys FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS api_keys_user_id_idx ON api_keys(user_id);

-- Create usage_analytics table
CREATE TABLE IF NOT EXISTS usage_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  action_type text NOT NULL,
  resource_id uuid,
  metadata jsonb DEFAULT '{}'::jsonb NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE usage_analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own analytics"
  ON usage_analytics FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own analytics"
  ON usage_analytics FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS usage_analytics_user_id_idx ON usage_analytics(user_id);
CREATE INDEX IF NOT EXISTS usage_analytics_action_type_idx ON usage_analytics(action_type);
CREATE INDEX IF NOT EXISTS usage_analytics_created_at_idx ON usage_analytics(created_at DESC);