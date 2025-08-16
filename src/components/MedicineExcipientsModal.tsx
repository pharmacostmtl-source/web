import React, { useEffect, useMemo, useState } from "react";
import { useData, Excipient, Api } from '../contexts/DataContext';

// ================== Types ==================
export type IngredientType = "api" | "excipient";

export interface Ingredient {
  id: string;
  name: string;
  type: IngredientType; // "api" | "excipient"
  dosage?: number; // par unité (mg, g, mL selon unit)
  unit?: string; // mg | g | mL | etc.
  pricePerKg?: number; // optionnel, affichage
  supplier?: string;
  country?: string;
}

interface Props {
  medicineId: string;
  medicineName: string;
  onClose: () => void;
}

// ================== Composant ==================
const MedicineExcipientsModal: React.FC<Props> = ({
  medicineId,
  medicineName,
  onClose,
}) => {
  const { getMedicineExcipients, setMedicineExcipients, addDirectCost, apis, excipients, directCosts, updateDirectCost } = useData();
  
  // API sélectionné (unique dans la majorité des cas)
  const [selectedApiId, setSelectedApiId] = useState<string>("");
  
  // Dosage de l'API sélectionnée
  const [apiDosage, setApiDosage] = useState<number>(0);
  const [apiUnit, setApiUnit] = useState<string>("mg");

  // Excipients choisis (avec dosage et unité)
  const [chosenExcipients, setChosenExcipients] = useState<
    Record<string, { dosage: number; unit: string }>
  >({});

  // Hydrate l'état à l'ouverture
  useEffect(() => {
    (async () => {
      const rows = await getMedicineExcipients(medicineId);
      console.log('🔍 Modal - Rows from getMedicineExcipients:', rows);
      
      // Traiter les données reçues
      const apiRow = rows.find(r => r.type === 'api');
      if (apiRow) {
        setSelectedApiId(apiRow.id);
        setApiDosage(apiRow.dosage ?? 0);
        setApiUnit(apiRow.unit ?? 'mg');
      }
      
      const excInit: Record<string, { dosage: number; unit: string }> = {};
      rows.filter(r => r.type === 'excipient').forEach((e) => {
        excInit[e.id] = {
          dosage: e.dosage ?? 0,
          unit: e.unit ?? 'mg',
        };
      });
      setChosenExcipients(excInit);
    })();
  }, [medicineId, getMedicineExcipients]);

  // Listes filtrées (sécurité si les données reçues mélangent les types)
  const onlyApis = useMemo(() => apis.map(api => ({
    id: api.id,
    name: api.name,
    type: 'api' as const,
    dosage: api.dosage || 0,
    unit: api.unit || 'mg',
    pricePerKg: api.pricePerKg,
    supplier: api.supplier,
    country: api.country
  })), [apis]);
  
  const onlyExcipients = useMemo(() => {
    console.log('🔍 Modal - Excipients reçus:', excipients);
    return excipients.map(exc => ({
      id: exc.id,
      name: exc.name,
      type: 'excipient' as const,
      dosage: exc.dosage || 0,
      unit: exc.unit || 'mg',
      pricePerKg: exc.pricePerKg,
      supplier: exc.supplier,
      country: exc.country
    }));
  }, [excipients]);

  const isExcipientChecked = (id: string) => id in chosenExcipients;

  const toggleExcipient = (ing: Ingredient, checked: boolean) => {
    setChosenExcipients((prev) => {
      const next = { ...prev };
      if (checked) {
        if (!next[ing.id]) {
          next[ing.id] = {
            dosage: ing.dosage ?? 0,
            unit: ing.unit || "mg",
          };
        }
      } else {
        delete next[ing.id];
      }
      return next;
    });
  };

  const updateExcipientField = (
    id: string,
    field: "dosage" | "unit",
    value: string
  ) => {
    setChosenExcipients((prev) => {
      const next = { ...prev };
      if (!next[id]) return prev;
      if (field === "dosage") {
        const num = Number(value);
        next[id].dosage = isNaN(num) ? 0 : num;
      } else {
        next[id].unit = value || "mg";
      }
      return next;
    });
  };

  const handleSave = async () => {
    try {
      console.log('🔄 Début de la sauvegarde...');
      
      const selected = [
        ...(selectedApiId ? [{ 
          id: selectedApiId, 
          dosage: apiDosage, 
          unit: apiUnit, 
          type: 'api' as const 
        }] : []),
        ...Object.entries(chosenExcipients).map(([id, v]) => ({
          id,
          dosage: v.dosage ?? 0,
          unit: v.unit || 'mg',
          type: 'excipient' as const
        }))
      ];
      
      console.log('📝 Ingrédients sélectionnés:', selected);
      
      // Sauvegarder les ingrédients du médicament
      console.log('💾 Sauvegarde des ingrédients...');
      await setMedicineExcipients(medicineId, selected as any);
      console.log('✅ Ingrédients sauvegardés');
      
      // Calculer le coût total des ingrédients
      let apiCost = 0;
      let excipientsCost = 0;
      
      // Coût de l'API
      if (selectedApiId) {
        const selectedApi = onlyApis.find(a => a.id === selectedApiId);
        if (selectedApi && selectedApi.pricePerKg) {
          // Convertir le dosage en kg pour le calcul
          const dosageInKg = apiDosage / 1000; // mg -> kg
          apiCost = selectedApi.pricePerKg * dosageInKg;
          console.log(`💰 Coût API: ${apiCost}€ (${selectedApi.pricePerKg}€/kg × ${dosageInKg}kg)`);
        }
      }
      
      // Coût des excipients
      Object.entries(chosenExcipients).forEach(([id, v]) => {
        const excipient = onlyExcipients.find(e => e.id === id);
        if (excipient && excipient.pricePerKg) {
          // Convertir le dosage en kg pour le calcul
          const dosageInKg = v.dosage / 1000; // mg -> kg
          excipientsCost += excipient.pricePerKg * dosageInKg;
          console.log(`💰 Coût ${excipient.name}: ${excipient.pricePerKg * dosageInKg}€`);
        }
      });
      
      const totalCost = apiCost + excipientsCost;
      console.log(`💰 Coût total: ${totalCost}€ (API: ${apiCost}€ + Excipients: ${excipientsCost}€)`);
      
      // Vérifier si le médicament existe déjà dans les coûts directs
      if (totalCost > 0) {
        const existingCost = directCosts.find(cost => cost.medicineId === medicineId);
        
        if (existingCost) {
          // Mettre à jour le coût existant
          console.log('🔄 Mise à jour du coût existant...');
          await updateDirectCost(existingCost.id, {
            apiCost,
            excipientsCost,
            totalCost,
            unit: '€/unité'
          });
          console.log('✅ Coût mis à jour');
        } else {
          // Ajouter un nouveau coût direct
          console.log('➕ Ajout d\'un nouveau coût direct...');
          await addDirectCost({
            medicineId,
            medicineName,
            apiCost,
            excipientsCost,
            totalCost,
            unit: '€/unité'
          });
          console.log('✅ Nouveau coût ajouté');
        }
      } else {
        console.log('⚠️ Aucun coût à enregistrer (total = 0)');
      }
      
      console.log('🎉 Sauvegarde terminée avec succès');
      onClose();
    } catch (error) {
      console.error('❌ Erreur lors de la sauvegarde:', error);
      // Afficher l'erreur à l'utilisateur
      const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
      alert(`Erreur lors de la sauvegarde: ${errorMessage}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-[92vw] max-w-5xl rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Ingrédients pour : {medicineName}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        {/* Corps */}
        <div className="px-6 pb-4 pt-5">
          {/* Sélecteur d'API avec dosage */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              A.P.I. (Ingrédient Pharmaceutique Actif)
            </label>
            <div className="flex flex-col gap-3 md:flex-row md:items-end">
              <div className="flex-1">
                <select
                  className="w-full rounded-lg border px-3 py-2"
                  value={selectedApiId}
                  onChange={(e) => setSelectedApiId(e.target.value)}
                >
                  <option value="">— Sélectionner un A.P.I. —</option>
                  {onlyApis.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} {a.pricePerKg ? `(€${a.pricePerKg.toLocaleString()}/kg)` : ''}
                    </option>
                  ))}
                </select>
              </div>
              
              {selectedApiId && (
                <>
                  <div className="w-32">
                    <label className="mb-1 block text-xs text-gray-600">Dosage</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      className="w-full rounded-lg border px-3 py-2"
                      value={apiDosage}
                      onChange={(e) => setApiDosage(Number(e.target.value) || 0)}
                      placeholder="0"
                    />
                  </div>
                  
                  <div className="w-24">
                    <label className="mb-1 block text-xs text-gray-600">Unité</label>
                    <select
                      className="w-full rounded-lg border px-3 py-2"
                      value={apiUnit}
                      onChange={(e) => setApiUnit(e.target.value)}
                    >
                      {(["mg", "g", "mL", "%"] as const).map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  {/* Affichage du prix de l'API sélectionnée */}
                  <div className="w-32">
                    <label className="mb-1 block text-xs text-gray-600">Prix/kg</label>
                    <div className="px-3 py-2 bg-gray-50 rounded-lg border text-sm font-medium text-gray-700">
                      {(() => {
                        const selectedApi = onlyApis.find(a => a.id === selectedApiId);
                        return selectedApi?.pricePerKg 
                          ? `€${selectedApi.pricePerKg.toLocaleString()}/kg`
                          : '€0.00/kg';
                      })()}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Onglet Excipients uniquement */}
          <div className="mb-4">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-sm font-medium text-gray-700">
                Excipients ({onlyExcipients.length})
              </h4>
              
              {/* Boutons Sélectionner/Désélectionner tous */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const allSelected: Record<string, { dosage: number; unit: string }> = {};
                    onlyExcipients.forEach(exc => {
                      allSelected[exc.id] = { dosage: 0, unit: 'mg' };
                    });
                    setChosenExcipients(allSelected);
                  }}
                  className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Sélectionner tous
                </button>
                <button
                  type="button"
                  onClick={() => setChosenExcipients({})}
                  className="rounded-lg bg-gray-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                >
                  Désélectionner tous
                </button>
              </div>
            </div>
            
            <div className="rounded-xl border">
              <div className="grid grid-cols-12 gap-2 border-b bg-gray-50 px-3 py-2 text-xs font-medium text-gray-600">
                <div className="col-span-1">Utiliser</div>
                <div className="col-span-3">Nom</div>
                <div className="col-span-2">Dosage</div>
                <div className="col-span-1">Unité</div>
                <div className="col-span-2 text-right">Prix/kg</div>
                <div className="col-span-2">Fournisseur</div>
                <div className="col-span-1">Pays</div>
              </div>
              <div className="max-h-[38vh] overflow-auto">
                {onlyExcipients.map((ex) => {
                  const checked = isExcipientChecked(ex.id);
                  const current = chosenExcipients[ex.id];
                  return (
                    <div key={ex.id} className="grid grid-cols-12 items-center gap-2 px-3 py-2 text-sm">
                      <div className="col-span-1">
                        <input
                          type="checkbox"
                          className="h-4 w-4"
                          checked={checked}
                          onChange={(e) => toggleExcipient(ex, e.target.checked)}
                          aria-label={`Utiliser ${ex.name}`}
                        />
                      </div>
                      <div className="col-span-3 font-medium">{ex.name}</div>
                      <div className="col-span-2">
                        <input
                          type="number"
                          step="0.01"
                          className="w-full rounded-md border px-2 py-1 disabled:bg-gray-100"
                          value={checked ? current?.dosage ?? 0 : 0}
                          onChange={(e) =>
                            updateExcipientField(ex.id, "dosage", e.target.value)
                          }
                          disabled={!checked}
                        />
                      </div>
                      <div className="col-span-1">
                        <select
                          className="w-full rounded-md border px-2 py-1 disabled:bg-gray-100"
                          value={checked ? current?.unit ?? ex.unit ?? "mg" : ex.unit ?? "mg"}
                          onChange={(e) =>
                            updateExcipientField(ex.id, "unit", e.target.value)
                          }
                          disabled={!checked}
                        >
                          {(["mg", "g", "mL", "%"] as const).map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-span-2 text-right">
                        {ex.pricePerKg !== undefined && ex.pricePerKg !== null 
                          ? `${ex.pricePerKg.toLocaleString()} / kg` 
                          : "—"}
                      </div>
                      <div className="col-span-2">{ex.supplier || "—"}</div>
                      <div className="col-span-1">{ex.country || "—"}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t px-6 py-4">
          <button
            className="rounded-lg border px-4 py-2 text-gray-700 hover:bg-gray-50"
            onClick={onClose}
          >
            Annuler
          </button>
          <button
            className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700"
            onClick={handleSave}
          >
            {directCosts.find(cost => cost.medicineId === medicineId) ? 'Mettre à jour' : 'Enregistrer'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MedicineExcipientsModal;


