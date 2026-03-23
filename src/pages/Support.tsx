import { motion } from 'motion/react';
import { Facebook, Instagram, Mail, MessageCircle } from 'lucide-react';

export default function Support() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto py-8 md:py-16 px-6 space-y-10 md:space-y-16 pb-24 md:pb-0"
    >
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-6xl font-black text-primary tracking-tighter leading-tight">Support</h1>
        <p className="text-on-surface-variant font-bold text-sm md:text-xl uppercase tracking-[0.2em] opacity-70">ช่องทางการติดต่อ</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
        <motion.a 
          whileHover={{ y: -10 }}
          whileTap={{ scale: 0.98 }}
          href="https://www.facebook.com/paknawamin.forward" 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-white p-8 md:p-12 rounded-[2.5rem] md:rounded-[4rem] shadow-xl border border-outline-variant/10 flex flex-col items-center space-y-8 group transition-all hover:shadow-2xl hover:shadow-blue-600/10"
        >
          <div className="w-20 h-20 md:w-24 md:h-24 bg-blue-50 rounded-[2rem] flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all duration-500 shadow-inner">
            <Facebook className="w-10 h-10 md:w-12 md:h-12 text-blue-600 group-hover:text-white transition-colors" />
          </div>
          <div className="text-center space-y-3">
            <h3 className="text-2xl md:text-3xl font-black text-on-background tracking-tight">Facebook</h3>
            <p className="text-on-surface-variant font-medium text-xs md:text-sm leading-relaxed max-w-[240px] mx-auto">
              คณะกรรมการนักเรียน โรงเรียนนวมินทราชินูทิศ สตรีวิทยา พุทธมณฑล
            </p>
          </div>
        </motion.a>

        <motion.a 
          whileHover={{ y: -10 }}
          whileTap={{ scale: 0.98 }}
          href="https://www.instagram.com/paknawamin.forward" 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-white p-8 md:p-12 rounded-[2.5rem] md:rounded-[4rem] shadow-xl border border-outline-variant/10 flex flex-col items-center space-y-8 group transition-all hover:shadow-2xl hover:shadow-rose-500/10"
        >
          <div className="w-20 h-20 md:w-24 md:h-24 bg-rose-50 rounded-[2rem] flex items-center justify-center group-hover:bg-rose-500 group-hover:text-white transition-all duration-500 shadow-inner">
            <Instagram className="w-10 h-10 md:w-12 md:h-12 text-rose-500 group-hover:text-white transition-colors" />
          </div>
          <div className="text-center space-y-3">
            <h3 className="text-2xl md:text-3xl font-black text-on-background tracking-tight">Instagram</h3>
            <p className="text-on-surface-variant font-black text-base md:text-xl tracking-tight">@paknawamin.forward</p>
          </div>
        </motion.a>
      </div>

      <div className="bg-surface-container-low p-8 md:p-16 rounded-[2.5rem] md:rounded-[4rem] border border-outline-variant/10 space-y-10 md:space-y-12">
        <div className="flex items-center gap-6">
          <div className="w-12 h-12 md:w-16 md:h-16 bg-white rounded-2xl md:rounded-3xl flex items-center justify-center shadow-sm">
            <MessageCircle className="w-6 h-6 md:w-8 md:h-8 text-primary" />
          </div>
          <h2 className="text-2xl md:text-4xl font-black text-on-background tracking-tight">Frequently Asked Questions</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          <div className="space-y-3">
            <h4 className="text-lg md:text-xl font-black text-on-surface tracking-tight">ลืมรหัสผ่านต้องทำอย่างไร?</h4>
            <p className="text-on-surface-variant font-medium text-sm md:text-base leading-relaxed">คุณสามารถติดต่อคณะกรรมการนักเรียนผ่านช่องทาง Facebook หรือ Instagram เพื่อขอรีเซ็ตรหัสผ่านได้ครับ</p>
          </div>
          <div className="space-y-3">
            <h4 className="text-lg md:text-xl font-black text-on-surface tracking-tight">พบปัญหาการใช้งานระบบ?</h4>
            <p className="text-on-surface-variant font-medium text-sm md:text-base leading-relaxed">สามารถแจ้งปัญหาพร้อมแนบรูปภาพหน้าจอมาทาง Inbox ของเพจคณะกรรมการนักเรียนได้ตลอด 24 ชั่วโมง</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
