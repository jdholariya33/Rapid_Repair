import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    content: `By creating an account on Rapid Repair, you confirm that you have read, understood, and agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree with any part of these terms, you must not use our platform. These terms apply to all users including customers and service workers registered on the platform.`,
  },
  {
    title: '2. Platform Description',
    content: `Rapid Repair is an on-demand home services marketplace that connects customers (individuals seeking home repair and maintenance services) with skilled service workers (independent professionals offering those services). Rapid Repair acts solely as an intermediary platform and is not itself a service provider. All service contracts are formed directly between customers and workers.`,
  },
  {
    title: '3. User Accounts & Eligibility',
    content: `You must be at least 18 years of age to create an account. You agree to provide accurate, current, and complete information during registration and to update it as necessary. You are responsible for maintaining the confidentiality of your login credentials. You must not share your account with any other person. Rapid Repair reserves the right to suspend or terminate accounts that provide false information or violate these terms.`,
  },
  {
    title: '4. Worker Verification & Conduct',
    content: `Service workers on the platform are independent contractors, not employees of Rapid Repair. Workers must provide accurate information about their skills, qualifications, and certifications. Workers agree to: (a) provide services with professional care and skill; (b) arrive punctually for accepted jobs; (c) treat customers with respect; (d) carry appropriate tools and equipment; (e) not demand payment beyond the agreed price. Rapid Repair may conduct background and identity verification checks at its discretion.`,
  },
  {
    title: '5. Customer Responsibilities',
    content: `Customers agree to: (a) provide accurate descriptions of the work required; (b) ensure a safe working environment for the assigned worker; (c) be present or make arrangements for access at the agreed time; (d) make payment promptly upon satisfactory completion of services; (e) not request workers to perform illegal or unsafe activities. Customers must not contact workers outside the platform for repeat bookings without routing the transaction through Rapid Repair.`,
  },
  {
    title: '6. Location Data & Privacy',
    content: `Rapid Repair collects your device location to enable the real-time worker matching feature. Your precise address is encrypted at rest using industry-standard AES-256 encryption and is only revealed to the specific worker after they formally accept your job request. Location data is used solely for matching purposes and is never sold to third parties. You may withdraw location permission at any time, however this will prevent the matching feature from functioning. Please review our full Privacy Policy for detailed information on how we handle your data.`,
  },
  {
    title: '7. Payments & Fees',
    content: `All payments are processed through the platform. Rapid Repair charges a service fee on each completed transaction, which is deducted from the worker's payment. The service fee percentage will be disclosed at the time of transaction. Prices quoted by workers are final once accepted. Any additional work discovered on-site must be separately agreed upon before being undertaken. Rapid Repair is not liable for disputes arising from informal payment arrangements made outside the platform.`,
  },
  {
    title: '8. Cancellation Policy',
    content: `Customers may cancel a job request free of charge while it is in the SEARCHING status (before a worker accepts). Once a worker has accepted and is en route, a cancellation fee may apply to compensate the worker for their time and travel. Workers who frequently cancel accepted jobs may have their accounts suspended. Repeated abuse of the cancellation system by either party may result in account termination.`,
  },
  {
    title: '9. Reviews & Ratings',
    content: `Both customers and workers may leave honest reviews and ratings after job completion. Reviews must be truthful and based on genuine experience. Defamatory, offensive, or fraudulent reviews are prohibited and will be removed. Rapid Repair does not edit review content but reserves the right to remove reviews that violate community guidelines. Attempts to manipulate ratings — including offering incentives for positive reviews — are strictly prohibited.`,
  },
  {
    title: '10. Prohibited Activities',
    content: `Users must not: (a) use the platform for any unlawful purpose; (b) impersonate another person or entity; (c) transmit malicious code or interfere with platform security; (d) scrape, copy, or redistribute platform content without permission; (e) engage in harassment, abuse, or discrimination of any kind; (f) attempt to circumvent the platform to avoid service fees; (g) create multiple accounts to abuse promotional offers or evade bans.`,
  },
  {
    title: '11. Liability Limitation',
    content: `Rapid Repair provides the platform on an "as is" basis. We do not guarantee the quality, safety, or legality of services provided by workers, nor do we guarantee that workers will be available at any given time. To the maximum extent permitted by applicable law, Rapid Repair shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the platform. Our total liability in any circumstance shall not exceed the amount paid by you in the 30 days preceding the event giving rise to the claim.`,
  },
  {
    title: '12. Dispute Resolution',
    content: `In the event of a dispute between a customer and worker, both parties are encouraged to first attempt resolution through our in-app support channel. If unresolved, Rapid Repair may facilitate mediation at its discretion. Disputes that cannot be resolved amicably may be referred to arbitration under applicable Indian laws. By using the platform, you agree to submit to the exclusive jurisdiction of courts in India for any legal proceedings.`,
  },
  {
    title: '13. Modifications to Terms',
    content: `Rapid Repair reserves the right to modify these Terms of Service at any time. We will notify registered users of material changes via email or an in-app notification at least 14 days before the changes take effect. Continued use of the platform after the effective date constitutes acceptance of the updated terms. If you disagree with the changes, you must stop using the platform and may request account deletion.`,
  },
  {
    title: '14. Governing Law',
    content: `These Terms of Service are governed by and construed in accordance with the laws of India. Any disputes arising under or in connection with these terms shall be subject to the exclusive jurisdiction of the competent courts in India.`,
  },
  {
    title: '15. Contact Us',
    content: `If you have questions about these Terms of Service, please contact our support team at: support@rapidrepair.in or through the Help section in the app. We aim to respond to all enquiries within 2 business days.`,
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <div className="sticky top-0 z-50 glass-strong border-b border-border">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center gap-4">
          <Link to="/register"
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm">
            <ArrowLeft size={16} /> Back to Registration
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Title */}
          <div className="mb-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl
                            bg-brand-600/20 border border-brand-500/30 mb-6 text-3xl">
              📋
            </div>
            <h1 className="text-4xl font-extrabold mb-3">Terms of Service</h1>
            <p className="text-gray-400">Rapid Repair Platform — User Agreement</p>
            <p className="text-gray-500 text-sm mt-2">Last updated: January 2026 · Effective immediately</p>
          </div>

          {/* Intro box */}
          <div className="glass rounded-2xl p-6 mb-10 border-l-4 border-brand-500">
            <p className="text-gray-300 leading-relaxed">
              Please read these terms carefully before using Rapid Repair. These terms govern your use of
              our platform as either a <span className="text-brand-300 font-medium">Customer</span> seeking
              home services or as a <span className="text-brand-300 font-medium">Service Worker</span> offering
              your professional skills. Your continued use of the platform signifies your agreement to these terms.
            </p>
          </div>

          {/* Sections */}
          <div className="space-y-6">
            {SECTIONS.map((section, i) => (
              <motion.div
                key={section.title}
                className="glass rounded-2xl p-6 hover:border-brand-500/20 transition-colors"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.03 }}
              >
                <h2 className="text-lg font-bold text-white mb-3">{section.title}</h2>
                <p className="text-gray-400 leading-relaxed text-sm">{section.content}</p>
              </motion.div>
            ))}
          </div>

          {/* Footer */}
          <div className="mt-12 text-center">
            <p className="text-gray-500 text-sm mb-6">
              By clicking "Create Account" on the registration page, you confirm you have read
              and agree to all of the above terms.
            </p>
            <Link to="/register" className="btn-primary px-10 py-4 text-base inline-block">
              ✓ I Agree — Back to Registration
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
