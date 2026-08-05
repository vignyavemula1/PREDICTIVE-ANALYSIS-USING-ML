import { Brain, Database, TrendingUp, Activity } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface Stats {
  models: number;
  datasets: number;
  predictions: number;
  accuracy: number;
}

export const DashboardStats = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({ models: 0, datasets: 0, predictions: 0, accuracy: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, [user]);

  const loadStats = async () => {
    if (!user) return;

    try {
      const [modelsRes, datasetsRes, predictionsRes] = await Promise.all([
        supabase.from('ml_models').select('accuracy', { count: 'exact' }).eq('user_id', user.id),
        supabase.from('datasets').select('id', { count: 'exact' }).eq('user_id', user.id),
        supabase.from('predictions').select('id', { count: 'exact' }).eq('user_id', user.id),
      ]);

      const avgAccuracy = modelsRes.data?.reduce((acc, m) => acc + (m.accuracy || 0), 0) / (modelsRes.data?.length || 1);

      setStats({
        models: modelsRes.count || 0,
        datasets: datasetsRes.count || 0,
        predictions: predictionsRes.count || 0,
        accuracy: Math.round(avgAccuracy * 100) / 100,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { icon: Brain, label: 'ML Models', value: stats.models, color: 'from-blue-500 to-cyan-500', bg: 'bg-blue-50' },
    { icon: Database, label: 'Datasets', value: stats.datasets, color: 'from-emerald-500 to-teal-500', bg: 'bg-emerald-50' },
    { icon: TrendingUp, label: 'Predictions', value: stats.predictions, color: 'from-orange-500 to-amber-500', bg: 'bg-orange-50' },
    { icon: Activity, label: 'Avg Accuracy', value: `${stats.accuracy}%`, color: 'from-pink-500 to-rose-500', bg: 'bg-pink-50' },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 animate-pulse">
            <div className="h-20"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map(({ icon: Icon, label, value, color, bg }) => (
        <div key={label} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className={`${bg} p-3 rounded-lg`}>
              <Icon className={`w-6 h-6 bg-gradient-to-br ${color} bg-clip-text text-transparent`} />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-bold text-gray-900">{value}</p>
            <p className="text-sm text-gray-600">{label}</p>
          </div>
        </div>
      ))}
    </div>
  );
};
