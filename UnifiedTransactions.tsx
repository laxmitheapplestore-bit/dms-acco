
import React, { useState } from 'react';
import { Brand, Model, InventoryItem, PurchaseRecord, SaleRecord } from '../types';
import PurchaseForm from './PurchaseForm';
import SalesForm from './SalesForm';

interface UnifiedTransactionsProps {
  brands: Brand[];
  models: Model[];
  stock: InventoryItem[];
  // Fix: changed return type from void to Promise<any> to match child component props
  onAddPurchase: (record: PurchaseRecord) => Promise<any>;
  // Fix: changed return type from void to Promise<any> to match child component props
  onAddSale: (record: SaleRecord) => Promise<any>;
  existingImeis: string[];
}

const UnifiedTransactions: React.FC<UnifiedTransactionsProps> = ({ brands, models, stock, onAddPurchase, onAddSale, existingImeis }) => {
  const [activeTab, setActiveTab] = useState<'buy' | 'sell'>('buy');

  return (
    <div className="space-y-6">
      <div className="flex bg-slate-200 p-1.5 rounded-2xl border border-slate-300">
        <button 
          onClick={() => setActiveTab('buy')}
          className={`flex-1 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'buy' ? 'bg-indigo-700 text-white shadow-lg border border-indigo-800' : 'text-slate-600 hover:text-slate-800'}`}
        >
          New Purchase
        </button>
        <button 
          onClick={() => setActiveTab('sell')}
          className={`flex-1 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'sell' ? 'bg-emerald-700 text-white shadow-lg border border-emerald-800' : 'text-slate-600 hover:text-slate-800'}`}
        >
          Record Sale
        </button>
      </div>

      <div className="animate-in fade-in zoom-in duration-300">
        {activeTab === 'buy' ? (
          <div className="space-y-4">
             <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 rounded-r-xl">
               <p className="text-[10px] font-black text-indigo-700 uppercase tracking-widest">Buy Mode</p>
               <p className="text-xs font-bold text-indigo-900/70">Add devices to your inventory.</p>
             </div>
             <PurchaseForm 
                brands={brands}
                models={models}
                onAdd={onAddPurchase}
                existingImeis={existingImeis}
             />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-r-xl">
               <p className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">Sell Mode</p>
               <p className="text-xs font-bold text-emerald-900/70">Scan IMEI to remove from stock.</p>
             </div>
            <SalesForm 
              stock={stock}
              brands={brands}
              models={models}
              onAdd={onAddSale}
            />
          </div>
        )}
      </div>

      <div className="pt-8 border-t border-slate-200 text-center">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Current Active Stock: {stock.length} Units</p>
      </div>
    </div>
  );
};

export default UnifiedTransactions;