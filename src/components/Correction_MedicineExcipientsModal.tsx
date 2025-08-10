import React, { useEffect, useMemo, useState } from "react";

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

export interface Medicine {
  id: string;
  name: string;
  strength?: string; // ex: 500mg
}

export interface InitialSelected {
  apiId?: string | null;
  // détail des excipients avec dosage & unité si existants
  excipients?: Array<{ id: string; dosage?: number; unit?: string }>; 
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  medicine: Medicine;
  /** Liste des A.P.I. possibles */
  apis: Ingredient[]; // type === 'api'
  /** Liste des excipients possibles */
  excipients: Ingredient[]; // type === 'excipient'
  /** Sélections initiales (édition) */
  initialSelected?: InitialSelected;
  /** Callback de sauvegarde */
  onSave: (payload: {
    apiId: string | null;
    excipients: Array<{ id: string; dosage: number; unit: string }>;
  }) => void;
}

// ================== Composant ==================
const MedicineExcipientsModal: React.FC<Props> = ({
  isOpen,
  onClose,
  medicine,
  apis,
  excipients,
  initialSelected,
  onSave,
}) => {
  // IMPORTANT: tabs au SINGULIER pour matcher item.type
  const [activeTab, setActiveTab] = useState<IngredientType>("excipient");

  // API sélectionné (unique dans la majorité des cas)
  const [selectedApiId, setSelectedApiId] = useState<string>("");

  // Excipients choisis (avec dosage et unité)
  const [chosenExcipients, setChosenExcipients] = useState<
    Record<string, { dosage: number; unit: string }>
  >({});

  // Hydrate l'état à l'ouverture
  useEffect(() => {
    if (!isOpen) return;

    // API initial
    const apiInit = initialSelected?.apiId ?? "";
    setSelectedApiId(apiInit || "");

    // Excipients init
    const excInit: Record<string, { dosage: number; unit: string }> = {};
    (initialSelected?.excipients || []).forEach((e) => {
      excInit[e.id] = {
        dosage: e.dosage ?? 0,
        unit: e.unit ?? (excipients.find((x) => x.id === e.id)?.unit || "mg"),
      };
    });
    setChosenExcipients(excInit);

    // Par défaut, on affiche l'onglet excipient pour la checklist visible
    setActiveTab("excipient");
  }, [isOpen]);

  // Listes filtrées (sécurité si les données reçues mélangent les types)
  const onlyApis = useMemo(() => apis.filter((a) => a.type === "api"), [apis]);
  const onlyExcipients = useMemo(
    () => excipients.filter((e) => e.type === "excipient"),
    [excipients]
  );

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

  const handleSave = () => {
    const payload = {
      apiId: selectedApiId || null,
      excipients: Object.entries(chosenExcipients).map(([id, v]) => ({
        id,
        dosage: v.dosage ?? 0,
        unit: v.unit || "mg",
      })),
    };
    onSave(payload);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-[92vw] max-w-5xl rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Ingrédients pour : {medicine?.name}
              {medicine?.strength ? ` ${medicine.strength}` : ""}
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
          {/* Sélecteur d'API */}
          <div className="mb-5">
            <label className="mb-1 block text-sm font-medium text-gray-700">
              A.P.I.
            </label>
            <select
              className="w-full rounded-lg border px-3 py-2 md:w-1/2"
              value={selectedApiId}
              onChange={(e) => setSelectedApiId(e.target.value)}
            >
              <option value="">— Sélectionner un A.P.I. —</option>
              {onlyApis.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          {/* Onglets */}
          <div className="mb-4 flex gap-2">
            <button
              onClick={() => setActiveTab("api")}
              className={`rounded-xl px-3 py-1 text-sm ${
                activeTab === "api"
                  ? "bg-white text-blue-600 shadow-sm border"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              A.P.I. ({onlyApis.length})
            </button>
            <button
              onClick={() => setActiveTab("excipient")}
              className={`rounded-xl px-3 py-1 text-sm ${
                activeTab === "excipient"
                  ? "bg-white text-blue-600 shadow-sm border"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Excipients ({onlyExcipients.length})
            </button>
          </div>

          {/* Contenu des onglets */}
          {activeTab === "api" ? (
            <div className="rounded-xl border">
              <div className="grid grid-cols-12 gap-2 border-b bg-gray-50 px-3 py-2 text-xs font-medium text-gray-600">
                <div className="col-span-6">Nom</div>
                <div className="col-span-2 text-right">Prix/kg</div>
                <div className="col-span-2">Fournisseur</div>
                <div className="col-span-2">Pays</div>
              </div>
              <div className="max-h-[38vh] overflow-auto">
                {onlyApis.map((api) => (
                  <div
                    key={api.id}
                    className={`grid grid-cols-12 items-center gap-2 px-3 py-2 text-sm ${
                      selectedApiId === api.id ? "bg-blue-50" : ""
                    }`}
                  >
                    <div className="col-span-6 flex items-center gap-3">
                      <input
                        type="radio"
                        name="api"
                        checked={selectedApiId === api.id}
                        onChange={() => setSelectedApiId(api.id)}
                        className="h-4 w-4"
                        aria-label={`Choisir ${api.name}`}
                      />
                      <span className="font-medium">{api.name}</span>
                    </div>
                    <div className="col-span-2 text-right">
                      {api.pricePerKg ? `${api.pricePerKg.toLocaleString()} / kg` : "—"}
                    </div>
                    <div className="col-span-2">{api.supplier || "—"}</div>
                    <div className="col-span-2">{api.country || "—"}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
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
                        {ex.pricePerKg ? `${ex.pricePerKg.toLocaleString()} / kg` : "—"}
                      </div>
                      <div className="col-span-2">{ex.supplier || "—"}</div>
                      <div className="col-span-1">{ex.country || "—"}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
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
            Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
};

export default MedicineExcipientsModal;
