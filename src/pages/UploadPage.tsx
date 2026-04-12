import { useState } from 'react';
import { Upload, FileText, CheckCircle } from 'lucide-react';
import { parseCSV, detectColumns, CSVRow } from '../utils/csvParser';
import { supabase, ColumnMapping } from '../lib/supabase';

interface UploadPageProps {
  onNavigate: (page: string) => void;
}

export default function UploadPage({ onNavigate }: UploadPageProps) {

  const [file, setFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [csvData, setCsvData] = useState<CSVRow[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);

  const [columnMapping, setColumnMapping] = useState<ColumnMapping>({
    area: '',
    demand: '',
    capacity: '',
    totalWater: '',
  });

  const [totalWater, setTotalWater] = useState<string>('');
  const [step, setStep] = useState<'upload' | 'mapping' | 'confirm'>('upload');
  const [uploading, setUploading] = useState<boolean>(false);

  // FILE HANDLER
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) {
      setUploadStatus('❌ No file selected');
      return;
    }

    if (selectedFile.type !== 'text/csv') {
      setUploadStatus('❌ Only CSV files allowed');
      return;
    }

    setFile(selectedFile);
    setUploadStatus('✅ File uploaded successfully');

    const reader = new FileReader();

    reader.onload = (event) => {
      const content = event.target?.result as string;
      const parsed = parseCSV(content);
      setCsvData(parsed);

      if (parsed.length > 0) {
        const csvHeaders = Object.keys(parsed[0]);
        setHeaders(csvHeaders);

        const detected = detectColumns(csvHeaders);
        setColumnMapping({
          area: detected.area || '',
          demand: detected.demand || '',
          capacity: detected.capacity || '',
          totalWater: detected.totalWater || '',
        });
      }
    };

    reader.readAsText(selectedFile);
  };

  // SAVE DATASET
  const handleSaveDataset = async () => {

    // ✅ VALIDATION
    if (!columnMapping.area || !columnMapping.demand || !columnMapping.capacity) {
      alert("⚠ Please select all column mappings");
      return;
    }

    if (!totalWater) {
      alert("⚠ Please enter total water");
      return;
    }

    if (!file || !csvData.length) return;

    setUploading(true);

    try {
      const { data: dataset } = await supabase
        .from('datasets')
        .insert({
          name: file.name,
          total_rows: csvData.length,
          column_mapping: columnMapping,
        })
        .select()
        .single();

      const totalWaterValue = parseFloat(totalWater);

      const { data: simulation } = await supabase
        .from('simulations')
        .insert({
          dataset_id: dataset.id,
          total_available_water: totalWaterValue,
        })
        .select()
        .single();

      let availableWater = totalWaterValue;

      const results = csvData.map((row, index) => {
        const demand = parseFloat(row[columnMapping.demand]) || 0;
        const capacity = parseFloat(row[columnMapping.capacity]) || 0;

        const supplied = Math.min(demand, capacity, availableWater);
        const before = availableWater;
        availableWater -= supplied;

        let status = 'No Supply';
        if (supplied >= demand) status = 'Water Supplied Successfully';
        else if (supplied > 0) status = 'Partial Supply (Shortage)';

        return {
          simulation_id: simulation.id,
          area_name: String(row[columnMapping.area] || '').trim(), // ✅ FIXED
          demand,
          pipeline_capacity: capacity,
          water_supplied: supplied,
          supply_status: status,
          processing_order: index + 1,
          available_water_before: before,
          available_water_after: availableWater,
        };
      });

      await supabase.from('area_results').insert(results);

      setStep('confirm');

    } catch (error) {
      console.error(error);
      alert('Error saving dataset');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8">

      {/* UPLOAD */}
      {step === 'upload' && (
        <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-xl p-8 border border-blue-100">

          <div className="text-center mb-8">
            <Upload className="w-16 h-16 text-blue-700 mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-blue-900 mb-2">
              Upload Water Distribution Dataset
            </h2>
            <p className="text-blue-600">
              Upload a CSV file
            </p>
          </div>

          <div className="border-2 border-dashed border-blue-300 rounded-xl p-12 text-center">
            <input type="file" accept=".csv" onChange={handleFileChange} className="hidden" id="file-upload" />

            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
              <FileText className="w-12 h-12 text-blue-400 mb-4" />
              <span className="text-lg font-medium text-blue-800 mb-2">
                Click to upload CSV file
              </span>
            </label>
          </div>

          {uploadStatus && (
            <p className="mt-4 text-center font-medium">
              {uploadStatus}
            </p>
          )}

          {file && (
            <p className="text-center text-blue-700 mt-2">
              📄 {file.name}
            </p>
          )}

          {file && (
            <div className="flex justify-center mt-4">
              <button
                onClick={() => setStep('mapping')}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg"
              >
                Next →
              </button>
            </div>
          )}

        </div>
      )}

      {/* MAPPING */}
      {step === 'mapping' && (
        <div className="max-w-3xl mx-auto mt-10 bg-white shadow-xl rounded-2xl p-8">

          <h2 className="text-2xl font-bold text-blue-900 mb-6">
            Map CSV Columns
          </h2>

          <div className="space-y-4">

            <select
              value={columnMapping.area}
              onChange={(e) => setColumnMapping({ ...columnMapping, area: e.target.value })}
              className="w-full px-4 py-3 border rounded-lg"
            >
              <option value="">Area Column</option>
              {headers.map(h => <option key={h}>{h}</option>)}
            </select>

            <select
              value={columnMapping.demand}
              onChange={(e) => setColumnMapping({ ...columnMapping, demand: e.target.value })}
              className="w-full px-4 py-3 border rounded-lg"
            >
              <option value="">Demand Column</option>
              {headers.map(h => <option key={h}>{h}</option>)}
            </select>

            <select
              value={columnMapping.capacity}
              onChange={(e) => setColumnMapping({ ...columnMapping, capacity: e.target.value })}
              className="w-full px-4 py-3 border rounded-lg"
            >
              <option value="">Capacity Column</option>
              {headers.map(h => <option key={h}>{h}</option>)}
            </select>

            <input
              type="number"
              placeholder="Total Water"
              value={totalWater}
              onChange={(e) => setTotalWater(e.target.value)}
              className="w-full px-4 py-3 border rounded-lg"
            />

          </div>

          <button
            onClick={handleSaveDataset}
            className="w-full mt-6 py-3 bg-blue-600 text-white rounded-lg"
          >
            Run Simulation
          </button>

        </div>
      )}

      {/* CONFIRM */}
      {step === 'confirm' && (
        <div className="text-center bg-white p-8 rounded-xl shadow">
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-blue-900 mb-4">
            Simulation Complete!
          </h2>

          <button
            onClick={() => onNavigate('search')}
            className="bg-blue-600 text-white px-6 py-2 rounded"
          >
            View Results
          </button>
        </div>
      )}

    </div>
  );
}