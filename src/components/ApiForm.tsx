import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { X } from 'lucide-react';

interface ApiFormProps {
  api?: { id: string; name: string; dosage?: number; unit?: string; pricePerKg?: number } | null;
  onClose: () => void;
}

const ApiForm: React.FC<ApiFormProps> = ({ api, onClose }) => {
  const { addApi, updateApi } = useData();
  const [formData, setFormData] = useState({
    name: api?.name || '',
    dosage: api?.dosage ?? 0,
    unit: api?.unit || 'mg',
    pricePerKg: api?.pricePerKg ?? 0,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (api?.id) {
      await updateApi(api.id, formData);
    } else {
      await addApi(formData as any);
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

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-lg shadow-lg rounded-md bg-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">
            {api?.id ? 'Modifier l\'API' : 'Ajouter une API'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom de l'API</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              onClick={handleInputClick}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="Ex: Paracétamol, Amoxicilline..."
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Dosage</label>
            <div className="flex">
              <input
                type="number"
                value={formData.dosage}
                onChange={(e) => setFormData({ ...formData, dosage: Number(e.target.value) })}
                onClick={handleInputClick}
                className="w-full px-3 py-2 border border-gray-300 rounded-l-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                placeholder="0"
                min="0"
                step="0.01"
                required
              />
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="px-3 py-2 border border-l-0 border-gray-300 rounded-r-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              >
                <option value="mg">mg</option>
                <option value="g">g</option>
              </select>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prix par kg (€)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.pricePerKg}
              onChange={(e) => setFormData({ ...formData, pricePerKg: Number(e.target.value) })}
              onClick={handleInputClick}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="0.00"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button type="button" onClick={onClose} className="px-4 py-2 border rounded-md">Annuler</button>
            <button type="submit" className="px-4 py-2 bg-teal-600 text-white rounded-md">{api?.id ? 'Mettre à jour' : 'Ajouter'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApiForm;


