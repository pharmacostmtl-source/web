import React, { useState, useEffect } from 'react';
import { useData, Medicine, Excipient, Api } from '../contexts/DataContext';
import { Plus, Edit2, Trash2, Search, Calculator, Save, Eye, X, FlaskConical, Calendar } from 'lucide-react';

interface ProductionItem {
   id: string;
   medicineId: string;
   medicineName: string;
   productionDate?: string;
   apis: Array<{
     id: string;
     name: string;
     dosage: number;
     unit: string;
     pricePerKg: number;
     cost: number;
   }>;
   excipients: Array<{
     id: string;
     name: string;
     dosage: number;
     unit: string;
     pricePerKg: number;
     cost: number;
   }>;
   totalApiCost: number;
   totalExcipientsCost: number;
   totalCost: number;
   batchSize: number;
   unitCost: number;
   createdAt: Date;
   updatedAt: Date;
 }

const Production: React.FC = () => {
  const { medicines, apis, excipients } = useData();
  const [productions, setProductions] = useState<ProductionItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingProduction, setEditingProduction] = useState<ProductionItem | null>(null);
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const [selectedApis, setSelectedApis] = useState<Array<{id: string; dosage: number; unit: string}>>([]);
  const [selectedExcipients, setSelectedExcipients] = useState<Array<{id: string; dosage: number; unit: string}>>([]);
     const [batchSize, setBatchSize] = useState<number>(1000);
   const [productionDate, setProductionDate] = useState<string>(() => {
     // Initialiser avec la date du jour
     const today = new Date();
     return today.toISOString().split('T')[0];
   });
   const [showExcipientsModal, setShowExcipientsModal] = useState(false);
   const [totalExcipientsCost, setTotalExcipientsCost] = useState<number>(0);

     // Charger les productions existantes depuis l'API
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

  const filteredProductions = productions.filter((production) => {
    const query = searchTerm.toLowerCase();
         const medicineName = production.medicineName || production.medicine_name;
    return medicineName && medicineName.toLowerCase().includes(query);
  });

     const handleNewProduction = () => {
     setSelectedMedicine(null);
     setSelectedApis([]);
     setSelectedExcipients([]);
     setBatchSize(1000);
     // Définir la date du jour par défaut
     const today = new Date();
     const formattedDate = today.toISOString().split('T')[0];
     setProductionDate(formattedDate);
     setShowForm(true);
   };

     const handleEdit = async (production: ProductionItem) => {
    try {
             // Récupérer les détails complets de la production depuis l'API
             const response = await fetch(`http://localhost:3001/api/dosages/${production.id}`);
      if (response.ok) {
        const dosageDetails = await response.json();
        
                 setEditingProduction(dosageDetails);
        
        // Trouver le médicament par son nom si l'ID ne correspond pas
        let medicine = medicines.find(m => m.id === dosageDetails.medicine_id);
        if (!medicine) {
          // Fallback : chercher par le nom du médicament
          medicine = medicines.find(m => m.name === dosageDetails.medicine_name);
        }
        setSelectedMedicine(medicine);
        
        // Charger les APIs avec tous leurs détails
        if (dosageDetails.apis && dosageDetails.apis.length > 0) {
          setSelectedApis(dosageDetails.apis.map((api: any) => ({ 
            id: api.ingredient_id, 
            dosage: api.dosage, 
            unit: api.unit 
          })));
        } else {
          setSelectedApis([]);
        }
        
                 // Charger les excipients avec tous leurs détails
         if (dosageDetails.excipients && dosageDetails.excipients.length > 0) {
           setSelectedExcipients(dosageDetails.excipients.map((exc: any) => ({ 
             id: exc.ingredient_id, 
             dosage: exc.dosage, 
             unit: exc.unit 
           })));
           
           // Recalculer le coût total des excipients en utilisant les noms
           const totalCost = dosageDetails.excipients.reduce((sum: number, exc: any) => {
             // Chercher l'excipient par son nom si l'ID ne correspond pas
             let excData = excipients.find(e => e.id === exc.ingredient_id);
             if (!excData && exc.ingredient_name) {
               excData = excipients.find(e => e.name === exc.ingredient_name);
             }
             return sum + ((excData?.pricePerKg || 0) * (exc.dosage / 1000));
           }, 0);
           setTotalExcipientsCost(totalCost);
         } else {
           setSelectedExcipients([]);
           setTotalExcipientsCost(0);
         }
        
                 const batchSize = dosageDetails.batch_size || 1000;
         setBatchSize(batchSize);
         
         // Charger la date de production
         if (dosageDetails.production_date) {
           setProductionDate(dosageDetails.production_date);
         } else if (dosageDetails.created_at) {
           setProductionDate(new Date(dosageDetails.created_at).toISOString().split('T')[0]);
         } else {
           // Fallback sur la date du jour
           const today = new Date();
           setProductionDate(today.toISOString().split('T')[0]);
         }
         
         setShowForm(true);
      }
    } catch (error) {
             console.error('Erreur lors du chargement des détails de la production:', error);
             // Fallback sur les données de base si l'API échoue
       setEditingProduction(production);
               const medicineId = production.medicineId || production.medicine_id;
      setSelectedMedicine(medicines.find(m => m.id === medicineId) || null);
      setSelectedApis([]);
             setSelectedExcipients([]);
       setTotalExcipientsCost(0);
       const batchSize = production.batchSize || production.batch_size || 1000;
       setBatchSize(batchSize);
       
                // Charger la date de production dans le fallback
         if (production.productionDate) {
           setProductionDate(production.productionDate);
         } else if (production.createdAt) {
           setProductionDate(new Date(production.createdAt).toISOString().split('T')[0]);
         } else {
           // Fallback sur la date du jour
           const today = new Date();
           setProductionDate(today.toISOString().split('T')[0]);
         }
       
       setShowForm(true);
    }
  };

     const handleDelete = async (id: string) => {
     if (window.confirm('Supprimer cette production ?')) {
      try {
        const response = await fetch(`http://localhost:3001/api/dosages/${id}`, {
          method: 'DELETE'
        });
        
                 if (response.ok) {
           setProductions(productions.filter(d => d.id !== id));
         }
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
      }
    }
  };

  const handleSave = async () => {
    if (!selectedMedicine) return;

    try {
             const dosageData = {
         medicineId: selectedMedicine.id,
         medicineName: selectedMedicine.name,
         batchSize: batchSize,
         productionDate: productionDate,
         apis: selectedApis,
         excipients: selectedExcipients
       };

             if (editingProduction) {
                 const response = await fetch(`http://localhost:3001/api/dosages/${editingProduction.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dosageData)
        });
        
        if (response.ok) {
          const result = await response.json();
          // Mettre à jour la liste locale
                     setProductions(productions.map(d => 
             d.id === editingProduction.id 
               ? { ...d, ...result, batchSize, productionDate, unitCost: result.totalCost / 1000000, updatedAt: new Date() }
               : d
           ));
        }
      } else {
        const response = await fetch('http://localhost:3001/api/dosages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dosageData)
        });
        
        if (response.ok) {
          const result = await response.json();
                                                                 const newProduction: ProductionItem = {
              id: result.id,
              medicineId: selectedMedicine.id,
              medicineName: selectedMedicine.name,
              productionDate: productionDate,
              apis: [],
              excipients: [],
              totalApiCost: result.totalApiCost,
              totalExcipientsCost: result.totalExcipientsCost,
              totalCost: result.totalCost,
              batchSize,
              unitCost: result.totalCost / 1000000, // Calcul automatique selon la formule
              createdAt: new Date(),
              updatedAt: new Date()
            };
                     setProductions([...productions, newProduction]);
        }
      }

             setShowForm(false);
       setEditingProduction(null);
       setSelectedMedicine(null);
       setSelectedApis([]);
       setSelectedExcipients([]);
       setTotalExcipientsCost(0);
       setProductionDate('');
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
  };

     const handleCloseForm = () => {
     setShowForm(false);
     setEditingProduction(null);
     setSelectedMedicine(null);
     setSelectedApis([]);
     setSelectedExcipients([]);
     setTotalExcipientsCost(0);
     setProductionDate('');
   };

  const addApi = () => {
    setSelectedApis([...selectedApis, { id: '', dosage: 0, unit: 'mg' }]);
  };

  const removeApi = (index: number) => {
    setSelectedApis(selectedApis.filter((_, i) => i !== index));
  };

  const updateApi = (index: number, field: string, value: any) => {
    const updated = [...selectedApis];
    updated[index] = { ...updated[index], [field]: value };
    setSelectedApis(updated);
  };

  const openExcipientsModal = () => {
    setShowExcipientsModal(true);
  };

  const closeExcipientsModal = () => {
    setShowExcipientsModal(false);
  };

     const addExcipientToSelection = (excipient: Excipient) => {
     // Vérifier si l'excipient est déjà sélectionné par ID ou par nom
     const isAlreadySelectedById = selectedExcipients.some(e => e.id === excipient.id);
     const isAlreadySelectedByName = selectedExcipients.some(e => {
       // Chercher les détails de l'excipient sélectionné dans editingProduction
       const excDetails = editingProduction?.excipients?.find((exc: any) => exc.ingredient_id === e.id);
       return excDetails?.ingredient_name === excipient.name;
     });
     
     if (!isAlreadySelectedById && !isAlreadySelectedByName) {
       const newExcipient = {
         id: excipient.id,
         dosage: 0,
         unit: 'mg'
       };
       setSelectedExcipients([...selectedExcipients, newExcipient]);
     }
   };

  const removeExcipientFromSelection = (excipientId: string) => {
    setSelectedExcipients(selectedExcipients.filter(e => e.id !== excipientId));
    
    // Recalculer le coût total
    const updatedExcipients = selectedExcipients.filter(e => e.id !== excipientId);
    const totalCost = updatedExcipients.reduce((sum, exc) => {
      const excData = excipients.find(e => e.id === exc.id);
      return sum + ((excData?.pricePerKg || 0) * (exc.dosage / 1000));
    }, 0);
    setTotalExcipientsCost(totalCost);
  };

  const updateExcipient = (index: number, field: string, value: any) => {
    const updated = [...selectedExcipients];
    updated[index] = { ...updated[index], [field]: value };
    setSelectedExcipients(updated);
    
    // Recalculer le coût total des excipients
    const totalCost = updated.reduce((sum, exc) => {
      const excData = excipients.find(e => e.id === exc.id);
      return sum + ((excData?.pricePerKg || 0) * (exc.dosage / 1000));
    }, 0);
    setTotalExcipientsCost(totalCost);
  };

  return (
    <div className="space-y-6">
             {/* Header */}
       <div className="flex justify-between items-center">
         <div>
           <h1 className="text-2xl font-bold text-gray-900">Production</h1>
           <p className="text-gray-600">Enregistrez la composition et le coût de chaque médicament finalisé</p>
         </div>
         <button
           onClick={handleNewProduction}
           className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-semibold rounded-xl shadow-lg text-white bg-gradient-to-r from-teal-600 to-green-600 hover:from-teal-700 hover:to-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-all duration-200"
         >
           <Plus className="h-4 w-4 mr-2" />
           Nouvelle Production
         </button>
       </div>

      {/* Search */}
      <div className="bg-white shadow-lg rounded-2xl p-4 border border-gray-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                     <input
             type="text"
             placeholder="Rechercher une production..."
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
             className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
           />
        </div>
      </div>

             {/* Productions List */}
       <div className="bg-white shadow-lg rounded-2xl border border-gray-100">
         <div className="px-6 py-4 border-b border-gray-200">
           <h3 className="text-lg font-medium text-gray-900">Productions enregistrées</h3>
         </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Médicament
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Taille du lot
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Coût API
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Coût Excipients
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Coût Total
                </th>
                                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                   Coût Unitaire
                 </th>
                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                   Date de production
                 </th>
                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                   Actions
                 </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
                             {filteredProductions.map((production) => (
                                 <tr key={production.id} className="hover:bg-gray-50">
                                                                             <td className="px-6 py-4 whitespace-nowrap">
                                             <div className="text-sm font-medium text-gray-900">{production.medicineName || production.medicine_name}</div>
                    </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                       {production.batchSize || production.batch_size} unités
                     </td>
                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                       {(production.totalApiCost || production.total_api_cost || 0).toFixed(2)} €
                     </td>
                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                       {(production.totalExcipientsCost || production.total_excipients_cost || 0).toFixed(2)} €
                     </td>
                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                       {(production.totalCost || production.total_cost || 0).toFixed(2)} €
                     </td>
                                                                                                                                 <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                         {((production.totalCost || production.total_cost || 0) / 1000000).toFixed(6)} €
                       </td>
                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                       {production.productionDate || (production.createdAt ? new Date(production.createdAt).toLocaleDateString('fr-FR') : new Date().toLocaleDateString('fr-FR'))}
                     </td>
                     <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                                               <button
                           onClick={() => handleEdit(production)}
                           className="text-teal-600 hover:text-teal-900"
                         >
                           <Edit2 className="h-4 w-4" />
                         </button>
                         <button
                           onClick={() => handleDelete(production.id)}
                           className="text-red-600 hover:text-red-900"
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
      {showForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
                         <div className="flex items-center justify-between mb-4">
               <h3 className="text-lg font-medium text-gray-900">
                 {editingProduction ? 'Modifier la production' : 'Nouvelle production'}
               </h3>
              <button
                onClick={handleCloseForm}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Sélection du médicament */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Médicament
                </label>
                <select
                  value={selectedMedicine?.id || ''}
                  onChange={(e) => {
                    const medicine = medicines.find(m => m.id === e.target.value);
                    setSelectedMedicine(medicine);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                >
                  <option value="">Sélectionner un médicament</option>
                  {medicines.map((medicine) => (
                    <option key={medicine.id} value={medicine.id}>
                      {medicine.name}
                    </option>
                  ))}
                </select>
              </div>

                             {/* Taille du lot */}
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-2">
                   Taille du lot (unités)
                 </label>
                 <input
                   type="number"
                   value={batchSize}
                   onChange={(e) => setBatchSize(Number(e.target.value))}
                   className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                   placeholder="1000"
                 />
               </div>

                               {/* Date de production */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date de production
                  </label>
                                     <div className="relative">
                     <input
                       type="date"
                       value={productionDate}
                       onChange={(e) => setProductionDate(e.target.value)}
                       className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                     />
                     <button
                       type="button"
                       onClick={() => {
                         const input = document.querySelector('input[type="date"]') as HTMLInputElement;
                         if (input) input.showPicker();
                       }}
                       className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                     >
                       <Calendar className="h-5 w-5" />
                     </button>
                   </div>
                </div>

              {/* APIs */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    APIs (Ingrédients actifs)
                  </label>
                  <button
                    type="button"
                    onClick={addApi}
                    className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-teal-700 bg-teal-100 hover:bg-teal-200"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Ajouter API
                  </button>
                </div>
                                 {selectedApis.map((api, index) => {
                                        // Trouver les détails de l'API dans editingProduction
                     const apiDetails = editingProduction?.apis?.find((apiItem: any) => apiItem.ingredient_id === api.id);
                   
                   // Chercher l'API par son nom si l'ID ne correspond pas
                   let apiData = apis.find(a => a.id === api.id);
                   if (!apiData && apiDetails?.ingredient_name) {
                     apiData = apis.find(a => a.name === apiDetails.ingredient_name);
                   }
                   
                   const apiCost = (apiData?.pricePerKg || 0) * (api.dosage / 1000);
                   
                   return (
                     <div key={index} className="flex space-x-2 mb-2 p-3 bg-gray-50 rounded-lg">
                       <select
                         value={api.id}
                         onChange={(e) => updateApi(index, 'id', e.target.value)}
                         className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                       >
                         <option value="">Sélectionner une API</option>
                         {apis.map((apiItem) => (
                           <option key={apiItem.id} value={apiItem.id}>
                             {apiItem.name}
                           </option>
                         ))}
                       </select>
                       <input
                         type="number"
                         value={api.dosage}
                         onChange={(e) => updateApi(index, 'dosage', Number(e.target.value))}
                         className="w-32 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                         placeholder="Dosage"
                       />
                       <select
                         value={api.unit}
                         onChange={(e) => updateApi(index, 'unit', e.target.value)}
                         className="w-20 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                       >
                         <option value="mg">mg</option>
                         <option value="g">g</option>
                         <option value="ml">ml</option>
                       </select>
                       <div className="w-24 px-3 py-2 bg-gray-100 rounded-md text-sm text-gray-700">
                         {apiData?.pricePerKg || 0} €/kg
                       </div>
                       <div className="w-24 px-3 py-2 bg-teal-100 rounded-md text-sm text-teal-700 font-medium">
                         {apiCost.toFixed(4)} €
                       </div>
                       <button
                         type="button"
                         onClick={() => removeApi(index)}
                         className="px-3 py-2 text-red-600 hover:text-red-800"
                       >
                         <Trash2 className="h-4 w-4" />
                       </button>
                     </div>
                   );
                 })}
              </div>

              {/* Excipients et Coût */}
              <div className="flex items-start space-x-6">
                {/* Bouton pour ouvrir le modal des excipients */}
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Excipients
                    </label>
                    <button
                      type="button"
                      onClick={openExcipientsModal}
                      className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200"
                    >
                      <FlaskConical className="h-4 w-4 mr-1" />
                      Gérer les excipients
                    </button>
                  </div>
                  
                                     {/* Liste des excipients sélectionnés */}
                   {selectedExcipients.map((excipient, index) => {
                     // Trouver les détails de l'excipient dans editingProduction
                     const excDetails = editingProduction?.excipients?.find((exc: any) => exc.ingredient_id === excipient.id);
                     
                     // Chercher l'excipient par son nom si l'ID ne correspond pas
                     let excData = excipients.find(e => e.id === excipient.id);
                     if (!excData && excDetails?.ingredient_name) {
                       excData = excipients.find(e => e.name === excDetails.ingredient_name);
                     }
                     
                     const excCost = (excData?.pricePerKg || 0) * (excipient.dosage / 1000);
                     
                     return (
                       <div key={index} className="flex space-x-2 mb-2 p-3 bg-blue-50 rounded-lg">
                         <div className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-md text-sm">
                           {excDetails?.ingredient_name || excData?.name || 'Excipient inconnu'}
                         </div>
                         <input
                           type="number"
                           value={excipient.dosage}
                           onChange={(e) => updateExcipient(index, 'dosage', Number(e.target.value))}
                           className="w-32 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                           placeholder="Dosage"
                         />
                         <select
                           value={excipient.unit}
                           onChange={(e) => updateExcipient(index, 'unit', e.target.value)}
                           className="w-20 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                         >
                           <option value="mg">mg</option>
                           <option value="g">g</option>
                           <option value="ml">ml</option>
                         </select>
                         <div className="w-24 px-3 py-2 bg-gray-100 rounded-md text-sm text-gray-700">
                           {excData?.pricePerKg || 0} €/kg
                         </div>
                         <div className="w-24 px-3 py-2 bg-blue-100 rounded-md text-sm text-blue-700 font-medium">
                           {excCost.toFixed(4)} €
                         </div>
                         <button
                           type="button"
                           onClick={() => removeExcipientFromSelection(excipient.id)}
                           className="px-3 py-2 text-red-600 hover:text-red-800"
                         >
                           <Trash2 className="h-4 w-4" />
                         </button>
                       </div>
                     );
                   })}
                </div>

                {/* Coût total des excipients */}
                <div className="bg-blue-50 p-4 rounded-lg min-w-[200px]">
                  <div className="text-center">
                    <div className="text-lg font-medium text-blue-900 mb-2">Coût Total Excipients</div>
                    <div className="text-2xl font-bold text-blue-700">{totalExcipientsCost.toFixed(4)} €</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3 pt-6 border-t mt-6">
              <button
                type="button"
                onClick={handleCloseForm}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={!selectedMedicine || selectedApis.length === 0}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="h-4 w-4 mr-2" />
                                 {editingProduction ? 'Mettre à jour' : 'Enregistrer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de sélection des excipients */}
      {showExcipientsModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                Sélection des excipients
              </h3>
              <button
                onClick={closeExcipientsModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Liste des excipients disponibles */}
              <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                     {excipients.map((excipient) => {
                     // Vérifier si l'excipient est déjà sélectionné par ID ou par nom
                     const isSelectedById = selectedExcipients.some(e => e.id === excipient.id);
                     const isSelectedByName = selectedExcipients.some(e => {
                       // Si l'ID ne correspond pas, vérifier par le nom
                       if (e.id !== excipient.id) {
                         // Chercher les détails de l'excipient sélectionné dans editingProduction
                         const excDetails = editingProduction?.excipients?.find((exc: any) => exc.ingredient_id === e.id);
                         return excDetails?.ingredient_name === excipient.name;
                       }
                       return false;
                     });
                     const isSelected = isSelectedById || isSelectedByName;
                     
                     return (
                       <div
                         key={excipient.id}
                         className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                           isSelected 
                             ? 'border-blue-500 bg-blue-50' 
                             : 'border-gray-200 hover:border-gray-300'
                         }`}
                         onClick={() => {
                           if (isSelected) {
                             // Trouver l'excipient sélectionné par ID ou par nom pour le supprimer
                             const excToRemove = selectedExcipients.find(e => {
                               if (e.id === excipient.id) return true;
                               const excDetails = editingProduction?.excipients?.find((exc: any) => exc.ingredient_id === e.id);
                               return excDetails?.ingredient_name === excipient.name;
                             });
                             if (excToRemove) {
                               removeExcipientFromSelection(excToRemove.id);
                             }
                           } else {
                             addExcipientToSelection(excipient);
                           }
                         }}
                       >
                         <div className="flex items-center justify-between">
                           <div className="flex-1">
                             <div className="font-medium text-gray-900">{excipient.name}</div>
                             <div className="text-sm text-gray-600">
                               Prix: {excipient.pricePerKg} €/kg
                             </div>
                           </div>
                           <div className="ml-3">
                             {isSelected ? (
                               <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                                 <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                   <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                 </svg>
                               </div>
                             ) : (
                               <div className="w-5 h-5 border-2 border-gray-300 rounded-full"></div>
                             )}
                           </div>
                         </div>
                       </div>
                     );
                   })}
                </div>
              </div>

              {/* Résumé des excipients sélectionnés */}
              {selectedExcipients.length > 0 && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-3">Excipients sélectionnés:</h4>
                  <div className="space-y-2">
                                         {selectedExcipients.map((selectedExc, index) => {
                       // Trouver les détails de l'excipient dans editingProduction
                       const excDetails = editingProduction?.excipients?.find((exc: any) => exc.ingredient_id === selectedExc.id);
                       
                       // Chercher l'excipient par son nom si l'ID ne correspond pas
                       let excData = excipients.find(e => e.id === selectedExc.id);
                       if (!excData && excDetails?.ingredient_name) {
                         excData = excipients.find(e => e.name === excDetails.ingredient_name);
                       }
                       
                       // Calculer le coût selon le grammage
                       const excCost = (excData?.pricePerKg || 0) * (selectedExc.dosage / 1000);
                       
                       return (
                         <div key={index} className="flex items-center space-x-3 p-2 bg-white rounded border">
                           <span className="flex-1 text-sm font-medium">
                             {excDetails?.ingredient_name || excData?.name || 'Excipient inconnu'}
                           </span>
                           <input
                             type="number"
                             value={selectedExc.dosage}
                             onChange={(e) => updateExcipient(index, 'dosage', Number(e.target.value))}
                             className="w-24 px-2 py-1 border border-gray-300 rounded text-sm"
                             placeholder="Dosage"
                           />
                           <select
                             value={selectedExc.unit}
                             onChange={(e) => updateExcipient(index, 'unit', e.target.value)}
                             className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                           >
                             <option value="mg">mg</option>
                             <option value="g">g</option>
                             <option value="ml">ml</option>
                           </select>
                           <span className="text-sm text-gray-600 w-20 text-right">
                             {excData?.pricePerKg || 0} €/kg
                           </span>
                           <span className="text-sm font-medium text-blue-700 w-24 text-right">
                             {excCost.toFixed(4)} €
                           </span>
                         </div>
                       );
                     })}
                  </div>
                  
                  {/* Coût total */}
                  <div className="mt-4 pt-3 border-t border-blue-200">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-medium text-blue-900">Coût Total:</span>
                      <span className="text-2xl font-bold text-blue-700">{totalExcipientsCost.toFixed(4)} €</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={closeExcipientsModal}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Production;
