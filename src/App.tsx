import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ObjectDetector } from './components/ObjectDetector';
import { Features } from './components/Features';
import { ChatWidget } from './components/ChatWidget';
import { Login } from './components/Login';
import { Register } from './components/Register'; // นำเข้า Register
import { databaseService } from './services/userService';
import type { User } from './services/userService';
import { Sun, Moon } from 'lucide-react';

const App: React.FC = () => {
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // User State
  const [user, setUser] = useState<User | null>(null);
  
  // เพิ่ม State สำหรับสลับหน้า Login / Register
  const [isRegisterMode, setIsRegisterMode] = useState<boolean>(false);

  // Initialize
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }

    const currentUser = databaseService.getCurrentSession();
    if (currentUser) {
      setUser(currentUser);
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  // ปรับ handleLogin ให้รับ password
  const handleLogin = async (username: string, password?: string) => {
    try {
      const loggedInUser = await databaseService.loginUser(username, password);
      if (loggedInUser) {
        setUser(loggedInUser);
      } else {
        alert("ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง");
      }
    } catch (error) {
      alert("เกิดข้อผิดพลาดในการเข้าสู่ระบบ");
    }
  };

  // เพิ่มฟังก์ชันสำหรับการสมัครสมาชิก
  const handleRegister = async (username: string, pass: string) => {
  try {
    const success = await databaseService.registerUser(username, pass); 
    
    if (success) {
      alert("สมัครสมาชิกสำเร็จ! ข้อมูลถูกบันทึกลง Firebase แล้ว");
      setIsRegisterMode(false);
    } else {
      alert("ชื่อผู้ใช้งานนี้มีอยู่ในระบบแล้ว");
    }
  } catch (error: any) { // เพิ่ม : any เพื่อให้อ่านค่า message ได้
    console.error("Firebase Error:", error);
    // แจ้งเตือนสาเหตุที่แท้จริง เช่น ลืมเปิด API หรือ Rules ไม่อนุญาต
    alert("เกิดข้อผิดพลาด: " + error.message); 
  }
};

  const handleLogout = () => {
    databaseService.logoutUser();
    setUser(null);
  };

  // --- ส่วนการแสดงผลเมื่อยังไม่ได้ Login ---
  if (!user) {
    return (
      <div className="relative min-h-screen bg-gray-50 dark:bg-[#0a0a0a]">
        <div className="absolute top-4 right-4 z-50">
           <button
              onClick={toggleTheme}
              className="p-3 bg-white dark:bg-black/50 rounded-full shadow-lg text-gray-500 hover:text-luxe-gold transition-all"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
        </div>
        
        {/* เลือกว่าจะแสดงหน้า Register หรือ Login */}
        {isRegisterMode ? (
          <Register 
            onRegister={handleRegister} 
            onBackToLogin={() => setIsRegisterMode(false)} 
          />
        ) : (
          <Login 
            onLogin={handleLogin} 
            onGoToRegister={() => setIsRegisterMode(true)} // ส่งฟังก์ชันสลับหน้าไปให้ Login
          />
        )}
      </div>
    );
  }

  // --- ส่วน Main App Interface เมื่อ Login แล้ว ---
  return (
    <div className="min-h-screen relative overflow-x-hidden flex flex-col">
      <Navbar isDarkMode={isDarkMode} toggleTheme={toggleTheme} user={user} onLogout={handleLogout} />
      
      <main className="flex-1">
        <Hero />
        <ObjectDetector user={user} />
        <Features />
      </main>

      <footer className="py-10 text-center text-gray-500 dark:text-gray-400 text-sm bg-gray-50 dark:bg-black/80 border-t border-gray-200 dark:border-white/5 backdrop-blur-sm">
        <p>&copy; {new Date().getFullYear()} Luxe AI Detection. Powered by Roboflow & Gemini.</p>
      </footer>

      <ChatWidget />
    </div>
  );
};

export default App;