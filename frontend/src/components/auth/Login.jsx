import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../../services/auth';
import { Store, Lock, Mail, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleLoginSubmit = async (loginEmail, loginPass) => {
    setError('');
    setLoading(true);

    try {
      const data = await loginUser({ email: loginEmail || email, password: loginPass || password });
      
      // Role redirection
      if (data.user.role === 'admin') {
        navigate('/admin');
      } else if (data.user.role === 'cashier') {
        navigate('/cashier/dashboard');
      } else {
        navigate('/cashier/dashboard');
      }
    } catch (err) {
      console.error('Login error:', err);
      const msg = err.response?.data?.message || 
                  err.response?.data?.errors?.email?.[0] || 
                  'Login failed. Please check your email and password.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    handleLoginSubmit(email, password);
  };

  const handleQuickDemoLogin = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    handleLoginSubmit(demoEmail, demoPass);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4 font-sans relative overflow-hidden">
      
      {/* Background ambient gradient glow */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 space-y-6 relative border border-slate-100 z-10">
        
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-gradient-to-tr from-blue-600 to-indigo-600 text-white rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-blue-500/30">
            <Store size={28} />
          </div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Smart POS Portal</h2>
          <p className="text-xs text-slate-500">Sign in to your counter register or admin console</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 text-red-700 p-3.5 rounded-2xl text-xs font-semibold border border-red-100 animate-in fade-in duration-200">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
              <input
                type="email"
                required
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition font-medium"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="cashier@pos.com"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
              <input
                type="password"
                required
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition font-medium"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white py-3.5 rounded-2xl font-bold text-xs sm:text-sm transition duration-200 shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transform active:scale-98"
          >
            {loading ? 'Authenticating...' : (
              <>
                <span>Sign In to Register</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* Quick Demo One-Click Fill & Login */}
        <div className="border-t border-slate-100 pt-4 space-y-2">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">Quick Demo Access</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleQuickDemoLogin('cashier@pos.com', '12345678')}
              className="p-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition border border-blue-100"
            >
              <UserCheck size={14} /> Cashier Demo
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemoLogin('admin@pos.com', '12345678')}
              className="p-2.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition border border-purple-100"
            >
              <ShieldCheck size={14} /> Admin Demo
            </button>
          </div>
          <p className="text-[10px] text-slate-400 text-center pt-1">
            Default Password: <span className="font-mono font-bold text-slate-600">12345678</span>
          </p>
        </div>

      </div>
    </div>
  );
}