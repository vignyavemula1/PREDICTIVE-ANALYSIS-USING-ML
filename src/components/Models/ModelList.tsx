import { useEffect, useState } from 'react';
import { supabase, MLModel } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Brain, CheckCircle, Clock, AlertCircle, Trash2, Play } from 'lucide-react';

export const ModelList = ({ onSelectModel }: { onSelectModel: (model: MLModel) => void }) => {
  const { user } = useAuth();
  const [models, setModels] = useState<MLModel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadModels();
  }, [user]);

  const loadModels = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('ml_models')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setModels(data || []);
    } catch (error) {
      console.error('Error loading models:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteModel = async (id: string) => {
    if (!confirm('Are you sure you want to delete this model?')) return;

    try {
      const { error } = await supabase.from('ml_models').delete().eq('id', id);
      if (error) throw error;
      setModels(models.filter(m => m.id !== id));
    } catch (error) {
      console.error('Error deleting model:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'trained':
      case 'deployed':
        return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      case 'training':
        return <Clock className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'failed':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'trained':
      case 'deployed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'training':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'failed':
        return 'bg-red-50 text-red-700 border-red-200';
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
      {models.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-100">
          <Brain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No models yet</h3>
          <p className="text-gray-600">Create your first ML model to get started</p>
        </div>
      ) : (
        models.map((model) => (
          <div key={model.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all group">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-3 rounded-lg">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{model.name}</h3>
                  <p className="text-sm text-gray-600">{model.algorithm.replace(/_/g, ' ')}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {getStatusIcon(model.status)}
                <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(model.status)}`}>
                  {model.status}
                </span>
              </div>
            </div>

            {model.description && (
              <p className="text-gray-600 text-sm mb-4">{model.description}</p>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex gap-6 text-sm">
                <div>
                  <span className="text-gray-500">Type:</span>
                  <span className="ml-2 font-medium text-gray-900">{model.model_type}</span>
                </div>
                {model.accuracy && (
                  <div>
                    <span className="text-gray-500">Accuracy:</span>
                    <span className="ml-2 font-medium text-gray-900">{(model.accuracy * 100).toFixed(1)}%</span>
                  </div>
                )}
              </div>
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => onSelectModel(model)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                >
                  <Play className="w-4 h-4" />
                  Use Model
                </button>
                <button
                  onClick={() => deleteModel(model.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};
