import React, { useState } from 'react';
import { useData, IndirectCost } from '../contexts/DataContext';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import CostForm from '../components/CostForm';

const Costs: React.FC = () => {
  const { indirectCosts, deleteIndirectCost } = useData();
  const [tab, setTab] = useState<'direct' | 'indirect' | 'total'>('indirect');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingCost, setEditingCost] = useState<IndirectCost | null>(null);

  const filteredCosts = indirectCosts.filter(cost => {
    const matchesSearch = cost.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         cost.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || cost.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleEdit = (cost: IndirectCost) => {
    setEditingCost(cost);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce coût ?')) {
      deleteIndirectCost(id);
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingCost(null);
  };

  const getCategoryLabel = (category: string) => {
    const labels = {
      fixed: 'Coûts Fixes',
      variable: 'Coûts Variables',
      packaging: 'Conditionnement',
      quality: 'Contrôle Qualité',
      regulatory: 'Réglementaire'
    };
    return labels[category as keyof typeof labels] || category;
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      fixed: 'bg-blue-100 text-blue-800',
      variable: 'bg-green-100 text-green-800',
      packaging: 'bg-purple-100 text-purple-800',
      quality: 'bg-yellow-100 text-yellow-800',
      regulatory: 'bg-red-100 text-red-800'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des Coûts</h1>
          <p className="text-gray-600">Gérez tous les coûts de production pharmaceutique</p>
        </div>
        {tab !== 'total' && (
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-semibold rounded-xl shadow-lg text-white bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all duration-200"
          >
            <Plus className="h-4 w-4 mr-2" />
            Ajouter un coût
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="bg-white shadow-lg rounded-2xl p-4 border border-gray-100">
        <div className="flex gap-2">
          <button onClick={() => setTab('direct')} className={`px-4 py-2 rounded-lg ${tab==='direct' ? 'bg-orange-600 text-white' : 'bg-gray-100 text-gray-700'}`}>Charges directes</button>
          <button onClick={() => setTab('indirect')} className={`px-4 py-2 rounded-lg ${tab==='indirect' ? 'bg-orange-600 text-white' : 'bg-gray-100 text-gray-700'}`}>Charges indirectes</button>
          <button onClick={() => setTab('total')} className={`px-4 py-2 rounded-lg ${tab==='total' ? 'bg-orange-600 text-white' : 'bg-gray-100 text-gray-700'}`}>Coûts total</button>
        </div>
      </div>

      {/* Filters */}
      {tab === 'indirect' && (
      <div className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-orange-500 h-5 w-5" />
              <input
                type="text"
                placeholder="Rechercher par nom ou description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
            >
              <option value="all">Toutes les catégories</option>
              <option value="fixed">Coûts Fixes</option>
              <option value="variable">Coûts Variables</option>
              <option value="packaging">Conditionnement</option>
              <option value="quality">Contrôle Qualité</option>
              <option value="regulatory">Réglementaire</option>
            </select>
          </div>
        </div>
      </div>
      )}

      {/* Cost Summary (Total tab) */}
      {tab === 'total' && (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 shadow-xl rounded-2xl p-6 border border-blue-200">
          <h3 className="text-lg font-bold text-blue-700 mb-2">Coûts Fixes</h3>
          <p className="text-3xl font-bold text-blue-600">
            €{indirectCosts.filter(c => c.category === 'fixed').reduce((sum, c) => sum + c.value, 0).toFixed(2)}
          </p>
        </div>
        <div className="bg-gradient-to-br from-teal-50 to-teal-100 shadow-xl rounded-2xl p-6 border border-teal-200">
          <h3 className="text-lg font-bold text-teal-700 mb-2">Coûts Variables</h3>
          <p className="text-3xl font-bold text-teal-600">
            €{indirectCosts.filter(c => c.category === 'variable').reduce((sum, c) => sum + c.value, 0).toFixed(2)}
          </p>
        </div>
        <div className="bg-gradient-to-br from-orange-50 to-red-100 shadow-xl rounded-2xl p-6 border border-orange-200">
          <h3 className="text-lg font-bold text-orange-700 mb-2">Coût Total</h3>
          <p className="text-3xl font-bold text-orange-600">
            €{indirectCosts.reduce((sum, c) => sum + c.value, 0).toFixed(2)}
          </p>
        </div>
      </div>
      )}

      {/* Costs List - indirect */}
      {tab === 'indirect' && (
      <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-orange-50 to-red-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Nom du coût
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Catégorie
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Valeur
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Unité
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredCosts.map((cost) => (
                <tr key={cost.id} className="hover:bg-gradient-to-r hover:from-orange-50 hover:to-red-50 transition-all duration-200">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-bold text-gray-900">
                      {cost.name}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCategoryColor(cost.category)}`}>
                      {getCategoryLabel(cost.category)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                    €{cost.value.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {cost.unit}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-700">
                    {cost.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(cost)}
                        className="p-2 text-orange-600 hover:text-orange-900 hover:bg-orange-50 rounded-lg transition-all duration-200"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(cost.id)}
                        className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg transition-all duration-200"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {/* Direct costs placeholder */}
      {tab === 'direct' && (
        <div className="bg-white shadow-xl rounded-2xl p-6 border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-2">Charges directes</h3>
          <p className="text-gray-700">À définir: matières premières (APIs/excipients), main d'œuvre, conditionnement direct, etc.</p>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <CostForm
          cost={editingCost}
          onClose={handleCloseForm}
        />
      )}
    </div>
  );
};

export default Costs;