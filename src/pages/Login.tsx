import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  GraduationCap, 
  BadgeCheck, 
  Lock, 
  Eye, 
  ArrowRight, 
  Mail, 
  School,
  BookOpen,
  BarChart3,
  X,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/src/lib/utils';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword
} from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { ADMIN_EMAILS } from '../constants';

export default function Login() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showSchoolModal, setShowSchoolModal] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Create initial profile for new user
        const role = ADMIN_EMAILS.includes(user.email || '') ? 'admin' : 'student';
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          email: user.email,
          displayName: email.split('@')[0],
          role: role,
          createdAt: serverTimestamp(),
        });
      }
      navigate('/');
    } catch (err: any) {
      setError(isLogin ? 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' : 'ไม่สามารถลงทะเบียนได้ กรุณาลองใหม่อีกครั้ง');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if profile exists
      const profileRef = doc(db, 'users', user.uid);
      const profileSnap = await getDoc(profileRef);

      if (!profileSnap.exists()) {
        // Create initial profile
        const role = ADMIN_EMAILS.includes(user.email || '') ? 'admin' : 'student';
        await setDoc(profileRef, {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || 'นักเรียน',
          role: role, // Default role or admin
          photoURL: user.photoURL,
          createdAt: serverTimestamp(),
        });
      } else {
        // Sync photoURL if it exists from Google
        if (user.photoURL) {
          await setDoc(profileRef, { photoURL: user.photoURL }, { merge: true });
        }
      }

      navigate('/');
    } catch (err: any) {
      setError('เกิดข้อผิดพลาดในการเข้าสู่ระบบด้วย Google');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="w-full min-h-screen flex flex-col md:flex-row overflow-x-hidden">
      {/* School Account Modal */}
      <AnimatePresence>
        {showSchoolModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSchoolModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-md rounded-[40px] p-10 shadow-2xl overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500"></div>
              <button 
                onClick={() => setShowSchoolModal(false)}
                className="absolute top-6 right-6 p-2 text-slate-400 hover:text-primary transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
              
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-emerald-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                  <School className="w-10 h-10 text-emerald-600" />
                </div>
                <h3 className="text-3xl font-black text-on-background tracking-tight">School SSO</h3>
                <p className="text-on-surface-variant font-medium leading-relaxed">
                  เข้าสู่ระบบด้วยบัญชีโรงเรียนของคุณผ่านระบบ SSO (Single Sign-On)
                </p>
                
                <div className="pt-8 space-y-4">
                  <div className="space-y-2 text-left">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 px-1">โดเมนโรงเรียน (School Domain)</label>
                    <input 
                      type="text" 
                      placeholder="เช่น school.ac.th"
                      className="w-full bg-surface-container-low border-none rounded-2xl px-6 py-4 text-on-surface font-bold focus:ring-2 focus:ring-emerald-500/20 transition-all"
                    />
                  </div>
                  <button 
                    onClick={() => {
                      setShowSchoolModal(false);
                      handleGoogleLogin(); // Fallback to Google for demo
                    }}
                    className="w-full bg-emerald-600 text-white font-black py-4 rounded-2xl shadow-lg shadow-emerald-600/20 hover:brightness-110 active:scale-95 transition-all uppercase tracking-widest text-sm"
                  >
                    ดำเนินการต่อด้วย SSO
                  </button>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                    ระบบ Student Buddy คณะกรรมการนักเรียน
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Left Side: Editorial Branding */}
      <section className="hidden md:flex md:w-5/12 academic-gradient p-12 flex-col justify-between relative overflow-hidden">
        {/* Decorative Elements */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 -left-12 w-64 h-64 bg-black/10 rounded-full blur-2xl"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <GraduationCap className="text-white w-10 h-10" />
            <h1 className="text-white text-2xl font-black tracking-tighter">NMRSW Student Buddy</h1>
          </div>
          
          <div className="space-y-8 max-w-md">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-white text-7xl font-extrabold leading-[0.9] tracking-tighter"
            >
              ระบบ Student Buddy <span className="text-white/40">คณะกรรมการนักเรียน</span>
            </motion.h2>
            <p className="text-white/80 text-xl font-medium leading-relaxed">
              ยกระดับการเรียนรู้สำหรับเด็กมัธยมด้วยระบบวิชาการที่ทันสมัย เข้าถึงข้อมูลหลักสูตรและเครื่องมือช่วยสอนระดับมืออาชีพ
            </p>
          </div>
        </div>

        <div className="relative z-10">
          <div className="flex flex-wrap gap-6 items-center">
            <div className="flex -space-x-4">
              {[1, 2, 3].map((i) => (
                <img 
                  key={i}
                  className="w-14 h-14 rounded-full border-4 border-primary ring-2 ring-white/10 object-cover" 
                  src={`https://picsum.photos/seed/student${i}/100/100`} 
                  alt="Student"
                  referrerPolicy="no-referrer"
                />
              ))}
            </div>
            <span className="text-white font-black text-sm uppercase tracking-widest opacity-80">นักศึกษากว่า 10,000+ คน ใช้งานอยู่ตอนนี้</span>
          </div>
        </div>

        {/* Abstract background image */}
        <div className="absolute inset-0 opacity-10 mix-blend-overlay">
          <img 
            className="w-full h-full object-cover" 
            src="https://picsum.photos/seed/library/1920/1080" 
            alt="Library"
            referrerPolicy="no-referrer"
          />
        </div>
      </section>

      {/* Right Side: Interaction Area */}
      <section className="w-full md:w-7/12 flex flex-col justify-center items-center p-6 sm:p-12 md:p-24 relative bg-white min-h-screen">
        {/* Mobile Header */}
        <div className="md:hidden w-full flex justify-between items-center mb-12">
          <div className="flex items-center gap-2">
            <GraduationCap className="text-primary w-8 h-8" />
            <h1 className="text-primary text-xl font-black tracking-tighter">NMRSW Buddy</h1>
          </div>
        </div>

        <div className="w-full max-w-md space-y-8 md:space-y-10">
          {/* Tabs */}
          <div className="flex items-center gap-8 md:gap-10">
            <button 
              onClick={() => setIsLogin(true)}
              className={cn(
                "text-2xl md:text-3xl font-black pb-2 transition-all",
                isLogin ? "text-primary border-b-4 border-primary" : "text-slate-200 hover:text-slate-300"
              )}
            >
              เข้าสู่ระบบ
            </button>
            <button 
              onClick={() => setIsLogin(false)}
              className={cn(
                "text-2xl md:text-3xl font-black pb-2 transition-all",
                !isLogin ? "text-primary border-b-4 border-primary" : "text-slate-200 hover:text-slate-300"
              )}
            >
              ลงทะเบียน
            </button>
          </div>

          <div className="space-y-3">
            <h3 className="text-on-surface text-3xl md:text-4xl font-black tracking-tighter leading-tight">
              {isLogin ? 'ยินดีต้อนรับกลับมา' : 'สร้างบัญชีใหม่'}
            </h3>
            <p className="text-on-surface-variant font-bold text-base md:text-lg">
              {isLogin ? 'กรุณาเข้าสู่ระบบด้วยรหัสนักศึกษาของคุณ' : 'เริ่มต้นการเดินทางแห่งการเรียนรู้กับเรา'}
            </p>
          </div>

          {/* Form */}
          <form className="space-y-6 md:space-y-8" onSubmit={handleAuth}>
            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-bold border border-red-100 flex items-center gap-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                {error}
              </div>
            )}
            <div className="space-y-3">
              <label className="text-[10px] font-black text-on-surface-variant tracking-widest uppercase px-1">อีเมล (Email)</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                  <Mail className="w-5 h-5 text-slate-400 group-focus-within:text-primary transition-colors" />
                </div>
                <input 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-14 pr-6 py-4 md:py-5 bg-surface-container-low border-none rounded-2xl focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-slate-400 font-bold" 
                  placeholder="name@school.ac.th" 
                  type="email" 
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-black text-on-surface-variant tracking-widest uppercase">รหัสผ่าน (Password)</label>
                <a className="text-[10px] font-black text-primary hover:underline uppercase tracking-widest" href="#">ลืมรหัสผ่าน?</a>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                  <Lock className="w-5 h-5 text-slate-400 group-focus-within:text-primary transition-colors" />
                </div>
                <input 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-14 pr-14 py-4 md:py-5 bg-surface-container-low border-none rounded-2xl focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-slate-400 font-bold" 
                  placeholder="••••••••" 
                  type="password" 
                />
                <button className="absolute inset-y-0 right-0 pr-5 flex items-center text-slate-400 hover:text-primary" type="button">
                  <Eye className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="space-y-6 pt-4">
              <button 
                disabled={loading}
                className="w-full academic-gradient text-white font-black py-4 md:py-5 rounded-2xl shadow-xl shadow-primary/20 hover:shadow-primary/30 active:scale-95 transition-all flex justify-center items-center gap-3 text-lg disabled:opacity-50" 
                type="submit"
              >
                <span>{loading ? 'กำลังดำเนินการ...' : (isLogin ? 'เข้าสู่ระบบ' : 'ลงทะเบียน')}</span>
                <ArrowRight className="w-6 h-6" />
              </button>

              <div className="relative flex items-center py-2">
                <div className="flex-grow border-t border-slate-100"></div>
                <span className="flex-shrink mx-6 text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">หรือเชื่อมต่อด้วย</span>
                <div className="flex-grow border-t border-slate-100"></div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="flex items-center justify-center gap-3 py-4 px-4 bg-surface-container-low border border-outline-variant/10 rounded-2xl font-black text-[10px] hover:bg-surface-container-high transition-all uppercase tracking-widest disabled:opacity-50" 
                  type="button"
                >
                  <Mail className="w-4 h-4 text-blue-600" />
                  <span>Google</span>
                </button>
                <button 
                  onClick={() => setShowSchoolModal(true)}
                  disabled={loading}
                  className="flex items-center justify-center gap-3 py-4 px-4 bg-surface-container-low border border-outline-variant/10 rounded-2xl font-black text-[10px] hover:bg-surface-container-high transition-all uppercase tracking-widest disabled:opacity-50" 
                  type="button"
                >
                  <School className="w-4 h-4 text-emerald-600" />
                  <span>School SSO</span>
                </button>
              </div>
            </div>
          </form>

          <p className="text-center text-sm text-on-surface-variant font-bold">
            {isLogin ? 'ยังไม่มีบัญชีใช่ไหม?' : 'มีบัญชีอยู่แล้วใช่ไหม?'} {' '}
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-primary font-black hover:underline"
            >
              {isLogin ? 'ลงทะเบียนฟรีวันนี้' : 'เข้าสู่ระบบที่นี่'}
            </button>
          </p>
        </div>

        {/* Decorative Floating Elements */}
        <div className="absolute top-20 right-10 opacity-5 select-none pointer-events-none">
          <BookOpen className="w-32 h-32" />
        </div>
        <div className="absolute bottom-20 left-10 opacity-5 select-none pointer-events-none">
          <BarChart3 className="w-32 h-32" />
        </div>
      </section>

      {/* Background Pattern */}
      <div className="fixed inset-0 -z-50 pointer-events-none opacity-[0.02]">
        <svg height="100%" width="100%">
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>
    </main>
  );
}
