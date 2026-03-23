import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  User, 
  GraduationCap, 
  Shield, 
  Bell, 
  LogOut, 
  Camera, 
  Edit3,
  ChevronRight,
  Lock,
  EyeOff,
  Smartphone,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

export default function Settings() {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [studentId, setStudentId] = useState('');
  const [grade, setGrade] = useState('มัธยมศึกษาปีที่ 1');
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setEmail(profile.email || '');
      setStudentId(profile.studentId || '');
      setGrade(profile.grade || 'มัธยมศึกษาปีที่ 1');
    } else if (user) {
      setDisplayName(user.displayName || '');
      setEmail(user.email || '');
    }
  }, [profile, user]);

  const handleSaveProfile = async () => {
    if (!user) return;
    
    setIsUpdating(true);
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        displayName,
        studentId,
        grade,
        updatedAt: serverTimestamp(),
      });
      
      setUpdateSuccess(true);
      setTimeout(() => setUpdateSuccess(false), 3000);
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin h-12 w-12 text-primary" />
      </div>
    );
  }

  if (!user) return null;
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 md:space-y-10 pb-20 md:pb-0"
    >
      {/* Hero Profile Header */}
      <section className="relative overflow-hidden rounded-[2.5rem] academic-gradient p-8 md:p-12 text-on-primary shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 md:gap-12">
          <div className="relative group">
            <div className="h-32 w-32 md:h-40 md:w-40 rounded-[2rem] border-4 border-white/20 overflow-hidden shadow-2xl bg-white/10 backdrop-blur-sm">
              <img 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                src={profile?.photoURL || user?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName || 'User')}&background=random`} 
                alt="Profile"
                referrerPolicy="no-referrer"
              />
            </div>
            <button className="absolute -bottom-2 -right-2 bg-white text-primary p-3 rounded-2xl shadow-xl hover:scale-110 active:scale-90 transition-all border border-primary/10">
              <Camera className="w-5 h-5" />
            </button>
          </div>
          
          <div className="text-center md:text-left space-y-3">
            <div className="space-y-1">
              <h1 className="text-3xl md:text-5xl font-black tracking-tighter leading-tight">{displayName || 'Alex Sterling'}</h1>
              <p className="text-white/80 font-bold text-lg md:text-xl">{grade}</p>
            </div>
            <div className="mt-4 flex gap-3 flex-wrap justify-center md:justify-start">
              <span className="bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full text-[9px] font-black border border-white/20 uppercase tracking-widest">Scholar Tier</span>
              <span className="bg-white/20 backdrop-blur-md text-white px-4 py-1.5 rounded-full text-[9px] font-black border border-white/20 uppercase tracking-widest">Dean's List</span>
            </div>
          </div>
        </div>
        
        {/* Decorative Shapes */}
        <div className="absolute top-[-20%] right-[-10%] h-64 w-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-20%] left-[10%] h-32 w-32 bg-white/10 rounded-full blur-2xl"></div>
      </section>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        {/* Account Details */}
        <div className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-sm border border-outline-variant/10 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-2 h-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <h3 className="text-xl font-black text-on-surface mb-8 flex items-center gap-3 tracking-tight">
            <User className="w-6 h-6 text-primary" />
            Account Information
          </h3>
          
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-on-surface-variant uppercase tracking-widest px-1">Full Name</label>
              <input 
                type="text" 
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-surface-container-low border-none rounded-2xl px-6 py-4 text-on-surface font-bold focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-slate-400"
                placeholder="Alex Sterling"
              />
            </div>
            
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-on-surface-variant uppercase tracking-widest px-1">Email Address</label>
              <input 
                type="email" 
                value={email}
                disabled
                className="w-full bg-surface-container-low border-none rounded-2xl px-6 py-4 text-on-surface font-bold focus:ring-2 focus:ring-primary/20 transition-all opacity-60 cursor-not-allowed"
                placeholder="alex.sterling@university.edu"
              />
            </div>
            
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-on-surface-variant uppercase tracking-widest px-1">Student ID</label>
              <input 
                type="text" 
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full bg-surface-container-low border-none rounded-2xl px-6 py-4 text-on-surface font-bold focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-slate-400"
                placeholder="ID-99203841"
              />
            </div>
          </div>
        </div>

        {/* Academic Status */}
        <div className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-sm border border-outline-variant/10 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-2 h-full bg-secondary opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <h3 className="text-xl font-black text-on-surface mb-8 flex items-center gap-3 tracking-tight">
            <GraduationCap className="w-6 h-6 text-secondary" />
            ระดับการศึกษา
          </h3>
          
          <div className="space-y-8">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-on-surface-variant uppercase tracking-widest px-1">ชั้นมัธยมศึกษา (Grade Level)</label>
              <select 
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full bg-surface-container-low border-none rounded-2xl px-6 py-4 text-on-surface font-bold focus:ring-2 focus:ring-primary/20 appearance-none cursor-pointer"
              >
                <option>มัธยมศึกษาปีที่ 1</option>
                <option>มัธยมศึกษาปีที่ 2</option>
                <option>มัธยมศึกษาปีที่ 3</option>
                <option>มัธยมศึกษาปีที่ 4</option>
                <option>มัธยมศึกษาปีที่ 5</option>
                <option>มัธยมศึกษาปีที่ 6</option>
              </select>
            </div>

            <div className="p-6 bg-surface-container-low rounded-3xl border border-outline-variant/5">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-black text-on-surface tracking-tight">Academic Integrity</h4>
                  <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Verified Student Account</p>
                </div>
              </div>
              <p className="text-xs text-on-surface-variant font-medium leading-relaxed">
                Your profile is verified by the student committee. Keep your information up to date for accurate academic tracking.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-end gap-4 md:gap-6 pt-6">
        <button className="w-full sm:w-auto text-slate-500 font-black px-8 py-4 hover:text-primary transition-colors uppercase tracking-widest text-[10px] active:scale-95">Discard Changes</button>
        <button 
          onClick={handleSaveProfile}
          disabled={isUpdating}
          className="w-full sm:w-auto academic-gradient text-white px-12 py-5 rounded-2xl font-black shadow-xl shadow-primary/20 hover:shadow-primary/30 active:scale-95 transition-all uppercase tracking-widest text-xs flex items-center justify-center gap-3 disabled:opacity-50"
        >
          {isUpdating ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : updateSuccess ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : null}
          {updateSuccess ? 'SAVED!' : 'Save Academic Profile'}
        </button>
      </div>
    </motion.div>
  );
}
