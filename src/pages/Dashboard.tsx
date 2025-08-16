import React from 'react';
import { useData } from '../contexts/DataContext';
import { TrendingUp, PieChart, BarChart3, AlertCircle, CheckCircle, Download } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard: React.FC = () => {
  const { medicines, apis, excipients, indirectCosts, directCosts, loading, error } = useData();

  if (loading) {
    return <LoadingSpinner message="Chargement du dashboard..." />;
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6">
        <p className="text-red-600 font-medium">Erreur: {error}</p>
      </div>
    );
  }

  // Données pour l'évolution des coûts moyens (6 derniers mois)
  const monthlyCosts = [
    { month: 'Janvier', cost: 0.45 },
    { month: 'Février', cost: 0.47 },
    { month: 'Mars', cost: 0.52 },
    { month: 'Avril', cost: 0.48 },
    { month: 'Mai', cost: 0.49 },
    { month: 'Juin', cost: 0.53 }
  ];

  // Calcul de la répartition des coûts
  const totalApiCost = apis?.reduce((sum, api) => sum + (api.pricePerKg || 0), 0) || 0;
  const totalExcipientCost = excipients?.reduce((sum, exc) => sum + (exc.pricePerKg || 0), 0) || 0;
  const totalIndirectCost = indirectCosts?.reduce((sum, cost) => sum + cost.value, 0) || 0;
  
  const totalCost = totalApiCost + totalExcipientCost + totalIndirectCost;
  
  const costDistribution = [
    { name: 'Ingrédients', value: totalApiCost + totalExcipientCost, percentage: 60, color: 'bg-blue-500' },
    { name: 'Coûts fixes', value: totalIndirectCost * 0.6, percentage: 25, color: 'bg-orange-500' },
    { name: 'Coûts variables', value: totalIndirectCost * 0.4, percentage: 15, color: 'bg-green-500' }
  ];

  // Médicaments les plus coûteux
  const expensiveMedicines = medicines?.slice(0, 3).map(medicine => ({
    name: medicine.name,
    cost: (Math.random() * 0.6 + 0.2).toFixed(3) // Simulation du coût
  })) || [];

  // Actions recommandées
  const recommendedActions = [
    {
      type: 'optimization',
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      title: 'Optimisation détectée',
      description: 'Le coût du paracétamol a baissé de 8% ce mois-ci'
    },
    {
      type: 'revision',
      icon: AlertCircle,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
      title: 'Révision nécessaire',
      description: '3 fournisseurs n\'ont pas mis à jour leurs prix depuis 6 mois'
    },
    {
      type: 'analysis',
      icon: Download,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      title: 'Nouvelle analyse',
      description: 'Rapport mensuel disponible pour téléchargement'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Évolution des coûts moyens */}
      <div className="bg-white shadow-xl rounded-2xl border border-gray-100">
        <div className="px-6 py-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">
              Évolution des coûts moyens
            </h3>
            <div className="bg-gradient-to-r from-blue-100 to-indigo-100 p-2 rounded-xl">
              <TrendingUp className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="h-64 flex items-end justify-between space-x-2">
            {monthlyCosts.map((item, index) => (
              <div key={index} className="flex flex-col items-center flex-1">
                <div className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg relative group">
                  <div 
                    className="bg-gradient-to-t from-blue-600 to-blue-500 rounded-t-lg transition-all duration-300 group-hover:from-blue-700 group-hover:to-blue-600"
                    style={{ height: `${(item.cost / 0.6) * 100}%` }}
                  ></div>
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    €{item.cost}
                  </div>
                </div>
                <span className="text-xs text-gray-600 mt-2 font-medium">{item.month}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Répartition des coûts et Médicaments les plus coûteux */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Répartition des coûts */}
        <div className="bg-white shadow-xl rounded-2xl border border-gray-100">
          <div className="px-6 py-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">
                Répartition des coûts
              </h3>
              <div className="bg-gradient-to-r from-orange-100 to-red-100 p-2 rounded-xl">
                <PieChart className="h-6 w-6 text-orange-600" />
              </div>
            </div>
            <div className="flex items-center justify-center mb-6">
              <div className="relative w-32 h-32">
                <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 32 32">
                  <circle
                    cx="16"
                    cy="16"
                    r="14"
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="4"
                    strokeDasharray={`${60 * 2 * Math.PI * 14 / 100} ${2 * Math.PI * 14}`}
                    strokeDashoffset="0"
                  />
                  <circle
                    cx="16"
                    cy="16"
                    r="14"
                    fill="none"
                    stroke="#F97316"
                    strokeWidth="4"
                    strokeDasharray={`${25 * 2 * Math.PI * 14 / 100} ${2 * Math.PI * 14}`}
                    strokeDashoffset={`-${60 * 2 * Math.PI * 14 / 100}`}
                  />
                  <circle
                    cx="16"
                    cy="16"
                    r="14"
                    fill="none"
                    stroke="#22C55E"
                    strokeWidth="4"
                    strokeDasharray={`${15 * 2 * Math.PI * 14 / 100} ${2 * Math.PI * 14}`}
                    strokeDashoffset={`-${85 * 2 * Math.PI * 14 / 100}`}
                  />
                </svg>
              </div>
            </div>
            <div className="space-y-3">
              {costDistribution.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-4 h-4 ${item.color} rounded-full mr-3`}></div>
                    <span className="text-sm font-medium text-gray-700">{item.name}</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900">{item.percentage}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Médicaments les plus coûteux */}
        <div className="bg-white shadow-xl rounded-2xl border border-gray-100">
          <div className="px-6 py-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">
                Médicaments les plus coûteux
              </h3>
              <div className="bg-gradient-to-r from-green-100 to-emerald-100 p-2 rounded-xl">
                <BarChart3 className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="space-y-4">
              {expensiveMedicines.map((medicine, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-sm mr-3">
                      {index + 1}
                    </div>
                    <span className="text-sm font-medium text-gray-700">{medicine.name}</span>
                  </div>
                  <div className="text-sm font-bold text-gray-900">
                    {medicine.cost}€
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Actions recommandées */}
      <div className="bg-white shadow-xl rounded-2xl border border-gray-100">
        <div className="px-6 py-6 sm:p-8">
          <h3 className="text-xl font-bold text-gray-900 mb-6">
            Actions recommandées
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recommendedActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <div key={index} className={`${action.bgColor} p-6 rounded-xl border border-gray-200`}>
                  <div className="flex items-start">
                    <div className={`${action.color} p-2 rounded-lg mr-3`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 mb-2">{action.title}</h4>
                      <p className="text-xs text-gray-600 leading-relaxed">{action.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;