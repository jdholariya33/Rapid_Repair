import { motion } from 'framer-motion';
import { TrendingUp, DollarSign, Briefcase, Star } from 'lucide-react';
import AppShell from '../../components/layout/AppShell';

const MOCK_HISTORY = [
  { id: '1', title: 'Electrical socket repair', date: 'Today 2:30 PM', amount: 85, rating: 5 },
  { id: '2', title: 'Pipe leak fixing', date: 'Today 10:00 AM', amount: 120, rating: 4 },
  { id: '3', title: 'AC filter cleaning', date: 'Yesterday 4:00 PM', amount: 60, rating: 5 },
  { id: '4', title: 'General plumbing', date: 'Yesterday 11:00 AM', amount: 95, rating: 5 },
  { id: '5', title: 'House cleaning', date: '2 days ago', amount: 150, rating: 4 },
];

export default function WorkerEarningsPage() {
  const totalToday = MOCK_HISTORY.filter(h => h.date.startsWith('Today'))
    .reduce((sum, h) => sum + h.amount, 0);
  const totalWeek = MOCK_HISTORY.reduce((sum, h) => sum + h.amount, 0);

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto pb-24 md:pb-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">💰 Earnings</h1>
          <p className="text-gray-400 text-sm mt-1">Track your income and completed jobs</p>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "Today", value: `RM ${totalToday}`, icon: <DollarSign size={20} />, color: 'text-green-400' },
            { label: "This Week", value: `RM ${totalWeek}`, icon: <TrendingUp size={20} />, color: 'text-brand-400' },
            { label: "Total Jobs", value: MOCK_HISTORY.length, icon: <Briefcase size={20} />, color: 'text-yellow-400' },
            { label: "Avg Rating", value: '4.8 ★', icon: <Star size={20} />, color: 'text-yellow-400' },
          ].map((stat, i) => (
            <motion.div key={stat.label} className="card"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}>
              <div className={`mb-2 ${stat.color}`}>{stat.icon}</div>
              <p className="text-gray-400 text-sm">{stat.label}</p>
              <p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Job history */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Recent Jobs</h2>
          <div className="space-y-3">
            {MOCK_HISTORY.map((job, i) => (
              <motion.div key={job.id} className="card flex items-center justify-between"
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.08 }}>
                <div>
                  <p className="font-medium text-white">{job.title}</p>
                  <p className="text-sm text-gray-500 mt-0.5">{job.date}</p>
                  <div className="flex mt-1">
                    {[1,2,3,4,5].map(s => (
                      <span key={s} className={`text-xs ${s <= job.rating ? 'text-yellow-400' : 'text-gray-700'}`}>★</span>
                    ))}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-green-400">+RM {job.amount}</p>
                  <p className="text-xs text-gray-500 mt-1">Completed</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
