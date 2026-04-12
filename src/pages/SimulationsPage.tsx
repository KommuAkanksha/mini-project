import { useEffect, useState } from 'react';
import { supabase, Simulation, Dataset } from '../lib/supabase';
import { BarChart3, Calendar, Trash2, Database } from 'lucide-react';

interface SimulationsPageProps {
  onNavigate: (page: string) => void;
}

interface SimulationWithDataset extends Simulation {
  dataset: Dataset;
  area_count?: number;
}

export default function SimulationsPage({ onNavigate }: SimulationsPageProps) {
  const [simulations, setSimulations] = useState<SimulationWithDataset[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSimulations = async () => {
    setLoading(true);
    try {
      const { data: sims, error } = await supabase
        .from('simulations')
        .select(`
          *,
          datasets (*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const simsWithCounts = await Promise.all(
        (sims || []).map(async (sim) => {
          const { count } = await supabase
            .from('area_results')
            .select('*', { count: 'exact', head: true })
            .eq('simulation_id', sim.id);

          return {
            ...sim,
            dataset: sim.datasets as unknown as Dataset,
            area_count: count || 0,
          };
        })
      );

      setSimulations(simsWithCounts);
    } catch (error) {
      console.error('Error fetching simulations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (simulationId: string) => {
    if (!confirm('Are you sure you want to delete this simulation?')) return;

    try {
      const { error } = await supabase
        .from('simulations')
        .delete()
        .eq('id', simulationId);

      if (error) throw error;
      fetchSimulations();
    } catch (error) {
      console.error('Error deleting simulation:', error);
      alert('Failed to delete simulation');
    }
  };

  useEffect(() => {
    fetchSimulations();
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-8">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading simulations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Digital Twin Simulations
            </h2>
            <p className="text-gray-600">
              View and manage all water distribution simulations
            </p>
          </div>
          <button
            onClick={() => onNavigate('upload')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            New Simulation
          </button>
        </div>

        {simulations.length === 0 ? (
          <div className="text-center py-12">
            <Database className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No simulations yet
            </h3>
            <p className="text-gray-600 mb-6">
              Upload a dataset to create your first simulation
            </p>
            <button
              onClick={() => onNavigate('upload')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Upload Dataset
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {simulations.map((sim) => (
              <div
                key={sim.id}
                className="border border-gray-200 rounded-lg p-6 hover:border-blue-300 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <BarChart3 className="w-5 h-5 text-blue-600" />
                      <h3 className="text-xl font-semibold text-gray-900">
                        {sim.dataset.name}
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600">Total Water</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {sim.total_available_water.toLocaleString()} units
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Areas Processed</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {sim.area_count}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Status</p>
                        <span className="inline-block px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                          {sim.status}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          Created
                        </p>
                        <p className="text-sm font-medium text-gray-900">
                          {new Date(sim.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDelete(sim.id)}
                    className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete simulation"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
