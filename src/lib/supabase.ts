import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Dataset {
  id: string;
  name: string;
  uploaded_at: string;
  total_rows: number;
  column_mapping: ColumnMapping;
}

export interface ColumnMapping {
  area: string;
  demand: string;
  capacity: string;
  totalWater?: string;
}

export interface Simulation {
  id: string;
  dataset_id: string;
  total_available_water: number;
  created_at: string;
  status: string;
}

export interface AreaResult {
  id: string;
  simulation_id: string;
  area_name: string;
  demand: number;
  pipeline_capacity: number;
  water_supplied: number;
  supply_status: string;
  processing_order: number;
  available_water_before: number;
  available_water_after: number;
}
