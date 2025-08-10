import React, { useState } from 'react';
import { useData, Medicine } from '../contexts/DataContext';
import { Plus, Edit2, Trash2, Search, Filter, Copy, FlaskConical } from 'lucide-react';
import MedicineExcipientsModal from '../components/MedicineExcipientsModal';
import MedicineForm from '../components/MedicineForm';

const Medicines: React.FC = () => {
  const { medicines, deleteMedicine } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);
  const [openExcipientsFor, setOpenExcipientsFor] = useState<Medicine | null>(null);

  const filteredMedicines = (medicines || []).filter((medicine) => {
    const query = (searchTerm || '').toLowerCase();
    const name = (medicine.name || '').toLowerCase();
    const generic = (medicine.genericName || '').toLowerCase();
    const atc = (medicine.atcCode || '').toLowerCase();

    const matchesSearch = name.includes(query) || generic.includes(query) || atc.includes(query);
    const matchesStatus = statusFilter === 'all' || medicine.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleEdit = (medicine: Medicine) => {
    setEditingMedicine(medicine);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce médicament ?')) {
      deleteMedicine(id);
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingMedicine(null);
  };

  const handleDuplicate = (medicine: Medicine) => {
    const duplicatedMedicine = {
      ...medicine,
      name: `${medicine.name} (Copie)`,
      id: undefined,
      createdAt: undefined
    };
    setEditingMedicine(duplicatedMedicine as Medicine);
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des Médicaments</h1>
          <p className="text-gray-600">Gérez votre base de données de médicaments génériques</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-semibold rounded-xl shadow-lg text-white bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-all duration-200"
        >
          <Plus className="h-4 w-4 mr-2" />
          Ajouter un médicament
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-teal-500 h-5 w-5" />
              <input
                type="text"
                placeholder="Rechercher par nom, molécule ou code ATC..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-teal-500" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
            >
              <option value="all">Tous les statuts</option>
              <option value="active">Actif</option>
              <option value="inactive">Inactif</option>
              <option value="development">Développement</option>
            </select>
          </div>
        </div>
      </div>

      {/* Medicines List */}
      <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-teal-50 to-blue-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Médicament
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Code ATC
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Prix (€)
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Stock
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Pays
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredMedicines.map((medicine) => (
                <tr key={medicine.id} className="hover:bg-gradient-to-r hover:from-teal-50 hover:to-blue-50 transition-all duration-200">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-bold text-gray-900">
                      {medicine.name}
                    </div>
                    <div className="text-xs text-gray-500 font-medium">
                      {medicine.genericName}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {medicine.atcCode}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {Number((medicine as any).price ?? 0).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {(medicine as any).stock ?? 0}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {medicine.manufacturingCountry}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      medicine.status === 'active' 
                        ? 'bg-teal-100 text-teal-800'
                        : medicine.status === 'development'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {medicine.status === 'active' ? 'Actif' : 
                       medicine.status === 'development' ? 'Développement' : 'Inactif'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setOpenExcipientsFor(medicine)}
                        title="Gérer les excipients"
                        className="p-2 text-teal-600 hover:text-teal-900 hover:bg-teal-50 rounded-lg transition-all duration-200"
                      >
                        <FlaskConical className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleEdit(medicine)}
                        className="p-2 text-teal-600 hover:text-teal-900 hover:bg-teal-50 rounded-lg transition-all duration-200"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDuplicate(medicine)}
                        className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg transition-all duration-200"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(medicine.id)}
                        className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg transition-all duration-200"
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
        <MedicineForm
          medicine={editingMedicine}
          onClose={handleCloseForm}
        />
      )}
      {openExcipientsFor && (
        <MedicineExcipientsModal
          medicineId={openExcipientsFor.id}
          medicineName={openExcipientsFor.name}
          onClose={() => setOpenExcipientsFor(null)}
        />
      )}
    </div>
  );
};

export default Medicines;