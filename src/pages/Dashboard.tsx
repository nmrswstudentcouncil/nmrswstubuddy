import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  Search, 
  ArrowRight, 
  Clock, 
  BarChart2, 
  BookOpen, 
  Zap,
  ChevronRight,
  Calculator,
  FlaskConical,
  Globe,
  Atom
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { collection, query, limit, onSnapshot, getDocs, addDoc, serverTimestamp, where } from 'firebase/firestore';
import { db } from '../firebase';

const subjectsM13Base = [
  { name: 'คณิตศาสตร์', icon: Calculator, color: 'bg-blue-50 text-blue-600' },
  { name: 'วิทยาศาสตร์', icon: FlaskConical, color: 'bg-emerald-50 text-emerald-600' },
  { name: 'สังคมศึกษา', icon: Globe, color: 'bg-amber-50 text-amber-600' },
];

const subjectsM46Base = [
  { name: 'ฟิสิกส์', icon: Atom, color: 'bg-indigo-50 text-indigo-600' },
  { name: 'เคมี', icon: FlaskConical, color: 'bg-rose-50 text-rose-600' },
  { name: 'ชีววิทยา', icon: FlaskConical, color: 'bg-teal-50 text-teal-600' },
];

export default function Dashboard() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<any[]>([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([]);
  const [overallProgress, setOverallProgress] = useState(0);
  const [subjectCounts, setSubjectCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      // Fetch all courses to count subjects
      const allCoursesQuery = query(collection(db, 'courses'));
      const unsubscribeAllCourses = onSnapshot(allCoursesQuery, (snapshot) => {
        const counts: Record<string, number> = {};
        snapshot.docs.forEach(doc => {
          const data = doc.data();
          if (data.status === 'approved' || !data.status) {
            const subject = data.subject;
            if (subject) {
              counts[subject] = (counts[subject] || 0) + 1;
            }
          }
        });
        setSubjectCounts(counts);
      });

      // Fetch courses for display
      const q = query(collection(db, 'courses'), limit(10));
      const unsubscribeCourses = onSnapshot(q, (snapshot) => {
        const docs = snapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter((c: any) => c.status === 'approved' || !c.status)
          .slice(0, 4);
        setCourses(docs);
      });

      // Fetch user's enrollments
      const enrollQ = query(collection(db, 'enrollments'), where('studentId', '==', user.uid));
      const unsubscribeEnroll = onSnapshot(enrollQ, (snapshot) => {
        const enrollments = snapshot.docs.map(doc => doc.data());
        const ids = enrollments.map(e => e.courseId);
        setEnrolledCourseIds(ids);
        
        if (enrollments.length > 0) {
          const total = enrollments.reduce((acc, curr) => acc + (curr.progress || 0), 0);
          setOverallProgress(Math.round(total / enrollments.length));
        } else {
          setOverallProgress(0);
        }
      });

      return () => {
        unsubscribeAllCourses();
        unsubscribeCourses();
        unsubscribeEnroll();
      };
    }
  }, [user]);

  const handleEnroll = async (courseId: string) => {
    if (!user) return;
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-12 pb-20"
    >
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-[2.5rem] academic-gradient p-8 md:p-16 text-on-primary shadow-2xl">
        <div className="relative z-10 max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-6 border border-white/10"
          >
            <Zap className="w-3 h-3 fill-white" />
            Weekly Goal Active
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="text-4xl md:text-6xl font-black tracking-tighter mb-6 leading-[0.9] md:leading-[0.85]"
          >
            ยินดีต้อนรับกลับมา,<br />
            <span className="text-white/70">{profile?.displayName || user?.displayName || 'นักเรียน'}!</span> 🚀
          </motion.h1>
          <p className="text-base md:text-lg text-white/80 mb-10 font-medium max-w-md leading-relaxed">
            คุณเรียนจบไปแล้ว <span className="text-white font-black">{overallProgress}%</span> ของเป้าหมายในสัปดาห์นี้ พร้อมที่จะไปต่อหรือยัง?
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button 
              onClick={() => navigate('/courses')}
              className="bg-white text-primary px-10 py-4 rounded-2xl font-black text-sm shadow-xl hover:scale-105 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              เรียนต่อที่ค้างไว้
              <ArrowRight className="w-4 h-4" />
            </button>
            <button className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-10 py-4 rounded-2xl font-black text-sm hover:bg-white/20 transition-all flex items-center justify-center">
              ดูผลการเรียน
            </button>
          </div>
        </div>

        {/* Progress Orbit - Hidden on very small screens, smaller on mobile */}
        <div className="absolute -right-12 -bottom-12 md:right-16 md:top-1/2 md:-translate-y-1/2 opacity-10 md:opacity-100 pointer-events-none">
          <div className="relative w-64 h-64 md:w-80 md:h-80 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle 
                className="text-white/10 fill-none" 
                cx="50" cy="50" r="42" 
                stroke="currentColor" 
                strokeWidth="8" 
              />
              <motion.circle 
                initial={{ strokeDashoffset: 264 }}
                animate={{ strokeDashoffset: 264 * (1 - overallProgress / 100) }}
                transition={{ duration: 2, ease: "circOut" }}
                className="text-white fill-none" 
                cx="50" cy="50" r="42" 
                stroke="currentColor" 
                strokeDasharray="264" 
                strokeWidth="8" 
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
              <span className="text-5xl md:text-7xl font-black tracking-tighter">{overallProgress}%</span>
              <span className="text-[10px] md:text-xs uppercase tracking-[0.3em] font-black opacity-60">Progress</span>
            </div>
          </div>
        </div>
      </section>

      {/* Subject Categories */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
        {/* Lower Secondary */}
        <div className="space-y-8">
          <div className="flex items-center gap-4 px-2">
            <div className="w-1 h-8 bg-primary rounded-full"></div>
            <h2 className="text-2xl md:text-3xl font-black tracking-tighter text-on-surface">มัธยมต้น (ม.1-ม.3)</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-6">
            {subjectsM13Base.map((subject) => (
              <motion.div 
                key={subject.name}
                whileHover={{ y: -8, scale: 1.02 }}
                onClick={() => navigate(`/subject/${subject.name}`)}
                className="group bg-white p-6 md:p-8 rounded-[2rem] shadow-sm hover:shadow-xl transition-all border border-outline-variant/5 cursor-pointer relative overflow-hidden"
              >
                <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform relative z-10", subject.color)}>
                  <subject.icon className="w-7 h-7" />
                </div>
                <h3 className="font-black text-on-surface text-lg relative z-10">{subject.name}</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2 relative z-10">{subjectCounts[subject.name] || 0} Lessons</p>
                <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-surface-container-low rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Upper Secondary */}
        <div className="space-y-8">
          <div className="flex items-center gap-4 px-2">
            <div className="w-1 h-8 bg-secondary rounded-full"></div>
            <h2 className="text-2xl md:text-3xl font-black tracking-tighter text-on-surface">มัธยมปลาย (ม.4-ม.6)</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-6">
            {subjectsM46Base.map((subject) => (
              <motion.div 
                key={subject.name}
                whileHover={{ y: -8, scale: 1.02 }}
                onClick={() => navigate(`/subject/${subject.name}`)}
                className="group bg-white p-6 md:p-8 rounded-[2rem] shadow-sm hover:shadow-xl transition-all border border-outline-variant/5 cursor-pointer relative overflow-hidden"
              >
                <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform relative z-10", subject.color)}>
                  <subject.icon className="w-7 h-7" />
                </div>
                <h3 className="font-black text-on-surface text-lg relative z-10">{subject.name}</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2 relative z-10">{subjectCounts[subject.name] || 0} Lessons</p>
                <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-surface-container-low rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Lessons */}
      <section className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-3xl font-black tracking-tight text-on-surface">บทเรียนล่าสุด</h2>
          <button className="text-primary font-bold text-sm hover:underline flex items-center gap-1">
            ดูบทเรียนทั้งหมด <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {courses.length > 0 ? courses.map((course) => (
            <motion.div 
              key={course.id}
              whileHover={{ y: -5 }}
              className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-outline-variant/10 group flex flex-col"
            >
              <div className="relative h-40 overflow-hidden">
                <img 
                  src={course.thumbnail || `https://picsum.photos/seed/${course.id}/600/400`} 
                  alt={course.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-3 left-3">
                  <span className="bg-white/90 backdrop-blur-md text-primary text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest shadow-sm">
                    {course.subject}
                  </span>
                </div>
              </div>
              
              <div className="p-5 flex flex-col flex-grow">
                <h3 className="text-lg font-black text-on-surface mb-2 line-clamp-1 group-hover:text-primary transition-colors">{course.title}</h3>
                <p className="text-xs text-on-surface-variant font-medium line-clamp-2 mb-4 flex-grow">
                  {course.description}
                </p>
                
                <button 
                  onClick={() => handleEnroll(course.id)}
                  className={cn(
                    "w-full py-3 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-2",
                    enrolledCourseIds.includes(course.id)
                      ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                      : "bg-primary text-white shadow-md shadow-primary/20 hover:brightness-110"
                  )}
                >
                  {enrolledCourseIds.includes(course.id) ? (
                    <>
                      เรียนต่อ
                      <ArrowRight className="w-3 h-3" />
                    </>
                  ) : (
                    <>
                      เริ่มเรียนเลย
                      <ArrowRight className="w-3 h-3" />
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )) : (
            <div className="col-span-full py-12 text-center bg-surface-container-low rounded-3xl border-2 border-dashed border-outline-variant/20">
              <p className="text-on-surface-variant font-medium">ยังไม่มีบทเรียนที่เปิดสอนในขณะนี้</p>
            </div>
          )}
        </div>
      </section>
    </motion.div>
  );
}
