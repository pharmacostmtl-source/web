import React, { useState } from 'react';
import { useData, IndirectCost } from '../contexts/DataContext';
import { X } from 'lucide-react';

interface CostFormProps {
  cost?: IndirectCost | null;
  onClose: () => void;
}

const CostForm: React.FC<CostFormProps> = ({ cost, onClose }) => {
  const { addIndirectCost, updateIndirectCost } = useData();
  const [formData, setFormData] = useState({
    category: cost?.category || 'fixed' as const,
    name: cost?.name || '',
    value: cost?.value || 0,
    unit: cost?.unit || 'EUR',
    description: cost?.description || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cost?.id) {
      updateIndirectCost(cost.id, formData);
    } else {
      addIndirectCost(formData);
    }
    onClose();
  };

  const handleChange = (field: keyof typeof formData, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const categoryOptions = [
    { value: 'fixed', label: 'Coûts Fixes' },
    { value: 'variable', label: 'Coûts Variables' },
    { value: 'packaging', label: 'Conditionnement' },
    { value: 'quality', label: 'Contrôle Qualité' },
    { value: 'regulatory', label: 'Réglementaire' }
  ];

  const unitOptions = [
    { value: 'EUR', label: 'EUR' },
    { value: 'EUR/jour', label: 'EUR/jour' },
    { value: 'EUR/unité', label: 'EUR/unité' },
    { value: 'EUR/lot', label: 'EUR/lot' },
    { value: 'EUR/kg', label: 'EUR/kg' },
    { value: 'EUR/an', label: 'EUR/an' }
  ];

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">
            {cost?.id ? 'Modifier le coût' : 'Ajouter un coût'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Catégorie
              </label>
              <select
                value={formData.category}
                onChange={(e) => handleChange('category', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              >
                {categoryOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nom du coût
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Valeur
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.value}
                onChange={(e) => handleChange('value', Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Unité
              </label>
              <select
                value={formData.unit}
                onChange={(e) => handleChange('unit', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              >
                {unitOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
            >
              {cost?.id ? 'Mettre à jour' : 'Ajouter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CostForm;