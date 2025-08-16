import React, { useState, useEffect } from 'react';
import { useData, Excipient, Api } from '../contexts/DataContext';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import IngredientForm from '../components/IngredientForm';
import ApiForm from '../components/ApiForm';

const Ingredients: React.FC = () => {
  const { excipients, apis, deleteExcipient, deleteApi } = useData();
  const [tab, setTab] = useState<'api' | 'excipient'>('excipient');
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState<Excipient | null>(null);
  const [showApiForm, setShowApiForm] = useState(false);
  const [editingApi, setEditingApi] = useState<{id: string; name: string; dosage?: number; unit?: string; pricePerKg?: number} | null>(null);
  const [localApis, setLocalApis] = useState<Api[]>([]);
  const [localExcipients, setLocalExcipients] = useState<Excipient[]>([]);

  // Synchroniser les données locales avec le contexte
  useEffect(() => {
    setLocalApis(apis);
  }, [apis]);

  useEffect(() => {
    setLocalExcipients(excipients);
  }, [excipients]);

  const list = tab === 'api' ? (localApis as any[]) : (localExcipients as any[]);
  const filteredIngredients = (list || []).filter((item) => {
    const query = (searchTerm || '').toLowerCase();
    const name = (item.name || '').toLowerCase();
    if (tab === 'api') {
      return name.includes(query);
    }
    const supplier = (item.supplier || '').toLowerCase();
    const country = (item.country || '').toLowerCase();
    return name.includes(query) || supplier.includes(query) || country.includes(query);
  });
  
  // Forcer le re-rendu quand refreshKey change
  useEffect(() => {
    // Cet effet se déclenche à chaque changement de refreshKey
  }, []);

  const handleEdit = (ingredient: Excipient) => {
    setEditingIngredient(ingredient);
    setShowForm(true);
  };
  const handleEditApi = (api: Api) => {
    setEditingApi({ id: api.id, name: api.name, dosage: api.dosage, unit: api.unit, pricePerKg: api.pricePerKg });
    setShowApiForm(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm(tab === 'api' ? "Supprimer cette API ?" : 'Supprimer cet excipient ?')) {
      if (tab === 'api') {
        deleteApi(id);
      } else {
        deleteExcipient(id);
      }
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingIngredient(null);
  };

  const handleCloseApiForm = () => {
    setShowApiForm(false);
    setEditingApi(null);
    // Forcer la synchronisation des données locales
    setLocalApis([...apis]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des Ingrédients</h1>
          <p className="text-gray-600">Gérez votre base de données d'ingrédients actifs</p>
        </div>
        <button
          onClick={() => (tab==='api' ? setShowApiForm(true) : setShowForm(true))}
          className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-semibold rounded-xl shadow-lg text-white bg-gradient-to-r from-teal-600 to-green-600 hover:from-teal-700 hover:to-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-all duration-200"
        >
          <Plus className="h-4 w-4 mr-2" />
          {tab==='api' ? 'Ajouter une API' : 'Ajouter un ingrédient'}
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white shadow-lg rounded-2xl p-4 border border-gray-100">
        <div className="flex gap-2">
          <button onClick={() => setTab('api')} className={`px-4 py-2 rounded-lg ${tab==='api' ? 'bg-teal-600 text-white' : 'bg-gray-100 text-gray-700'}`}>A.P.I.</button>
          <button onClick={() => setTab('excipient')} className={`px-4 py-2 rounded-lg ${tab==='excipient' ? 'bg-teal-600 text-white' : 'bg-gray-100 text-gray-700'}`}>Excipient</button>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-teal-500 h-5 w-5" />
          <input
            type="text"
            placeholder={tab==='api' ? 'Rechercher une API...' : 'Rechercher par nom, fournisseur ou pays...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
          />
        </div>
      </div>

      {/* Ingredients List (Excipient tab keeps current UI) */}
      <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-teal-50 to-green-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">{tab==='api' ? 'API' : 'Ingrédient'}</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Dosage</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Prix/kg</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">{tab==='api' ? '—' : 'Fournisseur'}</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">{tab==='api' ? '—' : 'Pays'}</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredIngredients.map((ingredient) => (
                <tr key={ingredient.id} className="hover:bg-gradient-to-r hover:from-teal-50 hover:to-green-50 transition-all duration-200">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-bold text-gray-900">
                      {ingredient.name}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {ingredient.dosage ?? 0} {ingredient.unit || ''}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                    €{Number(ingredient.pricePerKg ?? 0).toFixed(2)}
                  </td>
                  {tab==='api' ? <td className="px-6 py-4" /> : (
                    <>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{ingredient.supplier}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{ingredient.country}</td>
                    </>
                  )}
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => (tab==='api' ? handleEditApi(ingredient as any) : handleEdit(ingredient as any))}
                        className="p-2 text-teal-600 hover:text-teal-900 hover:bg-teal-50 rounded-lg transition-all duration-200"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(ingredient.id)}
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

      {/* Form Modal */}
      {showForm && tab==='excipient' && (
        <IngredientForm
          ingredient={editingIngredient}
          onClose={handleCloseForm}
        />
      )}
      {showApiForm && tab==='api' && (
        <ApiForm api={editingApi} onClose={handleCloseApiForm} />
      )}
    </div>
  );
};

export default Ingredients;