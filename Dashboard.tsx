
import React from 'react';
import { InventoryItem, Brand, SaleRecord, PurchaseRecord } from '../types';

interface DashboardProps {
  inventory: InventoryItem[];
  brands: Brand[];
  sales: SaleRecord[];
  purchases: PurchaseRecord[];
}

const Dashboard: React.FC<DashboardProps> = ({ inventory, brands, sales, purchases }) => {
  const currentStockCount = inventory.filter(i => i.status === 'In Stock').length;
  const totalSalesCount = sales.length;
  
  const brandStats = brands.map(brand => {
    const count = inventory.filter(i => i.brandId === brand.id && i.status === 'In Stock').length;
    return { name: brand.name, count };
  }).filter(b => b.count > 0).sort((a, b) => b.count - a.count);

  const maxBrandCount = Math.max(...brandStats.map(b => b.count), 1);

  const today = new Date().toISOString().split('T')[0];
  const salesToday = sales.filter(s => s.date === today).length;
  const purchasesToday = purchases.filter(p => p.date === today).reduce((acc, p) => acc + p.imeis.length, 0);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-300 shadow-md">
          <p className="text-[11px] font-black text-slate-600 uppercase tracking-widest mb-1">Stock on Hand</p>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-slate-950">{currentStockCount}</span>
            <span className="text-xs font-black text-indigo-800 bg-indigo-100 px-2 py-0.5 rounded">Units</span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-300 shadow-md">
          <p className="text-[11px] font-black text-slate-600 uppercase tracking-widest mb-1">Total Sold</p>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-slate-950">{totalSalesCount}</span>
            <span className="text-xs font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">Units</span>
          </div>
        </div>
      </div>

      <div className="bg-slate-950 text-white p-6 rounded-2xl shadow-xl border border-slate-800">
        <h3 className="text-xs font-black uppercase tracking-widest mb-4 text-slate-400">Today's Activity</h3>
        <div className="flex justify-between items-center">
          <div className="space-y-1">
            <p className="text-3xl font-black text-white">+{purchasesToday}</p>
            <p className="text-[10px] font-black text-white/60 uppercase tracking-wider">Stock In</p>
          </div>
          <div className="h-12 w-px bg-white/10"></div>
          <div className="space-y-1 text-right">
            <p className="text-3xl font-black text-emerald-400">-{salesToday}</p>
            <p className="text-[10px] font-black text-white/60 uppercase tracking-wider">Sales Out</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-300 shadow-md">
        <h3 className="font-black text-slate-950 uppercase tracking-tight mb-6">Stock by Brand</h3>
        {brandStats.length > 0 ? (
          <div className="space-y-5">
            {brandStats.map((brand, i) => (
              <div key={brand.name} className="space-y-2">
                <div className="flex justify-between text-xs font-black uppercase tracking-wide">
                  <span className="text-slate-800">{brand.name}</span>
                  <span className="text-slate-950">{brand.count} Units</span>
                </div>
                <div className="h-4 w-full bg-slate-200 rounded-full overflow-hidden border border-slate-300">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ease-out ${i === 0 ? 'bg-indigo-700' : 'bg-indigo-500'}`}
                    style={{ width: `${(brand.count / maxBrandCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-10 text-center text-slate-500 text-sm font-bold bg-slate-50 rounded-xl border border-dashed border-slate-300">
            No stock available.
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
