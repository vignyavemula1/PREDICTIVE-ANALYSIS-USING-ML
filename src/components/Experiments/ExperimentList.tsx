import { useEffect, useState } from 'react';
import { supabase, Experiment } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Activity, Trash2, CheckCircle, Clock } from 'lucide-react';

export const ExperimentList = () => {
  const { user } = useAuth();
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadExperiments();
  }, [user]);

  const loadExperiments = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('experiments')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setExperiments(data || []);
    } catch (error) {
      console.error('Error loading experiments:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteExperiment = async (id: string) => {
    if (!confirm('Are you sure you want to delete this experiment?')) return;

    try {
      const { error } = await supabase.from('experiments').delete().eq('id', id);
      if (error) throw error;
      setExperiments(experiments.filter(e => e.id !== id));
    } catch (error) {
      console.error('Error deleting experiment:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      case 'active':
        return <Clock className="w-5 h-5 text-blue-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'active':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 animate-pulse">
            <div className="h-20"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {experiments.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-100">
          <Activity className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No experiments yet</h3>
          <p className="text-gray-600">Create your first experiment to compare models</p>
        </div>
      ) : (
        experiments.map((experiment) => (
          <div key={experiment.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all group">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-orange-500 to-amber-500 p-3 rounded-lg">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{experiment.name}</h3>
                  {experiment.description && (
                    <p className="text-sm text-gray-600">{experiment.description}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {getStatusIcon(experiment.status)}
                <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(experiment.status)}`}>
                  {experiment.status}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="text-sm">
                <span className="text-gray-500">Models:</span>
                <span className="ml-2 font-medium text-gray-900">{experiment.models.length}</span>
              </div>
              <button
                onClick={() => deleteExperiment(experiment.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition opacity-0 group-hover:opacity-100"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};
