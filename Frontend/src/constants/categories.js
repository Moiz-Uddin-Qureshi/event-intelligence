export const EVENT_CATEGORIES = [
  {
    name: 'Technology',
    color: '#4f46e5',
    bgClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    badgeClass: 'bg-indigo-600 text-white',
    dotClass: 'bg-indigo-600',
    iconName: 'Cpu',
    description: 'Indore Tech Summit, AI & GenAI workshops, hackathons & cloud bootcamps',
  },
  {
    name: 'Running & Sports',
    color: '#059669',
    bgClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    badgeClass: 'bg-emerald-600 text-white',
    dotClass: 'bg-emerald-600',
    iconName: 'Trophy',
    description: 'Indore Marathon, Night Run, 5K/10K runs, cycling & wellness events',
  },
  {
    name: 'Mela & Cultural',
    color: '#ea580c',
    bgClass: 'bg-orange-50 text-orange-700 border-orange-200',
    badgeClass: 'bg-orange-600 text-white',
    dotClass: 'bg-orange-600',
    iconName: 'Sparkles',
    description: 'Malwa Utsav, Trade Fair, Diwali Mela, Garba & Chappan Food Carnival',
  },
  {
    name: 'Educational',
    color: '#2563eb',
    bgClass: 'bg-blue-50 text-blue-700 border-blue-200',
    badgeClass: 'bg-blue-600 text-white',
    dotClass: 'bg-blue-600',
    iconName: 'GraduationCap',
    description: 'Career fairs, college tech fests, robotics, coding & science expos',
  },
  {
    name: 'Business & Entertainment',
    color: '#9333ea',
    bgClass: 'bg-purple-50 text-purple-700 border-purple-200',
    badgeClass: 'bg-purple-600 text-white',
    dotClass: 'bg-purple-600',
    iconName: 'Briefcase',
    description: 'Startup Business Expo, Entrepreneurship Summit, music, photo & art shows',
  },
];

const EXTRA_CATEGORY_META = {
  Music: {
    name: 'Music',
    color: '#9333ea',
    bgClass: 'bg-purple-50 text-purple-700 border-purple-200',
    badgeClass: 'bg-purple-600 text-white',
    dotClass: 'bg-purple-600',
    iconName: 'Music',
    description: 'Live festivals, acoustic sessions & concerts',
  },
  Sports: {
    name: 'Sports',
    color: '#059669',
    bgClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    badgeClass: 'bg-emerald-600 text-white',
    dotClass: 'bg-emerald-600',
    iconName: 'Trophy',
    description: 'Marathons & endurance events',
  },
  Business: {
    name: 'Business',
    color: '#2563eb',
    bgClass: 'bg-blue-50 text-blue-700 border-blue-200',
    badgeClass: 'bg-blue-600 text-white',
    dotClass: 'bg-blue-600',
    iconName: 'Briefcase',
    description: 'Startup & leadership expos',
  },
};

export const CATEGORY_MAP = {
  ...Object.fromEntries(EVENT_CATEGORIES.map((cat) => [cat.name, cat])),
  ...EXTRA_CATEGORY_META,
};

export function getCategoryMeta(categoryName) {
  return (
    CATEGORY_MAP[categoryName] || {
      name: categoryName || 'Other',
      color: '#4f46e5',
      bgClass: 'bg-slate-100 text-slate-700 border-slate-200',
      badgeClass: 'bg-slate-700 text-white',
      dotClass: 'bg-slate-600',
      iconName: 'Calendar',
      description: 'Curated live events',
    }
  );
}
