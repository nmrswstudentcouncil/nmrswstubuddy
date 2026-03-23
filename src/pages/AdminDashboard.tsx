import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  History, 
  Download, 
  Search, 
  Eye, 
  CheckCircle2, 
  XCircle, 
  TrendingUp,
  Users,
  Clock,
  ShieldCheck,
  Loader2
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { cn } from '@/src/lib/utils';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { collection, query, onSnapshot, getDocs, limit, orderBy, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';

export default function AdminDashboard() {
  const { user, profile, loading: authLoading, isAdmin } = useAuth();
  const navigate = useNavigate();
  
  const [courseCount, setCourseCount] = useState(0);
  const [userCount, setUserCount] = useState(0);
  const [enrollmentCount, setEnrollmentCount] = useState(0);
  const [recentSubmissions, setRecentSubmissions] = useState<any[]>([]);
  const [moderators, setModerators] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [filterText, setFilterText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate('/login');
      } else if (!isAdmin) {
        navigate('/');
      }
    }
  }, [user, isAdmin, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      // Fetch stats
      const unsubscribeUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
        setUserCount(snapshot.size);
        
        // Fetch moderators (admins)
        const admins = snapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter((u: any) => u.role === 'admin');
        setModerators(admins);
      });
      const unsubscribeCourses = onSnapshot(collection(db, 'courses'), (snapshot) => {
        setCourseCount(snapshot.size);
      });
      const unsubscribeEnrollments = onSnapshot(collection(db, 'enrollments'), (snapshot) => {
        setEnrollmentCount(snapshot.size);
        
        // Calculate chart data (enrollments per day of week)
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const counts = new Array(7).fill(0);
        snapshot.docs.forEach(doc => {
          const data = doc.data();
          if (data.enrolledAt?.toDate) {
            const day = data.enrolledAt.toDate().getDay();
            counts[day]++;
          }
        });
        
        // Reorder to start from Mon
        const reorderedDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const reorderedCounts = [counts[1], counts[2], counts[3], counts[4], counts[5], counts[6], counts[0]];
        
        setChartData(reorderedDays.map((name, i) => ({ name, value: reorderedCounts[i] })));
      });

      // Fetch recent submissions (courses)
      const q = query(collection(db, 'courses'), orderBy('createdAt', 'desc'), limit(50));
      const unsubscribeSubmissions = onSnapshot(q, (snapshot) => {
        const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setRecentSubmissions(docs);
        setLoading(false);
      });

      return () => {
        unsubscribeUsers();
        unsubscribeCourses();
        unsubscribeEnrollments();
        unsubscribeSubmissions();
      };
    }
  }, [user]);

  const handleApprove = async (id: string) => {
    try {
      await updateDoc(doc(db, 'courses', id), { status: 'approved' });
    } catch (error) {
      console.error('Error approving course:', error);
    }
  };

  const handleReject = async (id: string) => {
    try {
      await updateDoc(doc(db, 'courses', id), { status: 'rejected' });
    } catch (error) {
      console.error('Error rejecting course:', error);
    }
  };

  const filteredSubmissions = recentSubmissions.filter(sub => 
    (sub.status === 'pending' || !sub.status) && (
      sub.teacherName?.toLowerCase().includes(filterText.toLowerCase()) ||
      sub.subject?.toLowerCase().includes(filterText.toLowerCase()) ||
      sub.id?.toLowerCase().includes(filterText.toLowerCase())
    )
  );

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin h-12 w-12 text-primary" />
      </div>
    );
  }

  const stats = [
    { label: 'Total Students', value: userCount.toString(), icon: Users, color: 'primary' },
    { label: 'Total Courses', value: courseCount.toString(), icon: ShieldCheck, color: 'tertiary' },
    { label: 'Total Enrollments', value: enrollmentCount.toString(), sub: 'Across all modules', icon: Clock, color: 'secondary' },
  ];
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-10"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-3">
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-on-background leading-tight">Admin Approval Hub</h1>
          <p className="text-on-surface-variant font-medium text-base md:text-xl max-w-2xl leading-relaxed">Monitoring academic integrity and content quality for the NMRSW Student Buddy ecosystem.</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <button className="flex-1 md:flex-none bg-surface-container-high px-6 py-4 rounded-2xl text-primary font-black text-xs md:text-sm flex items-center justify-center gap-3 hover:bg-surface-container-highest transition-all shadow-sm">
            <History className="w-5 h-5" />
            View History
          </button>
          <button className="flex-1 md:flex-none academic-gradient px-8 py-4 rounded-2xl text-white font-black text-xs md:text-sm shadow-xl hover:shadow-primary/20 transition-all active:scale-95 flex items-center justify-center gap-3">
            <Download className="w-5 h-5" />
            Export Report
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {stats.map((stat, idx) => (
          <div 
            key={stat.label}
            className={cn(
              "bg-white p-8 md:p-10 rounded-[2.5rem] shadow-sm border border-outline-variant/10 group hover:shadow-xl transition-all",
              idx === 0 && "border-l-8 border-l-primary"
            )}
          >
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-3">{stat.label}</p>
                <h3 className="text-4xl md:text-5xl font-black text-on-background tracking-tighter">{stat.value}</h3>
              </div>
              <div className={cn("p-5 rounded-3xl transition-all group-hover:scale-110", idx === 0 ? "bg-primary/10 text-primary" : "bg-surface-container-low text-secondary")}>
                <stat.icon className="w-7 h-7 md:w-8 md:h-8" />
              </div>
            </div>
            {stat.sub && <p className="text-xs md:text-sm text-on-surface-variant font-medium opacity-70">{stat.sub}</p>}
          </div>
        ))}
      </div>

      {/* Submissions Table */}
      <section className="bg-white rounded-[2.5rem] shadow-sm border border-outline-variant/10 overflow-hidden">
        <div className="px-6 md:px-8 py-6 border-b border-surface-container-low flex flex-col sm:flex-row justify-between items-center gap-4">
          <h2 className="text-xl font-black text-on-background">Pending Content Submissions</h2>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-surface-container-low border-none rounded-2xl text-sm focus:ring-2 focus:ring-primary/20 transition-all"
              placeholder="Filter submissions..."
            />
          </div>
        </div>
        
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-left min-w-[800px]">
            <thead className="bg-surface-container-low/50 text-[10px] uppercase tracking-widest text-slate-500 font-black">
              <tr>
                <th className="px-8 py-5">Submission ID</th>
                <th className="px-8 py-5">Educator / Student</th>
                <th className="px-8 py-5">Type</th>
                <th className="px-8 py-5">Submitted At</th>
                <th className="px-8 py-5">Urgency</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-low">
              {filteredSubmissions.map((sub) => (
                <tr key={sub.id} className="hover:bg-surface-container-low/30 transition-colors group">
                  <td className="px-8 py-6 font-black text-primary">#{sub.id.slice(0, 6).toUpperCase()}</td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(sub.teacherName)}&background=random`} alt={sub.teacherName} className="w-10 h-10 rounded-full object-cover border border-outline-variant/20" referrerPolicy="no-referrer" />
                      <div>
                        <p className="text-sm font-black text-on-background leading-tight">{sub.teacherName}</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">{sub.subject}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className="px-3 py-1.5 bg-surface-container-high text-secondary text-[10px] font-black uppercase rounded-lg">
                      Course Material
                    </span>
                  </td>
                  <td className="px-8 py-6 text-sm text-on-surface-variant font-medium">
                    {sub.createdAt?.toDate ? sub.createdAt.toDate().toLocaleDateString() : 'Just now'}
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                      <span className="text-xs font-black uppercase tracking-widest text-emerald-600">Active</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex justify-end gap-2 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => navigate(`/subject/${sub.subject}`)}
                        className="p-2.5 text-secondary hover:bg-surface-container-high rounded-xl transition-all"
                        title="View Course"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => handleApprove(sub.id)}
                        className="p-2.5 text-tertiary hover:bg-tertiary/10 rounded-xl transition-all"
                        title="Approve"
                      >
                        <CheckCircle2 className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => handleReject(sub.id)}
                        className="p-2.5 text-error hover:bg-error/10 rounded-xl transition-all"
                        title="Reject"
                      >
                        <XCircle className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="px-8 py-5 bg-surface-container-low/30 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">
          <span>Showing {filteredSubmissions.length} of {recentSubmissions.length} entries</span>
          <div className="flex gap-6">
            <button className="hover:text-primary transition-colors">Previous</button>
            <div className="flex gap-4">
              <button className="text-primary border-b-2 border-primary">1</button>
              <button className="hover:text-primary transition-colors">2</button>
              <button className="hover:text-primary transition-colors">3</button>
            </div>
            <button className="hover:text-primary transition-colors">Next</button>
          </div>
        </div>
      </section>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-2xl font-black text-on-background px-2 flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-primary" />
            Integrity Trends
          </h3>
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-outline-variant/10 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fontWeight: 700, fill: '#94a3b8' }}
                  dy={10}
                />
                <YAxis hide />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 4 ? '#b70011' : '#ffdad6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Moderators */}
        <div className="space-y-6">
          <h3 className="text-2xl font-black text-on-background px-2 flex items-center gap-3">
            <Users className="w-6 h-6 text-primary" />
            Active Moderators
          </h3>
          <div className="bg-white rounded-3xl p-8 border border-outline-variant/10 space-y-8 shadow-sm">
            {moderators.length > 0 ? moderators.map((mod) => (
              <div key={mod.id} className="flex items-center gap-5 group cursor-pointer">
                <div className="relative">
                  <img src={mod.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(mod.displayName)}&background=random`} alt={mod.displayName} className="w-12 h-12 rounded-2xl object-cover transition-all" referrerPolicy="no-referrer" />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 border-4 border-white rounded-full bg-emerald-500"></div>
                </div>
                <div>
                  <p className="text-sm font-black leading-tight text-on-background">{mod.displayName}</p>
                  <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-1">
                    Administrator • {mod.email}
                  </p>
                </div>
              </div>
            )) : (
              <p className="text-sm text-on-surface-variant font-medium text-center py-4">No moderators found</p>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
