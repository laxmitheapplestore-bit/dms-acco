
import React, { useState } from 'react';
import { InventoryItem, Brand, Model, SaleRecord } from '../types';

interface SalesFormProps {
  stock: InventoryItem[];
  brands: Brand[];
  models: Model[];
  onAdd: (record: SaleRecord) => Promise<any>;
}

const SalesForm: React.FC<SalesFormProps> = ({ stock, brands, models, onAdd }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [imei, setImei] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSale = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    const item = stock.find(i => i.imei === imei.trim());
    
    if (!item) {
      setError('This IMEI is not in your current stock!');
      return;
    }

    try {
      setIsSubmitting(true);
      await onAdd({
        id: crypto.randomUUID(),
        date,
        imei: imei.trim()
      });
      setImei('');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(`Sale Failed: ${err.message || 'Check connection'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedItem = stock.find(i => i.imei === imei.trim());
  const selectedModel = selectedItem ? models.find(m => m.id === selectedItem.modelId) : null;
  const selectedBrand = selectedItem ? brands.find(b => b.id === selectedItem.brandId) : null;

  return (
    <form onSubmit={handleSale} className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-md border border-slate-300 space-y-5">
        {success && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-4 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-3 animate-in zoom-in">
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
             Sale Processed Successfully!
          </div>
        )}

        <div>
          <label className="block text-xs font-black text-slate-900 uppercase tracking-widest mb-1.5">Date of Sale</label>
          <input 
            type="date" 
            value={date} 
            onChange={e => setDate(e.target.value)}
            className="w-full p-3 border-2 border-slate-400 rounded-xl focus:border-emerald-600 outline-none font-bold text-slate-950 bg-white"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-black text-slate-900 uppercase tracking-widest mb-1.5">Scan/Enter IMEI</label>
          <input 
            type="text" 
            value={imei}
            onChange={e => { setImei(e.target.value); setError(''); }}
            placeholder="Scan device barcode..."
            className="w-full p-4 border-2 border-slate-400 rounded-xl outline-none font-mono font-black text-slate-950 text-lg bg-white focus:border-emerald-600 transition-all"
            required
            autoFocus
          />
          {error && <p className="text-red-700 text-[11px] font-black uppercase mt-2 bg-red-50 p-2 rounded-lg border border-red-200 flex items-center gap-2">{error}</p>}
        </div>

        {selectedItem && (
          <div className="bg-emerald-600 p-5 rounded-2xl border border-emerald-700 shadow-xl animate-in zoom-in">
            <div className="flex justify-between items-start mb-4">
              <h4 className="text-[10px] font-black text-emerald-100 uppercase tracking-widest flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
                Stock Match Found
              </h4>
              <span className="text-[11px] font-black bg-white text-emerald-700 px-3 py-1 rounded-full uppercase">Ready to Sell</span>
            </div>
            <div className="text-white">
              <p className="font-black text-2xl tracking-tight leading-none mb-1">{selectedBrand?.name} {selectedModel?.name}</p>
              <div className="flex flex-col gap-3 mt-4">
                 <div className="flex items-center gap-2">
                    <div className="px-3 py-1.5 bg-white/20 rounded-lg border border-white/20">
                      <p className="text-[9px] font-black uppercase text-emerald-100 leading-none mb-1">Color Variant</p>
                      <p className="text-sm font-black text-white uppercase tracking-tight">{selectedItem.colorHex || 'Not Specified'}</p>
                    </div>
                    <div className="flex-1 px-3 py-1.5 bg-white/10 rounded-lg border border-white/10 text-right">
                      <p className="text-[9px] font-black uppercase text-emerald-100 leading-none mb-1">Stock Since</p>
                      <p className="text-sm font-black text-white">{selectedItem.purchaseDate}</p>
                    </div>
                 </div>
                 <div className="bg-emerald-700/50 p-2.5 rounded-xl border border-emerald-500/30">
                    <p className="text-[8px] font-black text-emerald-300 uppercase tracking-[0.2em] mb-1">Validated IMEI</p>
                    <p className="text-xs font-mono font-bold tracking-widest">{selectedItem.imei}</p>
                 </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <button 
        type="submit" 
        disabled={!selectedItem || isSubmitting}
        className="w-full bg-emerald-700 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl border-b-4 border-emerald-900 active:border-b-0 active:translate-y-1 disabled:opacity-50 transition-all flex items-center justify-center gap-3"
      >
        {isSubmitting ? (
           <>
            <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Processing...
           </>
        ) : 'Finalize Sale Entry'}
      </button>
    </form>
  );
};

export default SalesForm;
