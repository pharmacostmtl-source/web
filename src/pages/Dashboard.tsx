import React from 'react';
import { useData } from '../contexts/DataContext';
import { Pill, FlaskRound as Flask, DollarSign, TrendingUp, BarChart3, PieChart, Activity, Shield, Zap, Target } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard: React.FC = () => {
  const { medicines, ingredients, costs, calculateUnitCost, loading, error } = useData();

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

  const totalMedicines = medicines?.length || 0;
  const activeMedicines = medicines?.filter(m => m.status === 'active').length || 0;
  const totalIngredients = ingredients?.length || 0;
  const totalCosts = costs?.reduce((sum, cost) => sum + cost.value, 0) || 0;

  const averageCostPerMedicine = medicines?.length > 0 
    ? medicines.reduce((sum, medicine) => sum + calculateUnitCost(medicine.id, 1000), 0) / medicines.length
    : 0;

  const costsByCategory = costs?.reduce((acc, cost) => {
    acc[cost.category] = (acc[cost.category] || 0) + cost.value;
    return acc;
  }, {} as Record<string, number>) || {};

  const stats = [
    {
      name: 'Médicaments Total',
      value: totalMedicines,
      change: '+2.5%',
      changeType: 'positive',
      icon: Activity,
      color: 'bg-gradient-to-r from-teal-500 to-teal-600',
      bgColor: 'bg-gradient-to-br from-teal-50 to-teal-100',
      textColor: 'text-teal-700'
    },
    {
      name: 'Médicaments Actifs',
      value: activeMedicines,
      change: '+1.2%',
      changeType: 'positive',
      icon: Shield,
      color: 'bg-gradient-to-r from-blue-500 to-blue-600',
      bgColor: 'bg-gradient-to-br from-blue-50 to-blue-100',
      textColor: 'text-blue-700'
    },
    {
      name: 'Ingrédients',
      value: totalIngredients,
      change: '+5.4%',
      changeType: 'positive',
      icon: Zap,
      color: 'bg-gradient-to-r from-indigo-500 to-indigo-600',
      bgColor: 'bg-gradient-to-br from-indigo-50 to-indigo-100',
      textColor: 'text-indigo-700'
    },
    {
      name: 'Coût Moyen/Unité',
      value: `€${averageCostPerMedicine.toFixed(3)}`,
      change: '-0.8%',
      changeType: 'negative',
      icon: Target,
      color: 'bg-gradient-to-r from-purple-500 to-purple-600',
      bgColor: 'bg-gradient-to-br from-purple-50 to-purple-100',
      textColor: 'text-purple-700'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className={`${stat.bgColor} overflow-hidden shadow-lg rounded-2xl border border-white/50 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}>
              <div className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className={`${stat.color} p-4 rounded-2xl shadow-lg`}>
                      <Icon className="h-7 w-7 text-white" />
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-semibold text-gray-600 truncate uppercase tracking-wide">
                        {stat.name}
                      </dt>
                      <dd className="flex items-baseline">
                        <div className={`text-3xl font-bold ${stat.textColor}`}>
                          {stat.value}
                        </div>
                        <div className={`ml-2 flex items-baseline text-sm font-semibold ${
                          stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {stat.change}
                        </div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Cost by Category Chart */}
        <div className="bg-white shadow-xl rounded-2xl border border-gray-100">
          <div className="px-6 py-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">
                Répartition des Coûts par Catégorie
              </h3>
              <div className="bg-gradient-to-r from-teal-100 to-blue-100 p-2 rounded-xl">
                <PieChart className="h-6 w-6 text-teal-600" />
              </div>
            </div>
            <div className="space-y-4">
              {Object.entries(costsByCategory).map(([category, value]) => {
                const percentage = ((value / totalCosts) * 100).toFixed(1);
                const categoryNames = {
                  fixed: 'Coûts Fixes',
                  variable: 'Coûts Variables',
                  packaging: 'Conditionnement',
                  quality: 'Contrôle Qualité',
                  regulatory: 'Réglementaire'
                };
                const colors = {
                  fixed: 'bg-teal-500',
                  variable: 'bg-blue-500',
                  packaging: 'bg-indigo-500',
                  quality: 'bg-purple-500',
                  regulatory: 'bg-pink-500'
                };
                return (
                  <div key={category} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div className="flex items-center">
                      <div className={`w-4 h-4 ${colors[category as keyof typeof colors]} rounded-full mr-3 shadow-sm`}></div>
                      <span className="text-sm font-medium text-gray-700">
                        {categoryNames[category as keyof typeof categoryNames]}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-gray-900">
                      €{value.toFixed(2)} ({percentage}%)
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Top Medicines by Cost */}
        <div className="bg-white shadow-xl rounded-2xl border border-gray-100">
          <div className="px-6 py-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">
                Médicaments par Coût Unitaire
              </h3>
              <div className="bg-gradient-to-r from-teal-100 to-blue-100 p-2 rounded-xl">
                <BarChart3 className="h-6 w-6 text-teal-600" />
              </div>
            </div>
            <div className="space-y-4">
              {medicines?.slice(0, 5).map((medicine) => {
                const unitCost = calculateUnitCost(medicine.id, 1000);
                return (
                  <div key={medicine.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div className="flex items-center">
                      <div className="w-4 h-4 bg-gradient-to-r from-teal-500 to-blue-500 rounded-full mr-3 shadow-sm"></div>
                      <span className="text-sm font-medium text-gray-700 truncate">
                        {medicine.name}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-gray-900">
                      €{unitCost.toFixed(4)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white shadow-xl rounded-2xl border border-gray-100">
        <div className="px-6 py-6 sm:p-8">
          <h3 className="text-xl font-bold text-gray-900 mb-6">
            Médicaments Récents
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gradient-to-r from-teal-50 to-blue-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Médicament
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Code ATC
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Pays
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Coût/Unité
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {medicines?.slice(0, 5).map((medicine) => (
                  <tr key={medicine.id} className="hover:bg-gradient-to-r hover:from-teal-50 hover:to-blue-50 transition-all duration-200">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-gray-900">
                        {medicine.name}
                      </div>
                      <div className="text-xs text-gray-500 font-medium">
                        {medicine.genericName}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {medicine.atcCode}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {medicine.manufacturingCountry}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        medicine.status === 'active' 
                          ? 'bg-teal-100 text-teal-800'
                          : medicine.status === 'development'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {medicine.status === 'active' ? 'Actif' : 
                         medicine.status === 'development' ? 'Développement' : 'Inactif'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                      €{calculateUnitCost(medicine.id, 1000).toFixed(4)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;