import { motion } from 'motion/react';

export default function TermsOfService() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto py-12 px-6 space-y-8"
    >
      <h1 className="text-4xl font-black text-primary tracking-tight">Terms of Service</h1>
      <div className="prose prose-slate max-w-none space-y-6 text-on-surface-variant font-medium">
        <p>By using NMRSW Student Buddy, you agree to these Terms of Service. Please read them carefully.</p>
        
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-on-surface">1. User Accounts</h2>
          <p>You are responsible for maintaining the confidentiality of your account and password and for restricting access to your computer. You agree to accept responsibility for all activities that occur under your account or password.</p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-on-surface">2. Use of Service</h2>
          <p>You agree to use the service only for lawful purposes and in a way that does not infringe the rights of, restrict, or inhibit anyone else's use and enjoyment of the service.</p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-on-surface">3. Intellectual Property</h2>
          <p>All content included on the service, such as text, graphics, logos, images, and software, is the property of NMRSW Student Buddy or its content suppliers and is protected by international copyright laws.</p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-on-surface">4. Termination</h2>
          <p>We reserve the right to terminate or suspend access to our service immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.</p>
        </section>
      </div>
    </motion.div>
  );
}
