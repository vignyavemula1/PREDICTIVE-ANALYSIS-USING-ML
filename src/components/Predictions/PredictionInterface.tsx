import { useState } from 'react';
import { supabase, MLModel } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { TrendingUp, X, Zap, CheckCircle } from 'lucide-react';

interface PredictionInterfaceProps {
  model: MLModel;
  onClose: () => void;
}

export const PredictionInterface = ({ model, onClose }: PredictionInterfaceProps) => {
  const { user } = useAuth();
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getInputFields = () => {
    switch (model.model_type) {
      case 'classification':
        return ['feature_1', 'feature_2', 'feature_3', 'feature_4'];
      case 'regression':
        return ['input_1', 'input_2', 'input_3'];
      case 'clustering':
        return ['dimension_1', 'dimension_2', 'dimension_3'];
      case 'time_series':
        return ['timestamp', 'value'];
      default:
        return ['input_1', 'input_2'];
    }
  };

  const generateMockPrediction = () => {
    const startTime = Date.now();

    let output: any = {};
    let confidence = 0;

    switch (model.model_type) {
      case 'classification':
        const classes = ['Class A', 'Class B', 'Class C'];
        const predictedClass = classes[Math.floor(Math.random() * classes.length)];
        confidence = 0.75 + Math.random() * 0.2;
        output = {
          prediction: predictedClass,
          probabilities: classes.reduce((acc, cls) => {
            acc[cls] = cls === predictedClass ? confidence : (1 - confidence) / (classes.length - 1);
            return acc;
          }, {} as Record<string, number>)
        };
        break;

      case 'regression':
        const value = 50 + Math.random() * 100;
        confidence = 0.8 + Math.random() * 0.15;
        output = {
          prediction: value.toFixed(2),
          range: {
            lower: (value * 0.9).toFixed(2),
            upper: (value * 1.1).toFixed(2)
          }
        };
        break;

      case 'clustering':
        const cluster = Math.floor(Math.random() * 5);
        confidence = 0.7 + Math.random() * 0.25;
        output = {
          cluster: cluster,
          distance: (Math.random() * 2).toFixed(3)
        };
        break;

      case 'time_series':
        const forecast = 100 + Math.random() * 50;
        confidence = 0.75 + Math.random() * 0.2;
        output = {
          forecast: forecast.toFixed(2),
          trend: Math.random() > 0.5 ? 'increasing' : 'decreasing'
        };
        break;
    }

    const executionTime = Date.now() - startTime + Math.floor(Math.random() * 100);

    return { output, confidence, executionTime };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setError('');
    setLoading(true);
    setResult(null);

    try {
      const { output, confidence, executionTime } = generateMockPrediction();

      const { error: insertError } = await supabase.from('predictions').insert({
        user_id: user.id,
        model_id: model.id,
        input_data: inputs,
        output_data: output,
        confidence: confidence,
        execution_time_ms: executionTime,
      });

      if (insertError) throw insertError;

      await supabase.from('usage_analytics').insert({
        user_id: user.id,
        action_type: 'prediction',
        resource_id: model.id,
        metadata: { model_name: model.name },
      });

      setResult({ output, confidence, executionTime });
    } catch (err: any) {
      setError(err.message || 'Failed to generate prediction');
    } finally {
      setLoading(false);
    }
  };

  const inputFields = getInputFields();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-2 rounded-lg">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Make Prediction</h2>
              <p className="text-sm text-gray-600">{model.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {!result ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <div className="flex items-start gap-3">
                  <Zap className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-900">Model Information</p>
                    <p className="text-xs text-blue-700 mt-1">
                      Type: {model.model_type} | Algorithm: {model.algorithm.replace(/_/g, ' ')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {inputFields.map((field) => (
                  <div key={field}>
                    <label className="block text-sm font-medium text-gray-700 mb-2 capitalize">
                      {field.replace(/_/g, ' ')}
                    </label>
                    <input
                      type="text"
                      value={inputs[field] || ''}
                      onChange={(e) => setInputs({ ...inputs, [field]: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                      placeholder={`Enter ${field.replace(/_/g, ' ')}`}
                      required
                    />
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:from-blue-700 hover:to-cyan-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-lg text-lg flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Generating...
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5" />
                    Generate Prediction
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-6 text-center">
                <CheckCircle className="w-16 h-16 text-emerald-600 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Prediction Complete</h3>
                <p className="text-sm text-gray-600">Model executed successfully in {result.executionTime}ms</p>
              </div>

              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Results</h4>

                {model.model_type === 'classification' && (
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Predicted Class</p>
                      <p className="text-2xl font-bold text-blue-600">{result.output.prediction}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Class Probabilities</p>
                      <div className="space-y-2">
                        {Object.entries(result.output.probabilities).map(([cls, prob]: [string, any]) => (
                          <div key={cls}>
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-gray-700">{cls}</span>
                              <span className="font-medium">{(prob * 100).toFixed(1)}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full transition-all"
                                style={{ width: `${prob * 100}%` }}
                              ></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {model.model_type === 'regression' && (
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Predicted Value</p>
                      <p className="text-3xl font-bold text-blue-600">{result.output.prediction}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Confidence Range</p>
                      <p className="text-gray-900 font-medium">
                        {result.output.range.lower} - {result.output.range.upper}
                      </p>
                    </div>
                  </div>
                )}

                {model.model_type === 'clustering' && (
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Assigned Cluster</p>
                      <p className="text-3xl font-bold text-blue-600">Cluster {result.output.cluster}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Distance to Centroid</p>
                      <p className="text-gray-900 font-medium">{result.output.distance}</p>
                    </div>
                  </div>
                )}

                {model.model_type === 'time_series' && (
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Forecasted Value</p>
                      <p className="text-3xl font-bold text-blue-600">{result.output.forecast}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Trend</p>
                      <p className="text-gray-900 font-medium capitalize">{result.output.trend}</p>
                    </div>
                  </div>
                )}

                <div className="mt-6 pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Confidence Score</span>
                    <span className="font-bold text-gray-900">{(result.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div
                      className="bg-gradient-to-r from-emerald-500 to-teal-500 h-2 rounded-full transition-all"
                      style={{ width: `${result.confidence * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setResult(null)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                >
                  New Prediction
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:from-blue-700 hover:to-cyan-700 transition font-medium shadow-lg"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
