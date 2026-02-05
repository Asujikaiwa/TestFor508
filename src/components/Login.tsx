import React, { useState } from 'react';

interface LoginProps {
  onLogin: (username: string, password?: string) => void;
  onGoToRegister: () => void; // เพิ่ม Prop สำหรับสลับไปหน้า Register
}

export const Login: React.FC<LoginProps> = ({ onLogin, onGoToRegister }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() && password.trim()) {
      setIsLoading(true);
      await onLogin(username, password);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full glass dark:bg-luxe-dark/80 p-8 rounded-3xl border-2 border-luxe-pink/30 shadow-[0_0_50px_rgba(255,107,157,0.2)] animate-slide-up relative overflow-hidden">
        
        {/* Decor Line */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-luxe-pink via-white to-luxe-pink"></div>
        
        <div className="text-center mb-10">
          <div className="w-24 h-24 mx-auto bg-gradient-to-br from-luxe-pink to-rose-400 rounded-full flex items-center justify-center text-4xl font-bold text-white mb-4 shadow-xl border-4 border-white dark:border-luxe-dark ring-2 ring-luxe-pink/20">
            L
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2 tracking-tight">LUXE AI</h1>
          <p className="text-luxe-pink dark:text-rose-300 text-sm tracking-widest uppercase font-semibold">Personal Color & Style</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 ml-1">
              ชื่อผู้ใช้งาน (Username)
            </label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-black/50 border border-luxe-pink/20 focus:border-luxe-pink focus:ring-4 focus:ring-luxe-pink/10 outline-none transition-all dark:text-white shadow-sm"
              placeholder="กรอกชื่อของคุณ"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 ml-1">
              รหัสผ่าน (Password)
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-black/50 border border-luxe-pink/20 focus:border-luxe-pink focus:ring-4 focus:ring-luxe-pink/10 outline-none transition-all dark:text-white shadow-sm"
              placeholder="กรอกรหัสผ่าน"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-luxe-pink to-rose-400 text-white font-bold text-lg shadow-lg shadow-luxe-pink/30 hover:shadow-luxe-pink/50 transform hover:scale-[1.02] transition-all disabled:opacity-70 disabled:cursor-wait"
          >
            {isLoading ? 'กำลังตรวจสอบสิทธิ์...' : 'เข้าสู่ระบบ'}
          </button>
        </form>

        {/* ปุ่มสำหรับไปหน้า Register */}
        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-white/5 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">ยังไม่มีบัญชี LUXE AI ใช่ไหม?</p>
          <button 
            onClick={onGoToRegister}
            className="text-luxe-pink dark:text-rose-300 font-semibold hover:underline transition-all"
          >
            สร้างบัญชีใหม่ที่นี่
          </button>
        </div>

        <p className="mt-6 text-center text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-widest">
          Secure Database Access
        </p>
      </div>
    </div>
  );
};