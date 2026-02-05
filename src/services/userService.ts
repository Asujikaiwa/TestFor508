/**
 * Database Service Simulation & Guide for Real Implementation
 * 
 * วิธีการเชื่อมต่อกับ Database จริง (How to connect to a real database):
 * 
 * 1. เลือกผู้ให้บริการ (Choose a Provider):
 *    - Firebase (Google): ง่ายสำหรับ Frontend, มี Realtime DB และ Auth
 *    - Supabase: Open source alternative ของ Firebase, ใช้ SQL
 *    - MySQL/PostgreSQL: หากมี Backend Server ของตัวเอง
 * 
 * 2. ตัวอย่างการเปลี่ยน code เพื่อใช้ Firebase Firestore:
 * 
 *    import { initializeApp } from "firebase/app";
 *    import { getFirestore, collection, addDoc, getDocs } from "firebase/firestore";
 *    
 *    const db = getFirestore(app);
 * 
 *    async saveAnalysisRecord(username, result) {
 *       // แทนที่การบันทึกลง LocalStorage ด้วยการส่งไปที่ Cloud
 *       await addDoc(collection(db, "users", username, "history"), result);
 *    }
 * 
 * ปัจจุบันระบบใช้ LocalStorage เพื่อจำลองการทำงาน (Current Implementation: LocalStorage Mock)
 */
import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  arrayUnion,
  // collection,
  // query,
  // where,
  // getDocs
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDSzKtuW1XOZVeD1uZTbAL6CJqQC0FYFoc",
  authDomain: "intern-nice.firebaseapp.com",
  projectId: "intern-nice",
  storageBucket: "intern-nice.firebasestorage.app",
  messagingSenderId: "630448974366",
  appId: "1:630448974366:web:a753068a50545026329c0f",
  measurementId: "G-GQC9CP6JK1"
};

// Initialize Firebase & Firestore
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export interface User {
  username: string;
  password?: string;
  history: AnalysisResult[];
}

export interface AnalysisResult {
  id: string;
  date: string;
  imagePreview: string; 
  detections: any[];
  styleAdvice: string;
}

const DB_SESSION_KEY = 'luxe_db_session';

export const databaseService = {
  
  // --- สมัครสมาชิก และบันทึกลง Firestore ---
  async registerUser(username: string, password: string): Promise<boolean> {
    try {
      const userRef = doc(db, "users", username.toLowerCase());
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) return false; // ถ้ามีชื่อนี้แล้ว สมัครไม่ได้

      const newUser: User = {
        username: username,
        password: password, // หมายเหตุ: ระบบจริงควรใช้ Firebase Auth เพื่อความปลอดภัยสูงสุด
        history: []
      };

      await setDoc(userRef, newUser);
      return true;
    } catch (error) {
      console.error("Register Error:", error);
      return false;
    }
  },

  // --- เข้าสู่ระบบ โดยเช็คข้อมูลจาก Firestore ---
  async loginUser(username: string, password?: string): Promise<User | null> {
    try {
      const userRef = doc(db, "users", username.toLowerCase());
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        const userData = userSnap.data() as User;
        if (userData.password === password) {
          const sessionUser = { ...userData };
          delete sessionUser.password;
          
          localStorage.setItem(DB_SESSION_KEY, JSON.stringify(sessionUser));
          return sessionUser;
        }
      }
      return null;
    } catch (error) {
      console.error("Login Error:", error);
      return null;
    }
  },

  getCurrentSession(): User | null {
    const userStr = localStorage.getItem(DB_SESSION_KEY);
    return userStr ? JSON.parse(userStr) : null;
  },

  logoutUser(): void {
    localStorage.removeItem(DB_SESSION_KEY);
  },

  // --- บันทึกประวัติการวิเคราะห์ลง Firestore ---
  async saveAnalysisRecord(username: string, result: Omit<AnalysisResult, 'id'>): Promise<void> {
    try {
      const userRef = doc(db, "users", username.toLowerCase());
      const newRecord: AnalysisResult = {
        ...result,
        id: crypto.randomUUID()
      };

      // ใช้ arrayUnion เพื่อเพิ่มข้อมูลเข้าไปใน Array 'history' บน Firestore โดยตรง
      await updateDoc(userRef, {
        history: arrayUnion(newRecord)
      });

      // อัปเดต Session ในเครื่องด้วยเพื่อให้หน้าเว็บแสดงผลทันที
      const currentUser = this.getCurrentSession();
      if (currentUser && currentUser.username.toLowerCase() === username.toLowerCase()) {
        currentUser.history.unshift(newRecord);
        localStorage.setItem(DB_SESSION_KEY, JSON.stringify(currentUser));
      }
    } catch (error) {
      console.error("Save Record Error:", error);
    }
  }
};