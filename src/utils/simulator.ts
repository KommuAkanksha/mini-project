import { CSVRow } from './csvParser';
import { ColumnMapping } from '../lib/supabase';

export interface SimulationResult {
  areaName: string;
  demand: number;
  pipelineCapacity: number;
  waterSupplied: number;
  supplyStatus: string;
  processingOrder: number;
  availableWaterBefore: number;
  availableWaterAfter: number;
}

export function runSimulation(
  data: CSVRow[],
  columnMapping: ColumnMapping,
  totalWater: number
): SimulationResult[] {
  const results: SimulationResult[] = [];
  let availableWater = totalWater;

  data.forEach((row, index) => {
    const areaName = row[columnMapping.area] || 'Unknown';
    const demand = parseFloat(row[columnMapping.demand]) || 0;
    const pipelineCapacity = parseFloat(row[columnMapping.capacity]) || 0;

    const availableWaterBefore = availableWater;
    const waterSupplied = Math.min(demand, pipelineCapacity, availableWater);
    availableWater -= waterSupplied;

    let supplyStatus = 'No Supply';
    if (waterSupplied >= demand) {
      supplyStatus = 'Water Supplied Successfully';
    } else if (waterSupplied > 0) {
      supplyStatus = 'Partial Supply (Shortage)';
    }

    results.push({
      areaName,
      demand,
      pipelineCapacity,
      waterSupplied,
      supplyStatus,
      processingOrder: index + 1,
      availableWaterBefore,
      availableWaterAfter: availableWater,
    });
  });

  return results;
}
