import { useState, useEffect } from 'react';
import { Search, Droplet, TrendingUp, Activity, AlertCircle } from 'lucide-react';
import { supabase, AreaResult, Simulation } from '../lib/supabase';

interface SearchPageProps {
  onNavigate: (page: string) => void;
}

export default function SearchPage({ onNavigate }: SearchPageProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSimulation, setSelectedSimulation] = useState<string>('');
  const [simulations, setSimulations] = useState<Simulation[]>([]);
  const [result, setResult] = useState<AreaResult | null>(null);
  const [searching, setSearching] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetchSimulations();
  }, []);

  const fetchSimulations = async () => {
    const { data, error } = await supabase
      .from('simulations')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setSimulations(data);
      if (data.length > 0) {
        setSelectedSimulation(data[0].id);
      }
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim() || !selectedSimulation) return;

    setSearching(true);
    setNotFound(false);
    setResult(null);

    try {
      const { data, error } = await supabase
        .from('area_results')
        .select('*')
        .eq('simulation_id', selectedSimulation)
        .ilike('area_name', `%${searchTerm}%`)
        .limit(1);

      if (error) throw error;

      if (data && data.length > 0) {
        setResult(data[0]);
      } else {
        setNotFound(true);
      }
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setSearching(false);
    }
  };

  const getStatusColor = (status: string) => {
    if (status === 'Water Supplied Successfully') return 'text-green-600 bg-green-50';
    if (status === 'Partial Supply (Shortage)') return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getStatusIcon = (status: string) => {
    if (status === 'Water Supplied Successfully') return '✓';
    if (status === 'Partial Supply (Shortage)') return '⚠';
    return '✗';
  };

  return (
    <div className="max-w-5xl mx-auto p-8">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Search Area Results
          </h2>
          <p className="text-gray-600">
            Search for specific areas to view their water distribution details
          </p>
        </div>

        {simulations.length === 0 ? (
          <div className="text-center py-12">
            <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No simulations available
            </h3>
            <p className="text-gray-600 mb-6">
              Upload a dataset first to run a simulation
            </p>
            <button
              onClick={() => onNavigate('upload')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Upload Dataset
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Simulation
              </label>
              <select
                value={selectedSimulation}
                onChange={(e) => setSelectedSimulation(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {simulations.map((sim) => (
                  <option key={sim.id} value={sim.id}>
                    {new Date(sim.created_at).toLocaleString()} - Total Water:{' '}
                    {sim.total_available_water.toLocaleString()} units
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search for Area
              </label>
              <div className="flex space-x-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    placeholder="Enter area name..."
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={handleSearch}
                  disabled={searching || !searchTerm.trim()}
                  className="px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {searching ? 'Searching...' : 'Search'}
                </button>
              </div>
            </div>

            {notFound && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
                <AlertCircle className="w-12 h-12 text-yellow-600 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-yellow-900 mb-2">
                  Area Not Found
                </h3>
                <p className="text-yellow-700">
                  No area matching "{searchTerm}" was found in this simulation.
                </p>
              </div>
            )}

            {result && (
              <div className="border-2 border-blue-200 rounded-xl p-8 bg-gradient-to-br from-blue-50 to-white">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-900">
                    {result.area_name}
                  </h3>
                  <span
                    className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(
                      result.supply_status
                    )}`}
                  >
                    {getStatusIcon(result.supply_status)} {result.supply_status}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                    <div className="flex items-center space-x-3 mb-3">
                      <Droplet className="w-6 h-6 text-blue-600" />
                      <h4 className="text-sm font-medium text-gray-600">Water Demand</h4>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">
                      {result.demand.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">units</p>
                  </div>

                  <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                    <div className="flex items-center space-x-3 mb-3">
                      <Activity className="w-6 h-6 text-green-600" />
                      <h4 className="text-sm font-medium text-gray-600">Pipeline Capacity</h4>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">
                      {result.pipeline_capacity.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">units/hour</p>
                  </div>

                  <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                    <div className="flex items-center space-x-3 mb-3">
                      <TrendingUp className="w-6 h-6 text-teal-600" />
                      <h4 className="text-sm font-medium text-gray-600">Water Supplied</h4>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">
                      {result.water_supplied.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {((result.water_supplied / result.demand) * 100).toFixed(1)}% of demand
                    </p>
                  </div>

                  <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                    <div className="flex items-center space-x-3 mb-3">
                      <Droplet className="w-6 h-6 text-gray-600" />
                      <h4 className="text-sm font-medium text-gray-600">Processing Order</h4>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">
                      #{result.processing_order}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">in simulation queue</p>
                  </div>
                </div>

                <div className="mt-6 bg-gray-50 rounded-lg p-6">
                  <h4 className="font-semibold text-gray-900 mb-4">Digital Twin Analysis</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Available Water Before:</span>
                      <span className="font-semibold text-gray-900">
                        {result.available_water_before.toLocaleString()} units
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Water Allocated:</span>
                      <span className="font-semibold text-blue-600">
                        -{result.water_supplied.toLocaleString()} units
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-gray-200 pt-2">
                      <span className="text-gray-600">Available Water After:</span>
                      <span className="font-semibold text-gray-900">
                        {result.available_water_after.toLocaleString()} units
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
