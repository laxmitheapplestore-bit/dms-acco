
import React from 'react';
import { InventoryItem, Brand, Model } from '../types';

interface StockViewProps {
  inventory: InventoryItem[];
  brands: Brand[];
  models: Model[];
}

const StockView: React.FC<StockViewProps> = ({ inventory, brands, models }) => {
  const groupedData = brands.map(brand => {
    const brandModels = models.filter(m => m.brandId === brand.id);
    const modelStock = brandModels.map(model => {
      const items = inventory.filter(i => i.modelId === model.id);
      
      // Group items by color
      const colorsMap: Record<string, InventoryItem[]> = {};
      items.forEach(item => {
        const color = (item.colorHex || model.colorHex || 'Standard').trim();
        if (!colorsMap[color]) colorsMap[color] = [];
        colorsMap[color].push(item);
      });

      const colorBreakdown = Object.keys(colorsMap).map(colorName => ({
        colorName,
        count: colorsMap[colorName].length,
        items: colorsMap[colorName]
      })).sort((a, b) => b.count - a.count);

      return {
        ...model,
        colorBreakdown,
        totalItems: items.length
      };
    }).filter(m => m.totalItems > 0);

    return {
      ...brand,
      modelStock
    };
  }).filter(b => b.modelStock.length > 0);

  if (inventory.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-slate-500">
        <p className="text-xl font-black text-slate-900 uppercase tracking-tight">Warehouse Empty</p>
        <p className="text-sm font-bold opacity-75 mt-1">Add new stock via the Purchase page.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-4">
      <div className="flex justify-between items-center px-1">
        <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest text-[10px]">Current Live Inventory</h2>
        <span className="bg-slate-950 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter shadow-lg">
          {inventory.length} units in stock
        </span>
      </div>

      {groupedData.map(brand => (
        <div key={brand.id} className="bg-white rounded-2xl shadow-md border border-slate-300 overflow-hidden animate-in fade-in slide-in-from-bottom-2">
          <div className="bg-slate-900 px-5 py-3 border-b border-slate-800 flex justify-between items-center">
            <h2 className="text-sm font-black text-white uppercase tracking-tight">{brand.name}</h2>
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
               <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {brand.modelStock.map(model => (
              <div key={model.id} className="p-5">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-black text-slate-900 tracking-tight text-xl leading-none">{model.name}</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Model Availability</p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-indigo-700 leading-none block">{model.totalItems}</span>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Total Units</span>
                  </div>
                </div>
                
                {/* Color Breakdown Summary */}
                <div className="flex flex-wrap gap-2 mb-4 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  {model.colorBreakdown.map(cb => (
                    <div key={cb.colorName} className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg shadow-sm border border-slate-200">
                      <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight">{cb.colorName}</span>
                      <span className="w-px h-3 bg-slate-200"></span>
                      <span className="text-[11px] font-black text-indigo-600">{cb.count}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-4">
                  {model.colorBreakdown.map(cb => (
                    <div key={cb.colorName} className="space-y-1.5">
                      <div className="flex items-center gap-2 px-1">
                        <div className="h-1 w-4 bg-indigo-500 rounded-full"></div>
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
                          {cb.colorName} Variant Unit List
                        </span>
                      </div>
                      <div className="grid grid-cols-1 gap-1">
                        {cb.items.map(item => (
                          <div 
                            key={item.imei} 
                            className="text-xs font-mono bg-white border border-slate-200 p-3 rounded-xl flex justify-between items-center hover:border-indigo-300 transition-colors"
                          >
                            <span className="text-slate-950 font-black tracking-tight">{item.imei}</span>
                            <div className="text-right">
                              <span className="text-[9px] text-slate-400 font-bold block leading-none">{item.purchaseDate}</span>
                              <span className="text-[8px] text-indigo-400 font-black uppercase tracking-widest">In Stock</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default StockView;
