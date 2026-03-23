import { motion } from 'motion/react';
import { User, GraduationCap, School } from 'lucide-react';

export default function Creators() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto py-8 md:py-16 px-6 space-y-10 md:space-y-16 pb-24 md:pb-0"
    >
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-6xl font-black text-primary tracking-tighter leading-tight">ผู้จัดทำ</h1>
        <p className="text-on-surface-variant font-bold text-sm md:text-xl uppercase tracking-[0.2em] opacity-70">Creators of NMRSW Student Buddy</p>
      </div>

      <div className="bg-white rounded-[2.5rem] md:rounded-[4rem] p-8 md:p-16 shadow-2xl border border-outline-variant/10 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl group-hover:bg-primary/10 transition-colors duration-700"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-secondary/5 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl group-hover:bg-secondary/10 transition-colors duration-700"></div>
        
        <div className="relative z-10 flex flex-col items-center space-y-10">
          <motion.div 
            whileHover={{ scale: 1.05, rotate: 5 }}
            className="w-32 h-32 md:w-48 md:h-48 bg-primary/10 rounded-[2.5rem] md:rounded-[4rem] flex items-center justify-center shadow-inner"
          >
            <User className="w-16 h-16 md:w-24 md:h-24 text-primary" />
          </motion.div>
          
          <div className="text-center space-y-8">
            <h2 className="text-3xl md:text-5xl font-black text-on-background tracking-tight leading-tight">นายปิยังกูร วิริยะวัฒนะ</h2>
            
            <div className="flex flex-col items-center gap-4 md:gap-6">
              <div className="flex items-center gap-4 bg-surface-container-low px-8 py-4 rounded-2xl border border-outline-variant/10 shadow-sm">
                <GraduationCap className="w-6 h-6 text-primary" />
                <span className="font-black text-on-surface text-sm md:text-lg tracking-tight">คณะกรรมการนักเรียน</span>
              </div>
              
              <div className="flex items-center gap-4 bg-surface-container-low px-8 py-4 rounded-2xl border border-outline-variant/10 shadow-sm max-w-md">
                <School className="w-6 h-6 text-primary flex-shrink-0" />
                <span className="font-bold text-on-surface text-center text-xs md:text-base leading-relaxed">
                  โรงเรียนนวมินทราชินูทิศ สตรีวิทยา พุทธมณฑล
                </span>
              </div>
              
              <div className="bg-primary text-white px-10 py-3 rounded-full font-black text-[10px] md:text-xs uppercase tracking-[0.3em] shadow-xl shadow-primary/20 mt-4">
                ปีการศึกษา 2569
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
