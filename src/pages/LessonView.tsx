import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  PlayCircle, 
  FileText, 
  CheckCircle2, 
  Clock,
  ChevronRight,
  Loader2,
  MessageSquare,
  Download
} from 'lucide-react';
import { doc, getDoc, updateDoc, collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { cn } from '@/src/lib/utils';

export default function LessonView() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  
  const [course, setCourse] = useState<any>(null);
  const [enrollment, setEnrollment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'video' | 'materials' | 'discussion'>('video');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (courseId && user) {
      const fetchCourse = async () => {
        try {
          const courseDoc = await getDoc(doc(db, 'courses', courseId));
          if (courseDoc.exists()) {
            setCourse({ id: courseDoc.id, ...courseDoc.data() });
          } else {
            navigate('/');
          }
        } catch (error) {
          console.error("Error fetching course:", error);
        }
      };

      const q = query(
        collection(db, 'enrollments'), 
        where('courseId', '==', courseId),
        where('studentId', '==', user.uid)
      );
      
      const unsubscribeEnroll = onSnapshot(q, (snapshot) => {
        if (!snapshot.empty) {
          const enrollDoc = snapshot.docs[0];
          setEnrollment({ id: enrollDoc.id, ...enrollDoc.data() });
        } else {
          // If not enrolled, maybe redirect or show enroll button
          // For now, let's assume they should be enrolled to see this
        }
        setLoading(false);
      });

      fetchCourse();
      return () => unsubscribeEnroll();
    }
  }, [courseId, user, navigate]);

  const handleComplete = async () => {
    if (!enrollment) return;
    try {
      await updateDoc(doc(db, 'enrollments', enrollment.id), {
        progress: 100
      });
    } catch (error) {
      console.error("Error updating progress:", error);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin h-12 w-12 text-primary" />
      </div>
    );
  }

  if (!course) return null;

  // Helper to extract YouTube ID
  const getYoutubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url?.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const videoId = getYoutubeId(course.videoUrl);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto space-y-8 pb-20"
    >
      {/* Back Navigation */}
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-on-surface-variant hover:text-primary font-bold transition-colors group"
        >
          <div className="p-2 bg-white rounded-xl shadow-sm border border-outline-variant/10 group-hover:bg-primary/5">
            <ArrowLeft className="w-5 h-5" />
          </div>
          Back to Course List
        </button>
        
        <div className="flex items-center gap-4">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Your Progress</span>
            <span className="text-sm font-black text-primary">{enrollment?.progress || 0}% Complete</span>
          </div>
          <div className="w-32 h-2 bg-surface-container-highest rounded-full overflow-hidden hidden md:block">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${enrollment?.progress || 0}%` }}
              className="h-full bg-primary"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-8 space-y-6">
          {/* Video Player Section */}
          <div className="bg-black rounded-2xl md:rounded-[2.5rem] overflow-hidden shadow-2xl aspect-video relative group">
            {videoId ? (
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`}
                title={course.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-white/40 space-y-4">
                <PlayCircle className="w-16 h-16 md:w-20 md:h-20 opacity-20" />
                <p className="font-bold text-sm md:text-base">No video lecture available for this module</p>
              </div>
            )}
          </div>

          {/* Course Info & Tabs */}
          <div className="bg-white rounded-2xl md:rounded-[2.5rem] p-6 md:p-8 shadow-sm border border-outline-variant/10">
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <span className="bg-primary/10 text-primary text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
                {course.subject}
              </span>
              <span className="bg-secondary/10 text-secondary text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
                {course.grade}
              </span>
              <div className="flex items-center gap-1.5 text-slate-400 text-xs font-bold sm:ml-auto">
                <Clock className="w-4 h-4" />
                45 Minutes
              </div>
            </div>

            <h1 className="text-2xl md:text-4xl font-black text-on-background mb-4 tracking-tight leading-tight">
              {course.title}
            </h1>
            
            <p className="text-sm md:text-base text-on-surface-variant leading-relaxed font-medium mb-8">
              {course.description}
            </p>

            {/* Tabs */}
            <div className="flex border-b border-surface-container-low mb-8 overflow-x-auto scrollbar-hide">
              {[
                { id: 'video', label: 'Lecture', icon: PlayCircle },
                { id: 'materials', label: 'Materials', icon: FileText },
                { id: 'discussion', label: 'Discussion', icon: MessageSquare },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    "flex items-center gap-2 px-4 md:px-6 py-4 text-[10px] md:text-sm font-black uppercase tracking-widest transition-all border-b-2 whitespace-nowrap",
                    activeTab === tab.id 
                      ? "border-primary text-primary" 
                      : "border-transparent text-slate-400 hover:text-on-surface-variant"
                  )}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="min-h-[200px]">
              {activeTab === 'video' && (
                <div className="space-y-6">
                  <h3 className="text-xl font-black text-on-background">Lecture Overview</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-surface-container-low rounded-2xl border border-outline-variant/10">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Instructor</p>
                      <p className="font-bold text-on-background">{course.teacherName}</p>
                    </div>
                    <div className="p-4 bg-surface-container-low rounded-2xl border border-outline-variant/10">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Released</p>
                      <p className="font-bold text-on-background">
                        {course.createdAt?.toDate ? course.createdAt.toDate().toLocaleDateString() : 'Recent'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'materials' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-surface-container-low rounded-2xl border border-outline-variant/10 hover:border-primary/30 transition-all cursor-pointer group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm text-primary">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-bold text-on-background">Lecture_Notes_Full.pdf</p>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">PDF Document • 4.2 MB</p>
                      </div>
                    </div>
                    <Download className="w-5 h-5 text-slate-300 group-hover:text-primary transition-colors" />
                  </div>
                  <div className="flex items-center justify-between p-4 bg-surface-container-low rounded-2xl border border-outline-variant/10 hover:border-primary/30 transition-all cursor-pointer group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm text-secondary">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-bold text-on-background">Practice_Problems_Set_1.docx</p>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Word Document • 1.1 MB</p>
                      </div>
                    </div>
                    <Download className="w-5 h-5 text-slate-300 group-hover:text-primary transition-colors" />
                  </div>
                </div>
              )}

              {activeTab === 'discussion' && (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <MessageSquare className="w-12 h-12 text-slate-200 mb-4" />
                  <p className="font-bold text-on-surface-variant">Discussion board is coming soon!</p>
                  <p className="text-xs text-slate-400 mt-1">Connect with other students in the next update.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-8">
          {/* Completion Card */}
          <div className="bg-gradient-to-br from-primary to-primary-container p-8 rounded-[2.5rem] shadow-xl text-on-primary relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-2xl font-black mb-2 tracking-tight">Finish Module</h3>
              <p className="text-white/80 text-sm mb-8 leading-relaxed font-medium">
                Mark this lesson as complete once you've finished the lecture and reviewed all materials.
              </p>
              
              <button 
                onClick={handleComplete}
                disabled={enrollment?.progress === 100}
                className={cn(
                  "w-full py-4 rounded-2xl font-black shadow-lg transition-all flex items-center justify-center gap-3 active:scale-95",
                  enrollment?.progress === 100 
                    ? "bg-emerald-500 text-white cursor-default" 
                    : "bg-white text-primary hover:brightness-110"
                )}
              >
                {enrollment?.progress === 100 ? (
                  <>
                    <CheckCircle2 className="w-6 h-6" />
                    COMPLETED
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-6 h-6" />
                    MARK AS DONE
                  </>
                )}
              </button>
            </div>
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
          </div>

          {/* Next Lessons / Related */}
          <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-outline-variant/10">
            <h3 className="text-lg font-black text-on-background mb-6 flex items-center gap-2">
              <ChevronRight className="w-5 h-5 text-primary" />
              Related Modules
            </h3>
            <div className="space-y-6">
              <div className="flex gap-4 group cursor-pointer">
                <div className="w-20 h-20 rounded-2xl bg-surface-container-low overflow-hidden flex-shrink-0">
                  <img src="https://picsum.photos/seed/related1/100/100" alt="Related" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                </div>
                <div>
                  <p className="text-xs font-black text-primary uppercase tracking-widest mb-1">Next Up</p>
                  <p className="text-sm font-black text-on-background leading-tight group-hover:text-primary transition-colors">Advanced Topic Analysis</p>
                  <p className="text-[10px] text-slate-400 font-bold mt-1">12:45 Duration</p>
                </div>
              </div>
              <div className="flex gap-4 group cursor-pointer">
                <div className="w-20 h-20 rounded-2xl bg-surface-container-low overflow-hidden flex-shrink-0">
                  <img src="https://picsum.photos/seed/related2/100/100" alt="Related" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Related</p>
                  <p className="text-sm font-black text-on-background leading-tight group-hover:text-primary transition-colors">Historical Context Review</p>
                  <p className="text-[10px] text-slate-400 font-bold mt-1">08:20 Duration</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
