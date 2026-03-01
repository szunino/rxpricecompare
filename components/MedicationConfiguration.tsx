import React, { useState } from 'react';
import { MedicationOptions, MedicationSelection } from '../types';

interface MedicationConfigurationProps {
  options: MedicationOptions;
  onSubmit: (selection: MedicationSelection) => void;
  onCancel: () => void;
  isLoading: boolean;
}

const MedicationConfiguration: React.FC<MedicationConfigurationProps> = ({ options, onSubmit, onCancel, isLoading }) => {
  // Initialize with first option if available to reduce clicks
  const [form, setForm] = useState<string>(options.forms[0] || '');
  const [dosage, setDosage] = useState<string>(options.dosages[0] || '');
  const [quantity, setQuantity] = useState<number>(options.quantities[0] || 30);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name: options.officialName,
      form,
      dosage,
      quantity
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-cp-navy px-8 py-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-white">{options.officialName}</h2>
            <p className="text-cp-green text-sm mt-1">{options.description}</p>
          </div>
          <button 
            onClick={onCancel}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8">
          <div className="space-y-8">
            {/* Form Selection */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">
                1. Select Form
              </label>
              <div className="flex flex-wrap gap-3">
                {options.forms.map((f) => (
                  <label 
                    key={f}
                    className={`cursor-pointer px-5 py-3 rounded-lg border-2 font-medium transition-all ${
                      form === f 
                        ? 'border-cp-blue bg-cp-blue/5 text-cp-blue' 
                        : 'border-gray-200 hover:border-cp-green text-slate-600'
                    }`}
                  >
                    <input 
                      type="radio" 
                      name="form" 
                      value={f} 
                      checked={form === f} 
                      onChange={(e) => setForm(e.target.value)}
                      className="sr-only"
                    />
                    {f}
                  </label>
                ))}
              </div>
            </div>

            {/* Dosage Selection */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">
                2. Select Dosage
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {options.dosages.map((d) => (
                  <label 
                    key={d}
                    className={`cursor-pointer flex items-center justify-center px-4 py-3 rounded-lg border-2 font-medium transition-all ${
                      dosage === d 
                        ? 'border-cp-blue bg-cp-blue/5 text-cp-blue' 
                        : 'border-gray-200 hover:border-cp-green text-slate-600'
                    }`}
                  >
                    <input 
                      type="radio" 
                      name="dosage" 
                      value={d} 
                      checked={dosage === d} 
                      onChange={(e) => setDosage(e.target.value)}
                      className="sr-only"
                    />
                    {d}
                  </label>
                ))}
              </div>
            </div>

            {/* Quantity Selection */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">
                3. Select Quantity
              </label>
              <div className="flex flex-wrap gap-4">
                {options.quantities.map((q) => (
                  <label 
                    key={q}
                    className={`cursor-pointer w-24 h-16 flex items-center justify-center rounded-lg border-2 font-bold text-lg transition-all ${
                      quantity === q 
                        ? 'border-cp-blue bg-cp-blue/5 text-cp-blue' 
                        : 'border-gray-200 hover:border-cp-green text-slate-600'
                    }`}
                  >
                    <input 
                      type="radio" 
                      name="quantity" 
                      value={q} 
                      checked={quantity === q} 
                      onChange={() => setQuantity(q)}
                      className="sr-only"
                    />
                    {q}
                  </label>
                ))}
                 {/* Custom quantity mock - disabled for simplicity in this demo */}
                 <div className="w-24 h-16 flex items-center justify-center rounded-lg border-2 border-dashed border-gray-300 text-gray-400 text-sm">
                   Custom
                 </div>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              disabled={isLoading || !form || !dosage || !quantity}
              className="bg-cp-green text-cp-navy font-bold text-lg px-10 py-4 rounded-full hover:bg-cp-green-hover transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isLoading ? (
                 <>
                   <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                   Searching...
                 </>
              ) : (
                'Find Lowest Price'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MedicationConfiguration;