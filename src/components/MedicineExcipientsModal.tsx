import React, { useEffect, useState } from 'react';
import { useData, Excipient, Api } from '../contexts/DataContext';

interface Props {
  medicineId: string;
  medicineName: string;
  onClose: () => void;
}

interface MedicineIngredient {
  id: string;
  name: string;
  type: 'api' | 'excipient';
  dosage: number;
  unit: string;
  isUsed: boolean;
  pricePerKg?: number;
  supplier?: string;
  country?: string;
}

const MedicineExcipientsModal: React.FC<Props> = ({ medicineId, medicineName, onClose }) => {
  const { getMedicineExcipients, setMedicineExcipients, apis, excipients } = useData();
  const [items, setItems] = useState<MedicineIngredient[]>([]);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'apis' | 'excipients'>('apis');

  useEffect(() => {
    (async () => {
      const rows = await getMedicineExcipients(medicineId);
      setItems(rows);
    })();
  }, [medicineId, getMedicineExcipients]);

  // Combiner APIs et Excipients pour l'affichage
  const allIngredients: MedicineIngredient[] = [
    ...apis.map(api => ({
      id: api.id,
      name: api.name,
      type: 'api' as const,
      dosage: api.dosage || 0,
      unit: api.unit || 'mg',
      isUsed: items.find(item => item.id === api.id && item.type === 'api')?.isUsed || false,
      pricePerKg: api.pricePerKg,
      supplier: api.supplier,
      country: api.country
    })),
    ...excipients.map(exc => ({
      id: exc.id,
      name: exc.name,
      type: 'excipient' as const,
      dosage: exc.dosage || 0,
      unit: exc.unit || 'mg',
      isUsed: items.find(item => item.id === exc.id && item.type === 'excipient')?.isUsed || false,
      pricePerKg: exc.pricePerKg,
      supplier: exc.supplier,
      country: exc.country
    }))
  ];

  const filteredIngredients = allIngredients.filter(item => item.type === activeTab);

  const toggle = (id: string, type: 'api' | 'excipient') => {
    setItems(prev => {
      const existing = prev.find(item => item.id === id && item.type === type);
      if (existing) {
        return prev.map(item => 
          item.id === id && item.type === type 
            ? { ...item, isUsed: !item.isUsed } 
            : item
        );
      } else {
        const ingredient = allIngredients.find(item => item.id === id && item.type === type);
        if (ingredient) {
          return [...prev, { ...ingredient, isUsed: true }];
        }
      }
      return prev;
    });
  };

  const changeDosage = (id: string, type: 'api' | 'excipient', value: number) => {
    setItems(prev => {
      const existing = prev.find(item => item.id === id && item.type === type);
      if (existing) {
        return prev.map(item => 
          item.id === id && item.type === type 
            ? { ...item, dosage: value } 
            : item
        );
      } else {
        const ingredient = allIngredients.find(item => item.id === id && item.type === type);
        if (ingredient) {
          return [...prev, { ...ingredient, dosage: value, isUsed: true }];
        }
      }
      return prev;
    });
  };

  const changeUnit = (id: string, type: 'api' | 'excipient', unit: string) => {
    setItems(prev => {
      const existing = prev.find(item => item.id === id && item.type === type);
      if (existing) {
        return prev.map(item => 
          item.id === id && item.type === type 
            ? { ...item, unit } 
            : item
        );
      } else {
        const ingredient = allIngredients.find(item => item.id === id && item.type === type);
        if (ingredient) {
          return [...prev, { ...ingredient, unit, isUsed: true }];
        }
      }
      return prev;
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      const selected = items.filter(e => e.isUsed).map(e => ({ 
        id: e.id, 
        dosage: e.dosage ?? 0, 
        unit: e.unit || 'mg',
        type: e.type
      }));
      await setMedicineExcipients(medicineId, selected as any);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Ingrédients pour: {medicineName}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">×</button>
        </div>
        
        {/* Onglets */}
        <div className="flex space-x-1 mb-4 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('apis')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'apis'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            A.P.I. ({apis.length})
          </button>
          <button
            onClick={() => setActiveTab('excipients')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'excipients'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Excipients ({excipients.length})
          </button>
        </div>

        <div className="max-h-[60vh] overflow-auto border rounded-xl">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Utiliser</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dosage</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unité</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prix/kg</th>
                {activeTab === 'excipients' && (
                  <>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fournisseur</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pays</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredIngredients.map(item => (
                <tr key={`${item.type}-${item.id}`}>
                  <td className="px-4 py-3">
                    <input 
                      type="checkbox" 
                      checked={!!items.find(i => i.id === item.id && i.type === item.type)?.isUsed} 
                      onChange={() => toggle(item.id, item.type)} 
                    />
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    <input 
                      type="number" 
                      className="w-28 border rounded-lg px-2 py-1" 
                      value={Number(items.find(i => i.id === item.id && i.type === item.type)?.dosage ?? item.dosage ?? 0)} 
                      onChange={(ev) => changeDosage(item.id, item.type, Number(ev.target.value))} 
                    />
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    <select 
                      className="w-20 border rounded-lg px-2 py-1"
                      value={items.find(i => i.id === item.id && i.type === item.type)?.unit ?? item.unit ?? 'mg'}
                      onChange={(ev) => changeUnit(item.id, item.type, ev.target.value)}
                    >
                      <option value="mg">mg</option>
                      <option value="g">g</option>
                      <option value="kg">kg</option>
                      <option value="ml">ml</option>
                      <option value="l">l</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">€{Number(item.pricePerKg ?? 0).toFixed(2)}</td>
                  {activeTab === 'excipients' && (
                    <>
                      <td className="px-4 py-3 text-sm text-gray-700">{item.supplier}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{item.country}</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="mt-4 flex justify-end gap-3">
          <button className="px-4 py-2 rounded-lg border" onClick={onClose}>Annuler</button>
          <button className="px-4 py-2 rounded-lg bg-teal-600 text-white" onClick={save} disabled={saving}>
            {saving ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MedicineExcipientsModal;


