import { motion } from 'motion/react';

export default function Resources() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 md:space-y-12 pb-20 md:pb-0"
    >
      <div>
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-on-background leading-tight">Resources</h1>
        <p className="text-on-surface-variant mt-2 font-medium text-sm md:text-lg">Access premium scholarly materials and academic support.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
        {['Library Access', 'Research Databases', 'Academic Journals', 'Student Support'].map((title) => (
          <motion.div 
            key={title} 
            whileHover={{ x: 10 }}
            className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-sm border border-outline-variant/10 flex items-center justify-between group cursor-pointer hover:border-primary/30 hover:shadow-xl transition-all"
          >
            <div className="flex-grow pr-6">
              <h3 className="text-2xl md:text-3xl font-black mb-2 tracking-tight group-hover:text-primary transition-colors">{title}</h3>
              <p className="text-sm text-on-surface-variant font-medium leading-relaxed">Access premium scholarly materials and support for your academic success.</p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-surface-container-low flex-shrink-0 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
