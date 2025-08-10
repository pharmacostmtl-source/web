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
    return this.request(`/apis/${id}`, {
      method: 'PUT',
      body: JSON.stringify(api),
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
    return this.request(`/excipients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(excipient),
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
    return this.request('/indirect-costs', {
      method: 'POST',
      body: JSON.stringify(cost),
    });
  }

  async updateIndirectCost(id: string, cost: any) {
    return this.request(`/indirect-costs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(cost),
    });
  }

  async deleteIndirectCost(id: string) {
    return this.request(`/indirect-costs/${id}`, {
      method: 'DELETE',
    });
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }
}

export const apiService = new ApiService();