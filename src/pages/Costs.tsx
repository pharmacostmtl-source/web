import React, { useState, useEffect } from 'react';
import { useData, IndirectCost } from '../contexts/DataContext';
import { Plus, Edit2, Trash2, Search, Calendar } from 'lucide-react';
import CostForm from '../components/CostForm';

const Costs: React.FC = () => {
  const { indirectCosts, directCosts, deleteIndirectCost, deleteDirectCost } = useData();
  const [tab, setTab] = useState<'direct' | 'indirect' | 'total'>('indirect');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [productions, setProductions] = useState<any[]>([]);
  const [loadingProductions, setLoadingProductions] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingCost, setEditingCost] = useState<IndirectCost | null>(null);

  const filteredCosts = indirectCosts.filter(cost => {
    const matchesSearch = cost.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (cost.description?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || cost.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Charger les productions depuis l'API
  useEffect(() => {
    const loadProductions = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/dosages');
        if (response.ok) {
          const data = await response.json();
          setProductions(data);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des productions:', error);
      }
    };
    loadProductions();
  }, []);

  // Recharger les productions quand les dates changent
  useEffect(() => {
    const loadProductions = async () => {
      setLoadingProductions(true);
      try {
        const response = await fetch('http://localhost:3001/api/dosages');
        if (response.ok) {
          const data = await response.json();
          setProductions(data);
        } else {
          console.error('Erreur lors du rechargement des productions:', response.status, response.statusText);
        }
      } catch (error) {
        console.error('Erreur lors du rechargement des productions:', error);
      } finally {
        setLoadingProductions(false);
      }
    };
    loadProductions();
  }, [startDate, endDate]);

  // Filtrer les productions quand les dates changent
  const filteredProductions = productions.filter(production => {
    if (startDate && endDate) {
      // Essayer de parser la date de production, sinon utiliser la date de création
      let productionDate;
      if (production.productionDate) {
        productionDate = new Date(production.productionDate);
      } else if (production.createdAt) {
        productionDate = new Date(production.createdAt);
      } else {
        // Si aucune date n'est disponible, utiliser la date actuelle
        productionDate = new Date();
      }
      
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      return productionDate >= start && productionDate <= end;
    }
    return true;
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
        {tab !== 'total' && tab !== 'direct' && (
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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 shadow-xl rounded-2xl p-6 border border-purple-200">
          <h3 className="text-lg font-bold text-purple-700 mb-2">Coûts Directs</h3>
          <p className="text-3xl font-bold text-purple-600">
            €{directCosts.reduce((sum, c) => sum + c.totalCost, 0).toFixed(4)}
          </p>
        </div>
        <div className="bg-gradient-to-br from-orange-50 to-red-100 shadow-xl rounded-2xl p-6 border border-orange-200">
          <h3 className="text-lg font-bold text-orange-700 mb-2">Coût Total</h3>
          <p className="text-3xl font-bold text-orange-600">
            €{(indirectCosts.reduce((sum, c) => sum + c.value, 0) + directCosts.reduce((sum, c) => sum + c.totalCost, 0)).toFixed(2)}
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
                  Valeur (€)
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Valeur (CFA)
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
                    {cost.valueCFA ? `CFA ${cost.valueCFA.toLocaleString()}` : '—'}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-700">
                    {cost.description || '—'}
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

      {/* Direct costs filters */}
      {tab === 'direct' && (
        <div className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100">
          <div className="mb-4">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Filtres de dates pour les productions</h3>
            <p className="text-sm text-gray-600">
              {loadingProductions ? (
                <span className="text-blue-600">🔄 Rechargement des productions...</span>
              ) : startDate && endDate ? (
                `${filteredProductions.length} production(s) trouvée(s) pour la période du ${new Date(startDate).toLocaleDateString('fr-FR')} au ${new Date(endDate).toLocaleDateString('fr-FR')}`
              ) : (
                `${productions.length} production(s) au total`
              )}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Les charges directes sont automatiquement générées à partir des productions enregistrées
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date de début
              </label>
                               <div className="relative">
                                    <input
                   id="start-date-input"
                   type="date"
                   value={startDate}
                   onChange={(e) => setStartDate(e.target.value)}
                   className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                 />
                   <button
                     type="button"
                     onClick={() => {
                       const input = document.getElementById('start-date-input') as HTMLInputElement;
                       if (input) input.showPicker();
                     }}
                     className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                   >
                     <Calendar className="h-5 w-5" />
                   </button>
                 </div>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date de fin
              </label>
                               <div className="relative">
                                    <input
                   id="end-date-input"
                   type="date"
                   value={endDate}
                   onChange={(e) => setEndDate(e.target.value)}
                   className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                 />
                   <button
                     type="button"
                     onClick={() => {
                       const input = document.getElementById('end-date-input') as HTMLInputElement;
                       if (input) input.showPicker();
                     }}
                     className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                   >
                     <Calendar className="h-5 w-5" />
                   </button>
                 </div>
            </div>
            <div className="flex items-end">
              <button
                onClick={() => {
                  setStartDate('');
                  setEndDate('');
                }}
                className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
              >
                Réinitialiser
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Productions table (charges directes) */}
      {tab === 'direct' && (
        <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Productions (Charges directes)</h3>
            <p className="text-sm text-gray-600">Les charges directes sont calculées automatiquement à partir des productions</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gradient-to-r from-blue-50 to-blue-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Médicament
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Taille du lot
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Coût API
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Coût Excipients
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Coût Total
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Coût Unitaire
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Date de production
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredProductions.map((production) => (
                  <tr key={production.id} className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 transition-all duration-200">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-gray-900">
                        {production.medicineName || production.medicine_name}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {production.batchSize || production.batch_size} unités
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      €{(production.totalApiCost || production.total_api_cost || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      €{(production.totalExcipientsCost || production.total_excipients_cost || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-blue-600">
                      €{(production.totalCost || production.total_cost || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      €{((production.totalCost || production.total_cost || 0) / 1000000).toFixed(6)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {production.productionDate || (production.createdAt ? new Date(production.createdAt).toLocaleDateString('fr-FR') : new Date().toLocaleDateString('fr-FR'))}
                    </td>
                  </tr>
                ))}
                {filteredProductions.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                      <div className="text-sm">
                        {startDate && endDate 
                          ? `Aucune production trouvée pour la période du ${new Date(startDate).toLocaleDateString('fr-FR')} au ${new Date(endDate).toLocaleDateString('fr-FR')}.`
                          : 'Aucune production enregistrée. Les charges directes sont automatiquement générées à partir des productions.'
                        }
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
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