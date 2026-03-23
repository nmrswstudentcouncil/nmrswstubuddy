import { motion } from 'motion/react';

export default function PrivacyPolicy() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto py-12 px-6 space-y-8"
    >
      <h1 className="text-4xl font-black text-primary tracking-tight">Privacy Policy</h1>
      <div className="prose prose-slate max-w-none space-y-6 text-on-surface-variant font-medium">
        <p>Your privacy is important to us. This Privacy Policy explains how NMRSW Student Buddy collects, uses, and protects your information.</p>
        
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-on-surface">1. Information Collection</h2>
          <p>We collect information you provide directly to us, such as when you create an account, enroll in a course, or contact us for support. This may include your name, email address, and profile picture.</p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-on-surface">2. Use of Information</h2>
          <p>We use the information we collect to provide, maintain, and improve our services, to communicate with you, and to personalize your learning experience.</p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-on-surface">3. Data Security</h2>
          <p>We implement a variety of security measures to maintain the safety of your personal information when you enter, submit, or access your personal information.</p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-on-surface">4. Contact Us</h2>
          <p>If you have any questions about this Privacy Policy, please contact us through our Support page.</p>
        </section>
      </div>
    </motion.div>
  );
}
