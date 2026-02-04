
import React, { useState, useEffect } from 'react';
import { Brand, Model, PurchaseRecord } from '../types';

interface PurchaseFormProps {
  brands: Brand[];
  models: Model[];
  onAdd: (record: PurchaseRecord) => Promise<any>;
  existingImeis: string[];
}

const PurchaseForm: React.FC<PurchaseFormProps> = ({ brands, models, onAdd, existingImeis }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [imeiInput, setImeiInput] = useState('');
  const [imeiList, setImeiList] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    setSelectedModel('');
    setSelectedColor('');
  }, [selectedBrand]);

  useEffect(() => {
    const model = models.find(m => m.id === selectedModel);
    if (model) setSelectedColor(model.colorHex || '');
  }, [selectedModel]);

  const filteredModels = models.filter(m => m.brandId === selectedBrand);

  const handleAddImei = () => {
    const trimmed = imeiInput.trim();
    if (!trimmed) return;
    
    if (imeiList.includes(trimmed)) {
      setError('IMEI already added to this list');
      return;
    }

    if (existingImeis.includes(trimmed)) {
      setError('IMEI already exists in inventory (Must be unique)');
      return;
    }

    setImeiList([...imeiList, trimmed]);
    setImeiInput('');
    setError('');
    setSuccess(false);
  };

  const removeImei = (idx: number) => {
    setImeiList(imeiList.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setError('');
    setSuccess(false);
    
    if (!selectedBrand || !selectedModel) {
      setError('Please select Brand and Model');
      return;
    }

    if (imeiList.length === 0) {
      setError('Add at least one IMEI');
      return;
    }

    try {
      setIsSubmitting(true);
      const record: PurchaseRecord = {
        id: 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
          const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
          return v.toString(16);
        }),
        date,
        brandId: selectedBrand,
        modelId: selectedModel,
        colorHex: selectedColor || 'Standard',
        imeis: imeiList
      };
      
      const success = await onAdd(record);
      
      if (success) {
        setImeiList([]);
        setImeiInput('');
        setSelectedModel('');
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
      
    } catch (err: any) {
      console.error('Purchase Submit Error:', err);
      setError(`Finalize Failed: ${err.message || 'Check database connection'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-md border border-slate-300 space-y-5">
        {success && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-4 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-3 animate-in zoom-in">
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
             Stock Added Successfully!
          </div>
        )}

        <div>
          <label className="block text-xs font-black text-slate-900 uppercase tracking-widest mb-1.5">Purchase Date</label>
          <input 
            type="date" 
            value={date} 
            onChange={e => setDate(e.target.value)}
            className="w-full p-3 border-2 border-slate-400 rounded-xl focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 outline-none transition-all font-bold text-slate-950 bg-white"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-black text-slate-900 uppercase tracking-widest mb-1.5">Brand</label>
            <select 
              value={selectedBrand} 
              onChange={e => setSelectedBrand(e.target.value)}
              className="w-full p-3 border-2 border-slate-400 rounded-xl focus:border-indigo-600 outline-none font-bold text-slate-950 bg-white"
              required
            >
              <option value="">Select Brand</option>
              {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-black text-slate-900 uppercase tracking-widest mb-1.5">Model</label>
            <select 
              value={selectedModel} 
              onChange={e => setSelectedModel(e.target.value)}
              className="w-full p-3 border-2 border-slate-400 rounded-xl focus:border-indigo-600 outline-none font-bold text-slate-950 bg-white disabled:bg-slate-50"
              disabled={!selectedBrand}
              required
            >
              <option value="">Select Model</option>
              {filteredModels.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
        </div>

        {selectedModel && (
          <div className="pt-2 animate-in fade-in slide-in-from-top-2">
            <label className="block text-xs font-black text-slate-900 uppercase tracking-widest mb-1.5">Device Color (Text)</label>
            <input 
              type="text" 
              value={selectedColor} 
              onChange={e => setSelectedColor(e.target.value)}
              placeholder="e.g. Space Gray, Rose Gold..."
              className="w-full p-3 border-2 border-slate-400 rounded-xl focus:border-indigo-600 outline-none font-bold text-slate-950 bg-white"
            />
          </div>
        )}

        <div className="pt-2 border-t border-slate-100">
          <label className="block text-xs font-black text-slate-900 uppercase tracking-widest mb-1.5">Scan/Add IMEIs</label>
          <div className="flex gap-2">
            <input 
              type="text" 
              value={imeiInput}
              onChange={e => { setImeiInput(e.target.value); setError(''); }}
              placeholder="Enter unique IMEI..."
              className="flex-1 p-3 border-2 border-slate-400 rounded-xl outline-none font-mono font-bold text-slate-950 bg-white"
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddImei(); } }}
            />
            <button type="button" onClick={handleAddImei} className="bg-slate-950 text-white px-5 py-3 rounded-xl font-black uppercase text-xs hover:bg-slate-800 transition-colors">Add</button>
          </div>
          {error && <p className="text-red-700 text-[11px] font-black uppercase mt-1.5 bg-red-50 p-2 rounded-lg border border-red-200">{error}</p>}
        </div>

        <div className="space-y-2 max-h-40 overflow-y-auto">
          {imeiList.map((imei, idx) => (
            <div key={idx} className="flex justify-between items-center bg-slate-50 px-4 py-2 rounded-xl border border-slate-200">
              <span className="font-mono text-sm font-black">{imei}</span>
              <button type="button" onClick={() => removeImei(idx)} className="text-red-600 p-1 hover:bg-red-50 rounded-lg transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          ))}
        </div>
      </div>

      <button 
        type="submit" 
        disabled={isSubmitting}
        className="w-full bg-indigo-700 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl border-b-4 border-indigo-900 active:border-b-0 active:translate-y-1 disabled:opacity-50 flex items-center justify-center gap-3 transition-all"
      >
        {isSubmitting ? (
          <>
            <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Finalizing...
          </>
        ) : `Finalize Purchase (${imeiList.length})`}
      </button>
    </form>
  );
};

export default PurchaseForm;
