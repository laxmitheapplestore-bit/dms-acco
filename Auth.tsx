
import React, { useState } from 'react';
import { supabase } from '../supabase';

const Auth: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const cleanEmail = email.trim().toLowerCase();
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      setLoading(false);
      return;
    }

    try {
      if (isSignUp) {
        const { data, error: signUpError } = await supabase.auth.signUp({ 
          email: cleanEmail, 
          password,
        });
        
        if (signUpError) throw signUpError;
        
        if (data.user && !data.session) {
          setError('Success! But you must check your email to confirm the account OR turn off "Confirm Email" in Supabase settings to log in immediately.');
        } else if (data.user && data.session) {
          // Logged in immediately (Confirmation was off)
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ 
          email: cleanEmail, 
          password 
        });
        if (signInError) {
          if (signInError.message === 'Invalid login credentials') {
            throw new Error('Account not found or wrong password. Did you "Sign Up" first?');
          }
          throw signInError;
        }
      }
    } catch (err: any) {
      console.error(err);
      if (err.message?.toLowerCase().includes('email limit exceeded')) {
        setError('Supabase Error: Go to Auth > Settings and turn OFF "Confirm Email" to fix this.');
      } else {
        setError(err.message || 'An unexpected error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-950 p-8 text-center">
          <h1 className="text-2xl font-black text-white uppercase tracking-tighter">Inventory Pro</h1>
          <p className="text-indigo-400 text-[10px] font-black uppercase tracking-widest mt-1">Laxmi Apple Store Manager</p>
        </div>
        
        <form onSubmit={handleAuth} className="p-8 space-y-6">
          <div className="flex justify-between items-end border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                {isSignUp ? 'Create Account' : 'Sign In'}
              </h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">
                {isSignUp ? 'Join the inventory system' : 'Access your dashboard'}
              </p>
            </div>
            <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${isSignUp ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'}`}>
              {isSignUp ? 'Registration' : 'Login'}
            </div>
          </div>
          
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-r-xl text-xs font-bold animate-in fade-in slide-in-from-top-1">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                </svg>
                <div className="space-y-1">
                   <p className="uppercase tracking-wider text-[10px] opacity-70">Error Message</p>
                   <p className="leading-relaxed">{error}</p>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Store Email</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-4 border-2 border-slate-200 rounded-2xl focus:border-indigo-600 outline-none font-bold text-slate-950 transition-all bg-slate-50 focus:bg-white"
                placeholder="email@example.com"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Password (Min 6 chars)</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-4 border-2 border-slate-200 rounded-2xl focus:border-indigo-600 outline-none font-bold text-slate-950 transition-all bg-slate-50 focus:bg-white"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest transition shadow-xl active:scale-95 disabled:opacity-50 text-white ${isSignUp ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-slate-950 hover:bg-slate-800'}`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : (
              isSignUp ? 'Confirm Registration' : 'Log Into Dashboard'
            )}
          </button>

          <div className="text-center pt-2 space-y-4">
            <button 
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError(null);
              }}
              className="text-xs font-black text-indigo-600 uppercase tracking-widest hover:underline decoration-2 underline-offset-4"
            >
              {isSignUp ? 'Already have an account? Sign In' : 'Need an account? Sign Up'}
            </button>
            
            {!isSignUp && (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-left">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 border-b border-slate-200 pb-1">Troubleshooting Login</p>
                <ul className="text-[10px] font-bold text-slate-600 space-y-1 list-disc ml-3">
                  <li>Ensure you have <strong>Signed Up</strong> first.</li>
                  <li>Password must be at least <strong>6 characters</strong>.</li>
                  <li>Check for typos in your email.</li>
                  <li>Email confirmation must be <strong>OFF</strong> in Supabase.</li>
                </ul>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default Auth;
