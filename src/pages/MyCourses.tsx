import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, onSnapshot, doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { BookOpen, Loader2 } from 'lucide-react';

export default function MyCourses() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      const q = query(collection(db, 'enrollments'), where('studentId', '==', user.uid));
      const unsubscribe = onSnapshot(q, async (snapshot) => {
        const enrollmentData = await Promise.all(
          snapshot.docs.map(async (enrollDoc) => {
            const data = enrollDoc.data();
            const courseDoc = await getDoc(doc(db, 'courses', data.courseId));
            return {
              id: enrollDoc.id,
              ...data,
              course: courseDoc.exists() ? { id: courseDoc.id, ...courseDoc.data() } : null
            };
          })
        );
        setEnrollments(enrollmentData.filter(e => e.course !== null));
        setLoading(false);
      });
      return () => unsubscribe();
    }
  }, [user]);

  const handleContinue = (courseId: string) => {
    navigate(`/lesson/${courseId}`);
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin h-12 w-12 text-primary" />
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-on-background leading-tight">My Courses</h1>
          <p className="text-on-surface-variant mt-2 font-medium text-sm md:text-base">Continue your academic journey where you left off.</p>
        </div>
        <div className="bg-primary/10 px-6 py-3 rounded-2xl border border-primary/20 flex items-center gap-3 self-stretch sm:self-auto justify-center">
          <span className="text-primary font-black text-2xl tracking-tighter">{enrollments.length}</span>
          <span className="text-primary/70 text-[10px] font-black uppercase tracking-widest leading-tight">Active<br />Modules</span>
        </div>
      </div>

      {enrollments.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {enrollments.map((enrollment) => (
            <motion.div 
              key={enrollment.id} 
              whileHover={{ y: -8 }}
              className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-outline-variant/10 group hover:shadow-xl transition-all flex flex-col"
            >
              <div className="aspect-video bg-surface-container-low rounded-2xl mb-6 overflow-hidden relative">
                <img 
                  src={enrollment.course.thumbnail || `https://picsum.photos/seed/${enrollment.course.id}/400/225`} 
                  alt={enrollment.course.title} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                  referrerPolicy="no-referrer" 
                />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full text-[9px] font-black text-primary uppercase tracking-widest shadow-sm">
                  {enrollment.course.subject}
                </div>
              </div>
              
              <div className="flex flex-col flex-grow">
                <h3 className="text-xl font-black mb-2 text-on-surface group-hover:text-primary transition-colors line-clamp-1 tracking-tight">{enrollment.course.title}</h3>
                <p className="text-sm text-on-surface-variant font-medium mb-8 line-clamp-2 leading-relaxed flex-grow">{enrollment.course.description}</p>
                
                <div className="space-y-5">
                  <div className="w-full bg-surface-container-highest h-2.5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${enrollment.progress || 0}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="bg-primary h-full rounded-full"
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-primary uppercase tracking-widest">{enrollment.progress || 0}% Complete</span>
                    <button 
                      onClick={() => handleContinue(enrollment.course.id)}
                      className="bg-primary text-white px-8 py-3 rounded-xl font-black text-xs hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-primary/20 uppercase tracking-widest"
                    >
                      Continue
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-32 bg-surface-container-low rounded-[40px] border-2 border-dashed border-outline-variant/20">
          <BookOpen className="w-20 h-20 text-on-surface-variant mb-6 opacity-20" />
          <h3 className="text-2xl font-black text-on-surface">No active enrollments</h3>
          <p className="text-on-surface-variant font-medium mt-2 mb-8">Explore the dashboard to find lessons that match your goals.</p>
          <button 
            onClick={() => navigate('/')}
            className="bg-primary text-white px-10 py-4 rounded-2xl font-black shadow-lg hover:shadow-primary/30 transition-all active:scale-95"
          >
            EXPLORE LESSONS
          </button>
        </div>
      )}
    </motion.div>
  );
}
