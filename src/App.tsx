import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginForm } from './components/Auth/LoginForm';
import { SignupForm } from './components/Auth/SignupForm';
import { Sidebar } from './components/Layout/Sidebar';
import { DashboardStats } from './components/Dashboard/DashboardStats';
import { RecentActivity } from './components/Dashboard/RecentActivity';
import { ModelList } from './components/Models/ModelList';
import { CreateModelForm } from './components/Models/CreateModelForm';
import { DatasetList } from './components/Datasets/DatasetList';
import { UploadDatasetForm } from './components/Datasets/UploadDatasetForm';
import { PredictionInterface } from './components/Predictions/PredictionInterface';
import { ExperimentList } from './components/Experiments/ExperimentList';
import { SettingsPanel } from './components/Settings/SettingsPanel';
import { MLModel } from './lib/supabase';
import { Plus, Brain } from 'lucide-react';

function AppContent() {
  const { user, loading } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showCreateModel, setShowCreateModel] = useState(false);
  const [showUploadDataset, setShowUploadDataset] = useState(false);
  const [selectedModel, setSelectedModel] = useState<MLModel | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleModelSuccess = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center p-4">
        {isLogin ? (
          <LoginForm onToggle={() => setIsLogin(false)} />
        ) : (
          <SignupForm onToggle={() => setIsLogin(true)} />
        )}
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-8">
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
                <p className="text-gray-600">Welcome to your ML Platform</p>
              </div>
              <DashboardStats key={refreshTrigger} />
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <button
                        onClick={() => {
                          setActiveTab('models');
                          setShowCreateModel(true);
                        }}
                        className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 hover:from-blue-100 hover:to-cyan-100 rounded-xl border-2 border-blue-200 transition-all group"
                      >
                        <Brain className="w-8 h-8 text-blue-600 mb-2 group-hover:scale-110 transition-transform" />
                        <p className="font-medium text-gray-900">Create Model</p>
                      </button>
                      <button
                        onClick={() => {
                          setActiveTab('datasets');
                          setShowUploadDataset(true);
                        }}
                        className="p-6 bg-gradient-to-br from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100 rounded-xl border-2 border-emerald-200 transition-all group"
                      >
                        <Plus className="w-8 h-8 text-emerald-600 mb-2 group-hover:scale-110 transition-transform" />
                        <p className="font-medium text-gray-900">Upload Dataset</p>
                      </button>
                      <button
                        onClick={() => setActiveTab('predictions')}
                        className="p-6 bg-gradient-to-br from-orange-50 to-amber-50 hover:from-orange-100 hover:to-amber-100 rounded-xl border-2 border-orange-200 transition-all group"
                      >
                        <Plus className="w-8 h-8 text-orange-600 mb-2 group-hover:scale-110 transition-transform" />
                        <p className="font-medium text-gray-900">Make Prediction</p>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-1">
                  <RecentActivity key={refreshTrigger} />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'models' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">ML Models</h1>
                  <p className="text-gray-600">Manage your machine learning models</p>
                </div>
                <button
                  onClick={() => setShowCreateModel(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:from-blue-700 hover:to-cyan-700 transition shadow-lg font-medium"
                >
                  <Plus className="w-5 h-5" />
                  Create Model
                </button>
              </div>
              <ModelList key={refreshTrigger} onSelectModel={(model) => setSelectedModel(model)} />
            </div>
          )}

          {activeTab === 'datasets' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">Datasets</h1>
                  <p className="text-gray-600">Manage your training and testing data</p>
                </div>
                <button
                  onClick={() => setShowUploadDataset(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg hover:from-emerald-700 hover:to-teal-700 transition shadow-lg font-medium"
                >
                  <Plus className="w-5 h-5" />
                  Upload Dataset
                </button>
              </div>
              <DatasetList key={refreshTrigger} />
            </div>
          )}

          {activeTab === 'predictions' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Predictions</h1>
                <p className="text-gray-600">View and manage your model predictions</p>
              </div>
              <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-100">
                <Brain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Select a model to make predictions</h3>
                <p className="text-gray-600 mb-6">Go to ML Models to choose a trained model</p>
                <button
                  onClick={() => setActiveTab('models')}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:from-blue-700 hover:to-cyan-700 transition shadow-lg font-medium"
                >
                  View Models
                </button>
              </div>
            </div>
          )}

          {activeTab === 'experiments' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">Experiments</h1>
                  <p className="text-gray-600">Track and compare model experiments</p>
                </div>
              </div>
              <ExperimentList key={refreshTrigger} />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Settings</h1>
                <p className="text-gray-600">Manage your account and preferences</p>
              </div>
              <SettingsPanel />
            </div>
          )}
        </div>
      </div>

      {showCreateModel && (
        <CreateModelForm
          onClose={() => setShowCreateModel(false)}
          onSuccess={handleModelSuccess}
        />
      )}

      {showUploadDataset && (
        <UploadDatasetForm
          onClose={() => setShowUploadDataset(false)}
          onSuccess={handleModelSuccess}
        />
      )}

      {selectedModel && (
        <PredictionInterface
          model={selectedModel}
          onClose={() => setSelectedModel(null)}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
