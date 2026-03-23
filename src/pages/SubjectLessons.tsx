import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  BookOpen, 
  Clock, 
  ArrowRight,
  Search,
  Filter,
  Loader2
} from 'lucide-react';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { cn } from '@/src/lib/utils';

export default function SubjectLessons() {
  const { subjectName } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (subjectName) {
      setLoading(true);
      const q = query(collection(db, 'courses'), where('subject', '==', subjectName));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const docs = snapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter((c: any) => c.status === 'approved' || !c.status);
        setCourses(docs);
        setLoading(false);
      }, (error) => {
        console.error("Error fetching courses:", error);
        setLoading(false);
      });

      let unsubscribeEnroll: (() => void) | undefined;
      if (user) {
        const enrollQ = query(collection(db, 'enrollments'), where('studentId', '==', user.uid));
        unsubscribeEnroll = onSnapshot(enrollQ, (snapshot) => {
          const ids = snapshot.docs.map(doc => doc.data().courseId);
          setEnrolledCourseIds(ids);
        }, (error) => {
          console.error("Error fetching enrollments:", error);
        });
      }

      return () => {
        unsubscribe();
        if (unsubscribeEnroll) unsubscribeEnroll();
      };
    }
  }, [subjectName, user]);

  const handleEnroll = async (courseId: string) => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    if (enrolledCourseIds.includes(courseId)) {
      navigate(`/lesson/${courseId}`);
      return;
    }

    try {
      await addDoc(collection(db, 'enrollments'), {
        studentId: user.uid,
        courseId,
        progress: 0,
        enrolledAt: serverTimestamp(),
      });
      navigate(`/lesson/${courseId}`);
    } catch (error) {
      console.error('Error enrolling in course:', error);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8 pb-20"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate(-1)}
            className="p-4 bg-white rounded-2xl shadow-sm hover:bg-surface-container-low transition-all border border-outline-variant/10 active:scale-95"
          >
            <ArrowLeft className="w-6 h-6 text-primary" />
          </button>
          <div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tighter text-on-background leading-tight">วิชา: {subjectName}</h1>
            <p className="text-on-surface-variant font-medium text-sm md:text-base">สำรวจบทเรียนทั้งหมดในหมวดหมู่นี้</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-grow sm:flex-grow-0">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="ค้นหาบทเรียน..."
              className="pl-14 pr-8 py-4 bg-white border border-outline-variant/10 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary/20 w-full sm:w-72 shadow-sm"
            />
          </div>
          <button className="p-4 bg-white rounded-2xl border border-outline-variant/10 shadow-sm hover:bg-surface-container-low transition-all active:scale-95 flex items-center justify-center">
            <Filter className="w-6 h-6 text-slate-500" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-32">
          <Loader2 className="animate-spin h-12 w-12 text-primary" />
        </div>
      ) : courses.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {courses.map((course) => (
            <motion.div 
              key={course.id}
              whileHover={{ y: -8 }}
              className="bg-white rounded-[2.5rem] overflow-hidden shadow-sm border border-outline-variant/10 group flex flex-col hover:shadow-xl transition-all"
            >
              <div className="relative h-56 overflow-hidden">
                <img 
                  src={course.thumbnail || `https://picsum.photos/seed/${course.id}/600/400`} 
                  alt={course.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-5 left-5">
                  <span className="bg-white/90 backdrop-blur-md text-primary text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow-sm">
                    {course.grade}
                  </span>
                </div>
              </div>
              
              <div className="p-8 flex flex-col flex-grow">
                <div className="flex items-center gap-2 mb-4">
                  <Clock className="w-4 h-4 text-secondary" />
                  <span className="text-[10px] font-black text-secondary uppercase tracking-widest">45 Minutes</span>
                </div>
                <h3 className="text-xl font-black text-on-surface mb-3 line-clamp-1 group-hover:text-primary transition-colors tracking-tight">{course.title}</h3>
                <p className="text-sm text-on-surface-variant font-medium line-clamp-2 mb-8 flex-grow leading-relaxed">
                  {course.description}
                </p>
                
                <button 
                  onClick={() => handleEnroll(course.id)}
                  className={cn(
                    "w-full py-4 rounded-2xl font-black text-xs transition-all flex items-center justify-center gap-2 uppercase tracking-widest",
                    enrolledCourseIds.includes(course.id)
                      ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                      : "bg-primary text-white shadow-lg shadow-primary/20 hover:brightness-110"
                  )}
                >
                  {enrolledCourseIds.includes(course.id) ? (
                    <>
                      เรียนต่อ
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      เริ่มเรียนเลย
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-32 bg-surface-container-low rounded-[3rem] border-2 border-dashed border-outline-variant/20">
          <BookOpen className="w-20 h-20 text-on-surface-variant mb-6 opacity-20" />
          <h2 className="text-2xl font-black text-on-surface-variant">ยังไม่มีบทเรียนในวิชานี้</h2>
          <p className="text-on-surface-variant/60 font-medium mt-2">คุณสามารถกลับมาตรวจสอบใหม่ได้ในภายหลัง</p>
          <button 
            onClick={() => navigate('/')}
            className="mt-8 text-primary font-black hover:underline flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            กลับไปที่ Dashboard
          </button>
        </div>
      )}
    </motion.div>
  );
}
