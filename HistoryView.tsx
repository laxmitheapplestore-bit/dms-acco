
import React, { useState } from 'react';
import { PurchaseRecord, SaleRecord, Brand, Model, InventoryItem } from '../types';

interface HistoryViewProps {
  purchases: PurchaseRecord[];
  sales: SaleRecord[];
  brands: Brand[];
  models: Model[];
  inventory: InventoryItem[];
}

const HistoryView: React.FC<HistoryViewProps> = ({ purchases, sales, brands, models, inventory }) => {
  const [tab, setTab] = useState<'purchases' | 'sales'>('purchases');

  return (
    <div className="space-y-5">
      <div className="flex bg-slate-200 p-1 rounded-xl border border-slate-300 shadow-inner">
        <button 
          onClick={() => setTab('purchases')}
          className={`flex-1 py-2.5 text-xs font-black rounded-lg transition-all uppercase tracking-widest ${tab === 'purchases' ? 'bg-indigo-700 shadow-md text-white border border-indigo-800' : 'text-slate-600 hover:text-slate-900'}`}
        >
          Purchases
        </button>
        <button 
          onClick={() => setTab('sales')}
          className={`flex-1 py-2.5 text-xs font-black rounded-lg transition-all uppercase tracking-widest ${tab === 'sales' ? 'bg-emerald-700 shadow-md text-white border border-emerald-800' : 'text-slate-600 hover:text-slate-900'}`}
        >
          Sales
        </button>
      </div>

      {tab === 'purchases' && (
        <div className="space-y-4">
          {purchases.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300">
              <p className="text-sm font-black text-slate-400 uppercase tracking-widest">No Purchases Logged</p>
            </div>
          ) : (
            purchases.map(p => {
              const brand = brands.find(b => b.id === p.brandId);
              const model = models.find(m => m.id === p.modelId);
              return (
                <div key={p.id} className="bg-white p-5 rounded-2xl border border-slate-300 shadow-md animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-black text-slate-950 text-base">{brand?.name} {model?.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">{p.date}</span>
                        <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                        <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{p.colorHex || 'Standard'}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-black bg-indigo-100 text-indigo-900 border border-indigo-200 px-3 py-1.5 rounded-full uppercase">
                      +{p.imeis.length} Units
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {p.imeis.map(imei => (
                      <span key={imei} className="text-[10px] font-mono font-bold bg-slate-100 border border-slate-300 px-2 py-1 rounded-md text-slate-800">
                        {imei}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'sales' && (
        <div className="space-y-4">
          {sales.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300">
              <p className="text-sm font-black text-slate-400 uppercase tracking-widest">No Sales Logged</p>
            </div>
          ) : (
            sales.map(s => {
              const item = inventory.find(i => i.imei === s.imei);
              const brand = item ? brands.find(b => b.id === item.brandId) : null;
              const model = item ? models.find(m => m.id === item.modelId) : null;
              return (
                <div key={s.id} className="bg-white p-5 rounded-2xl border border-slate-300 shadow-md flex justify-between items-center animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-100 border border-emerald-200 rounded-2xl flex items-center justify-center text-emerald-700 shadow-sm">
                      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-black text-slate-950">{brand?.name} {model?.name}</h4>
                      <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{item?.colorHex || 'Standard'}</p>
                      <p className="text-[11px] font-mono font-bold text-slate-700">IMEI: {s.imei}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 uppercase mb-1">Sold Out</p>
                    <p className="text-[10px] font-black text-slate-500">{s.date}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default HistoryView;
