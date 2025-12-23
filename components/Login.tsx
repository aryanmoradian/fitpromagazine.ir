import React, { useState } from 'react';
import { login, verifyAdminSecurityCode } from '../services/storage';
import { Lock, Loader2, ShieldCheck, ArrowRight } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: () => void;
  onNavigateHome: () => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess, onNavigateHome }) => {
  const [step, setStep] = useState<1 | 2>(1);
  
  // Step 1 State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Step 2 State
  const [securityCode, setSecurityCode] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await login(email, password);
      if (response.success && response.requireSecurityCode) {
        setStep(2);
      } else if (!response.success) {
        setError(response.error || 'خطا در ورود');
      }
    } catch (err) {
      setError('خطای سرور');
    } finally {
      setLoading(false);
    }
  };

  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await verifyAdminSecurityCode(email, securityCode);
      if (response.success) {
        onLoginSuccess();
      } else {
        setError(response.error || 'کد امنیتی اشتباه است');
      }
    } catch (err) {
      setError('خطای سرور');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-xl transition-all duration-300">
        
        {/* Header Icon */}
        <div className="text-center mb-8">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors duration-300 ${step === 1 ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
            {step === 1 ? <Lock size={32} /> : <ShieldCheck size={32} />}
          </div>
          <h1 className="text-2xl font-bold text-gray-900">ورود به پنل فیت پرو</h1>
          {step === 2 && <p className="text-sm text-gray-500 mt-2">تایید هویت دو مرحله‌ای</p>}
        </div>

        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center mb-6 animate-pulse">{error}</div>}

        {/* STEP 1: Email & Password */}
        {step === 1 && (
          <form onSubmit={handleStep1Submit} className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ایمیل</label>
              <input 
                type="email" 
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 outline-none dir-ltr bg-gray-50 focus:bg-white transition-colors"
                placeholder="admin@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">رمز عبور</label>
              <input 
                type="password" 
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 outline-none dir-ltr bg-gray-50 focus:bg-white transition-colors"
                placeholder="••••••••"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition shadow-lg shadow-blue-200 flex items-center justify-center disabled:opacity-70"
            >
              {loading ? <Loader2 className="animate-spin" /> : 'تایید و ادامه'}
            </button>
          </form>
        )}

        {/* STEP 2: Security Code */}
        {step === 2 && (
          <form onSubmit={handleStep2Submit} className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="text-center bg-blue-50 p-4 rounded-lg border border-blue-100">
               <p className="text-sm text-blue-800 mb-1 font-bold">امنیت حساب کاربری</p>
               <p className="text-xs text-blue-600">لطفاً کد امنیتی ۱۲ کاراکتری مدیریت را وارد کنید.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center justify-between">
                <span>کد امنیتی</span>
                <span className="text-xs text-gray-400 font-mono tracking-widest">####-####-####</span>
              </label>
              <input 
                type="password" 
                required
                autoComplete="off"
                value={securityCode}
                onChange={e => setSecurityCode(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3 text-center tracking-[0.2em] font-mono text-lg focus:ring-2 focus:ring-green-500 outline-none dir-ltr bg-gray-50 focus:bg-white transition-colors"
                placeholder="************"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 transition shadow-lg shadow-green-200 flex items-center justify-center disabled:opacity-70"
            >
              {loading ? <Loader2 className="animate-spin" /> : 'ورود نهایی'}
            </button>
            
            <button 
               type="button"
               onClick={() => { setStep(1); setSecurityCode(''); setError(''); }}
               className="w-full flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-gray-800 py-2"
            >
               <ArrowRight size={14} /> بازگشت به مرحله قبل
            </button>
          </form>
        )}

        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <button onClick={onNavigateHome} className="text-sm text-gray-400 hover:text-gray-600 transition-colors">
            بازگشت به صفحه اصلی سایت
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;