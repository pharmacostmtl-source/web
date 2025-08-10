import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { Calculator, FileText, Download } from 'lucide-react';

const CostCalculation: React.FC = () => {
  const { medicines, costs, calculateUnitCost } = useData();
  const [selectedMedicine, setSelectedMedicine] = useState('');
  const [quantity, setQuantity] = useState(1000);
  const [results, setResults] = useState<any>(null);

  const handleCalculate = () => {
    if (!selectedMedicine) return;

    const medicine = medicines.find(m => m.id === selectedMedicine);
    if (!medicine) return;

    const unitCost = calculateUnitCost(selectedMedicine, quantity);
    
    // Détail des coûts
    const ingredientCosts = medicine.ingredients.map(ingredient => {
      const costPerMg = ingredient.pricePerKg / 1000000;
      const totalCost = ingredient.dosage * costPerMg;
      return {
        name: ingredient.name,
        dosage: ingredient.dosage,
        unit: ingredient.unit,
        pricePerKg: ingredient.pricePerKg,
        costPerUnit: totalCost,
        totalCost: totalCost * quantity
      };
    });

    const totalIngredientCost = ingredientCosts.reduce((sum, item) => sum + item.totalCost, 0);

    const fixedCosts = costs.filter(c => c.category === 'fixed').map(cost => ({
      ...cost,
      costPerUnit: cost.value / quantity,
      totalCost: cost.value
    }));

    const variableCosts = costs.filter(c => c.category !== 'fixed').map(cost => ({
      ...cost,
      costPerUnit: cost.value,
      totalCost: cost.value * quantity
    }));

    const totalFixedCost = fixedCosts.reduce((sum, item) => sum + item.totalCost, 0);
    const totalVariableCost = variableCosts.reduce((sum, item) => sum + item.totalCost, 0);
    const totalCost = totalIngredientCost + totalFixedCost + totalVariableCost;

    setResults({
      medicine,
      quantity,
      unitCost,
      totalCost,
      ingredientCosts,
      fixedCosts,
      variableCosts,
      totalIngredientCost,
      totalFixedCost,
      totalVariableCost
    });
  };

  const exportResults = () => {
    if (!results) return;

    const reportData = {
      medicine: results.medicine.name,
      quantity: results.quantity,
      unitCost: results.unitCost,
      totalCost: results.totalCost,
      breakdown: {
        ingredients: results.ingredientCosts,
        fixedCosts: results.fixedCosts,
        variableCosts: results.variableCosts
      }
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cost-calculation-${results.medicine.name}-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calcul du Coût de Revient</h1>
          <p className="text-gray-600">Calculez le coût de revient unitaire de vos médicaments</p>
        </div>
        {results && (
          <button
            onClick={exportResults}
            className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-semibold rounded-xl shadow-lg text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-all duration-200"
          >
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </button>
        )}
      </div>

      {/* Calculation Form */}
      <div className="bg-white shadow-xl rounded-2xl p-8 border border-gray-100">
        <h2 className="text-xl font-bold text-gray-900 mb-6">
          Paramètres de calcul
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Médicament
            </label>
            <select
              value={selectedMedicine}
              onChange={(e) => setSelectedMedicine(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            >
              <option value="">Sélectionner un médicament</option>
              {medicines.map(medicine => (
                <option key={medicine.id} value={medicine.id}>
                  {medicine.name} ({medicine.genericName})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantité de production
            </label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
              min="1"
            />
          </div>
        </div>
        <div className="mt-4">
          <button
            onClick={handleCalculate}
            disabled={!selectedMedicine || quantity <= 0}
            className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-semibold rounded-xl shadow-lg text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            <Calculator className="h-4 w-4 mr-2" />
            Calculer
          </button>
        </div>
      </div>

      {/* Results */}
      {results && (
        <div className="space-y-6">
          {/* Summary */}
          <div className="bg-gradient-to-br from-purple-50 to-indigo-100 shadow-xl rounded-2xl p-8 border border-purple-200">
            <h2 className="text-xl font-bold text-purple-800 mb-6">
              Résumé du calcul
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-4xl font-bold text-purple-600">
                  €{results.unitCost.toFixed(4)}
                </div>
                <div className="text-sm font-semibold text-purple-700 uppercase tracking-wide">Coût unitaire</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-indigo-600">
                  €{results.totalCost.toFixed(2)}
                </div>
                <div className="text-sm font-semibold text-indigo-700 uppercase tracking-wide">Coût total</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-teal-600">
                  {results.quantity.toLocaleString()}
                </div>
                <div className="text-sm font-semibold text-teal-700 uppercase tracking-wide">Unités</div>
              </div>
            </div>
          </div>

          {/* Ingredient Costs */}
          <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
            <div className="px-8 py-6 border-b border-gray-200 bg-gradient-to-r from-teal-50 to-blue-50">
              <h3 className="text-xl font-bold text-gray-900">
                Coûts des ingrédients
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-teal-50 to-blue-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Ingrédient
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Dosage
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Prix/kg
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Coût/unité
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Coût total
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {results.ingredientCosts.map((ingredient: any, index: number) => (
                    <tr key={index} className="hover:bg-gradient-to-r hover:from-teal-50 hover:to-blue-50 transition-all duration-200">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                        {ingredient.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {ingredient.dosage} {ingredient.unit}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        €{ingredient.pricePerKg.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        €{ingredient.costPerUnit.toFixed(6)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                        €{ingredient.totalCost.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Other Costs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Fixed Costs */}
            <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                <h3 className="text-lg font-bold text-gray-900">
                  Coûts fixes
                </h3>
              </div>
              <div className="p-8">
                <div className="space-y-4">
                  {results.fixedCosts.map((cost: any, index: number) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-blue-50 rounded-xl">
                      <div>
                        <div className="text-sm font-bold text-gray-900">{cost.name}</div>
                        <div className="text-xs text-gray-600 font-medium">{cost.description}</div>
                      </div>
                      <div className="text-sm font-bold text-blue-600">
                        €{cost.totalCost.toFixed(2)}
                      </div>
                    </div>
                  ))}
                  <div className="border-t border-blue-200 pt-4">
                    <div className="flex justify-between items-center font-bold text-lg">
                      <span>Total coûts fixes</span>
                      <span className="text-blue-600">€{results.totalFixedCost.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Variable Costs */}
            <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-teal-50 to-green-50">
                <h3 className="text-lg font-bold text-gray-900">
                  Coûts variables
                </h3>
              </div>
              <div className="p-8">
                <div className="space-y-4">
                  {results.variableCosts.map((cost: any, index: number) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-teal-50 rounded-xl">
                      <div>
                        <div className="text-sm font-bold text-gray-900">{cost.name}</div>
                        <div className="text-xs text-gray-600 font-medium">{cost.description}</div>
                      </div>
                      <div className="text-sm font-bold text-teal-600">
                        €{cost.totalCost.toFixed(2)}
                      </div>
                    </div>
                  ))}
                  <div className="border-t border-teal-200 pt-4">
                    <div className="flex justify-between items-center font-bold text-lg">
                      <span>Total coûts variables</span>
                      <span className="text-teal-600">€{results.totalVariableCost.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CostCalculation;