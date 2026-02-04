
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Brand, Model, InventoryItem, ViewType, PurchaseRecord, SaleRecord } from './types';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import StockView from './components/StockView';
import ConfigPage from './components/ConfigPage';
import HistoryView from './components/HistoryView';
import UnifiedTransactions from './components/UnifiedTransactions';
import Auth from './components/Auth';
import { supabase } from './supabase';

const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

const App: React.FC = () => {
  const saveLocal = (key: string, data: any) => localStorage.setItem(`mipro_${key}`, JSON.stringify(data));
  const getLocal = (key: string) => {
    const d = localStorage.getItem(`mipro_${key}`);
    try {
      return d ? JSON.parse(d) : null;
    } catch {
      return null;
    }
  };

  const [view, setView] = useState<ViewType>('dashboard');
  const [brands, setBrands] = useState<Brand[]>(getLocal('brands') || []);
  const [models, setModels] = useState<Model[]>(getLocal('models') || []);
  const [inventory, setInventory] = useState<InventoryItem[]>(getLocal('inventory') || []);
  const [purchases, setPurchases] = useState<PurchaseRecord[]>(getLocal('purchases') || []);
  const [sales, setSales] = useState<SaleRecord[]>(getLocal('sales') || []);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);
  
  const isSyncing = useRef(false);

  const fetchAllData = useCallback(async (showLoading = true) => {
    if (!session?.user?.id || isSyncing.current) return;
    if (showLoading) setLoading(true);
    
    try {
      const [
        { data: bData }, 
        { data: mData }, 
        { data: iData }, 
        { data: pData }, 
        { data: sData }
      ] = await Promise.all([
        supabase.from('brands').select('*'),
        supabase.from('models').select('*'),
        supabase.from('inventory').select('*'),
        supabase.from('purchases').select('*').order('date', { ascending: false }),
        supabase.from('sales').select('*').order('date', { ascending: false })
      ]);

      if (bData) {
        setBrands(bData);
        saveLocal('brands', bData);
      }
      
      if (mData) {
        const mapped = mData.map(m => ({
          id: m.id,
          brandId: m.brand_id,
          name: m.name,
          colorHex: m.color_hex,
          user_id: m.user_id
        }));
        setModels(mapped);
        saveLocal('models', mapped);
      }

      if (iData) {
        const mapped = iData.map(i => ({ 
          imei: i.imei,
          brandId: i.brand_id, 
          modelId: i.model_id, 
          colorHex: i.color_hex,
          purchaseDate: i.purchase_date, 
          status: i.status,
          saleDate: i.sale_date,
          user_id: i.user_id
        }));
        setInventory(mapped);
        saveLocal('inventory', mapped);
      }

      if (pData) {
        const mapped = pData.map(p => ({ 
          id: p.id,
          date: p.date,
          brandId: p.brand_id, 
          modelId: p.model_id,
          colorHex: p.color_hex || '', // Handle legacy records
          imeis: p.imeis,
          user_id: p.user_id
        }));
        setPurchases(mapped);
        saveLocal('purchases', mapped);
      }

      if (sData) {
        setSales(sData);
        saveLocal('sales', sData);
      }
    } catch (error) {
      console.warn('Sync failed:', error);
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) fetchAllData();
  }, [session, fetchAllData]);

  const handleLogout = async () => {
    if (confirm('Are you sure you want to sign out?')) {
      await supabase.auth.signOut();
      localStorage.clear();
      setBrands([]);
      setModels([]);
      setInventory([]);
      setPurchases([]);
      setSales([]);
      setSession(null);
    }
  };

  const handleAddBrand = async (name: string) => {
    if (!session?.user?.id) return;
    const newBrand = { id: generateUUID(), name, user_id: session.user.id };
    setBrands(prev => [...prev, newBrand].sort((a, b) => a.name.localeCompare(b.name)));
    try {
      const { error } = await supabase.from('brands').insert([newBrand]);
      if (error) throw error;
      fetchAllData(false);
    } catch (e: any) {
      alert(`Error adding brand: ${e.message}`);
    }
  };

  const handleDeleteBrand = async (id: string) => {
    if (!confirm('Delete this brand?')) return;
    setBrands(prev => prev.filter(b => b.id !== id));
    try { await supabase.from('brands').delete().eq('id', id); } catch (e) {}
  };

  const handleAddModel = async (brandId: string, name: string, colorHex: string) => {
    if (!session?.user?.id) return;
    const id = generateUUID();
    const dbModel = { id, brand_id: brandId, name, color_hex: colorHex, user_id: session.user.id };
    setModels(prev => [...prev, { id, brandId, name, colorHex }].sort((a, b) => a.name.localeCompare(b.name)));
    try {
      const { error } = await supabase.from('models').insert([dbModel]);
      if (error) throw error;
      fetchAllData(false);
    } catch (e: any) {
      alert(`Error adding model: ${e.message}`);
    }
  };

  const handleDeleteModel = async (id: string) => {
    if (!confirm('Delete this model?')) return;
    setModels(prev => prev.filter(m => m.id !== id));
    try { await supabase.from('models').delete().eq('id', id); } catch (e) {}
  };

  const handleAddPurchase = async (record: PurchaseRecord) => {
    if (!session?.user?.id) return;
    isSyncing.current = true;
    const purchaseId = record.id || generateUUID();
    
    const dbPurchase = {
      id: purchaseId,
      date: record.date,
      brand_id: record.brandId,
      model_id: record.modelId,
      imeis: record.imeis,
      user_id: session.user.id
    };

    const dbItems = record.imeis.map(imei => ({
      imei,
      brand_id: record.brandId,
      model_id: record.modelId,
      color_hex: record.colorHex,
      purchase_date: record.date,
      status: 'In Stock',
      user_id: session.user.id
    }));

    setPurchases(prev => [{...record, id: purchaseId}, ...prev]);
    setInventory(prev => [...prev, ...record.imeis.map(imei => ({
      imei, brandId: record.brandId, modelId: record.modelId, colorHex: record.colorHex, purchaseDate: record.date, status: 'In Stock' as const
    }))]);

    try {
      const { error: pErr } = await supabase.from('purchases').insert([dbPurchase]);
      if (pErr) throw pErr;
      
      const { error: iErr } = await supabase.from('inventory').insert(dbItems);
      if (iErr) throw iErr;
      
      isSyncing.current = false;
      await fetchAllData(false);
      return true;
    } catch (e: any) { 
      isSyncing.current = false;
      console.error('Purchase failed:', e);
      throw e;
    }
  };

  const handleAddSale = async (record: SaleRecord) => {
    if (!session?.user?.id) return;
    isSyncing.current = true;
    const saleId = record.id || generateUUID();
    const dbSale = { id: saleId, date: record.date, imei: record.imei, user_id: session.user.id };
    
    setSales(prev => [{...record, id: saleId}, ...prev]);
    setInventory(prev => prev.map(item => 
      item.imei === record.imei ? { ...item, status: 'Sold' as const, saleDate: record.date } : item
    ));

    try {
      const { error: sErr } = await supabase.from('sales').insert([dbSale]);
      if (sErr) throw sErr;
      
      const { error: iErr } = await supabase.from('inventory').update({ status: 'Sold', sale_date: record.date }).eq('imei', record.imei).eq('user_id', session.user.id);
      if (iErr) throw iErr;
      
      isSyncing.current = false;
      await fetchAllData(false);
      return true;
    } catch (e: any) { 
      isSyncing.current = false;
      console.error('Sale failed:', e);
      throw e;
    }
  };

  if (loading && !session) return <div className="min-h-screen flex items-center justify-center bg-slate-100 font-black uppercase text-xs tracking-widest text-slate-400">Loading Cloud Data...</div>;
  if (!session) return <Auth />;

  return (
    <div className="min-h-screen pb-24 max-w-2xl mx-auto shadow-2xl bg-white relative border-x border-slate-300">
      <header className="bg-slate-950 text-white p-5 sticky top-0 z-30 flex justify-between items-center shadow-lg">
        <div className="flex-1 overflow-hidden mr-4">
          <h1 className="text-xl font-black uppercase tracking-tighter truncate">
            {view === 'dashboard' && 'Laxmi Dashboard'}
            {view === 'stock' && 'Live Stock'}
            {view === 'transactions' && 'Counter Entry'}
            {view === 'config' && 'Setup'}
            {view === 'history' && 'Logs'}
          </h1>
          <p className="text-[10px] text-slate-400 font-black tracking-widest uppercase truncate">{session.user.email}</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => handleLogout()} 
            title="Logout"
            className="bg-slate-800 p-2.5 rounded-xl transition active:scale-95 hover:bg-red-900 border border-slate-700 hover:border-red-700"
          >
            <svg className="w-5 h-5 text-slate-300 hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
          <button 
            onClick={() => fetchAllData()} 
            title="Refresh Sync"
            className="bg-slate-800 p-2.5 rounded-xl transition active:scale-95 hover:bg-slate-700 border border-slate-700"
          >
             <svg className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          </button>
        </div>
      </header>

      <main className="p-4 md:p-6 bg-slate-50 min-h-[calc(100vh-140px)]">
        {view === 'dashboard' && <Dashboard inventory={inventory} brands={brands} sales={sales} purchases={purchases} />}
        {view === 'stock' && <StockView inventory={inventory.filter(i => i.status === 'In Stock')} brands={brands} models={models} />}
        {view === 'transactions' && (
          <UnifiedTransactions 
            brands={brands}
            models={models}
            stock={inventory.filter(i => i.status === 'In Stock')}
            onAddPurchase={handleAddPurchase}
            onAddSale={handleAddSale}
            existingImeis={inventory.map(i => i.imei)}
          />
        )}
        {view === 'config' && (
          <ConfigPage 
            brands={brands}
            models={models}
            onAddBrand={handleAddBrand}
            onDeleteBrand={handleDeleteBrand}
            onAddModel={handleAddModel}
            onDeleteModel={handleDeleteModel}
          />
        )}
        {view === 'history' && (
          <HistoryView 
            purchases={purchases}
            sales={sales}
            brands={brands}
            models={models}
            inventory={inventory}
          />
        )}
      </main>

      <Navigation currentView={view} setView={setView} />
    </div>
  );
};

export default App;
