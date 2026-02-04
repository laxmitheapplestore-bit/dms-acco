
import React, { useState } from 'react';
import { Brand, Model } from '../types';

interface ConfigPageProps {
  brands: Brand[];
  models: Model[];
  onAddBrand: (name: string) => Promise<void>;
  onDeleteBrand: (id: string) => Promise<void>;
  onAddModel: (brandId: string, name: string, colorHex: string) => Promise<void>;
  onDeleteModel: (id: string) => Promise<void>;
}

const ConfigPage: React.FC<ConfigPageProps> = ({ brands, models, onAddBrand, onDeleteBrand, onAddModel, onDeleteModel }) => {
  const [brandName, setBrandName] = useState('');
  const [modelName, setModelName] = useState('');
  const [selectedBrandId, setSelectedBrandId] = useState('');
  const [colorName, setColorName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleAddBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = brandName.trim();
    if (!cleanName || isProcessing) return;
    
    if (brands.some(b => b.name.toLowerCase() === cleanName.toLowerCase())) {
      alert('This brand already exists!');
      return;
    }

    setIsProcessing(true);
    try {
      await onAddBrand(cleanName);
      setBrandName('');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAddModel = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanModelName = modelName.trim();
    const cleanColor = colorName.trim() || 'Standard';
    if (!cleanModelName || !selectedBrandId || isProcessing) return;
    
    setIsProcessing(true);
    try {
      await onAddModel(selectedBrandId, cleanModelName, cleanColor);
      setModelName('');
      setColorName('');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Brands Section */}
      <section className="bg-white p-6 rounded-2xl shadow-md border border-slate-300">
        <h3 className="text-lg font-black text-slate-950 uppercase tracking-tight mb-4">Brands Catalog</h3>
        <form onSubmit={handleAddBrand} className="flex gap-2 mb-6">
          <input 
            type="text" 
            value={brandName}
            onChange={e => setBrandName(e.target.value)}
            placeholder="e.g. Samsung"
            className="flex-1 p-3 border-2 border-slate-300 rounded-xl focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 outline-none font-bold text-slate-950 bg-white"
            disabled={isProcessing}
            required
          />
          <button 
            type="submit"
            disabled={isProcessing || !brandName.trim()}
            className="bg-indigo-700 text-white px-6 py-2 rounded-xl font-black uppercase text-xs shadow-md shadow-indigo-100 hover:bg-indigo-800 active:scale-95 transition-all disabled:opacity-50 min-w-[80px]"
          >
            {isProcessing ? 'Wait...' : 'Add'}
          </button>
        </form>
        <div className="space-y-2">
          {brands.map(b => (
            <div key={b.id} className="flex justify-between items-center p-3 bg-slate-900 border border-slate-800 rounded-xl shadow-inner group">
              <span className="font-black text-white uppercase tracking-tight">{b.name}</span>
              <button 
                type="button"
                onClick={() => confirm('Delete brand?') && onDeleteBrand(b.id)} 
                className="text-slate-400 hover:text-red-500 p-1.5 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))}
          {brands.length === 0 && <p className="text-center py-4 text-slate-400 text-[10px] font-black uppercase tracking-widest">No brands added yet</p>}
        </div>
      </section>

      {/* Models Section */}
      <section className="bg-white p-6 rounded-2xl shadow-md border border-slate-300">
        <h3 className="text-lg font-black text-slate-950 uppercase tracking-tight mb-4">Device Models</h3>
        <form onSubmit={handleAddModel} className="space-y-4 mb-6">
          <select 
            value={selectedBrandId} 
            onChange={e => setSelectedBrandId(e.target.value)}
            className="w-full p-3 border-2 border-slate-300 rounded-xl focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 outline-none font-bold text-slate-950 bg-white"
            disabled={isProcessing}
            required
          >
            <option value="">Link to Brand</option>
            {brands.map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input 
              type="text" 
              value={modelName}
              onChange={e => setModelName(e.target.value)}
              placeholder="Model (e.g. S24 Ultra)"
              className="p-3 border-2 border-slate-300 rounded-xl focus:border-indigo-600 outline-none font-bold text-slate-950 bg-white"
              disabled={isProcessing}
              required
            />
            <input 
              type="text" 
              value={colorName}
              onChange={e => setColorName(e.target.value)}
              placeholder="Default Color (e.g. Black)"
              className="p-3 border-2 border-slate-300 rounded-xl focus:border-indigo-600 outline-none font-bold text-slate-950 bg-white"
              disabled={isProcessing}
            />
          </div>
          <button 
            type="submit"
            disabled={isProcessing || !modelName.trim() || !selectedBrandId}
            className="w-full bg-indigo-700 text-white py-3 rounded-xl font-black uppercase text-xs shadow-md shadow-indigo-100 hover:bg-indigo-800 disabled:opacity-50 transition-all active:scale-95"
          >
            {isProcessing ? 'Adding Model...' : 'Register Model'}
          </button>
        </form>
        
        <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
          {brands.map(brand => {
            const bModels = models.filter(m => m.brandId === brand.id);
            if (bModels.length === 0) return null;
            return (
              <div key={brand.id} className="pt-4 border-t border-slate-100">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 px-1">{brand.name}</h4>
                <div className="grid grid-cols-1 gap-1">
                  {bModels.map(m => (
                    <div key={m.id} className="flex justify-between items-center p-3 bg-slate-900 border border-slate-800 rounded-xl group">
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-white tracking-tight">{m.name}</span>
                        <span className="text-[10px] font-bold text-indigo-400 uppercase">{m.colorHex || 'No Color Set'}</span>
                      </div>
                      <button 
                        type="button"
                        onClick={() => confirm('Delete Model?') && onDeleteModel(m.id)} 
                        className="text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default ConfigPage;
