import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  UploadCloud, 
  FileText, 
  Link as LinkIcon, 
  PlayCircle, 
  Rocket, 
  Save,
  CheckCircle2,
  X,
  ChevronDown,
  Loader2
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

export default function EducatorTools() {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('ฟิสิกส์');
  const [level, setLevel] = useState('มัธยมศึกษาปีที่ 4');
  const [videoUrl, setVideoUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  const handleDeploy = async () => {
    if (!title || !user) return;
    
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'courses'), {
        title,
        subject,
        grade: level,
        description: `A comprehensive course on ${subject} for ${level} level.`,
        teacherId: user.uid,
        teacherName: profile?.displayName || user.displayName || 'Unknown Teacher',
        videoUrl,
        thumbnail: `https://picsum.photos/seed/${encodeURIComponent(title)}/800/450`,
        status: 'pending',
        createdAt: serverTimestamp(),
      });
      
      setSuccess(true);
      setTitle('');
      setVideoUrl('');
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Error deploying lesson:', error);
    } finally {
      setIsSubmitting(false);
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
      className="space-y-12"
    >
      {/* Header */}
      <section className="space-y-4">
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-on-background leading-tight">Content Upload</h1>
        <p className="text-on-surface-variant max-w-2xl leading-relaxed text-base md:text-xl font-medium opacity-80">
          Craft high-impact learning experiences. Fill in the curriculum details below to deploy new academic modules to your student cohort.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 pb-24 md:pb-0">
        {/* Main Form */}
        <div className="lg:col-span-8 space-y-8 md:space-y-12">
          {/* Lesson Foundation */}
          <div className="bg-white p-8 md:p-12 rounded-[2.5rem] md:rounded-[4rem] shadow-sm relative overflow-hidden border border-outline-variant/10">
            <div className="absolute top-0 left-0 w-2 h-full bg-primary"></div>
            <h3 className="text-primary font-black text-xl md:text-2xl mb-10 flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-2xl">
                <FileText className="w-6 h-6 md:w-7 md:h-7" />
              </div>
              Lesson Foundation
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
              <div className="md:col-span-2">
                <label className="block text-[10px] md:text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Lesson Title</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-surface-container-low border-none rounded-[1.5rem] md:rounded-[2rem] px-8 py-5 focus:ring-2 focus:ring-primary/20 transition-all text-on-background placeholder:text-slate-300 font-bold text-base md:text-lg"
                  placeholder="e.g. Advanced Quantum Mechanics II"
                />
              </div>
              
              <div className="relative">
                <label className="block text-[10px] md:text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Subject Category</label>
                <div className="relative">
                  <select 
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full bg-surface-container-low border-none rounded-[1.5rem] md:rounded-[2rem] px-8 py-5 focus:ring-2 focus:ring-primary/20 appearance-none text-on-background font-bold text-base md:text-lg cursor-pointer"
                  >
                    <option>ฟิสิกส์</option>
                    <option>เคมี</option>
                    <option>ชีววิทยา</option>
                    <option>คณิตศาสตร์</option>
                    <option>วิทยาศาสตร์</option>
                    <option>สังคมศึกษา</option>
                  </select>
                  <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400 pointer-events-none" />
                </div>
              </div>
              
              <div className="relative">
                <label className="block text-[10px] md:text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Academic Level</label>
                <div className="relative">
                  <select 
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="w-full bg-surface-container-low border-none rounded-[1.5rem] md:rounded-[2rem] px-8 py-5 focus:ring-2 focus:ring-primary/20 appearance-none text-on-background font-bold text-base md:text-lg cursor-pointer"
                  >
                    <option>มัธยมศึกษาปีที่ 1</option>
                    <option>มัธยมศึกษาปีที่ 2</option>
                    <option>มัธยมศึกษาปีที่ 3</option>
                    <option>มัธยมศึกษาปีที่ 4</option>
                    <option>มัธยมศึกษาปีที่ 5</option>
                    <option>มัธยมศึกษาปีที่ 6</option>
                  </select>
                  <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          {/* Lecture Media */}
          <div className="bg-white p-8 md:p-12 rounded-[2.5rem] md:rounded-[4rem] shadow-sm border border-outline-variant/10">
            <h3 className="text-primary font-black text-xl md:text-2xl mb-10 flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-2xl">
                <PlayCircle className="w-6 h-6 md:w-7 md:h-7" />
              </div>
              Lecture Media
            </h3>
            
            <div className="space-y-10">
              <div>
                <label className="block text-[10px] md:text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Video Lecture URL (YouTube/Vimeo)</label>
                <div className="relative group">
                  <LinkIcon className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-300 group-focus-within:text-primary transition-colors" />
                  <input 
                    type="url" 
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    className="w-full bg-surface-container-low border-none rounded-[1.5rem] md:rounded-[2rem] pl-16 pr-8 py-5 focus:ring-2 focus:ring-primary/20 transition-all text-on-background font-bold text-base md:text-lg"
                    placeholder="https://youtube.com/watch?v=..."
                  />
                </div>
              </div>
              
              <div className="aspect-video bg-surface-container-low rounded-[2rem] md:rounded-[3rem] flex flex-col items-center justify-center border-2 border-dashed border-outline-variant/30 group hover:border-primary/50 transition-all cursor-pointer shadow-inner">
                <PlayCircle className="w-16 h-16 text-slate-200 group-hover:text-primary transition-all duration-500 mb-4" />
                <p className="text-[10px] md:text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Video Preview will appear here</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Actions */}
        <div className="lg:col-span-4 space-y-8">
          {/* Study Materials */}
          <div className="bg-surface-container-low p-8 md:p-10 rounded-[2.5rem] border border-outline-variant/10">
            <h3 className="text-primary font-black text-lg md:text-xl mb-8 flex items-center gap-3">
              <UploadCloud className="w-6 h-6" />
              Study Materials
            </h3>
            
            <div className="border-2 border-dashed border-outline-variant rounded-[2rem] p-10 text-center bg-white/50 hover:bg-white transition-all cursor-pointer group shadow-sm">
              <UploadCloud className="w-12 h-12 text-primary mx-auto mb-6 group-hover:scale-110 transition-transform duration-500" />
              <p className="text-base font-black text-on-background mb-2">Drag & Drop files</p>
              <p className="text-xs text-on-surface-variant mb-8 font-medium opacity-70">PDF, PPTX, or DOCX (Max 25MB)</p>
              <button className="w-full bg-surface-container-highest text-primary font-black py-4 rounded-2xl text-xs uppercase tracking-widest hover:bg-primary hover:text-white transition-all shadow-sm">
                Browse Files
              </button>
            </div>

            {/* File List */}
            <div className="mt-6 space-y-3">
              {/* Removed placeholder syllabus */}
            </div>
          </div>

          {/* Ready to Publish */}
          <div className="bg-gradient-to-br from-primary to-primary-container p-10 rounded-[2.5rem] shadow-2xl text-on-primary relative overflow-hidden">
            <div className="relative z-10">
              <h4 className="text-3xl font-black mb-4 tracking-tighter">Ready to Publish?</h4>
              <p className="text-white/80 text-sm md:text-base mb-10 leading-relaxed font-medium">
                Ensure all academic integrity standards are met before finalizing this module.
              </p>
              <div className="space-y-4">
                <button 
                  onClick={handleDeploy}
                  disabled={isSubmitting || !title}
                  className="w-full bg-white text-primary font-black py-5 rounded-2xl shadow-xl active:scale-95 transition-all flex items-center justify-center gap-4 disabled:opacity-50 text-base"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : success ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : (
                    <Rocket className="w-6 h-6 fill-primary" />
                  )}
                  {success ? 'DEPLOYED!' : 'DEPLOY LESSON'}
                </button>
                <button className="w-full bg-white/10 hover:bg-white/20 text-white font-black py-4 rounded-2xl border border-white/20 transition-all text-xs uppercase tracking-widest">
                  SAVE DRAFT
                </button>
              </div>
            </div>
            <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
          </div>

          {/* Profile Status removed */}
        </div>
      </div>
    </motion.div>
  );
}
