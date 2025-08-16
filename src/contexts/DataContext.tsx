import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService } from '../services/api';

export interface Api {
  id: string;
  name: string;
  dosage?: number;
  unit?: string;
  pricePerKg?: number;
  supplier?: string;
  country?: string;
  type?: 'api';
}

export interface Excipient {
  id: string;
  name: string;
  pricePerKg: number;
  supplier: string;
  country: string;
  dosage?: number;
  unit?: string;
  isUsed?: boolean;
  type?: 'excipient';
}

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  atcCode: string;
  manufacturingCountry: string;
  status: 'active' | 'inactive' | 'development';
  price: number;
  stock: number;
  apis?: Api[];
  excipients?: Excipient[];
  createdAt?: Date;
}

export interface IndirectCost {
  id: string;
  name: string;
  value: number; // Valeur en Euro
  valueCFA: number; // Valeur en CFA
  description?: string; // Optionnel maintenant
  category: string;
}

export interface DirectCost {
  id: string;
  medicineId: string;
  medicineName: string;
  apiCost: number;
  excipientsCost: number;
  totalCost: number;
  unit: string;
  createdAt: Date;
  updatedAt: Date;
}

interface DataContextType {
  medicines: Medicine[];
  apis: Api[];
  excipients: Excipient[];
  indirectCosts: IndirectCost[];
  directCosts: DirectCost[];
  loading: boolean;
  error: string | null;
  addMedicine: (medicine: Omit<Medicine, 'id' | 'createdAt'>) => Promise<void>;
  updateMedicine: (id: string, medicine: Partial<Medicine>) => Promise<void>;
  deleteMedicine: (id: string) => Promise<void>;
  addApi: (api: Omit<Api, 'id'>) => Promise<void>;
  updateApi: (id: string, api: Partial<Api>) => Promise<void>;
  deleteApi: (id: string) => Promise<void>;
  addExcipient: (excipient: Omit<Excipient, 'id'>) => Promise<void>;
  updateExcipient: (id: string, excipient: Partial<Excipient>) => Promise<void>;
  deleteExcipient: (id: string) => Promise<void>;
  getMedicineExcipients: (medicineId: string) => Promise<Excipient[]>;
  setMedicineExcipients: (medicineId: string, excipientIds: string[]) => Promise<void>;
  addIndirectCost: (cost: Omit<IndirectCost, 'id'>) => Promise<void>;
  updateIndirectCost: (id: string, cost: Partial<IndirectCost>) => Promise<void>;
  deleteIndirectCost: (id: string) => Promise<void>;
  addDirectCost: (cost: Omit<DirectCost, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateDirectCost: (id: string, cost: Partial<DirectCost>) => Promise<void>;
  deleteDirectCost: (id: string) => Promise<void>;
  calculateUnitCost: (medicineId: string, quantity: number) => number;
  loadAllData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

interface DataProviderProps {
  children: ReactNode;
}

export const DataProvider: React.FC<DataProviderProps> = ({ children }) => {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [apis, setApis] = useState<Api[]>([]);
  const [excipients, setExcipients] = useState<Excipient[]>([]);
  const [indirectCosts, setIndirectCosts] = useState<IndirectCost[]>([]);
  const [directCosts, setDirectCosts] = useState<DirectCost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Charger les données au démarrage
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Charger tous les médicaments
      const medicinesData = await apiService.getMedicines();
      setMedicines(medicinesData.map((m: any) => ({
        ...m,
        id: m.id.toString()
      })));

      // Charger toutes les APIs
      const apisData = await apiService.getApis();
      setApis(apisData.map((a: any) => ({
        ...a,
        id: a.id.toString(),
        pricePerKg: Number(a.price_per_kg ?? 0),
        supplier: a.supplier || '',
        country: a.country || ''
      })));

      // Charger tous les excipients
      const excipientsData = await apiService.getExcipients();
      setExcipients(excipientsData.map((e: any) => ({
        ...e,
        id: e.id.toString(),
        pricePerKg: Number(e.price_per_kg ?? 0),
        supplier: e.supplier || '',
        country: e.country || '',
        isUsed: Boolean(e.is_used)
      })));

      // Charger tous les coûts indirects
      const indirectCostsData = await apiService.getIndirectCosts();
      setIndirectCosts(indirectCostsData.map((c: any) => ({
        id: c.id.toString(),
        name: c.name || '',
        value: Number(c.value ?? 0),
        valueCFA: Number(c.value_cfa ?? 0),
        description: c.description || '',
        category: c.category || 'fixed'
      })));

      // Charger tous les coûts directs
      const directCostsData = await apiService.getDirectCosts();
      setDirectCosts(directCostsData.map((c: any) => ({
        id: c.id.toString(),
        medicineId: c.medicine_id.toString(),
        medicineName: c.medicine_name || '',
        apiCost: Number(c.api_cost ?? 0),
        excipientsCost: Number(c.excipients_cost ?? 0),
        totalCost: Number(c.total_cost ?? 0),
        unit: c.unit || '€/unité',
        createdAt: new Date(c.created_at),
        updatedAt: new Date(c.updated_at)
      })));

      console.log('✅ Toutes les données chargées avec succès');
    } catch (err) {
      console.error('❌ Erreur lors du chargement des données:', err);
      setError('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  const addMedicine = async (medicine: Omit<Medicine, 'id' | 'createdAt'>) => {
    try {
      await apiService.createMedicine({
        name: medicine.name,
        generic_name: medicine.genericName,
        atc_code: medicine.atcCode,
        manufacturing_country: medicine.manufacturingCountry,
        status: medicine.status,
        price: medicine.price ?? 0,
        stock: medicine.stock ?? 0,
      });
      await loadAllData();
    } catch (err) {
      setError('Erreur lors de l\'ajout du médicament');
      throw err;
    }
  };

  const updateMedicine = async (id: string, medicine: Partial<Medicine>) => {
    try {
      await apiService.updateMedicine(id, {
        name: medicine.name,
        generic_name: medicine.genericName,
        atc_code: medicine.atcCode,
        manufacturing_country: medicine.manufacturingCountry,
        status: medicine.status,
        price: medicine.price,
        stock: medicine.stock,
      });
      await loadAllData();
    } catch (err) {
      setError('Erreur lors de la modification du médicament');
      throw err;
    }
  };

  const deleteMedicine = async (id: string) => {
    try {
      await apiService.deleteMedicine(id);
      await loadAllData();
    } catch (err) {
      setError('Erreur lors de la suppression du médicament');
      throw err;
    }
  };

  const addApi = async (api: Omit<Api, 'id'>) => {
    try {
      await apiService.createApi(api);
      await loadAllData();
    } catch (err) {
      setError('Erreur lors de l\'ajout de l\'API');
      throw err;
    }
  };

  const updateApi = async (id: string, api: Partial<Api>) => {
    try {
      console.log('🔄 DataContext - Mise à jour API:', { id, api });
      console.log('🔄 DataContext - Données envoyées au serveur:', api);
      await apiService.updateApi(id, api);
      console.log('🔄 DataContext - API mise à jour côté serveur, rechargement des données...');
      await loadAllData();
      console.log('🔄 DataContext - Données rechargées après mise à jour API');
      console.log('🔄 DataContext - APIs après rechargement:', apis);
    } catch (err) {
      setError('Erreur lors de la modification de l\'API');
      throw err;
    }
  };

  const deleteApi = async (id: string) => {
    try {
      await apiService.deleteApi(id);
      await loadAllData();
    } catch (err) {
      setError('Erreur lors de la suppression de l\'API');
      throw err;
    }
  };

  const addExcipient = async (excipient: Omit<Excipient, 'id'>) => {
    try {
      await apiService.createExcipient(excipient);
      await loadAllData();
    } catch (err) {
      setError('Erreur lors de l\'ajout de l\'excipient');
      throw err;
    }
  };

  const getMedicineExcipients = async (medicineId: string) => {
    const rows = await apiService.getMedicineExcipients(medicineId);
    return rows.map((e: any) => ({
      id: String(e.id),
      name: e.name,
      pricePerKg: Number(e.price_per_kg ?? 0),
      supplier: e.supplier || '',
      country: e.country || '',
      dosage: e.selected_dosage ?? undefined,
      unit: e.selected_unit || e.unit || 'mg',
      isUsed: Boolean(e.is_used),
      type: 'excipient'
    }));
  };

  const setMedicineExcipients = async (medicineId: string, excipientIds: string[]) => {
    await apiService.setMedicineExcipients(medicineId, excipientIds);
  };

  const updateExcipient = async (id: string, excipient: Partial<Excipient>) => {
    try {
      await apiService.updateExcipient(id, excipient);
      await loadAllData();
    } catch (err) {
      setError('Erreur lors de la modification de l\'excipient');
      throw err;
    }
  };

  const deleteExcipient = async (id: string) => {
    try {
      await apiService.deleteExcipient(id);
      await loadAllData();
    } catch (err) {
      setError('Erreur lors de la suppression de l\'excipient');
      throw err;
    }
  };

  const addIndirectCost = async (cost: Omit<IndirectCost, 'id'>) => {
    try {
      await apiService.createIndirectCost(cost);
      await loadAllData();
    } catch (err) {
      setError('Erreur lors de l\'ajout de la charge indirecte');
      throw err;
    }
  };

  const updateIndirectCost = async (id: string, cost: Partial<IndirectCost>) => {
    try {
      await apiService.updateIndirectCost(id, cost);
      await loadAllData();
    } catch (err) {
      setError('Erreur lors de la modification de la charge indirecte');
      throw err;
    }
  };

  const deleteIndirectCost = async (id: string) => {
    try {
      await apiService.deleteIndirectCost(id);
      await loadAllData();
    } catch (err) {
      setError('Erreur lors de la suppression du coût indirect');
      throw err;
    }
  };

  const addDirectCost = async (cost: Omit<DirectCost, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      await apiService.createDirectCost(cost);
      await loadAllData();
    } catch (err) {
      setError('Erreur lors de l\'ajout du coût direct');
      throw err;
    }
  };

  const updateDirectCost = async (id: string, cost: Partial<DirectCost>) => {
    try {
      await apiService.updateDirectCost(id, cost);
      await loadAllData();
    } catch (err) {
      setError('Erreur lors de la modification du coût direct');
      throw err;
    }
  };

  const deleteDirectCost = async (id: string) => {
    try {
      await apiService.deleteDirectCost(id);
      await loadAllData();
    } catch (err) {
      setError('Erreur lors de la suppression du coût direct');
      throw err;
    }
  };

  const calculateUnitCost = (medicineId: string, quantity: number): number => {
    const medicine = medicines.find(m => m.id === medicineId);
    if (!medicine) return 0;

    // Coût des APIs
    const apiCost = (medicine.apis || []).reduce((total, api) => {
      const costPerMg = (api.pricePerKg || 0) / 1000000;
      return total + ((api.dosage || 0) * costPerMg);
    }, 0);

    // Coût des excipients utilisés
    const excipientCost = (medicine.excipients || [])
      .filter(exc => exc.isUsed)
      .reduce((total, excipient) => {
        const costPerMg = (excipient.pricePerKg || 0) / 1000000;
        return total + ((excipient.dosage || 0) * costPerMg);
      }, 0);

    // Charges indirectes réparties
    const indirectCostPerUnit = indirectCosts.reduce((total, cost) => {
      return total + (cost.value / quantity);
    }, 0);

    return apiCost + excipientCost + indirectCostPerUnit;
  };

  return (
    <DataContext.Provider
      value={{
        medicines,
        apis,
        excipients,
        indirectCosts,
        directCosts,
        loading,
        error,
        addMedicine,
        updateMedicine,
        deleteMedicine,
        addApi,
        updateApi,
        deleteApi,
        addExcipient,
        updateExcipient,
        deleteExcipient,
        addIndirectCost,
        updateIndirectCost,
        deleteIndirectCost,
        addDirectCost,
        updateDirectCost,
        deleteDirectCost,
        calculateUnitCost,
        loadAllData,
        getMedicineExcipients,
        setMedicineExcipients
      }}
    >
      {children}
    </DataContext.Provider>
  );
};