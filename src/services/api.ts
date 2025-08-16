const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class ApiService {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error);
      throw error;
    }
  }

  // Medicines API
  async getMedicines() {
    return this.request('/medicines');
  }

  async createMedicine(medicine: any) {
    return this.request('/medicines', {
      method: 'POST',
      body: JSON.stringify(medicine),
    });
  }

  async updateMedicine(id: string, medicine: any) {
    return this.request(`/medicines/${id}`, {
      method: 'PUT',
      body: JSON.stringify(medicine),
    });
  }

  async deleteMedicine(id: string) {
    return this.request(`/medicines/${id}`, {
      method: 'DELETE',
    });
  }

  // APIs API
  async getApis() {
    return this.request('/apis');
  }

  async createApi(api: any) {
    return this.request('/apis', {
      method: 'POST',
      body: JSON.stringify(api),
    });
  }

  async updateApi(id: string, api: any) {
    // Convertir les noms de champs pour correspondre au serveur
    const serverData = {
      name: api.name,
      dosage: api.dosage,
      unit: api.unit,
      price_per_kg: api.pricePerKg, // Convertir camelCase en snake_case
      supplier: api.supplier,
      country: api.country
    };
    
    return this.request(`/apis/${id}`, {
      method: 'PUT',
      body: JSON.stringify(serverData),
    });
  }

  async deleteApi(id: string) {
    return this.request(`/apis/${id}`, {
      method: 'DELETE',
    });
  }

  // Excipients API
  async getExcipients() {
    return this.request('/excipients');
  }

  async getMedicineExcipients(medicineId: string) {
    return this.request(`/medicines/${medicineId}/excipients`);
  }

  async setMedicineExcipients(medicineId: string, excipientIds: string[]) {
    return this.request(`/medicines/${medicineId}/excipients`, {
      method: 'PUT',
      body: JSON.stringify({ excipientIds }),
    });
  }

  async createExcipient(excipient: any) {
    return this.request('/excipients', {
      method: 'POST',
      body: JSON.stringify(excipient),
    });
  }

  async updateExcipient(id: string, excipient: any) {
    // Convertir les noms de champs pour correspondre au serveur
    const serverData = {
      name: excipient.name,
      price_per_kg: excipient.pricePerKg, // Convertir camelCase en snake_case
      supplier: excipient.supplier,
      country: excipient.country,
      dosage: excipient.dosage,
      unit: excipient.unit,
      is_used: excipient.isUsed
    };
    
    return this.request(`/excipients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(serverData),
    });
  }

  async deleteExcipient(id: string) {
    return this.request(`/excipients/${id}`, {
      method: 'DELETE',
    });
  }

  // Indirect Costs API
  async getIndirectCosts() {
    return this.request('/indirect-costs');
  }

  async createIndirectCost(cost: any) {
    // Convertir les noms de champs pour correspondre au serveur
    const serverData = {
      name: cost.name,
      value: cost.value, // Valeur en Euro
      value_cfa: cost.valueCFA, // Valeur en CFA
      description: cost.description || '',
      category: cost.category
    };
    
    return this.request('/indirect-costs', {
      method: 'POST',
      body: JSON.stringify(serverData),
    });
  }

  async updateIndirectCost(id: string, cost: any) {
    // Convertir les noms de champs pour correspondre au serveur
    const serverData = {
      name: cost.name,
      value: cost.value, // Valeur en Euro
      value_cfa: cost.valueCFA, // Valeur en CFA
      description: cost.description || '',
      category: cost.category
    };
    
    return this.request(`/indirect-costs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(serverData),
    });
  }

  async deleteIndirectCost(id: string) {
    return this.request(`/indirect-costs/${id}`, {
      method: 'DELETE',
    });
  }

  // Direct Costs API
  async getDirectCosts() {
    return this.request('/direct-costs');
  }

  async createDirectCost(cost: any) {
    // Convertir les noms de champs pour correspondre au serveur
    const serverData = {
      medicine_id: cost.medicineId,
      medicine_name: cost.medicineName,
      api_cost: cost.apiCost,
      excipients_cost: cost.excipientsCost,
      total_cost: cost.totalCost,
      unit: cost.unit
    };
    
    return this.request('/direct-costs', {
      method: 'POST',
      body: JSON.stringify(serverData),
    });
  }

  async updateDirectCost(id: string, cost: any) {
    // Convertir les noms de champs pour correspondre au serveur
    const serverData = {
      medicine_id: cost.medicineId,
      medicine_name: cost.medicineName,
      api_cost: cost.apiCost,
      excipients_cost: cost.excipientsCost,
      total_cost: cost.totalCost,
      unit: cost.unit
    };
    
    return this.request(`/direct-costs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(serverData),
    });
  }

  async deleteDirectCost(id: string) {
    return this.request(`/direct-costs/${id}`, {
      method: 'DELETE',
    });
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }
}

export const apiService = new ApiService();