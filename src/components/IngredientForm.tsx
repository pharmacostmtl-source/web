import React, { useState } from 'react';
import { useData, Excipient } from '../contexts/DataContext';
import { X } from 'lucide-react';

interface IngredientFormProps {
  ingredient?: Excipient | null;
  onClose: () => void;
}

const IngredientForm: React.FC<IngredientFormProps> = ({ ingredient, onClose }) => {
  const { addExcipient, updateExcipient } = useData();
  const [formData, setFormData] = useState({
    name: ingredient?.name || '',
    dosage: ingredient?.dosage || 0,
    unit: ingredient?.unit || 'mg',
    pricePerKg: ingredient?.pricePerKg || 0,
    supplier: ingredient?.supplier || '',
    country: ingredient?.country || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (ingredient?.id) {
      updateExcipient(ingredient.id, {
        name: formData.name,
        pricePerKg: formData.pricePerKg,
        supplier: formData.supplier,
        country: formData.country,
        dosage: formData.dosage,
        unit: formData.unit,
      });
    } else {
      addExcipient({
        name: formData.name,
        pricePerKg: formData.pricePerKg,
        supplier: formData.supplier,
        country: formData.country,
        dosage: formData.dosage,
        unit: formData.unit,
      });
    }
    onClose();
  };

  // Sélectionner automatiquement le texte au clic
  const handleInputClick = (e: React.MouseEvent<HTMLInputElement>) => {
    (e.target as HTMLInputElement).select();
  };

  // Focus automatique sur le premier champ au montage
  React.useEffect(() => {
    const firstInput = document.querySelector('input[type="text"]') as HTMLInputElement;
    if (firstInput) {
      firstInput.focus();
      firstInput.select();
    }
  }, []);

  const handleChange = (field: keyof typeof formData, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">
            {ingredient?.id ? 'Modifier l\'ingrédient' : 'Ajouter un ingrédient'}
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
                Nom de l'ingrédient
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                onClick={handleInputClick}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
                placeholder="Nom de l'ingrédient"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Dosage
              </label>
              <div className="flex">
                <input
                  type="number"
                  value={formData.dosage}
                  onChange={(e) => handleChange('dosage', Number(e.target.value))}
                  onClick={handleInputClick}
                  className="w-full px-3 py-2 border border-gray-300 rounded-l-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                  placeholder="Dosage"
                />
                <select
                  value={formData.unit}
                  onChange={(e) => handleChange('unit', e.target.value)}
                  className="px-3 py-2 border border-l-0 border-gray-300 rounded-r-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="mg">mg</option>
                  <option value="g">g</option>
                  <option value="ml">ml</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Prix par kg (€)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.pricePerKg}
                onChange={(e) => handleChange('pricePerKg', Number(e.target.value))}
                onClick={handleInputClick}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
                placeholder="Prix par kg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fournisseur
              </label>
              <input
                type="text"
                value={formData.supplier}
                onChange={(e) => handleChange('supplier', e.target.value)}
                onClick={handleInputClick}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                
                placeholder="Fournisseur"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Pays d'origine
              </label>
              <input
                type="text"
                value={formData.country}
                onChange={(e) => handleChange('country', e.target.value)}
                onClick={handleInputClick}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                
                placeholder="Pays d'origine"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              {ingredient?.id ? 'Mettre à jour' : 'Ajouter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default IngredientForm;