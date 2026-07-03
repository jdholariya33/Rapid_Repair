import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, ChevronUp } from 'lucide-react';
import AppShell from '../../components/layout/AppShell';

// Static guides — in production these come from the API
const GUIDES = [
  {
    id: '1', category: 'ELECTRICAL', icon: '💡', difficulty: 'EASY',
    title: 'How to safely replace a light bulb',
    tools: ['New bulb', 'Step ladder (if needed)'],
    steps: [
      { n: 1, text: 'Turn off the light switch and wait 5 minutes for the bulb to cool down.' },
      { n: 2, text: 'For a screw-type bulb: turn counter-clockwise until it comes free.' },
      { n: 3, text: 'For a bayonet bulb: push in slightly, turn counter-clockwise, then pull out.' },
      { n: 4, text: 'Insert the new bulb — match the wattage on the fixture label.' },
      { n: 5, text: 'Turn on the switch to test. Done!' },
    ],
  },
  {
    id: '2', category: 'PLUMBING', icon: '🚿', difficulty: 'EASY',
    title: 'Unclog a slow drain in 5 minutes',
    tools: ['Baking soda', 'White vinegar', 'Boiling water', 'Plunger (optional)'],
    steps: [
      { n: 1, text: 'Pour half a cup of baking soda directly into the drain.' },
      { n: 2, text: 'Follow with half a cup of white vinegar. It will fizz — that is normal.' },
      { n: 3, text: 'Cover the drain opening and wait 15 minutes.' },
      { n: 4, text: 'Flush with a full kettle of boiling water.' },
      { n: 5, text: 'Repeat once more if flow is still slow. Works for hair and soap clogs.' },
    ],
  },
  {
    id: '3', category: 'GENERAL_REPAIR', icon: '🚪', difficulty: 'EASY',
    title: 'Fix a door that won\'t close properly',
    tools: ['Screwdriver', 'WD-40 or lubricant'],
    steps: [
      { n: 1, text: 'Check the hinges — tighten any loose screws with a screwdriver.' },
      { n: 2, text: 'Spray WD-40 on all hinge pins and the latch mechanism.' },
      { n: 3, text: 'Open and close the door several times to work in the lubricant.' },
      { n: 4, text: 'If door still sticks, identify the rubbing spot (look for paint scuff marks).' },
      { n: 5, text: 'Use sandpaper to lightly sand the rubbing edge. Repaint if needed.' },
    ],
  },
  {
    id: '4', category: 'AC_CLEANING', icon: '❄️', difficulty: 'MEDIUM',
    title: 'Why your AC isn\'t cooling — quick checks',
    tools: ['Soft brush', 'Vacuum cleaner', 'Damp cloth'],
    steps: [
      { n: 1, text: 'Check the thermostat — ensure it is set to COOL and temperature is below current room temp.' },
      { n: 2, text: 'Inspect the air filter (usually behind the front panel) — if grey/black, it needs cleaning.' },
      { n: 3, text: 'Remove and gently vacuum the filter. Rinse with water and let it dry completely.' },
      { n: 4, text: 'Check the outdoor compressor unit — clear any leaves or debris blocking the vents.' },
      { n: 5, text: 'If still not cooling after filter clean, the refrigerant may be low — call a technician.' },
    ],
  },
  {
    id: '5', category: 'PLUMBING', icon: '🚰', difficulty: 'EASY',
    title: 'Stop a running toilet',
    tools: ['Rubber gloves', 'Replacement flapper (RM 5 at hardware store)'],
    steps: [
      { n: 1, text: 'Remove the toilet tank lid and set it aside safely.' },
      { n: 2, text: 'Check if the flapper (rubber seal at tank bottom) is warped or has debris on it.' },
      { n: 3, text: 'Flush and watch — if water leaks past the flapper, it needs replacing.' },
      { n: 4, text: 'Turn off the water supply valve (behind toilet, turn clockwise).' },
      { n: 5, text: 'Unhook the old flapper, snap on the new one, reconnect the chain. Turn water back on.' },
    ],
  },
  {
    id: '6', category: 'ELECTRICAL', icon: '🔌', difficulty: 'EASY',
    title: 'Reset a tripped circuit breaker',
    tools: ['None'],
    steps: [
      { n: 1, text: 'Locate your fuse box / distribution board (usually in utility area, corridor or kitchen).' },
      { n: 2, text: 'Look for a switch that is in the middle (tripped) position rather than fully ON or OFF.' },
      { n: 3, text: 'First push it fully to OFF, then firmly flip it back to ON.' },
      { n: 4, text: 'If it trips again immediately, you have an overloaded circuit — unplug some appliances first.' },
      { n: 5, text: 'If it keeps tripping with nothing plugged in, there may be a wiring fault — call an electrician.' },
    ],
  },
];

const CATEGORIES = ['ALL', 'ELECTRICAL', 'PLUMBING', 'GENERAL_REPAIR', 'AC_CLEANING'];
const DIFFICULTY_COLOR: Record<string, string> = {
  EASY: 'text-green-400 bg-green-400/10',
  MEDIUM: 'text-yellow-400 bg-yellow-400/10',
  HARD: 'text-red-400 bg-red-400/10',
};

export default function SelfHelpPage() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = GUIDES.filter(g => {
    const matchCat = activeCategory === 'ALL' || g.category === activeCategory;
    const matchSearch = g.title.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto pb-24 md:pb-8 space-y-6">

        <div>
          <h1 className="text-2xl font-bold mb-1">💡 Self-Help Guides</h1>
          <p className="text-gray-400">Fix minor issues yourself before calling a pro</p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search guides..."
            className="input-field pl-11"
          />
        </div>

        {/* Category filter */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORIES.map(cat => (
            <button key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all
                ${activeCategory === cat ? 'bg-brand-600 text-white' : 'glass text-gray-400 hover:text-white'}`}>
              {cat === 'ALL' ? 'All Guides' : cat.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Guide cards */}
        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="text-center py-16 text-gray-500">
              <p className="text-4xl mb-3">🔍</p>
              <p>No guides found. Try a different search.</p>
            </div>
          )}

          {filtered.map((guide, i) => (
            <motion.div
              key={guide.id}
              className="glass rounded-2xl overflow-hidden"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              {/* Header */}
              <button
                onClick={() => setExpandedId(expandedId === guide.id ? null : guide.id)}
                className="w-full flex items-center gap-4 p-5 text-left hover:bg-white/5 transition-colors"
              >
                <span className="text-3xl">{guide.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white truncate">{guide.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${DIFFICULTY_COLOR[guide.difficulty]}`}>
                      {guide.difficulty}
                    </span>
                    <span className="text-xs text-gray-500">{guide.steps.length} steps</span>
                  </div>
                </div>
                {expandedId === guide.id ? <ChevronUp size={18} className="text-gray-400 shrink-0" /> : <ChevronDown size={18} className="text-gray-400 shrink-0" />}
              </button>

              {/* Steps */}
              <AnimatePresence>
                {expandedId === guide.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-5 border-t border-border">
                      {/* Tools */}
                      <div className="mt-4 mb-4">
                        <p className="text-sm font-medium text-gray-400 mb-2">🛠️ You'll need:</p>
                        <div className="flex flex-wrap gap-2">
                          {guide.tools.map(t => (
                            <span key={t} className="text-xs glass px-3 py-1 rounded-full text-gray-300">{t}</span>
                          ))}
                        </div>
                      </div>

                      {/* Step list */}
                      <div className="space-y-3">
                        {guide.steps.map(step => (
                          <div key={step.n} className="flex gap-4">
                            <div className="w-7 h-7 rounded-full bg-brand-600/30 border border-brand-500/50
                                            flex items-center justify-center text-sm font-bold text-brand-400 shrink-0 mt-0.5">
                              {step.n}
                            </div>
                            <p className="text-gray-300 text-sm leading-relaxed">{step.text}</p>
                          </div>
                        ))}
                      </div>

                      <p className="text-xs text-gray-500 mt-5 italic">
                        Still having trouble? Broadcast a job request to a nearby professional.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
