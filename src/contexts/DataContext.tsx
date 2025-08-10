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
  value: number;
  unit: string;
  description: string;
  category: string;
}

interface DataContextType {
  medicines: Medicine[];
  apis: Api[];
  excipients: Excipient[];
  indirectCosts: IndirectCost[];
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
      
      console.log('🔄 DataContext - Chargement des données...');
      
      const [medicinesData, apisData, excipientsData, indirectCostsData] = await Promise.all([
        apiService.getMedicines(),
        apiService.getApis(),
        apiService.getExcipients(),
        apiService.getIndirectCosts()
      ]);
      
      console.log('🔄 DataContext - APIs reçues:', apisData);
      console.log('🔄 DataContext - Excipients reçus:', excipientsData);
      
      setMedicines(medicinesData.map((m: any) => ({
        id: m.id?.toString?.() || String(m.id),
        name: m.name || '',
        genericName: m.generic_name || '',
        atcCode: m.atc_code || '',
        manufacturingCountry: m.manufacturing_country || '',
        status: m.status || 'active',
        price: Number(m.price ?? 0),
        stock: Number(m.stock ?? 0),
        apis: [],
        excipients: [],
        createdAt: m.created_at ? new Date(m.created_at) : undefined,
      })));
      
      setApis(apisData.map((a: any) => ({
        id: a.id.toString(),
        name: a.name || '',
        dosage: a.dosage ?? undefined,
        unit: a.unit || 'mg',
        pricePerKg: a.price_per_kg ?? 0,
        supplier: a.supplier || '',
        country: a.country || '',
        type: 'api'
      })));
      
      setExcipients(excipientsData.map((e: any) => ({
        id: e.id?.toString?.() || String(e.id),
        name: e.name || '',
        pricePerKg: Number(e.price_per_kg ?? 0),
        supplier: e.supplier || '',
        country: e.country || '',
        dosage: e.dosage ?? undefined,
        unit: e.unit || 'mg',
        isUsed: Boolean(e.is_used),
        type: 'excipient'
      })));
      
      setIndirectCosts(indirectCostsData.map((c: any) => ({
        ...c,
        id: c.id.toString()
      })));
      
      console.log('🔄 DataContext - Données chargées avec succès');
    } catch (err) {
      setError('Erreur lors du chargement des données');
      console.error('Error loading data:', err);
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
      await apiService.updateApi(id, api);
      await loadAllData();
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
      setError('Erreur lors de la suppression de la charge indirecte');
      throw err;
    }
  };

  const calculateUnitCost = (medicineId: string, quantity: number): number => {
    const medicine = medicines.find(m => m.id === medicineId);
    if (!medicine) return 0;

    // Coût des APIs
    const apiCost = medicine.apis.reduce((total, api) => {
      const costPerMg = api.pricePerKg / 1000000;
      return total + ((api.dosage || 0) * costPerMg);
    }, 0);

    // Coût des excipients utilisés
    const excipientCost = medicine.excipients
      .filter(exc => exc.isUsed)
      .reduce((total, excipient) => {
        const costPerMg = excipient.pricePerKg / 1000000;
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