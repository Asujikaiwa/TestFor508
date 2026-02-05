import React, { useState } from 'react';

interface RegisterProps {
  onRegister: (username: string, password: string) => void;
  onBackToLogin: () => void;
}

export const Register: React.FC<RegisterProps> = ({ onRegister, onBackToLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert("รหัสผ่านไม่ตรงกัน!");
      return;
    }
    
    if (username.trim() && password.trim()) {
      setIsLoading(true);
      await onRegister(username, password);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full glass dark:bg-luxe-dark/80 p-8 rounded-3xl border-2 border-luxe-pink/30 shadow-[0_0_50px_rgba(255,107,157,0.2)] animate-slide-up relative overflow-hidden">
        
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-luxe-pink via-white to-luxe-pink"></div>
        
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">สร้างบัญชีใหม่</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">เริ่มต้นการวิเคราะห์สไตล์กับ LUXE AI</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 ml-1">ชื่อผู้ใช้งาน</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-black/50 border border-luxe-pink/20 focus:border-luxe-pink focus:ring-4 focus:ring-luxe-pink/10 outline-none transition-all dark:text-white"
              placeholder="ตั้งชื่อผู้ใช้งาน"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 ml-1">รหัสผ่าน</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-black/50 border border-luxe-pink/20 focus:border-luxe-pink focus:ring-4 focus:ring-luxe-pink/10 outline-none transition-all dark:text-white"
              placeholder="กำหนดรหัสผ่าน"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 ml-1">ยืนยันรหัสผ่าน</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-black/50 border border-luxe-pink/20 focus:border-luxe-pink focus:ring-4 focus:ring-luxe-pink/10 outline-none transition-all dark:text-white"
              placeholder="กรอกรหัสผ่านอีกครั้ง"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-luxe-pink to-rose-400 text-white font-bold text-lg shadow-lg hover:scale-[1.02] transition-all disabled:opacity-70"
          >
            {isLoading ? 'กำลังสร้างบัญชี...' : 'สมัครสมาชิก'}
          </button>
        </form>

        <button 
          onClick={onBackToLogin}
          className="w-full mt-6 text-sm text-luxe-pink hover:underline font-medium"
        >
          มีบัญชีอยู่แล้ว? เข้าสู่ระบบที่นี่
        </button>
      </div>
    </div>
  );
};