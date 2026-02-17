
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { PHARMACY_NAME, ADMIN_USERNAME, ADMIN_PASSWORD } from '../constants';

interface Props {
  onLogin: (user: User) => void;
  users: User[];
}

const Login: React.FC<Props> = ({ onLogin, users }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [time, setTime] = useState(new Date());
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Check for hardcoded admin first as requested
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      const admin = users.find(u => u.username === ADMIN_USERNAME) || { id: 'admin', username: ADMIN_USERNAME, role: 'admin' };
      onLogin(admin as User);
      return;
    }

    // Check for other registered users
    const user = users.find(u => u.username === username);
    if (user && password === '1234') { // Default simple password for demo
      onLogin(user);
    } else {
      setError('خطأ في اسم المستخدم أو كلمة المرور');
    }
  };

  return (
    <div className="min-h-screen bg-emerald-950 flex flex-col items-center justify-center p-4 font-['Cairo'] text-white">
      {/* Background blobs for aesthetics */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-800/20 blur-[100px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-900/40 blur-[100px] rounded-full"></div>
      </div>

      <div className="mb-12 text-center animate-fade-in">
        <div className="w-24 h-24 bg-white/10 backdrop-blur-md rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl border border-white/20">
           <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-14 h-14 text-emerald-400">
             <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 9a.75.75 0 0 0-1.5 0v2.25H9a.75.75 0 0 0 0 1.5h2.25V15a.75.75 0 0 0 1.5 0v-2.25H15a.75.75 0 0 0 0-1.5h-2.25V9Z" clipRule="evenodd" />
           </svg>
        </div>
        <h1 className="text-4xl md:text-5xl font-black mb-2 tracking-tight">{PHARMACY_NAME}</h1>
        <p className="text-emerald-300 font-medium tracking-widest text-sm opacity-80 uppercase">نظام الإدارة والتحصيل المتطور</p>
      </div>

      <div className="bg-white/5 backdrop-blur-xl p-8 rounded-[40px] shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] border border-white/10 w-full max-w-md animate-slide-up">
        {/* Digital Clock */}
        <div className="text-center mb-10">
          <p className="text-4xl font-mono font-bold text-emerald-300 drop-shadow-md">
            {time.toLocaleTimeString('ar-EG')}
          </p>
          <p className="text-xs text-emerald-500 font-medium mt-1">
            {time.toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="text-xs font-bold text-emerald-400 mb-2 block mr-1 uppercase tracking-tighter">اسم المستخدم</label>
            <input 
              type="text" 
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-lg placeholder:text-white/20"
              placeholder="أدخل اسمك..."
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-xs font-bold text-emerald-400 mb-2 block mr-1 uppercase tracking-tighter">كلمة المرور</label>
            <input 
              type="password" 
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-lg placeholder:text-white/20 text-center tracking-[0.5em]"
              placeholder="••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className="text-rose-400 text-sm text-center font-bold bg-rose-400/10 py-2 rounded-xl border border-rose-400/20">{error}</p>}

          <button 
            type="submit" 
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-emerald-950 py-5 rounded-2xl font-black text-xl shadow-xl shadow-emerald-500/20 transition-all active:scale-95"
          >
            تسجيل الدخول للنظام
          </button>
        </form>
      </div>

      <div className="mt-12 text-center text-emerald-600 text-xs opacity-50 font-medium">
        <p>© 2024 جميع الحقوق محفوظة لـ {PHARMACY_NAME}</p>
        <p className="mt-1">تم التطوير بواسطة PharmaTech Solutions</p>
      </div>
    </div>
  );
};

export default Login;
