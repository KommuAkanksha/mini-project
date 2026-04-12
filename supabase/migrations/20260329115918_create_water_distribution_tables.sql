/*
  # Water Distribution Digital Twin System

  1. New Tables
    - `datasets`
      - `id` (uuid, primary key)
      - `name` (text) - Dataset name
      - `uploaded_at` (timestamptz) - Upload timestamp
      - `total_rows` (integer) - Number of rows in dataset
      - `column_mapping` (jsonb) - Maps CSV columns to system fields
      - `user_id` (uuid) - User who uploaded (for future auth)
      
    - `simulations`
      - `id` (uuid, primary key)
      - `dataset_id` (uuid, foreign key) - Reference to dataset
      - `total_available_water` (decimal) - Initial water available
      - `created_at` (timestamptz) - Simulation timestamp
      - `status` (text) - Simulation status
      
    - `area_results`
      - `id` (uuid, primary key)
      - `simulation_id` (uuid, foreign key) - Reference to simulation
      - `area_name` (text) - Name of the area
      - `demand` (decimal) - Water demand
      - `pipeline_capacity` (decimal) - Pipeline capacity
      - `water_supplied` (decimal) - Actual water supplied
      - `supply_status` (text) - Status classification
      - `processing_order` (integer) - Order in which area was processed
      - `available_water_before` (decimal) - Water available before this area
      - `available_water_after` (decimal) - Water available after this area

  2. Security
    - Enable RLS on all tables
    - Add policies for public access (can be restricted later with auth)
*/

-- Create datasets table
CREATE TABLE IF NOT EXISTS datasets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  uploaded_at timestamptz DEFAULT now(),
  total_rows integer NOT NULL DEFAULT 0,
  column_mapping jsonb NOT NULL,
  user_id uuid,
  created_at timestamptz DEFAULT now()
);

-- Create simulations table
CREATE TABLE IF NOT EXISTS simulations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dataset_id uuid NOT NULL REFERENCES datasets(id) ON DELETE CASCADE,
  total_available_water decimal NOT NULL,
  created_at timestamptz DEFAULT now(),
  status text DEFAULT 'completed'
);

-- Create area_results table
CREATE TABLE IF NOT EXISTS area_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  simulation_id uuid NOT NULL REFERENCES simulations(id) ON DELETE CASCADE,
  area_name text NOT NULL,
  demand decimal NOT NULL,
  pipeline_capacity decimal NOT NULL,
  water_supplied decimal NOT NULL,
  supply_status text NOT NULL,
  processing_order integer NOT NULL,
  available_water_before decimal NOT NULL,
  available_water_after decimal NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE datasets ENABLE ROW LEVEL SECURITY;
ALTER TABLE simulations ENABLE ROW LEVEL SECURITY;
ALTER TABLE area_results ENABLE ROW LEVEL SECURITY;

-- Create policies for public access
CREATE POLICY "Allow public read access to datasets"
  ON datasets FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to datasets"
  ON datasets FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public delete datasets"
  ON datasets FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to simulations"
  ON simulations FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to simulations"
  ON simulations FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public delete simulations"
  ON simulations FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to area_results"
  ON area_results FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to area_results"
  ON area_results FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public delete area_results"
  ON area_results FOR DELETE
  TO public
  USING (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_simulations_dataset_id ON simulations(dataset_id);
CREATE INDEX IF NOT EXISTS idx_area_results_simulation_id ON area_results(simulation_id);
CREATE INDEX IF NOT EXISTS idx_area_results_area_name ON area_results(area_name);
CREATE INDEX IF NOT EXISTS idx_area_results_processing_order ON area_results(processing_order);